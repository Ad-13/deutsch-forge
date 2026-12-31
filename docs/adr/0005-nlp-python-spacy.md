# 0005. NLP service in Python with spaCy

- Status: accepted
- Date: 2026-12-30

## Context

The core feature links a separated prefix back to its verb (`rufe … an` → `anrufen`). This needs a German dependency parser. JavaScript has no comparable German parser; an LLM per sentence is slow, non-deterministic and hits free-tier daily limits on whole books.

## Decision

A small FastAPI service with spaCy's German model, managed with uv. Endpoint `/analyze` returns tokens, lemma, part of speech, dependency label and head, plus glued separable verbs (label `svp`).

## Consequences

Free, fast, deterministic parsing. Cost: a third service and the model's memory on the host.

## Revisit when

Stage 0.4 spike: separable-verb linking accuracy below 90% on a golden set of 50 real sentences → parsing moves to the LLM and the Python service is dropped.
