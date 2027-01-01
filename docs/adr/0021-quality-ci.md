# 0021. Quality gates: Oxlint, Prettier, tests, CI

- Status: accepted (updated 2026-12-31)
- Date: 2026-12-30

## Context

Type-aware lint rules (`no-floating-promises`, `no-misused-promises`) are the most valuable checks for an
async-heavy API. With ESLint they come from typescript-eslint, which imports the TypeScript compiler API;
TypeScript 7 does not provide that API yet, so ESLint would force us to keep TypeScript 6 around.
Oxlint's type-aware mode (tsgolint) is stable since July 2026, runs on typescript-go (TypeScript 7),
covers 59 of 61 typescript-eslint type-aware rules and ships React and Next.js rules built in.
Oxfmt, the matching formatter, is still 0.x.

## Decision

- Linting: Oxlint with `--type-aware` (`oxlint` + `oxlint-tsgolint`), config in `.oxlintrc.json`.
- Formatting: Prettier.
- Tests: Vitest, Playwright from stage 2; Python: ruff + pytest.
- API tests run over HTTP against PGlite (PostgreSQL compiled to WebAssembly, in memory) with the real
  migrations applied. No Docker and no Neon access, so they fit ADR 0020 and need no secrets in CI.
  Limit: PGlite runs transactions one at a time, so real lock contention is not reproduced.
- GitHub Actions run all checks on every push.

Changed on 2026-12-31 from "ESLint + Prettier": the ESLint setup was carried over from DevPraxis without
comparing alternatives; Oxlint type-aware linting on TypeScript 7 removes the need for TypeScript 6.
Verified: a floating promise and an explicit `any` are reported; `npm run check` passes.

## Consequences

Sub-second linting with real type information; one TypeScript version in the repo.
Cost: a smaller plugin ecosystem than ESLint (Oxlint runs ESLint-compatible JS plugins when needed).

## Revisit when

- Oxfmt reaches 1.0 → replace Prettier (`oxfmt --migrate prettier`).
- A rule we need exists only as an ESLint plugin and does not run through Oxlint JS plugins.
