import { Redis } from '@upstash/redis';
import { config } from 'dotenv';
import { readFile } from 'node:fs/promises';
import path from 'node:path';

interface CreatorLead {
  id: string;
  username: string;
  platform: string;
  email: string;
  phone: string;
  createdAt: string;
}

interface AdminUserRecord {
  id: string;
  name: string;
  username: string;
  passwordHash: string;
  passwordSalt: string;
  createdAt: string;
}

config({ path: ['.env.local', '.env'], quiet: true });

const url = process.env.UPSTASH_REDIS_REST_URL ?? process.env.KV_REST_API_URL;
const token = process.env.UPSTASH_REDIS_REST_TOKEN ?? process.env.KV_REST_API_TOKEN;

if (!url || !token) {
  throw new Error('Upstash Redis is not configured. Pull the Vercel environment variables before running this migration.');
}

const storagePrefix = process.env.SANZIQ_STORAGE_PREFIX?.trim() || 'sanziq';
const creatorLeadsKey = `${storagePrefix}:creator-leads`;
const adminUsersKey = `${storagePrefix}:admin-users`;
const redis = new Redis({ url, token });

async function readLocalArray<T>(filename: string): Promise<T[]> {
  try {
    const contents = await readFile(path.join(process.cwd(), 'data', filename), 'utf8');
    const value: unknown = JSON.parse(contents);
    return Array.isArray(value) ? value as T[] : [];
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return [];
    throw error;
  }
}

const localLeads = await readLocalArray<CreatorLead>('creator-leads.json');
const remoteLeads = await redis.lrange<CreatorLead>(creatorLeadsKey, 0, -1);
const leadsById = new Map(remoteLeads.map((lead) => [lead.id, lead]));
for (const lead of localLeads) leadsById.set(lead.id, lead);
const mergedLeads = [...leadsById.values()].sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));

const localUsers = await readLocalArray<AdminUserRecord>('admin-users.json');
const remoteUsers = await redis.get<AdminUserRecord[]>(adminUsersKey) ?? [];
const usersByUsername = new Map(localUsers.map((user) => [user.username.toLowerCase(), user]));
for (const user of remoteUsers) usersByUsername.set(user.username.toLowerCase(), user);
const mergedUsers = [...usersByUsername.values()];

const transaction = redis.multi();
transaction.del(creatorLeadsKey);
if (mergedLeads.length > 0) transaction.rpush(creatorLeadsKey, ...mergedLeads);
transaction.set(adminUsersKey, mergedUsers);
await transaction.exec();

console.log(`Migrated ${localLeads.length} local creator requests; Redis now contains ${mergedLeads.length}.`);
console.log(`Migrated ${localUsers.length} local admin users; Redis now contains ${mergedUsers.length}.`);
