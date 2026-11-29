import { randomBytes, randomUUID, scryptSync, timingSafeEqual } from 'crypto';
import { JsonFileStore } from './jsonFileStore';
import type { SessionUser } from './session';

type StoredUser = {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  createdAt: string;
};

const userStore = new JsonFileStore<StoredUser>('users.json');

export class DuplicateEmailError extends Error {
  constructor() {
    super('An account with this email already exists');
    this.name = 'DuplicateEmailError';
  }
}

function hashPassword(password: string): string {
  const salt = randomBytes(16).toString('hex');
  const hash = scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

function verifyPassword(password: string, storedHash: string): boolean {
  const [salt, keyHex] = storedHash.split(':');
  if (!salt || !keyHex) return false;
  const keyBuffer = Buffer.from(keyHex, 'hex');
  const derived = scryptSync(password, salt, 64);
  if (keyBuffer.length !== derived.length) return false;
  return timingSafeEqual(keyBuffer, derived);
}

function toPublicUser(user: StoredUser): SessionUser {
  return { id: user.id, name: user.name, email: user.email };
}

export async function createUser(input: {
  name: string;
  email: string;
  password: string;
}): Promise<SessionUser> {
  const normalizedEmail = input.email.trim().toLowerCase();
  const cleanName = input.name.trim();

  return userStore.mutate((users) => {
    if (users.some((u) => u.email === normalizedEmail)) {
      throw new DuplicateEmailError();
    }

    const user: StoredUser = {
      id: randomUUID(),
      name: cleanName,
      email: normalizedEmail,
      passwordHash: hashPassword(input.password),
      createdAt: new Date().toISOString(),
    };

    return {
      items: [...users, user],
      result: toPublicUser(user),
      changed: true,
    };
  });
}

export async function verifyUserCredentials(
  email: string,
  password: string
): Promise<SessionUser | null> {
  const normalizedEmail = email.trim().toLowerCase();
  const users = await userStore.readAll();
  const user = users.find((u) => u.email === normalizedEmail);
  if (!user) return null;
  if (!verifyPassword(password, user.passwordHash)) return null;
  return toPublicUser(user);
}
