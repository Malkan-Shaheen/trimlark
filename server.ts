import 'dotenv/config';
import express from 'express';
import { createHmac, randomBytes, randomUUID, scrypt, timingSafeEqual } from 'node:crypto';
import { Resend } from 'resend';
import { adminInviteEmail } from './emails/adminInvite.js';
import { contactAdminEmail } from './emails/contactAdmin.js';
import { contactThankYouEmail } from './emails/contactThankYou.js';
import { creatorLeadEmail } from './emails/creatorLead.js';
import { creatorThankYouEmail } from './emails/creatorThankYou.js';
import {
  canManageAdminUsers,
  CREATOR_REQUEST_STATUSES,
  hasBlockingCreatorLeadForEmail,
  readAdminUsers,
  readCreatorLeads,
  readSupportInquiries,
  saveCreatorLead,
  saveSupportInquiry,
  StorageConfigurationError,
  updateCreatorLeadStatus,
  writeAdminUsers,
  type AdminUserRecord,
  type CreatorLead,
  type CreatorRequestStatus,
  type SupportInquiry,
} from './storage.js';

const app = express();
const useSecureCookies = process.env.NODE_ENV === 'production' || process.env.VERCEL === '1';
const allowedPlatforms = new Set(['instagram', 'tiktok', 'youtube', 'snapchat']);
const requestHistory = new Map<string, number[]>();
const contactRequestHistory = new Map<string, number[]>();
const loginHistory = new Map<string, number[]>();

interface AdminUserSummary {
  id: string;
  name: string;
  email: string | null;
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
  } catch (error) {
    response.status(error instanceof StorageConfigurationError ? 503 : 500).json({
      error: error instanceof StorageConfigurationError ? error.message : 'We could not verify your workspace access.',
    });
    return null;
  }
  response.status(401).json({ error: 'Your workspace access is no longer active.' });
  return null;
};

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
      email: process.env.ADMIN_EMAIL ?? null,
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
      email: user.email ?? null,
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
      return response.status(error instanceof StorageConfigurationError ? 503 : 500).json({
        error: error instanceof StorageConfigurationError ? error.message : 'We could not sign you in. Please try again.',
      });
    }
  }

  if (!authenticatedUsername) return response.status(401).json({ error: 'Incorrect username or password.' });
  const token = signSession(authenticatedUsername);
  if (!token) return response.status(503).json({ error: 'Admin access is not configured yet.' });
  loginHistory.delete(ip);
  response.setHeader('Set-Cookie', `sanziq_admin=${encodeURIComponent(token)}; HttpOnly; Path=/; Max-Age=28800; SameSite=Lax${useSecureCookies ? '; Secure' : ''}`);
  return response.status(200).json({ ok: true, username: authenticatedUsername });
});

app.post('/api/admin/logout', (_request, response) => {
  response.setHeader('Set-Cookie', 'sanziq_admin=; HttpOnly; Path=/; Max-Age=0; SameSite=Lax');
  response.status(204).end();
});

app.get('/api/admin/leads', async (request, response) => {
  if (!await requireAdmin(request, response)) return;
  try { response.json({ leads: await readCreatorLeads() }); }
  catch (error) {
    response.status(error instanceof StorageConfigurationError ? 503 : 500).json({
      error: error instanceof StorageConfigurationError ? error.message : 'We could not load creator requests.',
    });
  }
});

app.patch('/api/admin/leads', async (request, response) => {
  if (!await requireAdmin(request, response)) return;
  const id = typeof request.body?.id === 'string' ? request.body.id : '';
  const status = typeof request.body?.status === 'string' ? request.body.status as CreatorRequestStatus : '';
  if (!id || !CREATOR_REQUEST_STATUSES.includes(status as CreatorRequestStatus)) {
    return response.status(400).json({ error: 'Choose a valid creator request status.' });
  }
  try {
    const lead = await updateCreatorLeadStatus(id, status as CreatorRequestStatus);
    if (!lead) return response.status(404).json({ error: 'Creator request not found.' });
    return response.json({ lead });
  } catch (error) {
    return response.status(error instanceof StorageConfigurationError ? 503 : 500).json({
      error: error instanceof StorageConfigurationError ? error.message : 'We could not update this request.',
    });
  }
});

