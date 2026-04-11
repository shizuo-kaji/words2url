# Wordir

Wordir is a rebuilt version of the original Django prototype for human-readable URL shortcuts.
Instead of random hashes, each shortcut is defined by three words and published as a path like:

`/BlueRiverStone`

The current implementation is a modern Next.js app with an in-app admin UI.

## Stack

- Next.js App Router
- TypeScript
- libSQL via `@libsql/client`
- Local SQLite for development, remote libSQL/Turso for production

## Features

- Public redirect route at `/:triplet`
- Three-word management UI at `/admin`
- Password-gated admin login
- Click counting
- Optional `valid until` date in `YYYY-MM-DD`
- Local-first development using `file:wordir.local.db`

## Local development

1. Copy `.env.example` to `.env.local`
2. Install dependencies:

```bash
npm install
```

3. Start the dev server:

```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000)

## Environment variables

- `DATABASE_URL`
  - Local default: `file:wordir.local.db`
  - Production example: `libsql://your-db.turso.io`
- `DATABASE_AUTH_TOKEN`
  - Required for remote libSQL providers such as Turso
- `NEXT_PUBLIC_APP_URL`
  - Public base URL used in the admin UI
- `APP_TIME_ZONE`
  - Optional timezone for date-based expiration checks
  - Default: `Asia/Tokyo`
- `ADMIN_PASSWORD`
  - Required to protect `/admin` in production
- `ADMIN_SESSION_SECRET`
  - Cookie value used after a successful login

## Deployment

Recommended production setup:

- Hosting: Vercel
- Database: Turso or another libSQL-compatible hosted database

This keeps the app compatible with free hosting while still allowing persistent data.

## Vercel production

The repository is prepared for Vercel deployment.

- Health endpoint: `/api/health`
- Upload exclusions: `.vercelignore`
- Step-by-step guide: [DEPLOY_VERCEL.md](/Users/kaji/Library/CloudStorage/Dropbox/maple/wordir/DEPLOY_VERCEL.md)
