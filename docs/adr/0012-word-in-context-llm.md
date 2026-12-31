# 0012. Word-in-context translation through the LLM with a cache

- Status: accepted
- Date: 2026-12-30

## Context

A dictionary gives all meanings; the reader needs the one that fits this sentence.

## Decision

Gemini explains the word in its sentence; results are cached by lemma plus sentence hash.

## Consequences

Each question is paid for at most once.

## Revisit when

—