app.get('/api/admin/inquiries', async (request, response) => {
  if (!await requireAdmin(request, response)) return;
  try { return response.json({ inquiries: await readSupportInquiries() }); }
  catch (error) {
    return response.status(error instanceof StorageConfigurationError ? 503 : 500).json({
      error: error instanceof StorageConfigurationError ? error.message : 'We could not load support inquiries.',
    });
  }
});

app.get('/api/admin/users', async (request, response) => {
  const session = await requireAdmin(request, response);
  if (!session) return;
  try { response.json({ users: summarizeAdminUsers(await readAdminUsers(), session.username), canManage: canManageAdminUsers() }); }
  catch (error) {
    response.status(error instanceof StorageConfigurationError ? 503 : 500).json({
      error: error instanceof StorageConfigurationError ? error.message : 'We could not load workspace users.',
    });
  }
});

app.post('/api/admin/users', async (request, response) => {
  const session = await requireAdmin(request, response);
  if (!session) return;

  const name = typeof request.body?.name === 'string' ? request.body.name.trim() : '';
  const email = typeof request.body?.email === 'string' ? request.body.email.trim().toLowerCase() : '';
  const username = typeof request.body?.username === 'string' ? request.body.username.trim() : '';
  const password = typeof request.body?.password === 'string' ? request.body.password : '';
  const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length <= 254;
  if (name.length < 2 || name.length > 60 || !validEmail || !/^[a-zA-Z0-9._-]{3,32}$/.test(username) || password.length < 10 || password.length > 128) {
    return response.status(400).json({ error: 'Enter a name, email, valid username, and a temporary password of at least 10 characters.' });
  }

  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.RESEND_FROM_EMAIL;
  const adminEmail = process.env.ADMIN_EMAIL;
  if (!apiKey || !from || !adminEmail) return response.status(503).json({ error: 'Invitation email is not configured yet.' });

  let createdUserId: string | null = null;
  try {
    const users = await readAdminUsers();
    const usernameTaken = process.env.ADMIN_USERNAME?.toLowerCase() === username.toLowerCase()
      || users.some((user) => user.username.toLowerCase() === username.toLowerCase());
    if (usernameTaken) return response.status(409).json({ error: 'That username is already in use.' });
    if (users.some((user) => user.email?.toLowerCase() === email)) return response.status(409).json({ error: 'That email already has workspace access.' });

    const passwordSalt = randomBytes(16).toString('hex');
    const passwordHash = (await derivePasswordKey(password, passwordSalt)).toString('hex');
    const nextUser: AdminUserRecord = {
      id: randomUUID(),
      name,
      email,
      username,
      passwordHash,
      passwordSalt,
      createdAt: new Date().toISOString(),
    };
    users.push(nextUser);
    await writeAdminUsers(users);
    createdUserId = nextUser.id;
    const baseUrl = (process.env.PUBLIC_SITE_URL ?? `${request.protocol}://${request.get('host')}`).replace(/\/+$/, '');
    const resend = new Resend(apiKey);
    const { error: emailError } = await resend.emails.send({
      from,
      to: [email],
      replyTo: adminEmail,
      subject: 'Your SANZIQ administrator account',
      html: adminInviteEmail({ name, username, temporaryPassword: password, loginUrl: `${baseUrl}/admin/login` }),
      text: [`Hi ${name},`, '', 'Your SANZIQ administrator account is ready.', `Username: ${username}`, `Temporary password: ${password}`, `Sign in: ${baseUrl}/admin/login`, '', 'Keep these credentials private.'].join('\n'),
    });
    if (emailError) {
      await writeAdminUsers(users.filter((user) => user.id !== nextUser.id));
      return response.status(502).json({ error: 'The invitation email could not be sent, so the user was not added.' });
    }
    return response.status(201).json({ users: summarizeAdminUsers(users, session.username), invitedEmail: email });
  } catch (error) {
    if (createdUserId) {
      try {
        const users = await readAdminUsers();
        await writeAdminUsers(users.filter((user) => user.id !== createdUserId));
      } catch { /* Preserve the original invitation failure. */ }
    }
    console.error('Admin user could not be created:', error instanceof Error ? error.name : 'UnknownError');
    return response.status(error instanceof StorageConfigurationError ? 503 : 500).json({
      error: error instanceof StorageConfigurationError ? error.message : 'We could not add this user. Please try again.',
    });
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
    return response.status(error instanceof StorageConfigurationError ? 503 : 500).json({
      error: error instanceof StorageConfigurationError ? error.message : 'We could not remove this user. Please try again.',
    });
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

  const { username, platform, phone } = request.body ?? {};
  const email = typeof request.body?.email === 'string' ? request.body.email.trim().toLowerCase() : '';
  const validUsername = typeof username === 'string' && /^[a-zA-Z0-9._-]{1,30}$/.test(username);
  const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  const validPhone = typeof phone === 'string' && /^\+[1-9]\d{6,14}$/.test(phone);
  if (!validUsername || !allowedPlatforms.has(platform) || !validEmail || !validPhone) {
    return response.status(400).json({ error: 'Please check the submitted details and try again.' });
  }

  try {
    if (await hasBlockingCreatorLeadForEmail(email)) {
      return response.status(409).json({ error: 'You recently sent a request. Please wait until we contact you. This may take 2–4 working days.' });
    }
  } catch (error) {
    console.error('Open creator request lookup failed:', error instanceof Error ? error.name : 'UnknownError');
    return response.status(500).json({ error: 'We could not check this request. Please try again.' });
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
    const lead: CreatorLead = { id: randomUUID(), username, platform, email, phone, status: 'new', createdAt: new Date().toISOString() };
    await saveCreatorLead(lead);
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
    return response.status(201).json({ ok: true });
  } catch (error) {
    console.error('Creator lead delivery failed:', error instanceof Error ? error.name : 'UnknownError');
    return response.status(error instanceof StorageConfigurationError ? 503 : 500).json({
      error: error instanceof StorageConfigurationError ? error.message : 'We could not send your details. Please try again.',
    });
  }
});

app.post('/api/contact', async (request, response) => {
  const name = typeof request.body?.name === 'string' ? request.body.name.trim() : '';
  const email = typeof request.body?.email === 'string' ? request.body.email.trim() : '';
  const subject = typeof request.body?.subject === 'string' ? request.body.subject.trim() : '';
  const message = typeof request.body?.message === 'string' ? request.body.message.trim() : '';
  const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  if (name.length < 2 || name.length > 80 || !validEmail || email.length > 254
    || subject.length < 3 || subject.length > 120 || message.length < 10 || message.length > 4000) {
    return response.status(400).json({ error: 'Please check your name, email, subject, and message.' });
  }

  const ip = request.ip ?? 'unknown';
  const now = Date.now();
  const recentRequests = (contactRequestHistory.get(ip) ?? []).filter((time) => now - time < 15 * 60_000);
  if (recentRequests.length >= 5) return response.status(429).json({ error: 'Please wait a few minutes before sending another message.' });
  recentRequests.push(now);
  contactRequestHistory.set(ip, recentRequests);

  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.RESEND_FROM_EMAIL;
  const adminEmail = process.env.ADMIN_EMAIL;
  if (!apiKey || !from || !adminEmail) {
    console.error('Contact email delivery is not configured. Set RESEND_API_KEY, RESEND_FROM_EMAIL, and ADMIN_EMAIL.');
    return response.status(503).json({ error: 'Support messaging is temporarily unavailable. Please try again later.' });
  }

  try {
    const resend = new Resend(apiKey);
    const inquiry: SupportInquiry = { id: randomUUID(), name, email, subject, message, createdAt: new Date().toISOString() };
    await saveSupportInquiry(inquiry);
    const { error } = await resend.batch.send([
      {
        from,
        to: [adminEmail],
        replyTo: email,
        subject: 'New SANZIQ contact form entry',
        html: contactAdminEmail({ name, email, subject, message }),
        text: ['A new contact form entry was submitted.', '', `Name: ${name}`, `Email: ${email}`, `Subject: ${subject}`, '', 'Message:', message].join('\n'),
      },
      {
        from,
        to: [email],
        replyTo: adminEmail,
        subject: 'We received your SANZIQ support message',
        html: contactThankYouEmail({ name, subject }),
        text: `Thank you, ${name}. We received your message about "${subject}". A member of the SANZIQ team will review it and reply as soon as possible.`,
      },
    ]);

    if (error) {
      console.error('Resend rejected contact request:', error.name, error.message);
      return response.status(502).json({ error: 'We could not send your message. Please try again.' });
    }

    return response.status(201).json({ ok: true });
  } catch (error) {
    console.error('Contact request delivery failed:', error instanceof Error ? error.name : 'UnknownError');
    return response.status(500).json({ error: 'We could not send your message. Please try again.' });
  }
});

export default app;
