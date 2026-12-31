# CLAUDE.md

## Project

DeutschForge — Andrew's personal German-learning reader and a portfolio project.
Source of truth for scope, stages and decisions: `docs/plan.md` (Russian) and `docs/adr/` (one file per decision).
Read `docs/plan.md` at the start of every session and find the current stage/step there.

Monorepo (npm workspaces):

- `apps/web` — Next.js 16 (App Router), React 19, Feature-Sliced Design, CSS Modules
- `apps/api` — Express 5, Node 26 LTS (runs `.ts` directly in dev), Prisma 8, PostgreSQL on Neon
- `packages/shared` — Zod schemas and types shared by web and api
- `services/nlp` — Python, FastAPI, spaCy (German model), managed with uv

Reference repo for conventions (auth module, FSD layout, Markdown article rendering):
https://github.com/Ad-13/devpraxis — read and adapt, never copy blindly.

## Who Andrew is (context for explanations)

- Frontend developer, 6+ years with React and TypeScript, ~1.5 years Angular. Growing into fullstack.
- Backend and especially databases are his weak spot. Python only at certificate level (PCEP).
- Describes his experience as narrow: he did concrete tasks, not whole systems. Terms like NLP,
  dependency parsing, upsert, unique index, backfill must be explained on first use.
- Visual learner: schemes, ASCII diagrams, flow arrows, tables, real code. Headings and lists are welcome
  in technical explanations.
- German: B2 certificate, real speaking level around A2. The app exists so he can read a lot and speak.
  No exercises, no gamification in the product — reading, rules, AI explanations, speaking.

## How to explain (always in Russian)

- Analogy → concept → code → why this way → what would happen otherwise.
- For database and backend terms: plain technical explanation of what happens under the hood plus a short
  side note for context (like "git pull = fetch + merge"). No fantasy analogies.
- Never give code without an explanation before it and what it means in practice after it.
- Write like a human mentor. Avoid AI-writing tics: stacked connectives, reflex lists of three,
  "which shows…" tails, closing summaries and service phrases, inflated vocabulary.

## How we work

- One step = one larger commit (saves usage limits). Make the changes, explain them, propose a commit title.
  Andrew reviews the diff, commits and pushes himself. Never commit or push.
- Commit messages: no `Co-Authored-By` or session trailer lines.
- Follow the decisions in `docs/plan.md`. A decision changes only when a new fact, goal or taste appears:
  name that input, update `docs/plan.md` and the matching ADR in the same step.
- Re-check every assumption Andrew states ("I think X can do Y") against current docs before acting on it.
  When he doubts a decision, re-examine it on the merits; don't drop it or defend it by reflex.
- Before installing any package, check its current stable version and release status (stable, beta, yanked)
  and say which version you chose and why. Default is the latest stable; deviate only for a named
  fact and record it in an ADR. Linting is Oxlint with type-aware rules on TypeScript 7 (ADR 0021, 0026);
  do not add ESLint or TypeScript 6 without a new reason.
- Don't do anything Andrew could easily check yourself as homework for him — check it.

## Code rules

- API structure (ADR 0027): modules by domain in `apps/api/src/modules/<domain>`; inside a module
  routes → controller → service → repository; external providers only behind interfaces (ports) with
  adapters chosen in config. Modules never import each other's internals.

- No Tailwind. CSS Modules + CSS custom properties (design tokens), live theme switching.
- Normal URLs, never hash routing.
- UI language: English.
- "Quick", "simple", "MVP" limit scope, never quality. If the optimal solution is within reach, it is the first version.
  A deliberately weaker version only as named debt with reason, cost and Andrew's agreement.
- Before finishing a step: count DB queries per request (no N+1), indexes for new filters, error handling,
  strict types (no `any`), no secrets in code, no duplicated logic, re-renders on the client.
- Checks before proposing a commit: `npm run check`; for `services/nlp`: `uv run ruff check`, `uv run pytest`.

## Design taste (for any UI work)

- Calm, non-shouty interfaces; moderate smooth animations; subtle glow at most.
- Elements large enough to feel tangible: blocks that are blocks, buttons that are buttons. Text slightly larger
  than defaults, few small fonts. Full, finished look — not a backend developer's skeleton, but not overcrowded.
- App shell: dark theme. Reader: separate calm reading themes — soft grey "paper", sepia, night —
  with a serif reading font and adjustable size, like a good e-reader.
