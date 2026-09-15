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
<html lang="en"><head><meta charset="utf-8" /><meta name="viewport" content="width=device-width, initial-scale=1" /></head>
<body style="margin:0;padding:0;background:#f5f0e8;color:#1c2a33;font-family:Arial,Helvetica,sans-serif;">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;">We received your SANZIQ profile analysis request.</div>
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background:#f5f0e8;padding:36px 16px;"><tr><td align="center">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:620px;overflow:hidden;border:1px solid #e6dccb;border-radius:20px;background:#fffdf9;">
      <tr><td style="padding:26px 38px;background:#1d2b2a;color:#fffdf7;"><p style="margin:0;font-family:Georgia,'Times New Roman',serif;font-size:30px;font-weight:bold;letter-spacing:-1px;">SANZIQ<span style="color:#e8bd61;">.</span></p></td></tr>
      <tr><td align="center" style="padding:42px 38px 36px;">
        <div style="display:inline-block;width:68px;height:68px;border:5px solid #fff7e4;border-radius:50%;background:#c58b1d;color:#fffdf7;font-size:40px;font-weight:bold;line-height:68px;box-shadow:0 8px 18px rgba(171,117,24,.22);">✓</div>
        <p style="margin:26px 0 9px;color:#9b701f;font-size:10px;font-weight:bold;letter-spacing:1.5px;text-transform:uppercase;">Request received</p>
        <h1 style="margin:0;color:#1c2a33;font-family:Georgia,'Times New Roman',serif;font-size:36px;letter-spacing:-1.4px;line-height:1.1;">We’re on it, @${safeUsername}.</h1>
        <p style="max-width:470px;margin:21px auto 0;color:#52636a;font-size:15px;line-height:1.75;">Thank you for sharing your ${safePlatform} profile. Our team is now reviewing your content, expertise, audience, and market.</p>
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin-top:28px;border:1px solid #e8ddcd;border-radius:12px;background:#faf6ee;"><tr><td style="padding:18px 21px;text-align:left;"><p style="margin:0;color:#9b701f;font-size:10px;font-weight:bold;letter-spacing:1.2px;text-transform:uppercase;">What happens next</p><p style="margin:9px 0 0;color:#42545a;font-size:13px;line-height:1.65;">We’ll develop tailored product concepts and contact you directly when they’re ready to share.</p></td></tr></table>
      </td></tr>
      <tr><td style="padding:18px 38px;background:#f6f0e5;border-top:1px solid #e8dece;color:#78817c;font-size:11px;text-align:center;">Your expertise. Your audience. Your next offer.</td></tr>
    </table>
  </td></tr></table>
</body></html>`;
}
