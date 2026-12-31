# 0011. Sentence translation with DeepL

- Status: accepted
- Date: 2026-12-30

## Context

Full-sentence translation quality matters; the DeepL API Free plan includes 500,000 characters per month.

## Decision

DeepL for sentence translation, cached in the database.

## Consequences

—

## Revisit when

The free limit is regularly exhausted → translation through the LLM.
