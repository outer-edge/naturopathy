# Naturopathy Product Recommendations (Next.js + Vercel)

Production-ready scaffold for a practitioner workflow: upload appointment summary, create product recommendations, send secure link to patient.

## Stack
- Next.js App Router (TypeScript)
- Clerk for auth (JWT with role claims)
- Vercel Postgres + Drizzle ORM
- Vercel Blob for file storage
- SendGrid for transactional email
- Vercel Cron for nightly jobs

## Getting Started
1. Copy env vars
```bash
cp .env.example .env.local
```
2. Fill in Clerk, Postgres, Blob, SendGrid, and `APP_BASE_URL`.
3. Install deps
```bash
pnpm install
```
4. Push DB schema
```bash
pnpm db:push
```
5. Seed demo data
```bash
pnpm seed
```
6. Run dev
```bash
pnpm dev
```

## Deploy
- Set env vars in Vercel project settings
- `vercel.json` includes a nightly cron to `GET /api/cron/nightly`

## Notes
- All timestamps stored in UTC; patients have an IANA timezone (default Pacific/Auckland)
- Edge runtime for read endpoints; Node runtime for DB writes, blob, email, cron