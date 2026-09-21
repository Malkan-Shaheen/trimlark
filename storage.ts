import { Redis } from '@upstash/redis';
import { randomUUID } from 'node:crypto';
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import path from 'node:path';

export interface CreatorLead {
  id: string;
  username: string;
  platform: string;
  email: string;
  phone: string;
  createdAt: string;
}

export interface AdminUserRecord {
  id: string;
  name: string;
  username: string;
  passwordHash: string;
  passwordSalt: string;
  createdAt: string;
}

export class StorageConfigurationError extends Error {
  constructor() {
    super('Production storage is not configured. Connect Upstash Redis and redeploy.');
    this.name = 'StorageConfigurationError';
  }
}

const storagePrefix = process.env.SANZIQ_STORAGE_PREFIX?.trim() || 'sanziq';
const creatorLeadsKey = `${storagePrefix}:creator-leads`;
const adminUsersKey = `${storagePrefix}:admin-users`;
const dataDirectory = path.join(process.cwd(), 'data');
const leadsFile = path.join(dataDirectory, 'creator-leads.json');
const adminUsersFile = path.join(dataDirectory, 'admin-users.json');
const isVercelRuntime = Boolean(process.env.VERCEL || process.env.VERCEL_ENV);

let redisClient: Redis | null | undefined;

function getRedis() {
  if (redisClient !== undefined) return redisClient;

  const url = process.env.UPSTASH_REDIS_REST_URL ?? process.env.KV_REST_API_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN ?? process.env.KV_REST_API_TOKEN;

  if (!url && !token) {
    if (isVercelRuntime) throw new StorageConfigurationError();
    redisClient = null;
    return redisClient;
  }

  if (!url || !token) throw new StorageConfigurationError();
  redisClient = new Redis({ url, token });
  return redisClient;
}

async function readJsonArray<T>(file: string): Promise<T[]> {
  try {
    const contents = await readFile(file, 'utf8');
    const value: unknown = JSON.parse(contents);
    return Array.isArray(value) ? value as T[] : [];
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return [];
    throw error;
  }
}

async function writeJsonArray<T>(file: string, value: T[], privateFile = false) {
  await mkdir(path.dirname(file), { recursive: true });
  const temporaryFile = `${file}.${randomUUID()}.tmp`;
  await writeFile(temporaryFile, JSON.stringify(value, null, 2), privateFile
    ? { encoding: 'utf8', mode: 0o600 }
    : 'utf8');
  await rename(temporaryFile, file);
}

export async function readCreatorLeads(): Promise<CreatorLead[]> {
  const redis = getRedis();
  if (redis) return redis.lrange<CreatorLead>(creatorLeadsKey, 0, -1);
  return readJsonArray<CreatorLead>(leadsFile);
}

export async function saveCreatorLead(lead: CreatorLead) {
  const redis = getRedis();
  if (redis) {
    const transaction = redis.multi();
    transaction.lpush(creatorLeadsKey, lead);
    transaction.ltrim(creatorLeadsKey, 0, 999);
    await transaction.exec();
    return;
  }

  const leads = await readCreatorLeads();
  leads.unshift(lead);
  await writeJsonArray(leadsFile, leads);
}

export async function readAdminUsers(): Promise<AdminUserRecord[]> {
  const redis = getRedis();
  if (redis) return await redis.get<AdminUserRecord[]>(adminUsersKey) ?? [];
  return readJsonArray<AdminUserRecord>(adminUsersFile);
}

export async function writeAdminUsers(users: AdminUserRecord[]) {
  const redis = getRedis();
  if (redis) {
    await redis.set(adminUsersKey, users);
    return;
  }
  await writeJsonArray(adminUsersFile, users, true);
}
