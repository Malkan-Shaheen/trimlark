# SANZIQ

SANZIQ is a React and TypeScript website for creator-focused digital product discovery.

## Public pages

- `/` — landing page and profile-analysis form
- `/contact` — support form
- `/privacy` — privacy policy
- `/terms` — terms
- `/refund-policy` — refund policy

The private workspace is available at `/admin` and is excluded from the sitemap.

## Development

Requires Node.js 20 or later.

```bash
npm install
npm run dev
```

## Validation

```bash
npm run lint
npm run build
```

Production email delivery uses Resend. Copy `.env.example` to `.env` and configure the listed server-side values.
