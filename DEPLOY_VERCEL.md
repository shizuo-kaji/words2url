# Deploy To Vercel

This project is prepared for Vercel production deployment with a remote libSQL database.

## Recommended production shape

- App hosting: Vercel
- Database: Turso or another hosted libSQL-compatible database
- Source of truth for route management: `/admin` in the app

## 1. Push the repository

Push this repository to GitHub first. Vercel can then import it directly.

## 2. Create the database

Create a hosted libSQL database and note:

- `DATABASE_URL`
- `DATABASE_AUTH_TOKEN`

Example:

```env
DATABASE_URL=libsql://your-db-name.turso.io
DATABASE_AUTH_TOKEN=...
```

## 3. Import the project into Vercel

In Vercel:

1. Add New Project
2. Import the GitHub repository
3. Keep the root directory as the repository root
4. Let Vercel auto-detect Next.js

No custom build command is required.

## 4. Set environment variables

Add these in Vercel Project Settings -> Environment Variables.

### Production

```env
DATABASE_URL=libsql://your-db-name.turso.io
DATABASE_AUTH_TOKEN=replace-me
NEXT_PUBLIC_APP_URL=https://your-project.vercel.app
APP_TIME_ZONE=Asia/Tokyo
ADMIN_PASSWORD=replace-with-a-strong-password
ADMIN_SESSION_SECRET=replace-with-a-different-strong-secret
```

### Preview

At minimum, set:

```env
DATABASE_URL=libsql://your-db-name.turso.io
DATABASE_AUTH_TOKEN=replace-me
NEXT_PUBLIC_APP_URL=https://your-project.vercel.app
APP_TIME_ZONE=Asia/Tokyo
ADMIN_PASSWORD=replace-with-a-strong-password
ADMIN_SESSION_SECRET=replace-with-a-different-strong-secret
```

If you want isolated preview data later, use a separate preview database.

## 5. Deploy

After the first import, Vercel will build and publish automatically.

The app will be available at:

- `https://<project>.vercel.app/`
- admin: `https://<project>.vercel.app/admin`
- health: `https://<project>.vercel.app/api/health`

## 6. Verify production

Check:

1. `/api/health` returns `ok: true`
2. `/admin/login` loads
3. You can log into `/admin`
4. Create a route
5. Opening `/<Word1Word2Word3>` redirects correctly

## 7. Add a custom domain

After the app is live, add your own domain in Vercel Project Settings -> Domains.

Then update:

```env
NEXT_PUBLIC_APP_URL=https://your-domain.example
```

and redeploy.

## Notes

- Local SQLite is only for development. On Vercel, use a remote database.
- `valid_until` is evaluated using `APP_TIME_ZONE`.
- The application itself provides the operator-facing route management UI, so you do not need a separate admin console for normal use.
