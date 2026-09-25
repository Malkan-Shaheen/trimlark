interface ContactAdminEmailProps {
  name: string;
  email: string;
  subject: string;
  message: string;
}

const escapeHtml = (value: string) => value.replace(/[&<>'"]/g, (character) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;',
}[character] ?? character));

/** Email-client-safe SANZIQ notification for a new support request. */
export function contactAdminEmail({ name, email, subject, message }: ContactAdminEmailProps) {
  const safeName = escapeHtml(name);
  const safeEmail = escapeHtml(email);
  const safeSubject = escapeHtml(subject);
  const safeMessage = escapeHtml(message).replace(/\r?\n/g, '<br />');

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="color-scheme" content="light" />
    <style>
      @media screen and (max-width:640px) {
        .email-shell { padding:16px 10px !important; }
        .email-card { border-radius:18px !important; }
        .email-pad { padding-left:22px !important; padding-right:22px !important; }
        .email-title { font-size:30px !important; letter-spacing:-0.6px !important; }
        .detail-label, .detail-value { display:block !important; width:auto !important; text-align:left !important; }
        .detail-value { padding-top:4px !important; }
      }
    </style>
  </head>
  <body style="margin:0;padding:0;background:#f8f1f6;color:#102325;font-family:'Sharp Sans','Avenir Next',Avenir,'Century Gothic',Futura,Arial,sans-serif;">
    <div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;">A new SANZIQ support request is ready for review.</div>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" bgcolor="#f8f1f6">
      <tr><td class="email-shell" align="center" style="padding:36px 16px;">
        <table class="email-card" role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" bgcolor="#ffffff" style="max-width:620px;overflow:hidden;border:1px solid #eadde5;border-radius:24px;background:#ffffff;box-shadow:0 20px 55px rgba(16,35,37,.12);">
          <tr><td class="email-pad" bgcolor="#102325" style="padding:31px 38px 35px;background:#102325;color:#ffffff;font-family:'Sharp Sans','Avenir Next',Avenir,'Century Gothic',Futura,Arial,sans-serif;">
            <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0"><tr>
              <td width="45%" style="color:#ffffff;font-size:26px;font-weight:700;letter-spacing:-.8px;line-height:1;white-space:nowrap;">SANZIQ</td>
              <td width="55%" align="right"><span style="display:inline-block;padding:7px 11px;border:1px solid #f3deeb;border-radius:999px;background:#f3deeb;color:#102325;font-size:9px;font-weight:700;letter-spacing:1.1px;line-height:1;text-transform:uppercase;white-space:nowrap;">New contact</span></td>
            </tr></table>
            <h1 class="email-title" style="max-width:500px;margin:35px 0 0;color:#ffffff;font-size:38px;font-weight:600;letter-spacing:-.96px;line-height:1.16;">A new message for<br /><span style="color:#f3deeb;">the support team.</span></h1>
          </td></tr>
          <tr><td class="email-pad" style="padding:34px 38px 18px;font-family:'Sharp Sans','Avenir Next',Avenir,'Century Gothic',Futura,Arial,sans-serif;">
            <p style="margin:0;color:#102325;font-size:11px;font-weight:700;letter-spacing:1.4px;line-height:1.3;text-transform:uppercase;">Contact form entry</p>
            <p style="margin:13px 0 0;color:#52616a;font-size:15px;font-weight:400;line-height:1.7;">${safeName} submitted a message through the SANZIQ support page.</p>
          </td></tr>
          <tr><td class="email-pad" style="padding:14px 38px 20px;">
            <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" bgcolor="#fcf8fb" style="overflow:hidden;border:1px solid #eadde5;border-radius:16px;background:#fcf8fb;">
              <tr><td colspan="2" style="padding:14px 18px;border-bottom:1px solid #eadde5;background:#f3deeb;color:#102325;font-size:10px;font-weight:700;letter-spacing:1.2px;line-height:1.3;text-transform:uppercase;">Contact details</td></tr>
              <tr><td class="detail-label" width="30%" style="padding:16px 18px 8px;color:#6b7b82;font-size:10px;font-weight:700;letter-spacing:.8px;text-transform:uppercase;">Name</td><td class="detail-value" align="right" style="padding:16px 18px 8px;color:#102325;font-size:14px;font-weight:600;">${safeName}</td></tr>
              <tr><td class="detail-label" width="30%" style="padding:8px 18px;color:#6b7b82;font-size:10px;font-weight:700;letter-spacing:.8px;text-transform:uppercase;">Email</td><td class="detail-value" align="right" style="padding:8px 18px;font-size:14px;font-weight:500;"><a href="mailto:${safeEmail}" style="color:#102325;text-decoration:none;">${safeEmail}</a></td></tr>
              <tr><td class="detail-label" width="30%" style="padding:8px 18px 17px;color:#6b7b82;font-size:10px;font-weight:700;letter-spacing:.8px;text-transform:uppercase;">Subject</td><td class="detail-value" align="right" style="padding:8px 18px 17px;color:#102325;font-size:14px;font-weight:500;">${safeSubject}</td></tr>
            </table>
          </td></tr>
          <tr><td class="email-pad" style="padding:0 38px 30px;">
            <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" bgcolor="#ffffff" style="border:1px solid #eadde5;border-radius:16px;background:#ffffff;"><tr><td style="padding:19px 21px;text-align:left;">
              <p style="margin:0;color:#102325;font-size:10px;font-weight:700;letter-spacing:1.2px;line-height:1.3;text-transform:uppercase;">Message</p>
              <p style="margin:10px 0 0;color:#42545a;font-size:14px;font-weight:400;line-height:1.7;word-break:break-word;">${safeMessage}</p>
            </td></tr></table>
          </td></tr>
          <tr><td class="email-pad" style="padding:0 38px 38px;"><a href="mailto:${safeEmail}" style="display:inline-block;padding:13px 20px;border:1px solid #102325;border-radius:999px;background:#102325;color:#ffffff;font-size:12px;font-weight:600;line-height:1.3;text-decoration:none;">Reply to ${safeName} &nbsp;&rarr;</a></td></tr>
          <tr><td class="email-pad" bgcolor="#fcf8fb" style="padding:19px 38px;border-top:1px solid #eadde5;background:#fcf8fb;color:#697a7d;font-size:11px;font-weight:400;line-height:1.5;">SANZIQ &nbsp;&middot;&nbsp; Support request from sanziq.com.</td></tr>
        </table>
      </td></tr>
    </table>
  </body>
</html>`;
}
