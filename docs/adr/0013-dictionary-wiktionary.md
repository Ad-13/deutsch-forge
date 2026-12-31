# 0013. Offline dictionary data from Wiktionary

- Status: accepted
- Date: 2026-12-30

## Context

Gender, article and plural must be shown instantly and for free.

## Decision

Import Wiktionary-derived data (kaikki.org extract) into a `Lemma` table.

## Consequences

Instant lookups without API calls.

## Revisit when

Assumption checked at the start of stage 1: format, licence and coverage of German lemmas.
