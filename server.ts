import 'dotenv/config';
import express from 'express';
import { createHmac, randomBytes, randomUUID, scrypt, timingSafeEqual } from 'node:crypto';
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Resend } from 'resend';
import { creatorLeadEmail } from './emails/creatorLead';
import { creatorThankYouEmail } from './emails/creatorThankYou';

const app = express();
const port = Number(process.env.PORT ?? 3000);
const projectRoot = path.dirname(fileURLToPath(import.meta.url));
const isVercel = process.env.VERCEL === '1';
const isProduction = process.env.NODE_ENV === 'production' || process.argv.includes('--production');
const allowedPlatforms = new Set(['instagram', 'tiktok', 'youtube', 'snapchat']);
const requestHistory = new Map<string, number[]>();
const loginHistory = new Map<string, number[]>();
const leadsFile = path.join(projectRoot, 'data', 'creator-leads.json');
const adminUsersFile = path.join(projectRoot, 'data', 'admin-users.json');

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

interface AdminUserSummary {
  id: string;
  name: string;
  username: string;
  role: 'Owner' | 'Administrator';
  source: 'environment' | 'managed';
  createdAt: string | null;
  isCurrent: boolean;
  canDelete: boolean;
}

const parseCookies = (request: express.Request) => Object.fromEntries((request.headers.cookie ?? '').split(';').filter(Boolean).map((item) => {
  const [key, ...value] = item.trim().split('=');
  return [key, decodeURIComponent(value.join('='))];
}));

const hasMatchingValue = (provided: string, expected: string) => {
  const providedBuffer = Buffer.from(provided);
  const expectedBuffer = Buffer.from(expected);
  return providedBuffer.length === expectedBuffer.length && timingSafeEqual(providedBuffer, expectedBuffer);
};

const signSession = (username: string) => {
  const secret = process.env.ADMIN_SESSION_SECRET;
  if (!secret) return null;
  const payload = Buffer.from(JSON.stringify({ username, expiresAt: Date.now() + 8 * 60 * 60_000 })).toString('base64url');
  const signature = createHmac('sha256', secret).update(payload).digest('base64url');
  return `${payload}.${signature}`;
};

const getAdminSession = (request: express.Request) => {
  const secret = process.env.ADMIN_SESSION_SECRET;
  const token = parseCookies(request).sanziq_admin;
  if (!secret || !token) return null;
  const [payload, signature] = token.split('.');
  if (!payload || !signature) return null;
  const expectedSignature = createHmac('sha256', secret).update(payload).digest('base64url');
  if (!hasMatchingValue(signature, expectedSignature)) return null;
  try {
    const session = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as { username?: string; expiresAt?: number };
    return typeof session.username === 'string' && typeof session.expiresAt === 'number' && session.expiresAt > Date.now() ? session : null;
  } catch { return null; }
};

const isActiveAdminUsername = async (username: string) => {
  if (process.env.ADMIN_USERNAME === username) return true;
  return (await readAdminUsers()).some((user) => user.username === username);
};

const requireAdmin = async (request: express.Request, response: express.Response) => {
  const session = getAdminSession(request);
  if (!session) { response.status(401).json({ error: 'Please sign in to continue.' }); return null; }
  try {
    if (await isActiveAdminUsername(session.username)) return session;
  } catch {
    response.status(500).json({ error: 'We could not verify your workspace access.' });
    return null;
  }
  response.status(401).json({ error: 'Your workspace access is no longer active.' });
  return null;
};

async function readLeads(): Promise<CreatorLead[]> {
  try {
    const contents = await readFile(leadsFile, 'utf8');
    const leads = JSON.parse(contents);
    return Array.isArray(leads) ? leads : [];
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return [];
    throw error;
  }
}

