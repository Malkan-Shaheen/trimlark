import type { Request, Response } from 'express';
import { randomUUID } from 'node:crypto';
import { Resend } from 'resend';
import { saveSupportInquiry, type SupportInquiry } from '../storage.js';

const requestHistory = new Map<string, number[]>();

const escapeHtml = (value: string) => value.replace(/[&<>'"]/g, (character) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;',
}[character] ?? character));

const emailShell = ({ preheader, badge, heading, body, footer }: {
  preheader: string;
  badge: string;
  heading: string;
  body: string;
  footer: string;
}) => `<!doctype html>
<html lang="en"><head><meta charset="utf-8" /><meta name="viewport" content="width=device-width, initial-scale=1" /><meta name="color-scheme" content="light" />
<style>@media screen and (max-width:640px){.email-shell{padding:16px 10px!important}.email-card{border-radius:18px!important}.email-pad{padding-left:22px!important;padding-right:22px!important}.email-title{font-size:30px!important;letter-spacing:-.6px!important}.detail-label,.detail-value{display:block!important;width:auto!important;text-align:left!important}.detail-value{padding-top:4px!important}}</style></head>
<body style="margin:0;padding:0;background:#fefaf5;color:#2a0d13;font-family:'Bricolage Grotesque','Avenir Next',Avenir,'Century Gothic',Futura,Arial,sans-serif;">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;">${preheader}</div>
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" bgcolor="#fefaf5" style="background:#fefaf5;"><tr><td class="email-shell" align="center" style="padding:36px 16px;">
<table class="email-card" role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" bgcolor="#ffffff" style="max-width:620px;overflow:hidden;border:1px solid #f6e1c2;border-radius:24px;background:#ffffff;box-shadow:0 20px 55px rgba(42,13,19,.12);">
<tr><td class="email-pad" bgcolor="#2a0d13" style="padding:30px 38px 35px;background:#2a0d13;color:#ffffff;font-family:'Bricolage Grotesque','Avenir Next',Avenir,'Century Gothic',Futura,Arial,sans-serif;">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0"><tr><td width="45%" style="color:#ffffff;font-size:26px;font-weight:700;letter-spacing:-.8px;line-height:1;white-space:nowrap;">Trimlark</td><td width="55%" align="right"><span style="display:inline-block;padding:7px 11px;border:1px solid #ffe0ad;border-radius:999px;background:#ffe0ad;color:#2a0d13;font-size:9px;font-weight:700;letter-spacing:1.1px;line-height:1;text-transform:uppercase;white-space:nowrap;">${badge}</span></td></tr></table>
<h1 class="email-title" style="max-width:520px;margin:35px 0 0;color:#ffffff;font-size:38px;font-weight:600;letter-spacing:-.96px;line-height:1.16;">${heading}</h1></td></tr>
${body}
<tr><td class="email-pad" align="center" bgcolor="#2a0d13" style="padding:20px 38px;background:#2a0d13;color:#f6e1c1;font-size:11px;font-weight:400;line-height:1.5;">${footer}</td></tr>
</table></td></tr></table></body></html>`;

