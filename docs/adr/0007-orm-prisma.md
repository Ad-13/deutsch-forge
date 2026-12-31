# 0007. Prisma as ORM

- Status: accepted (updated 2026-12-31)
- Date: 2026-12-30

## Context

Andrew already used Prisma 7 in SkillForge; Prisma is common in the job market.
Prisma 8 was released on 2026-12-22 (8.0.1 is the latest stable on 2026-12-31) and supports Node 26.

## Decision

Prisma 8 (latest stable major) for schema, migrations and queries; raw SQL where Prisma cannot express
a query (vector search, GIN-indexed arrays). Release notes and the 7 → 8 changes are read at step 0.2
before the first schema is written.

Changed on 2026-12-31 from "Prisma 7": a new major was released; a new project should not start one major behind.

## Consequences

Typed queries and versioned migrations. A very fresh major may have early bugs and fewer guides.

## Revisit when

Step 0.2 finds a blocker in Prisma 8 → fall back to the latest 7.x and record why.
