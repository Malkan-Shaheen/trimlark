import type { Request, Response } from 'express';
import { randomUUID } from 'node:crypto';

const allowedPlatforms = new Set(['instagram', 'tiktok', 'youtube', 'snapchat']);

console.info('[creator-lead] Vercel function module loaded');

/**
 * Vercel serverless function for the creator form.
 *
 * Files in /api are deployed by Vercel as API routes, independently of the
 * static Vite build. This keeps the client request at /api/creator-lead.
 */
export default async function handler(request: Request, response: Response) {
  // Use Node's explicit import rather than the global Web Crypto object so
  // this also runs on Vercel Node runtimes where that global is unavailable.
  const requestId = randomUUID();
  console.info('[creator-lead] Request received', {
    requestId,
    method: request.method,
    url: request.url,
    contentType: request.headers['content-type'],
  });

  if (request.method !== 'POST') {
    console.warn('[creator-lead] Unsupported request method', { requestId, method: request.method });
    response.setHeader('Allow', 'POST');
    return response.status(405).json({ error: 'Method not allowed.' });
  }

  const { username, platform, email, phone } = request.body ?? {};
  const validUsername = typeof username === 'string' && /^[a-zA-Z0-9._-]{1,30}$/.test(username);
  const validEmail = typeof email === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  const validPhone = typeof phone === 'string' && /^\+[1-9]\d{6,14}$/.test(phone);

  if (!validUsername || !allowedPlatforms.has(platform) || !validEmail || !validPhone) {
    console.warn('[creator-lead] Validation failed', { requestId, validUsername, validPlatform: allowedPlatforms.has(platform), validEmail, validPhone });
    return response.status(400).json({ error: 'Please check the submitted details and try again.' });
  }

  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.RESEND_FROM_EMAIL;
  const adminEmail = process.env.ADMIN_EMAIL;

  if (!apiKey || !from || !adminEmail) {
    console.error('[creator-lead] Email delivery is not configured', { requestId, hasApiKey: Boolean(apiKey), hasFrom: Boolean(from), hasAdminEmail: Boolean(adminEmail) });
    return response.status(503).json({ error: 'Results delivery is temporarily unavailable. Please try again later.' });
  }

  try {
    console.info('[creator-lead] Sending Resend batch', { requestId, platform });
    // Load non-essential dependencies here. If Vercel cannot load one, the
    // error below is returned and recorded rather than crashing on startup.
    const [resendModule, leadTemplateModule, thankYouTemplateModule] = await Promise.all([
      import('resend'),
      import('../emails/creatorLead'),
      import('../emails/creatorThankYou'),
    ]);
    const { Resend } = resendModule;
    const { creatorLeadEmail } = leadTemplateModule;
    const { creatorThankYouEmail } = thankYouTemplateModule;
    const resend = new Resend(apiKey);
    const { error } = await resend.batch.send([
      {
        from,
        to: [adminEmail],
        replyTo: email,
        subject: `New SANZIQ profile request — @${username}`,
        html: creatorLeadEmail({ username, platform, email, phone }),
        text: [
          'A creator requested a SANZIQ profile analysis.',
          '',
          `Profile: @${username}`,
          `Platform: ${platform}`,
          `Email: ${email}`,
          `Phone: ${phone}`,
        ].join('\n'),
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
      console.error('[creator-lead] Resend rejected creator lead', { requestId, name: error.name, message: error.message });
      return response.status(502).json({ error: 'We could not send your details. Please try again.' });
    }

    console.info('[creator-lead] Creator request sent', { requestId });
    return response.status(201).json({ ok: true });
  } catch (error) {
    console.error('[creator-lead] Creator lead delivery failed', {
      requestId,
      name: error instanceof Error ? error.name : 'UnknownError',
      message: error instanceof Error ? error.message : undefined,
    });
    return response.status(500).json({ error: 'We could not send your details. Please try again.' });
  }
}
