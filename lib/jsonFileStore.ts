import { randomUUID } from 'crypto';
import { promises as fs } from 'fs';
import os from 'os';
import path from 'path';

type RedisConfig = {
  url: string;
  token: string;
};

function getRedisConfig(): RedisConfig | null {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  if (url && token) {
    return { url: url.replace(/\/+$/, ''), token };
  }
  return null;
}

function isReadOnlyFsError(err: unknown): boolean {
  const code = (err as NodeJS.ErrnoException)?.code;
  return code === 'EROFS' || code === 'EACCES' || code === 'EPERM';
}

export class JsonFileStore<T> {
  private readonly keyName: string;
  private readonly primaryFilePath: string;
  private readonly tmpFilePath: string;
  private useTmpFallback: boolean;
  private writeQueue: Promise<unknown> = Promise.resolve();

  constructor(filename: string) {
    this.keyName = `taskmaster:${filename}`;
    this.primaryFilePath = path.join(process.cwd(), 'data', filename);
    this.tmpFilePath = path.join(os.tmpdir(), 'taskmaster-data', filename);
    this.useTmpFallback = Boolean(process.env.VERCEL);
  }

  private get activeFilePath(): string {
    return this.useTmpFallback ? this.tmpFilePath : this.primaryFilePath;
  }

  private withLock<R>(fn: () => Promise<R>): Promise<R> {
    const next = this.writeQueue.then(fn, fn);
    this.writeQueue = next.then(
      () => undefined,
      () => undefined
    );
    return next;
  }

  private async redisCommand<R>(command: string[]): Promise<R> {
    const config = getRedisConfig();
    if (!config) {
      throw new Error('Redis is not configured');
    }

    const res = await fetch(config.url, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${config.token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(command),
      cache: 'no-store',
    });

    if (!res.ok) {
      throw new Error(`Redis REST request failed with status ${res.status}`);
    }

    const data = (await res.json()) as { result?: R; error?: string };
    if (data.error) {
      throw new Error(data.error);
    }
    return data.result as R;
  }

  private async readFromRedis(): Promise<T[]> {
    const raw = await this.redisCommand<string | null>(['GET', this.keyName]);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as T[]) : [];
  }

  private async writeToRedis(items: T[]): Promise<void> {
    await this.redisCommand<string>(['SET', this.keyName, JSON.stringify(items)]);
  }

  private async readFromFile(filePath: string): Promise<T[]> {
    try {
      const raw = await fs.readFile(filePath, 'utf8');
      if (!raw.trim()) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? (parsed as T[]) : [];
    } catch (err) {
      if ((err as NodeJS.ErrnoException).code === 'ENOENT') {
        return [];
      }
      throw err;
    }
  }

  private async writeToFile(filePath: string, items: T[]): Promise<void> {
    await fs.mkdir(path.dirname(filePath), { recursive: true });
    const tempFile = `${filePath}.${randomUUID()}.tmp`;
    await fs.writeFile(tempFile, JSON.stringify(items, null, 2), 'utf8');
    await fs.rename(tempFile, filePath);
  }

  private async readUnsafe(): Promise<T[]> {
    if (getRedisConfig()) {
      return this.readFromRedis();
    }
    return this.readFromFile(this.activeFilePath);
  }

  private async writeUnsafe(items: T[]): Promise<void> {
    if (getRedisConfig()) {
      await this.writeToRedis(items);
      return;
    }

    try {
      await this.writeToFile(this.activeFilePath, items);
    } catch (err) {
      if (!this.useTmpFallback && isReadOnlyFsError(err)) {
        this.useTmpFallback = true;
        await this.writeToFile(this.tmpFilePath, items);
        return;
      }
      throw err;
    }
  }

  readAll(): Promise<T[]> {
    return this.withLock(() => this.readUnsafe());
  }

  mutate<R>(
    fn: (items: T[]) => Promise<{ items: T[]; result: R; changed: boolean }> | { items: T[]; result: R; changed: boolean }
  ): Promise<R> {
    return this.withLock(async () => {
      const current = await this.readUnsafe();
      const { items, result, changed } = await fn(current);
      if (changed) {
        await this.writeUnsafe(items);
      }
      return result;
    });
  }
}
