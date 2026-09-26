interface CreatorThankYouEmailProps {
  username: string;
  platform: string;
}

const escapeHtml = (value: string) => value.replace(/[&<>'"]/g, (character) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;',
}[character] ?? character));

/** SANZIQ confirmation sent to the creator after their request is received. */
export function creatorThankYouEmail({ username, platform }: CreatorThankYouEmailProps) {
  const safeUsername = escapeHtml(username);
  const safePlatform = escapeHtml(platform.charAt(0).toUpperCase() + platform.slice(1));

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
      }
    </style>
  </head>
  <body style="margin:0;padding:0;background:rgba(16,35,37,.2);color:#102325;font-family:'Sharp Sans','Avenir Next',Avenir,'Century Gothic',Futura,Arial,sans-serif;">
    <div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;">We received your SANZIQ profile request and our team is reviewing it.</div>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" bgcolor="#cfd3d3" style="background:rgba(16,35,37,.2);">
      <tr><td class="email-shell" align="center" style="padding:36px 16px;">
        <table class="email-card" role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" bgcolor="#ffffff" style="max-width:620px;overflow:hidden;border:1px solid #d7e1df;border-radius:24px;background:#ffffff;box-shadow:0 20px 55px rgba(16,35,37,.12);">
          <tr><td class="email-pad" bgcolor="#102325" style="padding:30px 38px;background:#102325;color:#ffffff;font-family:'Sharp Sans','Avenir Next',Avenir,'Century Gothic',Futura,Arial,sans-serif;">
            <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
              <tr>
                <td width="45%" style="color:#ffffff;font-size:26px;font-weight:700;letter-spacing:-0.8px;line-height:1;white-space:nowrap;">SANZIQ</td>
                <td width="55%" align="right" style="color:#dceaf3;font-size:9px;font-weight:700;letter-spacing:1px;text-transform:uppercase;white-space:nowrap;">Creator intelligence</td>
              </tr>
            </table>
          </td></tr>
          <tr><td class="email-pad" align="center" style="padding:42px 38px 24px;font-family:'Sharp Sans','Avenir Next',Avenir,'Century Gothic',Futura,Arial,sans-serif;">
            <table role="presentation" cellspacing="0" cellpadding="0" border="0"><tr><td align="center" valign="middle" bgcolor="#102325" style="width:72px;height:72px;border:8px solid #dceaf3;border-radius:24px;background:#102325;color:#ffffff;font-size:36px;font-weight:600;line-height:72px;">&#10003;</td></tr></table>
            <p style="margin:26px 0 10px;color:#102325;font-size:10px;font-weight:700;letter-spacing:1.4px;line-height:1.3;text-transform:uppercase;">Request received</p>
            <h1 class="email-title" style="max-width:520px;margin:0;color:#102325;font-size:38px;font-weight:600;letter-spacing:-0.96px;line-height:1.16;">Thank you! We&rsquo;re<br />reviewing your profile.</h1>
            <p style="max-width:490px;margin:21px auto 0;color:#52616a;font-size:15px;font-weight:400;line-height:1.75;">Thanks, @${safeUsername}. Our team will study your ${safePlatform} content, expertise, audience, and market to develop digital product ideas tailored specifically to you.</p>
          </td></tr>
          <tr><td class="email-pad" style="padding:8px 38px 35px;">
            <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" bgcolor="#f7f9f8" style="border:1px solid #d7e1df;border-radius:16px;background:#f7f9f8;">
              <tr><td style="padding:19px 21px;text-align:left;">
                <p style="margin:0;color:#102325;font-size:10px;font-weight:700;letter-spacing:1.2px;line-height:1.3;text-transform:uppercase;">What happens next</p>
                <p style="margin:9px 0 0;color:#42545a;font-size:13px;font-weight:400;line-height:1.7;">We&rsquo;ll contact you directly and present your customized concepts once they&rsquo;re ready. No action is needed from you right now.</p>
              </td></tr>
            </table>
          </td></tr>
          <tr><td class="email-pad" align="center" bgcolor="#102325" style="padding:20px 38px;background:#102325;color:#d7e0df;font-size:11px;font-weight:400;line-height:1.5;">Your expertise. Your audience. <span style="color:#dceaf3;">Your next offer.</span></td></tr>
        </table>
      </td></tr>
    </table>
  </body>
</html>`;
}
