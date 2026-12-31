# 0026. TypeScript 7

- Status: accepted (updated 2026-12-31)
- Date: 2026-12-30

## Context

TypeScript 7 is the native (Go) port of the compiler, 8–12x faster on full builds. It does not yet provide
the JavaScript compiler API. Two tools in our stack used that API: typescript-eslint and the `next build`
type check. Next.js now runs the project-local `tsc` CLI by default, and linting moved to Oxlint, whose
type-aware engine runs on TypeScript 7 (ADR 0021).

## Decision

Plain `typescript@^7.1` in every workspace. No TypeScript 6 alias.

History: 2026-12-30 pinned to 6.0 (typescript-eslint supports `<6.1.0`); earlier on 2026-12-31 TS 7 for `tsc`
plus TS 6 under the `typescript` name; later on 2026-12-31 plain TS 7 after the switch to Oxlint.

## Consequences

One compiler version, fastest type checks. Any future tool that needs the TypeScript JavaScript API
will not work until TypeScript provides it again.

## Revisit when

We need a tool that imports the TypeScript compiler API → add `@typescript/typescript6` for that tool only.
