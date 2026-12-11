---
title: Contributing
description: Work on strapcn locally.
---

## Requirements

- Bun 1.4.5
- Node.js 22.23.4+, 24.16.0+ or 26.3.0+ for the repository tooling
- A modern browser for the docs and previews

## Setup

```bash
bun install
bun run dev
```

The docs run at the URL Astro prints.

## Repository layout

```text
apps/docs              Astro + Starlight documentation
packages/catalog       Component and block source
packages/strapcn       Published npm package
examples/plain-html    No-build usage fixture
```

## Rules

- Bootstrap 6 only.
- Plain HTML, CSS and vanilla JavaScript first.
- Keep the catalog as the source for docs, previews and downloads.
