const escapeHtml = (value: string) => value.replace(/[&<>'"]/g, (character) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;',
}[character] ?? character));

interface AdminInviteEmailProps {
  name: string;
  username: string;
  temporaryPassword: string;
  loginUrl: string;
}

export function adminInviteEmail({ name, username, temporaryPassword, loginUrl }: AdminInviteEmailProps) {
  const safeName = escapeHtml(name);
  const safeUsername = escapeHtml(username);
  const safePassword = escapeHtml(temporaryPassword);
  const safeLoginUrl = escapeHtml(loginUrl);

  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8" /><meta name="viewport" content="width=device-width, initial-scale=1" /></head>
<body style="margin:0;padding:0;background:#fefaf5;color:#2a0d13;font-family:'Bricolage Grotesque','Avenir Next',Avenir,'Century Gothic',Futura,Arial,sans-serif;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" bgcolor="#fefaf5"><tr><td align="center" style="padding:36px 16px;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" bgcolor="#ffffff" style="max-width:620px;overflow:hidden;border:1px solid #f6e1c2;border-radius:24px;background:#ffffff;box-shadow:0 20px 55px rgba(42,13,19,.12);">
      <tr><td bgcolor="#2a0d13" style="padding:30px 38px 35px;background:#2a0d13;color:#ffffff;">
        <table role="presentation" width="100%"><tr><td style="color:#ffffff;font-size:26px;font-weight:700;letter-spacing:-.8px;">Trimlark</td><td align="right"><span style="display:inline-block;padding:7px 11px;border-radius:999px;background:#ffe0ad;color:#2a0d13;font-size:9px;font-weight:700;letter-spacing:1.1px;text-transform:uppercase;">Workspace invite</span></td></tr></table>
        <h1 style="margin:34px 0 0;color:#ffffff;font-size:36px;font-weight:600;letter-spacing:-.9px;line-height:1.16;">Welcome to the<br /><span style="color:#ffe0ad;">Trimlark workspace.</span></h1>
      </td></tr>
      <tr><td style="padding:34px 38px 18px;"><p style="margin:0;color:#2a0d13;font-size:11px;font-weight:700;letter-spacing:1.4px;text-transform:uppercase;">Administrator access</p><p style="margin:13px 0 0;color:#785044;font-size:15px;line-height:1.7;">Hi ${safeName}, an administrator account has been created for you. Use the temporary credentials below to sign in.</p></td></tr>
      <tr><td style="padding:14px 38px 28px;"><table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" bgcolor="#f7f9f8" style="border:1px solid #f6e1c2;border-radius:16px;background:#f7f9f8;">
        <tr><td style="padding:16px 18px 8px;color:#986555;font-size:10px;font-weight:700;letter-spacing:.8px;text-transform:uppercase;">Username</td><td align="right" style="padding:16px 18px 8px;color:#2a0d13;font-size:14px;font-weight:700;">${safeUsername}</td></tr>
        <tr><td style="padding:8px 18px 17px;color:#986555;font-size:10px;font-weight:700;letter-spacing:.8px;text-transform:uppercase;">Temporary password</td><td align="right" style="padding:8px 18px 17px;color:#2a0d13;font-family:ui-monospace,SFMono-Regular,Consolas,monospace;font-size:14px;font-weight:700;">${safePassword}</td></tr>
      </table></td></tr>
      <tr><td style="padding:0 38px 38px;"><a href="${safeLoginUrl}" style="display:inline-block;padding:13px 20px;border-radius:999px;background:#b23a1e;color:#ffffff;font-size:12px;font-weight:700;text-decoration:none;">Open admin workspace &nbsp;&rarr;</a><p style="margin:16px 0 0;color:#a77262;font-size:11px;line-height:1.6;">Keep these credentials private. Ask the workspace owner for a new temporary password if you did not expect this invitation.</p></td></tr>
      <tr><td align="center" bgcolor="#2a0d13" style="padding:20px 38px;background:#2a0d13;color:#f6e1c1;font-size:11px;line-height:1.5;">Trimlark &nbsp;&middot;&nbsp; Secure workspace access.</td></tr>
    </table>
  </td></tr></table>
</body></html>`;
}
