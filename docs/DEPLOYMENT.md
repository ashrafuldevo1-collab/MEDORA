# MEDORA — Deployment Guide (Vercel + PostgreSQL)

This guide moves MEDORA from the local SQLite sandbox to a production deployment
on Vercel with a managed PostgreSQL database (Neon, Supabase, Vercel Postgres or
any Postgres provider).

## 1. Switch Prisma to PostgreSQL

1. Edit `prisma/schema.prisma`:

```prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}
```

2. Set `DATABASE_URL` to your Postgres connection string, e.g.

```
DATABASE_URL=postgresql://user:password@ep-cool-name.eu-central-1.aws.neon.tech/medora?sslmode=require
```

3. Push the schema and seed:

```bash
bun run db:push
bun scripts/seed.ts
```

## 2. Deploy to Vercel

1. Push the repository to GitHub/GitLab.
2. In Vercel: **New Project → Import** the repository.
3. Framework preset: **Next.js** (build command `next build`). Locally the app
   defaults to SQLite (the seeded `db/custom.db` ships in the repo, so a
   read-only demo works immediately); for Vercel switch Prisma to PostgreSQL
   as described in step 1.
4. Environment variables:

| Variable | Value |
|---|---|
| `DATABASE_URL` | your PostgreSQL connection string |
| `JWT_SECRET` | `openssl rand -base64 48` output — **required** |
| `NEXT_PUBLIC_SITE_URL` | `https://your-domain.com` (optional) |

5. Deploy. After the first deploy, run the schema push + seed once from your
   machine against the production `DATABASE_URL` (step 1.3) — Prisma migrations
   are intentionally not run automatically at build time.

## 3. Image uploads on serverless

`/api/admin/upload` writes to `public/uploads`, which is ephemeral on Vercel.
For production, either:

- mount object storage (S3 / Cloudflare R2 / Cloudinary) and adapt the route, or
- keep using remote image URLs in the admin console (every image field accepts a URL).

## 4. Database backup & recovery (PostgreSQL)

### Backup

```bash
# nightly logical backup (cron)
pg_dump "$DATABASE_URL" --format=custom --file=medora-$(date +%F).dump

# or, for Neon/Supabase, use their built-in point-in-time recovery
```

### Restore

```bash
pg_restore --clean --if-exists --dbname="$DATABASE_URL" medora-2026-11-19.dump
```

### SQLite (local dev) backup

```bash
sqlite3 db/custom.db ".backup backup-$(date +%F).db"
```

Store backups off-machine (S3/Git LFS) and test restores quarterly.

## 5. Post-deployment checklist

- [ ] `JWT_SECRET` is a fresh random value (never committed).
- [ ] Admin password changed from the demo default (see `docs/ADMIN_SETUP.md`).
- [ ] HTTPS enforced (Vercel provides this automatically — cookies flip to `Secure`).
- [ ] Rate limiting reviewed — the built-in limiter is per-instance; add a shared
      store (Upstash Redis) if you scale beyond one instance.
- [ ] Backups scheduled and a restore tested.
- [ ] Legal/compliance review completed before storing real patient data.
