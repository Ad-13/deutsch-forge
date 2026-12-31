# 0020. Local development light on the laptop

- Status: accepted
- Date: 2026-12-30

## Context

The MacBook slowed down under heavy local load before.

## Decision

Database: a Neon development branch instead of local PostgreSQL. Python runs natively through uv. Dockerfiles exist for the api and nlp services (deploy and CI); docker-compose is optional.

## Consequences

Docker is still learned through real Dockerfiles without running the whole stack locally.

## Revisit when

The laptop handles it → docker-compose for the full stack.
