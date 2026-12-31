# 0010. AI behind an adapter; Gemini as the main provider

- Status: accepted
- Date: 2026-12-30

## Context

Owner's decision on 30.12.2026. Gemini offers an OpenAI-compatible endpoint, so the OpenAI SDK works with a different `baseURL`, key and model, the same way DevPraxis switches providers.

## Decision

An AI adapter on the `openai` SDK; Gemini is the default provider.

## Consequences

Free tier for development and personal use. The free tier's data is used by Google to improve its products, so it is only for non-personal content.

## Revisit when

Personal data (CV, notes) enters the app → paid tier or another provider for those features.
