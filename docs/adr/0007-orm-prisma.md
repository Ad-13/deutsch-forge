# 0007. Prisma as ORM

- Status: accepted (updated 2026-12-31, confirmed at step 0.2)
- Date: 2026-12-30

## Context

Andrew already used Prisma 7 in SkillForge; Prisma is common in the job market.
Prisma 8 was released on 2026-12-22 (8.0.1 is the latest stable on 2026-12-31) and supports Node 26.

## Decision

Prisma 8 (latest stable major) for schema, migrations and queries; raw SQL where Prisma cannot express
a query (vector search, GIN-indexed arrays). Release notes and the 7 → 8 changes are read at step 0.2
before the first schema is written.

Changed on 2026-12-31 from "Prisma 7": a new major was released; a new project should not start one major behind.

Step 0.2 read the 8.0.1 release notes and found no blocker: PostgreSQL support is Generally Available.
What differs from 7 and matters here:

- `schema.prisma` → `src/db/contract.prisma`; `prisma generate` → `prisma contract emit`, which writes
  `contract.json` and `contract.d.ts` (both committed).
- `migrate dev` → `migration plan` (writes a TypeScript migration, needs no database), then `db migrate`.
- `@prisma/client` → `@prisma/orm-postgres` over the `pg` driver; queries are chains such as
  `db.orm.public.User.whereUnique({ email }).first()`.
- `undefined` in a filter and a write without a filter are errors.
- No filters on list columns (`has`) or inside JSON: `Sentence.lemmas` (ADR 0018) is searched with raw SQL.

One direct Neon connection string serves the app and the migrations. The pooled one (`-pooler`) is meant
for many short-lived clients; this API is one long-running process with its own pool.

## Consequences

Typed queries and versioned migrations. A very fresh major may have early bugs and fewer guides.

## Revisit when

A bug in Prisma 8 blocks a stage → fall back to the latest 7.x (supported until June 2028) and record why.