async function saveLead(lead: CreatorLead) {
  await mkdir(path.dirname(leadsFile), { recursive: true });
  const leads = await readLeads();
  leads.unshift(lead);
  const temporaryFile = `${leadsFile}.${randomUUID()}.tmp`;
  await writeFile(temporaryFile, JSON.stringify(leads, null, 2), 'utf8');
  await rename(temporaryFile, leadsFile);
}

async function readAdminUsers(): Promise<AdminUserRecord[]> {
  try {
    const contents = await readFile(adminUsersFile, 'utf8');
    const users = JSON.parse(contents);
    return Array.isArray(users) ? users : [];
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return [];
    throw error;
  }
}

async function writeAdminUsers(users: AdminUserRecord[]) {
  await mkdir(path.dirname(adminUsersFile), { recursive: true });
  const temporaryFile = `${adminUsersFile}.${randomUUID()}.tmp`;
  await writeFile(temporaryFile, JSON.stringify(users, null, 2), { encoding: 'utf8', mode: 0o600 });
  await rename(temporaryFile, adminUsersFile);
}

const derivePasswordKey = (password: string, salt: string) => new Promise<Buffer>((resolve, reject) => {
  scrypt(password, salt, 64, (error, derivedKey) => {
    if (error) reject(error);
    else resolve(derivedKey);
  });
});

const verifyAdminPassword = async (password: string, user: AdminUserRecord) => {
  const candidate = await derivePasswordKey(password, user.passwordSalt);
  const expected = Buffer.from(user.passwordHash, 'hex');
  return candidate.length === expected.length && timingSafeEqual(candidate, expected);
};

const summarizeAdminUsers = (users: AdminUserRecord[], currentUsername: string): AdminUserSummary[] => {
  const ownerUsername = process.env.ADMIN_USERNAME ?? 'Workspace owner';
  return [
    {
      id: 'environment-owner',
      name: 'Workspace owner',
      username: ownerUsername,
      role: 'Owner',
      source: 'environment',
      createdAt: null,
      isCurrent: ownerUsername === currentUsername,
      canDelete: false,
    },
    ...users.map((user) => ({
      id: user.id,
      name: user.name,
      username: user.username,
      role: 'Administrator' as const,
      source: 'managed' as const,
      createdAt: user.createdAt,
      isCurrent: user.username === currentUsername,
      canDelete: user.username !== currentUsername,
    })),
  ];
};

app.use(express.json({ limit: '8kb' }));

app.get('/api/admin/session', async (request, response) => {
  const session = getAdminSession(request);
  if (!session) return response.json({ authenticated: false, username: null });
  try {
    const authenticated = await isActiveAdminUsername(session.username);
    return response.json({ authenticated, username: authenticated ? session.username : null });
  } catch {
    return response.status(500).json({ error: 'We could not verify your workspace access.' });
  }
});

app.post('/api/admin/login', async (request, response) => {
  const ip = request.ip ?? 'unknown';
  const now = Date.now();
  const attempts = (loginHistory.get(ip) ?? []).filter((time) => now - time < 15 * 60_000);
  if (attempts.length >= 8) return response.status(429).json({ error: 'Too many attempts. Please wait 15 minutes and try again.' });
  attempts.push(now);
  loginHistory.set(ip, attempts);

  const { username, password } = request.body ?? {};
  const configuredUsername = process.env.ADMIN_USERNAME;
  const configuredPassword = process.env.ADMIN_PASSWORD;
  if (!configuredUsername || !configuredPassword || !process.env.ADMIN_SESSION_SECRET) return response.status(503).json({ error: 'Admin access is not configured yet.' });
  if (typeof username !== 'string' || typeof password !== 'string') {
    return response.status(401).json({ error: 'Incorrect username or password.' });
  }

  let authenticatedUsername: string | null = null;
  if (hasMatchingValue(username, configuredUsername) && hasMatchingValue(password, configuredPassword)) {
    authenticatedUsername = configuredUsername;
  } else {
    try {
      const managedUser = (await readAdminUsers()).find((user) => user.username.toLowerCase() === username.toLowerCase());
      if (managedUser && await verifyAdminPassword(password, managedUser)) authenticatedUsername = managedUser.username;
    } catch (error) {
      console.error('Managed admin authentication failed:', error instanceof Error ? error.name : 'UnknownError');
      return response.status(500).json({ error: 'We could not sign you in. Please try again.' });
    }
  }

  if (!authenticatedUsername) return response.status(401).json({ error: 'Incorrect username or password.' });
  const token = signSession(authenticatedUsername);
  if (!token) return response.status(503).json({ error: 'Admin access is not configured yet.' });
  loginHistory.delete(ip);
  response.setHeader('Set-Cookie', `sanziq_admin=${encodeURIComponent(token)}; HttpOnly; Path=/; Max-Age=28800; SameSite=Lax${isProduction ? '; Secure' : ''}`);
  return response.status(200).json({ ok: true, username: authenticatedUsername });
});

