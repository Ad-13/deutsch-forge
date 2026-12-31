# 0008. Grammar articles as Markdown files in the repo

- Status: accepted
- Date: 2026-12-30

## Context

DevPraxis renders Markdown with react-markdown, rehype-slug and github-slugger, including a table of contents. Articles are written with Claude and reviewed like code.

## Decision

Articles live in `content/grammar/` as Markdown with frontmatter (section, order, rules). A `content:sync` script upserts them into the database for search and embeddings. Changed on 30.12.2026 from MDX to Markdown because the proven DevPraxis pipeline exists.

## Consequences

Content is versioned in git; custom blocks (toggles, coloured verbs) come from react-markdown component overrides.

## Revisit when

Editing articles inside the app UI becomes a need → articles move into the database with an editor.
