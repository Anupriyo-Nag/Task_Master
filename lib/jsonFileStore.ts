import { randomUUID } from 'crypto';
import { promises as fs } from 'fs';
import path from 'path';

export class JsonFileStore<T> {
  private readonly filePath: string;
  private writeQueue: Promise<unknown> = Promise.resolve();

  constructor(filename: string) {
    this.filePath = path.join(process.cwd(), 'data', filename);
  }

  private withLock<R>(fn: () => Promise<R>): Promise<R> {
    const next = this.writeQueue.then(fn, fn);
    this.writeQueue = next.then(
      () => undefined,
      () => undefined
    );
    return next;
  }

  private async readUnsafe(): Promise<T[]> {
    try {
      const raw = await fs.readFile(this.filePath, 'utf8');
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

  private async writeUnsafe(items: T[]): Promise<void> {
    await fs.mkdir(path.dirname(this.filePath), { recursive: true });
    const tempFile = `${this.filePath}.${randomUUID()}.tmp`;
    await fs.writeFile(tempFile, JSON.stringify(items, null, 2), 'utf8');
    await fs.rename(tempFile, this.filePath);
  }

  readAll(): Promise<T[]> {
    return this.withLock(() => this.readUnsafe());
  }

  mutate<R>(fn: (items: T[]) => Promise<{ items: T[]; result: R; changed: boolean }> | { items: T[]; result: R; changed: boolean }): Promise<R> {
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