export const adminEmailTemplate = ({ name, email, subject, message }: { name: string; email: string; subject: string; message: string }) => {
  const safeName = escapeHtml(name);
  const safeEmail = escapeHtml(email);
  const safeSubject = escapeHtml(subject);
  const safeMessage = escapeHtml(message).replace(/\r?\n/g, '<br />');

  return emailShell({
    preheader: 'A new Trimlark support request is ready for review.',
    badge: 'New contact',
    heading: 'A new message for<br /><span style="color:#ffe0ad;">the support team.</span>',
    body: `<tr><td class="email-pad" style="padding:34px 38px 18px;"><p style="margin:0;color:#2a0d13;font-size:11px;font-weight:700;letter-spacing:1.4px;line-height:1.3;text-transform:uppercase;">Contact form entry</p><p style="margin:13px 0 0;color:#785044;font-size:15px;font-weight:400;line-height:1.7;">${safeName} submitted a message through the Trimlark support page.</p></td></tr>
<tr><td class="email-pad" style="padding:14px 38px 20px;"><table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" bgcolor="#f7f9f8" style="overflow:hidden;border:1px solid #f6e1c2;border-radius:16px;background:#f7f9f8;">
<tr><td colspan="2" style="padding:14px 18px;border-bottom:1px solid #f6e1c2;background:#ffe0ad;color:#2a0d13;font-size:10px;font-weight:700;letter-spacing:1.2px;line-height:1.3;text-transform:uppercase;">Contact details</td></tr>
<tr><td class="detail-label" width="30%" style="padding:16px 18px 8px;color:#986555;font-size:10px;font-weight:700;letter-spacing:.8px;text-transform:uppercase;">Name</td><td class="detail-value" align="right" style="padding:16px 18px 8px;color:#2a0d13;font-size:14px;font-weight:600;">${safeName}</td></tr>
<tr><td class="detail-label" width="30%" style="padding:8px 18px;color:#986555;font-size:10px;font-weight:700;letter-spacing:.8px;text-transform:uppercase;">Email</td><td class="detail-value" align="right" style="padding:8px 18px;font-size:14px;font-weight:500;"><a href="mailto:${safeEmail}" style="color:#2a0d13;text-decoration:none;">${safeEmail}</a></td></tr>
<tr><td class="detail-label" width="30%" style="padding:8px 18px 17px;color:#986555;font-size:10px;font-weight:700;letter-spacing:.8px;text-transform:uppercase;">Subject</td><td class="detail-value" align="right" style="padding:8px 18px 17px;color:#2a0d13;font-size:14px;font-weight:500;">${safeSubject}</td></tr></table></td></tr>
<tr><td class="email-pad" style="padding:0 38px 30px;"><table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" bgcolor="#ffffff" style="border:1px solid #f6e1c2;border-radius:16px;background:#ffffff;"><tr><td style="padding:19px 21px;text-align:left;"><p style="margin:0;color:#2a0d13;font-size:10px;font-weight:700;letter-spacing:1.2px;line-height:1.3;text-transform:uppercase;">Message</p><p style="margin:10px 0 0;color:#644238;font-size:14px;font-weight:400;line-height:1.7;word-break:break-word;">${safeMessage}</p></td></tr></table></td></tr>
<tr><td class="email-pad" style="padding:0 38px 38px;"><a href="mailto:${safeEmail}" style="display:inline-block;padding:13px 20px;border:1px solid #2a0d13;border-radius:999px;background:#2a0d13;color:#ffffff;font-size:12px;font-weight:600;line-height:1.3;text-decoration:none;">Reply to ${safeName} &nbsp;&rarr;</a></td></tr>`,
    footer: 'Trimlark &nbsp;&middot;&nbsp; Support request from the Trimlark website.',
  });
};

export const thankYouEmailTemplate = ({ name, subject }: { name: string; subject: string }) => {
  const safeName = escapeHtml(name);
  const safeSubject = escapeHtml(subject);

  return emailShell({
    preheader: 'We received your Trimlark support message.',
    badge: 'Support',
    heading: `Thank you, ${safeName}.<br /><span style="color:#ffe0ad;">We&rsquo;re here to help.</span>`,
    body: `<tr><td class="email-pad" align="center" style="padding:38px 38px 24px;"><table role="presentation" cellspacing="0" cellpadding="0" border="0"><tr><td align="center" valign="middle" bgcolor="#2a0d13" style="width:64px;height:64px;border:8px solid #ffe0ad;border-radius:22px;background:#2a0d13;color:#ffffff;font-size:32px;font-weight:600;line-height:64px;">&#10003;</td></tr></table><p style="margin:24px 0 0;color:#785044;font-size:15px;font-weight:400;line-height:1.75;">We received your message about &ldquo;${safeSubject}&rdquo;. A member of the Trimlark team will review it and reply directly to this email address.</p></td></tr>
<tr><td class="email-pad" style="padding:8px 38px 35px;"><table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" bgcolor="#f7f9f8" style="border:1px solid #f6e1c2;border-radius:16px;background:#f7f9f8;"><tr><td style="padding:19px 21px;text-align:left;"><p style="margin:0;color:#2a0d13;font-size:10px;font-weight:700;letter-spacing:1.2px;line-height:1.3;text-transform:uppercase;">What happens next</p><p style="margin:9px 0 0;color:#644238;font-size:13px;font-weight:400;line-height:1.7;">Our support team will check the details you shared and follow up as soon as possible. You can reply to this email if you need to add anything.</p></td></tr></table></td></tr>`,
    footer: 'Trimlark support. <span style="color:#ffe0ad;">We&rsquo;ve got your message.</span>',
  });
};

