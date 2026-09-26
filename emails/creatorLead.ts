interface CreatorLeadEmailProps {
  username: string;
  platform: string;
  email: string;
  phone: string;
}

const escapeHtml = (value: string) => value.replace(/[&<>'"]/g, (character) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;',
}[character] ?? character));

const displayPlatform = (platform: string) => platform.charAt(0).toUpperCase() + platform.slice(1);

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

/** Email-client-safe SANZIQ admin notification for a new creator request. */
export function creatorLeadEmail({ username, platform, email, phone }: CreatorLeadEmailProps) {
  const profileUrl = profileUrlFor(platform, username);
  const safeUsername = escapeHtml(username);
  const safePlatform = escapeHtml(displayPlatform(platform));
  const safeEmail = escapeHtml(email);
  const safePhone = escapeHtml(phone);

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
        .detail-value { font-size:13px !important; }
      }
    </style>
  </head>
  <body style="margin:0;padding:0;background:rgba(16,35,37,.2);color:#102325;font-family:'Sharp Sans','Avenir Next',Avenir,'Century Gothic',Futura,Arial,sans-serif;">
    <div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;">A new SANZIQ creator profile request is ready for review.</div>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" bgcolor="#cfd3d3" style="background:rgba(16,35,37,.2);">
      <tr><td class="email-shell" align="center" style="padding:36px 16px;">
        <table class="email-card" role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" bgcolor="#ffffff" style="max-width:620px;overflow:hidden;border:1px solid #d7e1df;border-radius:24px;background:#ffffff;box-shadow:0 20px 55px rgba(16,35,37,.12);">
          <tr><td class="email-pad" bgcolor="#102325" style="padding:31px 38px 35px;background:#102325;color:#ffffff;font-family:'Sharp Sans','Avenir Next',Avenir,'Century Gothic',Futura,Arial,sans-serif;">
            <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
              <tr>
                <td width="45%" style="color:#ffffff;font-size:26px;font-weight:700;letter-spacing:-0.8px;line-height:1;white-space:nowrap;">SANZIQ</td>
                <td width="55%" align="right"><span style="display:inline-block;padding:7px 11px;border:1px solid #dceaf3;border-radius:999px;background:#dceaf3;color:#102325;font-size:9px;font-weight:700;letter-spacing:1.1px;line-height:1;text-transform:uppercase;white-space:nowrap;">New request</span></td>
              </tr>
            </table>
            <h1 class="email-title" style="max-width:500px;margin:35px 0 0;color:#ffffff;font-size:38px;font-weight:600;letter-spacing:-0.96px;line-height:1.16;">A creator is ready<br />for <span style="color:#dceaf3;">profile analysis.</span></h1>
          </td></tr>
          <tr><td class="email-pad" style="padding:34px 38px 18px;font-family:'Sharp Sans','Avenir Next',Avenir,'Century Gothic',Futura,Arial,sans-serif;">
            <p style="margin:0;color:#102325;font-size:11px;font-weight:700;letter-spacing:1.4px;line-height:1.3;text-transform:uppercase;">Creator intelligence</p>
            <p style="margin:13px 0 0;color:#52616a;font-size:15px;font-weight:400;line-height:1.7;">A creator completed the landing-page form. Their profile and contact details are ready for your team below.</p>
          </td></tr>
          <tr><td class="email-pad" style="padding:14px 38px 30px;">
            <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" bgcolor="#f7f9f8" style="overflow:hidden;border:1px solid #d7e1df;border-radius:16px;background:#f7f9f8;">
              <tr><td colspan="2" style="padding:14px 18px;border-bottom:1px solid #d7e1df;background:#dceaf3;color:#102325;font-size:10px;font-weight:700;letter-spacing:1.2px;line-height:1.3;text-transform:uppercase;">Request details</td></tr>
              <tr><td style="padding:16px 18px 8px;color:#6b7b82;font-size:10px;font-weight:700;letter-spacing:.8px;text-transform:uppercase;">Profile</td><td class="detail-value" align="right" style="padding:16px 18px 8px;color:#102325;font-size:15px;font-weight:600;">@${safeUsername}</td></tr>
              <tr><td style="padding:8px 18px;color:#6b7b82;font-size:10px;font-weight:700;letter-spacing:.8px;text-transform:uppercase;">Platform</td><td class="detail-value" align="right" style="padding:8px 18px;color:#102325;font-size:14px;font-weight:500;">${safePlatform}</td></tr>
              <tr><td style="padding:8px 18px;color:#6b7b82;font-size:10px;font-weight:700;letter-spacing:.8px;text-transform:uppercase;">Email</td><td class="detail-value" align="right" style="padding:8px 18px;font-size:14px;font-weight:500;"><a href="mailto:${safeEmail}" style="color:#102325;text-decoration:none;">${safeEmail}</a></td></tr>
              <tr><td style="padding:8px 18px 17px;color:#6b7b82;font-size:10px;font-weight:700;letter-spacing:.8px;text-transform:uppercase;">Phone</td><td class="detail-value" align="right" style="padding:8px 18px 17px;font-size:14px;font-weight:500;"><a href="tel:${safePhone}" style="color:#102325;text-decoration:none;">${safePhone}</a></td></tr>
            </table>
          </td></tr>
          <tr><td class="email-pad" style="padding:0 38px 38px;">
            ${profileUrl ? `<a href="${profileUrl}" style="display:inline-block;padding:13px 20px;border:1px solid #102325;border-radius:999px;background:#102325;color:#ffffff;font-size:12px;font-weight:600;line-height:1.3;text-decoration:none;">View ${safePlatform} profile &nbsp;&rarr;</a>` : '<span style="color:#6b7b82;font-size:12px;line-height:1.5;">Use the creator handle above to view their profile.</span>'}
          </td></tr>
          <tr><td class="email-pad" bgcolor="#f7f9f8" style="padding:19px 38px;border-top:1px solid #d7e1df;background:#f7f9f8;color:#697a7d;font-size:11px;font-weight:400;line-height:1.5;">SANZIQ &nbsp;&middot;&nbsp; Turn your audience into digital products.</td></tr>
        </table>
      </td></tr>
    </table>
  </body>
</html>`;
}
