# Deploy (Free Tier)

This app is designed to run on free tiers with a clean separation:

- Node.js API (Express) + background worker in the same Node runtime
- PostgreSQL (Neon free tier)
- Redis (Upstash free tier) for BullMQ
- Email (Resend free tier)

## Services mapping

1. Node.js API → Railway free tier
2. PostgreSQL → Neon.tech
3. Redis (BullMQ) → Upstash
4. Email → Resend.com

## Environment variables

Create `.env` from `.env.example` and set:
- `DATABASE_URL` (Neon)
- `REDIS_URL` (Upstash)
- `RESEND_API_KEY` (Resend)
- `RESEND_FROM` (optional)
- `JWT_SECRET`, `FRONTEND_URL`
- `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`

## Railway deployment notes

- Start command: run the API entrypoint `api/src/index.js`
  - The worker is started automatically because `api/src/index.js` requires `./jobs/reminder.worker`.
- Ensure Redis and Resend env vars are present before start.

## CSV + Dashboard performance

CSV import/export uses streaming IO (no full-file buffering). Dashboard uses aggregate queries and caches computed results in Redis (when available).

