# 0001. Monorepo with npm workspaces

- Status: accepted
- Date: 2026-12-30

## Context

web, api, shared schemas and the NLP service change together; types and validation must not drift between web and api.

## Decision

One repository with npm workspaces: `apps/web`, `apps/api`, `packages/shared`; the Python service lives in `services/nlp` outside the npm workspaces.

## Consequences

Shared Zod schemas are the single source of truth. Same layout as DevPraxis, so conventions carry over. CI runs all checks in one place.

## Revisit when

The NLP service needs its own release cycle or team.