app.post('/api/admin/logout', (_request, response) => {
  response.setHeader('Set-Cookie', 'sanziq_admin=; HttpOnly; Path=/; Max-Age=0; SameSite=Lax');
  response.status(204).end();
});

app.get('/api/admin/leads', async (request, response) => {
  if (!await requireAdmin(request, response)) return;
  try { response.json({ leads: await readLeads() }); }
  catch { response.status(500).json({ error: 'We could not load creator requests.' }); }
});

app.get('/api/admin/users', async (request, response) => {
  const session = await requireAdmin(request, response);
  if (!session) return;
  try { response.json({ users: summarizeAdminUsers(await readAdminUsers(), session.username) }); }
  catch { response.status(500).json({ error: 'We could not load workspace users.' }); }
});

app.post('/api/admin/users', async (request, response) => {
  const session = await requireAdmin(request, response);
  if (!session) return;

  const name = typeof request.body?.name === 'string' ? request.body.name.trim() : '';
  const username = typeof request.body?.username === 'string' ? request.body.username.trim() : '';
  const password = typeof request.body?.password === 'string' ? request.body.password : '';
  if (name.length < 2 || name.length > 60 || !/^[a-zA-Z0-9._-]{3,32}$/.test(username) || password.length < 10 || password.length > 128) {
    return response.status(400).json({ error: 'Enter a name, a valid username, and a password of at least 10 characters.' });
  }

  try {
    const users = await readAdminUsers();
    const usernameTaken = process.env.ADMIN_USERNAME?.toLowerCase() === username.toLowerCase()
      || users.some((user) => user.username.toLowerCase() === username.toLowerCase());
    if (usernameTaken) return response.status(409).json({ error: 'That username is already in use.' });

    const passwordSalt = randomBytes(16).toString('hex');
    const passwordHash = (await derivePasswordKey(password, passwordSalt)).toString('hex');
    const nextUser: AdminUserRecord = {
      id: randomUUID(),
      name,
      username,
      passwordHash,
      passwordSalt,
      createdAt: new Date().toISOString(),
    };
    users.push(nextUser);
    await writeAdminUsers(users);
    return response.status(201).json({ users: summarizeAdminUsers(users, session.username) });
  } catch (error) {
    console.error('Admin user could not be created:', error instanceof Error ? error.name : 'UnknownError');
    return response.status(500).json({ error: 'We could not add this user. Please try again.' });
  }
});

const deleteAdminUser = async (request: express.Request, response: express.Response) => {
  const session = await requireAdmin(request, response);
  if (!session) return;

  try {
    const users = await readAdminUsers();
    const requestedId = request.params.id ?? (typeof request.query.id === 'string' ? request.query.id : '');
    const user = users.find((candidate) => candidate.id === requestedId);
    if (!user) return response.status(404).json({ error: 'User not found.' });
    if (user.username === session.username) return response.status(400).json({ error: 'You cannot remove your own account.' });
    const remainingUsers = users.filter((candidate) => candidate.id !== user.id);
    await writeAdminUsers(remainingUsers);
    return response.json({ users: summarizeAdminUsers(remainingUsers, session.username) });
  } catch (error) {
    console.error('Admin user could not be removed:', error instanceof Error ? error.name : 'UnknownError');
    return response.status(500).json({ error: 'We could not remove this user. Please try again.' });
  }
};

