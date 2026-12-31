# 0027. API architecture: modular monolith, layers, ports and adapters

- Status: accepted
- Date: 2026-12-31

## Context

The API grows by domain (auth, documents, reader, grammar, AI, speech) and talks to several external
providers (Gemini, DeepL, Azure, the NLP service) that may be replaced later. One developer, one deployable.

## Decision

- **Modular monolith:** one Express app split into modules under `apps/api/src/modules/<domain>`.
  A module exposes a small public interface; other modules never import its internals.
- **Layers inside a module:** routes → controller (HTTP in/out, Zod validation) → service (business logic)
  → repository (Prisma). Controllers hold no logic, services know nothing about HTTP.
- **Ports and adapters for external services:** services depend on interfaces (`Translator`, `AiClient`,
  `SpeechSynthesizer`, `NlpClient`); concrete providers are adapters chosen in configuration.
- The Python NLP service is separate only because of the language, not as a microservice strategy.

## Consequences

Providers change in one place; modules stay testable with fake adapters; the code base has clear seams
for new features. Cost: a little more structure than a flat Express app.

## Revisit when

A module needs independent scaling or deployment → extract it into a service.
