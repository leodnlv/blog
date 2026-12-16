# blog.leodnlv.com

Personal blog built on [noblog-starter](https://github.com/humbornjo/noblog-starter) (Astro 7, Svelte 5, Tailwind 4). Posts are plain Markdown; the Notion pipeline from the upstream starter is not used.

## Commands

| Command | Purpose |
| --- | --- |
| `pnpm install` | Install dependencies (pnpm 12, Node 24+) |
| `pnpm dev` | Start the dev server |
| `pnpm build` | `astro check` + static build to `./dist` |
| `pnpm preview` | Serve the production build |
| `pnpm format` | Format sources with Biome |

## Writing a post

Add `src/pages/posts/<slug>.md`; it is served at `/posts/<slug>`:

```md
---
layout: ../../layouts/MarkdownPostLayout.astro
title: "..."
pubDate: "2026-12-15"
tags: ["software"]
description: "..."
---
```

Images go in `public/images/` and are referenced with absolute paths (`/images/...`).

## Deployment

Pushing to `main` builds and deploys to GitHub Pages via `.github/workflows/deploy.yml` (custom domain `blog.leodnlv.com`, `BASE_PATH=/`).
