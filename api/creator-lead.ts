import type { Request, Response } from 'express';
import { randomUUID } from 'node:crypto';
import { Resend } from 'resend';
import { saveCreatorLead, StorageConfigurationError } from '../storage.js';

const allowedPlatforms = new Set(['instagram', 'tiktok', 'youtube', 'snapchat']);

const escapeHtml = (value: string) => value.replace(/[&<>'"]/g, (character) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;',
}[character] ?? character));

const displayPlatform = (platform: string) => platform.charAt(0).toUpperCase() + platform.slice(1);

// Kept inside this function because Vercel does not package our local /emails
// TypeScript modules into standalone API functions for this Vite deployment.
const adminEmailTemplate = ({ username, platform, email, phone }: { username: string; platform: string; email: string; phone: string }) => {
  const profileUrl = platform === 'instagram' ? `https://instagram.com/${encodeURIComponent(username)}` : null;
  return `<!doctype html><html lang="en"><body style="margin:0;padding:0;background:#f5f0e8;color:#1c2a33;font-family:Arial,Helvetica,sans-serif;"><table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="padding:36px 16px;background:#f5f0e8;"><tr><td align="center"><table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:620px;background:#fffdf9;border:1px solid #e6dccb;border-radius:20px;overflow:hidden;"><tr><td style="padding:28px 38px;background:#1d2b2a;color:#fffdf7;"><p style="margin:0;color:#e8bd61;font-size:11px;font-weight:bold;letter-spacing:2px;text-transform:uppercase;">New creator request</p><h1 style="margin:13px 0 0;font-family:Georgia,serif;font-size:36px;">SANZIQ<span style="color:#e8bd61;">.</span></h1></td></tr><tr><td style="padding:35px 38px 18px;"><p style="margin:0 0 8px;color:#9b701f;font-size:11px;font-weight:bold;letter-spacing:1.5px;text-transform:uppercase;">Profile analysis underway</p><h2 style="margin:0;color:#1c2a33;font-family:Georgia,serif;font-size:31px;line-height:1.15;">A creator is ready<br />for their next offer.</h2><p style="margin:19px 0 0;color:#5a696d;font-size:15px;line-height:1.7;">Their contact details and profile information are below. Reply directly to begin the conversation.</p></td></tr><tr><td style="padding:14px 38px 31px;"><table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border:1px solid #e8dece;border-radius:12px;background:#fcfaf6;"><tr><td colspan="2" style="padding:14px 18px;border-bottom:1px solid #e8dece;color:#967020;font-size:10px;font-weight:bold;letter-spacing:1.2px;text-transform:uppercase;">Creator details</td></tr><tr><td style="padding:15px 18px 7px;color:#7c8582;font-size:11px;font-weight:bold;text-transform:uppercase;">Profile</td><td style="padding:15px 18px 7px;color:#1c2a33;font-size:15px;font-weight:bold;text-align:right;">@${escapeHtml(username)}</td></tr><tr><td style="padding:7px 18px;color:#7c8582;font-size:11px;font-weight:bold;text-transform:uppercase;">Platform</td><td style="padding:7px 18px;color:#1c2a33;font-size:14px;text-align:right;">${escapeHtml(displayPlatform(platform))}</td></tr><tr><td style="padding:7px 18px;color:#7c8582;font-size:11px;font-weight:bold;text-transform:uppercase;">Email</td><td style="padding:7px 18px;color:#1c2a33;font-size:14px;text-align:right;"><a href="mailto:${escapeHtml(email)}" style="color:#9b701f;text-decoration:none;">${escapeHtml(email)}</a></td></tr><tr><td style="padding:7px 18px 16px;color:#7c8582;font-size:11px;font-weight:bold;text-transform:uppercase;">Phone</td><td style="padding:7px 18px 16px;color:#1c2a33;font-size:14px;text-align:right;"><a href="tel:${escapeHtml(phone)}" style="color:#9b701f;text-decoration:none;">${escapeHtml(phone)}</a></td></tr></table></td></tr><tr><td style="padding:0 38px 35px;">${profileUrl ? `<a href="${profileUrl}" style="display:inline-block;padding:13px 20px;border-radius:999px;background:#ad771d;color:#fffdf8;font-size:13px;font-weight:bold;text-decoration:none;">View Instagram profile &rarr;</a>` : '<span style="color:#73807b;font-size:12px;">Profile link is available from the creator handle above.</span>'}</td></tr><tr><td style="padding:19px 38px;background:#f6f0e5;border-top:1px solid #e8dece;color:#7b827d;font-size:11px;">Built for creators, by people who get it.</td></tr></table></td></tr></table></body></html>`;
};

