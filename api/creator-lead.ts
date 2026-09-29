import type { Request, Response } from 'express';
import { randomUUID } from 'node:crypto';
import { Resend } from 'resend';
import { hasBlockingCreatorLeadForEmail } from '../storage.js';

const allowedPlatforms = new Set(['instagram', 'tiktok', 'youtube', 'snapchat']);

const escapeHtml = (value: string) => value.replace(/[&<>'"]/g, (character) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;',
}[character] ?? character));

const displayPlatform = (platform: string) => platform.charAt(0).toUpperCase() + platform.slice(1);

// These templates stay inside the API entry so Vercel packages them with this
// standalone Vite serverless function. The local Express server uses /emails.

const profileUrlFor = (platform: string, username: string) => {
  const handle = encodeURIComponent(username);
  const urls: Record<string, string> = {
    instagram: `https://instagram.com/${handle}`,
    tiktok: `https://www.tiktok.com/@${handle}`,
    youtube: `https://www.youtube.com/@${handle}`,
    snapchat: `https://www.snapchat.com/add/${handle}`,
  };
  return urls[platform] ?? null;
};

export const brandedAdminEmailTemplate = ({ username, platform, email, phone }: { username: string; platform: string; email: string; phone: string }) => {
  const profileUrl = profileUrlFor(platform, username);
  const safeUsername = escapeHtml(username);
  const safePlatform = escapeHtml(displayPlatform(platform));
  const safeEmail = escapeHtml(email);
  const safePhone = escapeHtml(phone);

  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8" /><meta name="viewport" content="width=device-width, initial-scale=1" /><meta name="color-scheme" content="light" />
<style>@media screen and (max-width:640px){.email-shell{padding:16px 10px!important}.email-card{border-radius:18px!important}.email-pad{padding-left:22px!important;padding-right:22px!important}.email-title{font-size:30px!important;letter-spacing:-.6px!important}.detail-value{font-size:13px!important}}</style></head>
<body style="margin:0;padding:0;background:#f7fcfc;color:#102325;font-family:'Sharp Sans','Avenir Next',Avenir,'Century Gothic',Futura,Arial,sans-serif;">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;">A new SANZIQ creator profile request is ready for review.</div>
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" bgcolor="#f7fcfc" style="background:#f7fcfc;"><tr><td class="email-shell" align="center" style="padding:36px 16px;">
<table class="email-card" role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" bgcolor="#ffffff" style="max-width:620px;overflow:hidden;border:1px solid #d7e1df;border-radius:24px;background:#ffffff;box-shadow:0 20px 55px rgba(16,35,37,.12);">
<tr><td class="email-pad" bgcolor="#102325" style="padding:31px 38px 35px;background:#102325;color:#ffffff;font-family:'Sharp Sans','Avenir Next',Avenir,'Century Gothic',Futura,Arial,sans-serif;">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0"><tr><td width="45%" style="color:#ffffff;font-size:26px;font-weight:700;letter-spacing:-.8px;line-height:1;white-space:nowrap;">SANZIQ</td><td width="55%" align="right"><span style="display:inline-block;padding:7px 11px;border:1px solid #dceaf3;border-radius:999px;background:#dceaf3;color:#102325;font-size:9px;font-weight:700;letter-spacing:1.1px;line-height:1;text-transform:uppercase;white-space:nowrap;">New request</span></td></tr></table>
<h1 class="email-title" style="max-width:500px;margin:35px 0 0;color:#ffffff;font-size:38px;font-weight:600;letter-spacing:-.96px;line-height:1.16;">A creator is ready<br />for <span style="color:#dceaf3;">profile analysis.</span></h1></td></tr>
<tr><td class="email-pad" style="padding:34px 38px 18px;font-family:'Sharp Sans','Avenir Next',Avenir,'Century Gothic',Futura,Arial,sans-serif;"><p style="margin:0;color:#102325;font-size:11px;font-weight:700;letter-spacing:1.4px;line-height:1.3;text-transform:uppercase;">Creator intelligence</p><p style="margin:13px 0 0;color:#52616a;font-size:15px;font-weight:400;line-height:1.7;">A creator completed the landing-page form. Their profile and contact details are ready for your team below.</p></td></tr>
<tr><td class="email-pad" style="padding:14px 38px 30px;"><table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" bgcolor="#f7f9f8" style="overflow:hidden;border:1px solid #d7e1df;border-radius:16px;background:#f7f9f8;">
<tr><td colspan="2" style="padding:14px 18px;border-bottom:1px solid #d7e1df;background:#dceaf3;color:#102325;font-size:10px;font-weight:700;letter-spacing:1.2px;line-height:1.3;text-transform:uppercase;">Request details</td></tr>
<tr><td style="padding:16px 18px 8px;color:#6b7b82;font-size:10px;font-weight:700;letter-spacing:.8px;text-transform:uppercase;">Profile</td><td class="detail-value" align="right" style="padding:16px 18px 8px;color:#102325;font-size:15px;font-weight:600;">@${safeUsername}</td></tr>
<tr><td style="padding:8px 18px;color:#6b7b82;font-size:10px;font-weight:700;letter-spacing:.8px;text-transform:uppercase;">Platform</td><td class="detail-value" align="right" style="padding:8px 18px;color:#102325;font-size:14px;font-weight:500;">${safePlatform}</td></tr>
<tr><td style="padding:8px 18px;color:#6b7b82;font-size:10px;font-weight:700;letter-spacing:.8px;text-transform:uppercase;">Email</td><td class="detail-value" align="right" style="padding:8px 18px;font-size:14px;font-weight:500;"><a href="mailto:${safeEmail}" style="color:#102325;text-decoration:none;">${safeEmail}</a></td></tr>
<tr><td style="padding:8px 18px 17px;color:#6b7b82;font-size:10px;font-weight:700;letter-spacing:.8px;text-transform:uppercase;">Phone</td><td class="detail-value" align="right" style="padding:8px 18px 17px;font-size:14px;font-weight:500;"><a href="tel:${safePhone}" style="color:#102325;text-decoration:none;">${safePhone}</a></td></tr></table></td></tr>
<tr><td class="email-pad" style="padding:0 38px 38px;">${profileUrl ? `<a href="${profileUrl}" style="display:inline-block;padding:13px 20px;border:1px solid #102325;border-radius:999px;background:#102325;color:#ffffff;font-size:12px;font-weight:600;line-height:1.3;text-decoration:none;">View ${safePlatform} profile &nbsp;&rarr;</a>` : '<span style="color:#6b7b82;font-size:12px;line-height:1.5;">Use the creator handle above to view their profile.</span>'}</td></tr>
<tr><td class="email-pad" bgcolor="#f7f9f8" style="padding:19px 38px;border-top:1px solid #d7e1df;background:#f7f9f8;color:#697a7d;font-size:11px;font-weight:400;line-height:1.5;">SANZIQ &nbsp;&middot;&nbsp; Turn your audience into digital products.</td></tr>
</table></td></tr></table></body></html>`;
};

export const brandedCreatorEmailTemplate = ({ username, platform }: { username: string; platform: string }) => {
  const safeUsername = escapeHtml(username);
  const safePlatform = escapeHtml(displayPlatform(platform));

  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8" /><meta name="viewport" content="width=device-width, initial-scale=1" /><meta name="color-scheme" content="light" />
<style>@media screen and (max-width:640px){.email-shell{padding:16px 10px!important}.email-card{border-radius:18px!important}.email-pad{padding-left:22px!important;padding-right:22px!important}.email-title{font-size:30px!important;letter-spacing:-.6px!important}}</style></head>
<body style="margin:0;padding:0;background:#f7fcfc;color:#102325;font-family:'Sharp Sans','Avenir Next',Avenir,'Century Gothic',Futura,Arial,sans-serif;">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;">We received your SANZIQ profile request and our team is reviewing it.</div>
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" bgcolor="#f7fcfc" style="background:#f7fcfc;"><tr><td class="email-shell" align="center" style="padding:36px 16px;">
<table class="email-card" role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" bgcolor="#ffffff" style="max-width:620px;overflow:hidden;border:1px solid #d7e1df;border-radius:24px;background:#ffffff;box-shadow:0 20px 55px rgba(16,35,37,.12);">
<tr><td class="email-pad" bgcolor="#102325" style="padding:30px 38px;background:#102325;color:#ffffff;font-family:'Sharp Sans','Avenir Next',Avenir,'Century Gothic',Futura,Arial,sans-serif;"><table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0"><tr><td width="45%" style="color:#ffffff;font-size:26px;font-weight:700;letter-spacing:-.8px;line-height:1;white-space:nowrap;">SANZIQ</td><td width="55%" align="right" style="color:#dceaf3;font-size:9px;font-weight:700;letter-spacing:1px;text-transform:uppercase;white-space:nowrap;">Creator intelligence</td></tr></table></td></tr>
<tr><td class="email-pad" align="center" style="padding:42px 38px 24px;font-family:'Sharp Sans','Avenir Next',Avenir,'Century Gothic',Futura,Arial,sans-serif;">
<table role="presentation" cellspacing="0" cellpadding="0" border="0"><tr><td align="center" valign="middle" bgcolor="#102325" style="width:72px;height:72px;border:8px solid #dceaf3;border-radius:24px;background:#102325;color:#ffffff;font-size:36px;font-weight:600;line-height:72px;">&#10003;</td></tr></table>
<p style="margin:26px 0 10px;color:#102325;font-size:10px;font-weight:700;letter-spacing:1.4px;line-height:1.3;text-transform:uppercase;">Request received</p>
<h1 class="email-title" style="max-width:520px;margin:0;color:#102325;font-size:38px;font-weight:600;letter-spacing:-.96px;line-height:1.16;">Thank you! We&rsquo;re<br />reviewing your profile.</h1>
<p style="max-width:490px;margin:21px auto 0;color:#52616a;font-size:15px;font-weight:400;line-height:1.75;">Thanks, @${safeUsername}. Our team will study your ${safePlatform} content, expertise, audience, and market to develop digital product ideas tailored specifically to you.</p></td></tr>
<tr><td class="email-pad" style="padding:8px 38px 35px;"><table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" bgcolor="#f7f9f8" style="border:1px solid #d7e1df;border-radius:16px;background:#f7f9f8;"><tr><td style="padding:19px 21px;text-align:left;"><p style="margin:0;color:#102325;font-size:10px;font-weight:700;letter-spacing:1.2px;line-height:1.3;text-transform:uppercase;">What happens next</p><p style="margin:9px 0 0;color:#42545a;font-size:13px;font-weight:400;line-height:1.7;">We&rsquo;ll contact you directly and present your customized concepts once they&rsquo;re ready. No action is needed from you right now.</p></td></tr></table></td></tr>
<tr><td class="email-pad" align="center" bgcolor="#102325" style="padding:20px 38px;background:#102325;color:#d7e0df;font-size:11px;font-weight:400;line-height:1.5;">Your expertise. Your audience. <span style="color:#dceaf3;">Your next offer.</span></td></tr>
</table></td></tr></table></body></html>`;
};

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

  const { username, platform, phone } = request.body ?? {};
  const email = typeof request.body?.email === 'string' ? request.body.email.trim().toLowerCase() : '';
  const validUsername = typeof username === 'string' && /^[a-zA-Z0-9._-]{1,30}$/.test(username);
  const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  const validPhone = typeof phone === 'string' && /^\+[1-9]\d{6,14}$/.test(phone);

  if (!validUsername || !allowedPlatforms.has(platform) || !validEmail || !validPhone) {
    console.warn('[creator-lead] Validation failed', { requestId, validUsername, validPlatform: allowedPlatforms.has(platform), validEmail, validPhone });
    return response.status(400).json({ error: 'Please check the submitted details and try again.' });
  }

  if (await hasBlockingCreatorLeadForEmail(email)) {
    console.info('[creator-lead] Duplicate open email rejected', { requestId });
    return response.status(409).json({ error: 'You recently sent a request. Please wait until we contact you. This may take 2–4 working days.' });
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
    const resend = new Resend(apiKey);
    const { error } = await resend.batch.send([
      {
        from,
        to: [adminEmail],
        replyTo: email,
        subject: `New SANZIQ profile request — @${username}`,
        html: brandedAdminEmailTemplate({ username, platform, email, phone }),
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
        html: brandedCreatorEmailTemplate({ username, platform }),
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
