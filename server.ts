import 'dotenv/config';
import express from 'express';
import { createHmac, randomUUID, timingSafeEqual } from 'node:crypto';
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Resend } from 'resend';
import { createServer as createViteServer } from 'vite';
import { creatorLeadEmail } from './emails/creatorLead';
import { creatorThankYouEmail } from './emails/creatorThankYou';

const app = express();
const port = Number(process.env.PORT ?? 3000);
const projectRoot = path.dirname(fileURLToPath(import.meta.url));
const isProduction = process.env.NODE_ENV === 'production' || process.argv.includes('--production');
const allowedPlatforms = new Set(['instagram', 'tiktok', 'youtube', 'snapchat']);
const requestHistory = new Map<string, number[]>();
const loginHistory = new Map<string, number[]>();
const leadsFile = path.join(projectRoot, 'data', 'creator-leads.json');

interface CreatorLead {
  id: string;
  username: string;
  platform: string;
  email: string;
  phone: string;
  createdAt: string;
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

const requireAdmin = (request: express.Request, response: express.Response) => {
  const session = getAdminSession(request);
  if (!session) { response.status(401).json({ error: 'Please sign in to continue.' }); return null; }
  return session;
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

app.use(express.json({ limit: '8kb' }));

app.get('/api/admin/session', (request, response) => {
  const session = getAdminSession(request);
  response.json({ authenticated: Boolean(session), username: session?.username ?? null });
});

app.post('/api/admin/login', (request, response) => {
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
  if (typeof username !== 'string' || typeof password !== 'string' || !hasMatchingValue(username, configuredUsername) || !hasMatchingValue(password, configuredPassword)) {
    return response.status(401).json({ error: 'Incorrect username or password.' });
  }
  const token = signSession(configuredUsername);
  if (!token) return response.status(503).json({ error: 'Admin access is not configured yet.' });
  loginHistory.delete(ip);
  response.setHeader('Set-Cookie', `sanziq_admin=${encodeURIComponent(token)}; HttpOnly; Path=/; Max-Age=28800; SameSite=Lax${isProduction ? '; Secure' : ''}`);
  return response.status(200).json({ ok: true, username: configuredUsername });
});

app.post('/api/admin/logout', (_request, response) => {
  response.setHeader('Set-Cookie', 'sanziq_admin=; HttpOnly; Path=/; Max-Age=0; SameSite=Lax');
  response.status(204).end();
});

app.get('/api/admin/leads', async (request, response) => {
  if (!requireAdmin(request, response)) return;
  try { response.json({ leads: await readLeads() }); }
  catch { response.status(500).json({ error: 'We could not load creator requests.' }); }
});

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

if (isProduction) {
  app.use(express.static(path.join(projectRoot, 'dist')));
  app.get('*', (_request, response) => response.sendFile(path.join(projectRoot, 'dist', 'index.html')));
} else {
  const vite = await createViteServer({ root: projectRoot, server: { middlewareMode: true, hmr: false }, appType: 'spa' });
  app.use(vite.middlewares);
}

app.listen(port, '0.0.0.0', () => console.log(`SANZIQ is running on port ${port}`));