app.delete('/api/admin/users', deleteAdminUser);
app.delete('/api/admin/users/:id', deleteAdminUser);

app.post('/api/creator-lead', async (request, response) => {
  const ip = request.ip ?? 'unknown';
  const now = Date.now();
  const recentRequests = (requestHistory.get(ip) ?? []).filter((time) => now - time < 15 * 60_000);
  if (recentRequests.length >= 5) return response.status(429).json({ error: 'Please wait a few minutes before trying again.' });
  recentRequests.push(now);
  requestHistory.set(ip, recentRequests);

  const { username, platform, email, phone } = request.body ?? {};
  const validUsername = typeof username === 'string' && /^[a-zA-Z0-9._-]{1,30}$/.test(username);
  const validEmail = typeof email === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  const validPhone = typeof phone === 'string' && /^\+[1-9]\d{6,14}$/.test(phone);
  if (!validUsername || !allowedPlatforms.has(platform) || !validEmail || !validPhone) {
    return response.status(400).json({ error: 'Please check the submitted details and try again.' });
  }

  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.RESEND_FROM_EMAIL;
  const adminEmail = process.env.ADMIN_EMAIL;
  if (!apiKey || !from || !adminEmail) {
    console.error('Email delivery is not configured. Set RESEND_API_KEY, RESEND_FROM_EMAIL, and ADMIN_EMAIL.');
    return response.status(503).json({ error: 'Results delivery is temporarily unavailable. Please try again later.' });
  }

  try {
    const resend = new Resend(apiKey);
    const lead: CreatorLead = { id: randomUUID(), username, platform, email, phone, createdAt: new Date().toISOString() };
    const { error } = await resend.batch.send([
      {
        from,
        to: [adminEmail],
        replyTo: email,
        subject: `New SANZIQ profile request — @${username}`,
        html: creatorLeadEmail({ username, platform, email, phone }),
        text: ['A creator requested a SANZIQ profile analysis.', '', `Profile: @${username}`, `Platform: ${platform}`, `Email: ${email}`, `Phone: ${phone}`].join('\n'),
      },
      {
        from,
        to: [email],
        replyTo: adminEmail,
        subject: 'We received your SANZIQ profile request',
        html: creatorThankYouEmail({ username, platform }),
        text: `Thanks, @${username}. We received your ${platform} profile analysis request and will contact you directly when your tailored product concepts are ready.`,
      },
    ]);
    if (error) {
      console.error('Resend rejected creator lead:', error.name, error.message);
      return response.status(502).json({ error: 'We could not send your details. Please try again.' });
    }
    try { await saveLead(lead); }
    catch (storageError) { console.error('Creator lead could not be saved for admin:', storageError instanceof Error ? storageError.name : 'UnknownError'); }
    return response.status(201).json({ ok: true });
  } catch (error) {
    console.error('Creator lead delivery failed:', error instanceof Error ? error.name : 'UnknownError');
    return response.status(500).json({ error: 'We could not send your details. Please try again.' });
  }
});

if (!isVercel) {
  if (isProduction) {
    app.use(express.static(path.join(projectRoot, 'dist')));
    app.get('*', (_request, response) => response.sendFile(path.join(projectRoot, 'dist', 'index.html')));
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({ root: projectRoot, server: { middlewareMode: true, hmr: false }, appType: 'spa' });
    app.use(vite.middlewares);
  }

  app.listen(port, '0.0.0.0', () => console.log(`SANZIQ is running on port ${port}`));
}

export default app;
