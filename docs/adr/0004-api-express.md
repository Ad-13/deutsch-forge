# 0004. Separate long-running API on Express

- Status: accepted
- Date: 2026-12-30

## Context

Processing an uploaded book takes minutes. Serverless functions have execution time limits. A future mobile client needs a stable REST API. DevPraxis auth is written for Express.

## Decision

Express 5 + TypeScript on Node 26 (Active LTS since October 2026), deployed as a long-running service on Render, with a job worker inside.

## Consequences

Long jobs run outside the request cycle; auth is ported, not rewritten. Cost: one more service to deploy than a Next.js-only app.

## Revisit when

—