const creatorEmailTemplate = ({ username, platform }: { username: string; platform: string }) => `<!doctype html><html lang="en"><body style="margin:0;padding:0;background:#f5f0e8;color:#1c2a33;font-family:Arial,Helvetica,sans-serif;"><table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="padding:36px 16px;background:#f5f0e8;"><tr><td align="center"><table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:620px;overflow:hidden;border:1px solid #e6dccb;border-radius:20px;background:#fffdf9;"><tr><td style="padding:26px 38px;background:#1d2b2a;color:#fffdf7;"><p style="margin:0;font-family:Georgia,serif;font-size:30px;font-weight:bold;">SANZIQ<span style="color:#e8bd61;">.</span></p></td></tr><tr><td align="center" style="padding:42px 38px 36px;"><div style="display:inline-block;width:68px;height:68px;border:5px solid #fff7e4;border-radius:50%;background:#c58b1d;color:#fffdf7;font-size:40px;font-weight:bold;line-height:68px;">&#10003;</div><p style="margin:26px 0 9px;color:#9b701f;font-size:10px;font-weight:bold;letter-spacing:1.5px;text-transform:uppercase;">Request received</p><h1 style="margin:0;color:#1c2a33;font-family:Georgia,serif;font-size:36px;line-height:1.1;">We&rsquo;re on it, @${escapeHtml(username)}.</h1><p style="max-width:470px;margin:21px auto 0;color:#52636a;font-size:15px;line-height:1.75;">Thank you for sharing your ${escapeHtml(displayPlatform(platform))} profile. Our team is now reviewing your content, expertise, audience, and market.</p><table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin-top:28px;border:1px solid #e8ddcd;border-radius:12px;background:#faf6ee;"><tr><td style="padding:18px 21px;text-align:left;"><p style="margin:0;color:#9b701f;font-size:10px;font-weight:bold;letter-spacing:1.2px;text-transform:uppercase;">What happens next</p><p style="margin:9px 0 0;color:#42545a;font-size:13px;line-height:1.65;">We&rsquo;ll develop tailored product concepts and contact you directly when they&rsquo;re ready to share.</p></td></tr></table></td></tr><tr><td style="padding:18px 38px;background:#f6f0e5;border-top:1px solid #e8dece;color:#78817c;font-size:11px;text-align:center;">Your expertise. Your audience. Your next offer.</td></tr></table></td></tr></table></body></html>`;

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
    await saveCreatorLead({ id: requestId, username, platform, email, phone, createdAt: new Date().toISOString() });
    console.info('[creator-lead] Creator request stored', { requestId });
    console.info('[creator-lead] Sending Resend batch', { requestId, platform });
    const resend = new Resend(apiKey);
    const { error } = await resend.batch.send([
      {
        from,
        to: [adminEmail],
        replyTo: email,
        subject: `New SANZIQ profile request — @${username}`,
        html: adminEmailTemplate({ username, platform, email, phone }),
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
        html: creatorEmailTemplate({ username, platform }),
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
    return response.status(error instanceof StorageConfigurationError ? 503 : 500).json({
      error: error instanceof StorageConfigurationError ? error.message : 'We could not send your details. Please try again.',
    });
  }
}
