# 0002. Web app on Next.js (App Router)

- Status: accepted
- Date: 2026-12-30

## Context

The grammar knowledge base is mostly static content with a table of contents; the reader is a heavy client-side UI. DevPraxis already has a working Markdown article pipeline on Next.js.

## Decision

Next.js 16 with the App Router, React 19, TypeScript, Feature-Sliced Design.

## Consequences

Articles render on the server and ship little JavaScript; the DevPraxis pipeline is reused. Cost: the server/client component boundary must be designed consciously; the reader is a client component.

## Revisit when

No page benefits from server rendering (for example, articles only ever open inside the reader).