export default async function handler(request: Request, response: Response) {
  const requestId = randomUUID();

  if (request.method !== 'POST') {
    response.setHeader('Allow', 'POST');
    return response.status(405).json({ error: 'Method not allowed.' });
  }

  const name = typeof request.body?.name === 'string' ? request.body.name.trim() : '';
  const email = typeof request.body?.email === 'string' ? request.body.email.trim() : '';
  const subject = typeof request.body?.subject === 'string' ? request.body.subject.trim() : '';
  const message = typeof request.body?.message === 'string' ? request.body.message.trim() : '';
  const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  if (name.length < 2 || name.length > 80 || !validEmail || email.length > 254
    || subject.length < 3 || subject.length > 120 || message.length < 10 || message.length > 4000) {
    console.warn('[contact] Validation failed', { requestId });
    return response.status(400).json({ error: 'Please check your name, email, subject, and message.' });
  }

  const forwardedFor = request.headers['x-forwarded-for'];
  const ip = (Array.isArray(forwardedFor) ? forwardedFor[0] : forwardedFor?.split(',')[0])?.trim() || request.ip || 'unknown';
  const now = Date.now();
  const recentRequests = (requestHistory.get(ip) ?? []).filter((time) => now - time < 15 * 60_000);
  if (recentRequests.length >= 5) return response.status(429).json({ error: 'Please wait a few minutes before sending another message.' });
  recentRequests.push(now);
  requestHistory.set(ip, recentRequests);

  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.RESEND_FROM_EMAIL;
  const adminEmail = process.env.ADMIN_EMAIL;
  if (!apiKey || !from || !adminEmail) {
    console.error('[contact] Email delivery is not configured', { requestId, hasApiKey: Boolean(apiKey), hasFrom: Boolean(from), hasAdminEmail: Boolean(adminEmail) });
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
        subject: 'New Trimlark contact form entry',
        html: adminEmailTemplate({ name, email, subject, message }),
        text: ['A new contact form entry was submitted.', '', `Name: ${name}`, `Email: ${email}`, `Subject: ${subject}`, '', 'Message:', message].join('\n'),
      },
      {
        from,
        to: [email],
        replyTo: adminEmail,
        subject: 'We received your Trimlark support message',
        html: thankYouEmailTemplate({ name, subject }),
        text: `Thank you, ${name}. We received your message about "${subject}". A member of the Trimlark team will review it and reply as soon as possible.`,
      },
    ]);

    if (error) {
      console.error('[contact] Resend rejected support request', { requestId, name: error.name, message: error.message });
      return response.status(502).json({ error: 'We could not send your message. Please try again.' });
    }

    console.info('[contact] Support emails sent', { requestId });
    return response.status(201).json({ ok: true });
  } catch (error) {
    console.error('[contact] Support email delivery failed', {
      requestId,
      name: error instanceof Error ? error.name : 'UnknownError',
      message: error instanceof Error ? error.message : undefined,
    });
    return response.status(500).json({ error: 'We could not send your message. Please try again.' });
  }
}
