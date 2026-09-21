import { randomUUID } from 'node:crypto';
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { Resend } from 'resend';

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
  constructor(message = 'Creator request history is unavailable because Resend is not configured.') {
    super(message);
    this.name = 'StorageConfigurationError';
  }
}

const dataDirectory = path.join(process.cwd(), 'data');
const leadsFile = path.join(dataDirectory, 'creator-leads.json');
const adminUsersFile = path.join(dataDirectory, 'admin-users.json');
const isVercelRuntime = Boolean(process.env.VERCEL || process.env.VERCEL_ENV);
const creatorLeadSubject = 'New SANZIQ profile request';

export const canManageAdminUsers = () => !isVercelRuntime;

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

const getEmailField = (text: string, label: string) => {
  const prefix = `${label}:`;
  const line = text.split(/\r?\n/).find((candidate) => candidate.startsWith(prefix));
  return line?.slice(prefix.length).trim() ?? '';
};

async function readCreatorLeadsFromResend(): Promise<CreatorLead[]> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) throw new StorageConfigurationError();

  const resend = new Resend(apiKey);
  const { data: list, error: listError } = await resend.emails.list({ limit: 100 });
  if (listError || !list) throw new Error(listError?.message ?? 'Resend did not return email history.');

  const notifications = list.data.filter((email) => email.subject.startsWith(creatorLeadSubject));
  const leads: CreatorLead[] = [];

  for (let index = 0; index < notifications.length; index += 10) {
    const batch = notifications.slice(index, index + 10);
    const parsed = await Promise.all(batch.map(async (summary): Promise<CreatorLead | null> => {
      const { data: email, error } = await resend.emails.get(summary.id);
      if (error || !email?.text) {
        console.warn('Creator request email could not be read from Resend:', summary.id);
        return null;
      }

      const username = getEmailField(email.text, 'Profile').replace(/^@/, '');
      const platform = getEmailField(email.text, 'Platform').toLowerCase();
      const contactEmail = getEmailField(email.text, 'Email');
      const phone = getEmailField(email.text, 'Phone');
      if (!username || !platform || !contactEmail || !phone) return null;

      return {
        id: email.id,
        username,
        platform,
        email: contactEmail,
        phone,
        createdAt: email.created_at,
      };
    }));
    leads.push(...parsed.filter((lead): lead is CreatorLead => lead !== null));
  }

  return leads.sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
}

export async function readCreatorLeads(): Promise<CreatorLead[]> {
  if (isVercelRuntime) return readCreatorLeadsFromResend();
  return readJsonArray<CreatorLead>(leadsFile);
}

export async function saveCreatorLead(lead: CreatorLead) {
  if (isVercelRuntime) return;

  const leads = await readCreatorLeads();
  leads.unshift(lead);
  await writeJsonArray(leadsFile, leads);
}

export async function readAdminUsers(): Promise<AdminUserRecord[]> {
  if (isVercelRuntime) return [];
  return readJsonArray<AdminUserRecord>(adminUsersFile);
}

export async function writeAdminUsers(users: AdminUserRecord[]) {
  if (isVercelRuntime) throw new StorageConfigurationError('Managed users are read-only until a database is connected.');
  await writeJsonArray(adminUsersFile, users, true);
}
