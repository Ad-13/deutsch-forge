# 0006. PostgreSQL on Neon with pgvector and full-text search

- Status: accepted
- Date: 2026-12-30

## Context

Data is relational (collection → document → sentence → lemma). Stage 4 needs vector search over articles for RAG.

## Decision

PostgreSQL on Neon; pgvector for embeddings; built-in full-text search with the `german` configuration.

## Consequences

One database for relational data, search and vectors. Neon's free plan includes pgvector; its compute sleeps after 5 minutes of inactivity.

## Revisit when

—
