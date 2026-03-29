# Performance & Research Notes

## Query plan / indexes (complex filter + sort)

Key endpoints:
- `GET /api/contacts` (multi-field search + sorting + pagination)
- dashboard aggregates (`Deal` aggregate + groupBy + upcoming deadlines)

Recommendations to validate with `EXPLAIN (ANALYZE, BUFFERS)`:
- Add/verify composite indexes that match where/orderBy patterns.
- For contact listing, the query shape is typically:
  - `WHERE tenantId AND deletedAt IS NULL`
  - optional `status` and `OR`-search across `name/email/company`
  - `ORDER BY sortField`

## CSV import for 10,000+ rows

The import handler streams the CSV file and batches inserts:
- parse stream → collect N rows → `prisma.contact.createMany({ data: ... })`
- pauses/resumes the parser while flushing

Research checklist:
- test on large files (100k+) to find optimal `BATCH` size
- confirm memory stays stable (no full-file buffering)
- consider `skipDuplicates` only with real unique constraints

## Dashboard aggregate caching strategy

Dashboard computes aggregates via Prisma:
- `sum` of won deals
- conversion rate = `wonCount / totalDeals`
- stage breakdown via `groupBy`
- upcoming deadlines filter by `expectedCloseDate` range

Caching options:
- cache by `tenantId` with a TTL (seconds)
- invalidate cache on write paths (contact/deal/reminder/activity changes) if needed

## Background jobs reliability

Reminder delivery should use:
- Redis-backed queues for retries/delays
- idempotent worker logic (only transition `pending` → `sent`)

