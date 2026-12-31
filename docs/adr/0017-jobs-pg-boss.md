# 0017. Background jobs in PostgreSQL

- Status: accepted
- Date: 2026-12-30

## Context

Text processing must survive restarts and be retried; adding Redis would mean another service.

## Decision

A Postgres-backed queue (pg-boss) with a worker inside the API service.

## Consequences

No extra infrastructure.

## Revisit when

Assumption checked at stage 1: current version and behaviour with Neon's sleeping compute. Load grows → BullMQ with Redis.
