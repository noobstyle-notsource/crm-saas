# Architecture

## Multi-tenant (PostgreSQL schema)

Each tenant has isolated data via `tenantId` on:
- `Contact`, `Deal`, `Activity`, `Reminder`, `AuditLog`
- `User`, `Role`

API queries enforce `tenantId` scoping and also validate that referenced records
(e.g. `contactId` for deals/reminders/activities) belong to the same tenant.

## RBAC (permission matrix)

`Role.permissions` is a `string[]` permission list checked by middleware:
- if role has `*` → all permissions
- otherwise requires exact permission string (e.g. `contacts:read`, `deals:write`)

Default roles are created on first tenant creation:
- `Admin` (`*`)
- `Manager` (contacts + deals + `audit:read`)
- `Sales` (contacts + deals read/write)

## Soft delete pattern

Contacts use `deletedAt` (nullable timestamp).
- List/get endpoints filter `deletedAt: null`
- Deals/reminders/activities hide soft-deleted contacts by filtering on relations

## Background jobs (BullMQ + Redis)

Reminder email delivery is queued as a delayed BullMQ job:
- queue: `reminders`
- job processor loads `Reminder` + related `User` + `Contact`
- sends email via Resend and updates reminder status to `sent`

## Audit log

`AuditLog` stores:
- who (`userId`)
- when (`createdAt`)
- what (`action`, `resource`, `resourceId`, plus `before`/`after` JSON snapshots)

Write paths include:
- contact CRUD
- deal CRUD + pipeline stage moves
- reminder creation
- activity creation

## CSV streaming (10k+ rows)

CSV import uses node streaming + batch inserts to avoid loading entire files.
CSV export uses cursor-based pagination and streams CSV to the response.

