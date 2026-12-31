# 0016. Closed authentication ported from DevPraxis

- Status: accepted
- Date: 2026-12-30

## Context

The app runs on a public URL backed by API keys with quotas and holds personal data.

## Decision

Port the DevPraxis auth (httpOnly cookies, access and refresh tokens, CSRF) from Mongoose to Prisma. No public sign-up; the user is created by a seed script. A read-only demo login comes in stage 6.

## Consequences

Nobody can burn the API quotas through an open URL.

## Revisit when

—
