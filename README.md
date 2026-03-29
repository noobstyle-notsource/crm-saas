# Nexus CRM SaaS

Multi-tenant CRM with:
- Contacts (add/edit/delete with soft delete)
- Deal pipeline Kanban (Prospect → Qualified → Proposal → Won/Lost)
- Activity log (call/email/meeting)
- Reminder emails via background jobs (BullMQ + Redis + Resend)
- CSV import/export for contacts (streaming)
- Dashboard aggregates + cached results
- RBAC + audit log (who/when/what changed)

## Quick start (local)

1. Configure env: copy `.env.example` to `.env`
2. Run migrations:
   - `npm --prefix api run db:generate`
   - `npm --prefix api run db:migrate`
3. Start API:
   - `npm --prefix api run dev`
   - API will be at `http://localhost:3000`
4. Start Web:
   - `npm --prefix web install` (if needed)
   - `npm --prefix web run dev`
   - Web at `http://localhost:5173`

## Background jobs

`Reminder` creation enqueues a delayed BullMQ job in queue `reminders`.
`reminder.worker.js` runs a BullMQ Worker that sends emails via Resend and marks reminders as `sent`.

## Deployment (free-tier friendly)

See `docs/DEPLOY_FREE_TIER.md`.

