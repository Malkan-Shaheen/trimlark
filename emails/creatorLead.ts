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

/** Email-client-safe SANZIQ admin notification for a new creator request. */
export function creatorLeadEmail({ username, platform, email, phone }: CreatorLeadEmailProps) {
  const profileUrl = platform === 'instagram' ? `https://instagram.com/${encodeURIComponent(username)}` : null;
  const safeUsername = escapeHtml(username);
  const safePlatform = escapeHtml(displayPlatform(platform));
  const safeEmail = escapeHtml(email);
  const safePhone = escapeHtml(phone);

  return `<!doctype html>
<html lang="en">
  <head><meta charset="utf-8" /><meta name="viewport" content="width=device-width, initial-scale=1" /></head>
  <body style="margin:0;padding:0;background:#f5f0e8;color:#1c2a33;font-family:Arial,Helvetica,sans-serif;">
    <div style="display:none;max-height:0;overflow:hidden;opacity:0;">A new creator profile analysis request is ready for review.</div>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background:#f5f0e8;padding:36px 16px;">
      <tr><td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:620px;background:#fffdf9;border:1px solid #e6dccb;border-radius:20px;overflow:hidden;">
          <tr><td style="padding:28px 38px 25px;background:#1d2b2a;color:#fffdf7;">
            <p style="margin:0;color:#e8bd61;font-size:11px;font-weight:bold;letter-spacing:2px;text-transform:uppercase;">New creator request</p>
            <h1 style="margin:13px 0 0;font-family:Georgia,'Times New Roman',serif;font-size:36px;font-weight:bold;letter-spacing:-1.4px;line-height:1.08;">SANZIQ<span style="color:#e8bd61;">.</span></h1>
          </td></tr>
          <tr><td style="padding:35px 38px 18px;">
            <p style="margin:0 0 8px;color:#9b701f;font-size:11px;font-weight:bold;letter-spacing:1.5px;text-transform:uppercase;">Profile analysis underway</p>
            <h2 style="margin:0;color:#1c2a33;font-family:Georgia,'Times New Roman',serif;font-size:31px;letter-spacing:-1px;line-height:1.15;">A creator is ready<br />for their next offer.</h2>
            <p style="margin:19px 0 0;color:#5a696d;font-size:15px;line-height:1.7;">Their contact details and profile information are below. Reply directly to begin the conversation.</p>
          </td></tr>
          <tr><td style="padding:14px 38px 31px;">
            <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="border:1px solid #e8dece;border-radius:12px;background:#fcfaf6;">
              <tr><td colspan="2" style="padding:14px 18px;border-bottom:1px solid #e8dece;color:#967020;font-size:10px;font-weight:bold;letter-spacing:1.2px;text-transform:uppercase;">Creator details</td></tr>
              <tr><td style="padding:15px 18px 7px;color:#7c8582;font-size:11px;font-weight:bold;text-transform:uppercase;letter-spacing:.7px;">Profile</td><td style="padding:15px 18px 7px;color:#1c2a33;font-size:15px;font-weight:bold;text-align:right;">@${safeUsername}</td></tr>
              <tr><td style="padding:7px 18px;color:#7c8582;font-size:11px;font-weight:bold;text-transform:uppercase;letter-spacing:.7px;">Platform</td><td style="padding:7px 18px;color:#1c2a33;font-size:14px;text-align:right;">${safePlatform}</td></tr>
              <tr><td style="padding:7px 18px;color:#7c8582;font-size:11px;font-weight:bold;text-transform:uppercase;letter-spacing:.7px;">Email</td><td style="padding:7px 18px;color:#1c2a33;font-size:14px;text-align:right;"><a href="mailto:${safeEmail}" style="color:#9b701f;text-decoration:none;">${safeEmail}</a></td></tr>
              <tr><td style="padding:7px 18px 16px;color:#7c8582;font-size:11px;font-weight:bold;text-transform:uppercase;letter-spacing:.7px;">Phone</td><td style="padding:7px 18px 16px;color:#1c2a33;font-size:14px;text-align:right;"><a href="tel:${safePhone}" style="color:#9b701f;text-decoration:none;">${safePhone}</a></td></tr>
            </table>
          </td></tr>
          <tr><td style="padding:0 38px 35px;">
            ${profileUrl ? `<a href="${profileUrl}" style="display:inline-block;padding:13px 20px;border-radius:999px;background:#ad771d;color:#fffdf8;font-size:13px;font-weight:bold;text-decoration:none;">View Instagram profile &rarr;</a>` : '<span style="color:#73807b;font-size:12px;">Profile link is available from the creator handle above.</span>'}
          </td></tr>
          <tr><td style="padding:19px 38px;background:#f6f0e5;border-top:1px solid #e8dece;color:#7b827d;font-size:11px;line-height:1.5;">Built for creators, by people who get it.</td></tr>
        </table>
      </td></tr>
    </table>
  </body>
</html>`;
}
