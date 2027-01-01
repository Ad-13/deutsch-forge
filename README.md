# DeutschForge

A personal German-learning reader. Upload a text, read it, and understand every word in context:
lemma, gender and plural, a translation that fits the sentence, separable verbs glued back together
(`Ich rufe dich morgen an` → _anrufen_), the grammar rule behind the sentence with a link to an article,
an AI answer to "why is it like this?", and audio. Later: spoken conversations with an AI partner.

No streaks, no games — reading, rules and speaking.

> Status: **Stage 0 — foundation** (see [docs/plan.md](docs/plan.md)).

## Architecture

```
apps/web (Next.js) ──REST──▶ apps/api (Express) ──▶ PostgreSQL (Neon) + pgvector
                               │   ├─ job worker: text processing pipeline
                               │   ├─ AI adapter ──▶ Gemini (OpenAI-compatible API)
                               │   ├─ translation adapter ──▶ DeepL
                               │   └─ TTS adapter ──▶ browser / Azure
                               └──HTTP──▶ services/nlp (FastAPI + spaCy)
packages/shared: Zod schemas, types, grammar-rule registry
```

Why a Python service: German needs a real dependency parser to link a separated prefix back to its verb.
spaCy's German model marks it explicitly (`svp`, separable verb prefix); nothing comparable exists in the
JavaScript ecosystem. See [ADR 0005](docs/adr/0005-nlp-python-spacy.md).

## Stack

| Layer       | Technology                                                                        |
| ----------- | --------------------------------------------------------------------------------- |
| Web         | Next.js 16 (App Router), React 19, TypeScript, CSS Modules, Feature-Sliced Design |
| API         | Node 26, Express 5, Prisma 8, Zod                                                 |
| NLP         | Python, FastAPI, spaCy, uv                                                        |
| Data        | PostgreSQL (Neon), pgvector, full-text search                                     |
| AI & speech | Gemini, DeepL, Web Speech / Azure Speech                                          |
| Quality     | Oxlint (type-aware), Prettier, Vitest, Playwright, ruff, pytest, GitHub Actions   |
| Hosting     | Vercel (web), Render (api, nlp), Neon (database)                                  |

## Repository layout

```
apps/
  web/          Next.js frontend            (stage 0.3)
  api/          Express API + job worker    (stage 0.2)
packages/
  shared/       Zod schemas and types
services/
  nlp/          FastAPI + spaCy             (stage 0.4)
docs/
  plan.md       scope, stages, decision register
  adr/          architecture decision records
```

## Getting started

Requirements: Node 26 (`.nvmrc`), npm.

```bash
npm install
npm run check   # lint + format check + typecheck + tests
```

### API

```bash
cp apps/api/.env.example apps/api/.env   # then fill it in; every variable is explained in the file
npm run db:migrate -w @deutsch-forge/api # create the tables
npm run db:seed -w @deutsch-forge/api    # create your user; there is no public sign-up
npm run dev:api                          # http://localhost:3000/health
```

After changing `apps/api/src/db/contract.prisma`:

```bash
npm run db:emit -w @deutsch-forge/api
npm run db:plan -w @deutsch-forge/api -- --name <what_changed>
npm run db:migrate -w @deutsch-forge/api
```

The tests start their own in-memory PostgreSQL and never touch the database from `.env`.

Setup for the web and nlp services is added as each one lands in stage 0.

## Decisions

Every architectural decision has a short record in [docs/adr](docs/adr/README.md):
context, decision, consequences and what would make us revisit it.
