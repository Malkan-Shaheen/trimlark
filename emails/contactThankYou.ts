interface ContactThankYouEmailProps {
  name: string;
  subject: string;
}

const escapeHtml = (value: string) => value.replace(/[&<>'"]/g, (character) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;',
}[character] ?? character));

/** SANZIQ confirmation sent after a support request is received. */
export function contactThankYouEmail({ name, subject }: ContactThankYouEmailProps) {
  const safeName = escapeHtml(name);
  const safeSubject = escapeHtml(subject);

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
        .email-title { font-size:30px !important; letter-spacing:-.6px !important; }
        .detail-label, .detail-value { display:block !important; width:auto !important; text-align:left !important; }
        .detail-value { padding-top:4px !important; }
      }
    </style>
  </head>
  <body style="margin:0;padding:0;background:rgba(16,35,37,.2);color:#102325;font-family:'Sharp Sans','Avenir Next',Avenir,'Century Gothic',Futura,Arial,sans-serif;">
    <div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;">We received your SANZIQ support message.</div>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" bgcolor="#cfd3d3" style="background:rgba(16,35,37,.2);">
      <tr><td class="email-shell" align="center" style="padding:36px 16px;">
        <table class="email-card" role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" bgcolor="#ffffff" style="max-width:620px;overflow:hidden;border:1px solid #d7e1df;border-radius:24px;background:#ffffff;box-shadow:0 20px 55px rgba(16,35,37,.12);">
          <tr><td class="email-pad" bgcolor="#102325" style="padding:30px 38px 35px;background:#102325;color:#ffffff;font-family:'Sharp Sans','Avenir Next',Avenir,'Century Gothic',Futura,Arial,sans-serif;">
            <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0"><tr>
              <td width="45%" style="color:#ffffff;font-size:26px;font-weight:700;letter-spacing:-.8px;line-height:1;white-space:nowrap;">SANZIQ</td>
              <td width="55%" align="right"><span style="display:inline-block;padding:7px 11px;border:1px solid #dceaf3;border-radius:999px;background:#dceaf3;color:#102325;font-size:9px;font-weight:700;letter-spacing:1.1px;line-height:1;text-transform:uppercase;white-space:nowrap;">Support</span></td>
            </tr></table>
            <h1 class="email-title" style="max-width:520px;margin:35px 0 0;color:#ffffff;font-size:38px;font-weight:600;letter-spacing:-.96px;line-height:1.16;">Thank you, ${safeName}.<br /><span style="color:#dceaf3;">We&rsquo;re here to help.</span></h1>
          </td></tr>
          <tr><td class="email-pad" align="center" style="padding:38px 38px 24px;">
            <table role="presentation" cellspacing="0" cellpadding="0" border="0"><tr><td align="center" valign="middle" bgcolor="#102325" style="width:64px;height:64px;border:8px solid #dceaf3;border-radius:22px;background:#102325;color:#ffffff;font-size:32px;font-weight:600;line-height:64px;">&#10003;</td></tr></table>
            <p style="margin:24px 0 0;color:#52616a;font-size:15px;font-weight:400;line-height:1.75;">We received your message about &ldquo;${safeSubject}&rdquo;. A member of the SANZIQ team will review it and reply directly to this email address.</p>
          </td></tr>
          <tr><td class="email-pad" style="padding:8px 38px 35px;">
            <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" bgcolor="#f7f9f8" style="border:1px solid #d7e1df;border-radius:16px;background:#f7f9f8;"><tr><td style="padding:19px 21px;text-align:left;">
              <p style="margin:0;color:#102325;font-size:10px;font-weight:700;letter-spacing:1.2px;line-height:1.3;text-transform:uppercase;">What happens next</p>
              <p style="margin:9px 0 0;color:#42545a;font-size:13px;font-weight:400;line-height:1.7;">Our support team will check the details you shared and follow up as soon as possible. You can reply to this email if you need to add anything.</p>
            </td></tr></table>
          </td></tr>
          <tr><td class="email-pad" align="center" bgcolor="#102325" style="padding:20px 38px;background:#102325;color:#d7e0df;font-size:11px;font-weight:400;line-height:1.5;">SANZIQ support. <span style="color:#dceaf3;">We&rsquo;ve got your message.</span></td></tr>
        </table>
      </td></tr>
    </table>
  </body>
</html>`;
}
