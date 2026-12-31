# 0018. Tokens stored as JSONB per sentence

- Status: accepted
- Date: 2026-12-30

## Context

Reading a page loads about 50 sentences; a token table would mean hundreds of joined rows per page.

## Decision

`Sentence.tokens` as JSONB, plus `Sentence.lemmas text[]` with a GIN index for lookups by lemma.

## Consequences

One row per sentence on the hot read path; lemma search stays indexed.

## Revisit when

Token-level analytics are needed → a separate token table.
