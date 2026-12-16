# blog.leodnlv.com — Engineering Guide

Personal blog built on [noblog-starter](https://github.com/humbornjo/noblog-starter). Posts are hand-written Markdown; the upstream Notion/`noblog` CLI pipeline has been removed.

## Commands

- **Package manager**: pnpm 12 (`packageManager` in `package.json`); Node >= 24.
- `pnpm dev` — dev server. When running in the background, use `astro dev --background` and manage it with `astro dev status|logs|stop`.
- `pnpm build` — `astro check && astro build`; must pass before finishing structural changes.
- `pnpm preview` — serve `./dist`.
- `pnpm format` / `pnpm format:check` — Biome (does not cover `.astro`/`.svelte`).
- There is no test suite.

## Stack

- Astro 7, static output, `@astrojs/svelte` (Svelte 5 runes) for islands.
- Tailwind CSS 4 via `@tailwindcss/vite`; prose styles in `tailwind.config.mjs`, tokens in `src/styles/global.css`.
- shadcn-svelte primitives in `src/lib/components/ui/`, site components in `src/lib/components/site/`.
- Markdown via `@astrojs/markdown-satteri` with the starter's HAST plugins (`src/lib/satteri-noblog-*.js`); Shiki `css-variables` theme; MathJax.
- Fonts: Arimo (text), Hack (metadata/accents), Iosevka (code) — subset webfonts in `public/fonts/`.

## Content

- Posts: `src/pages/posts/<slug>.md` → `/posts/<slug>`. Frontmatter: `layout: ../../layouts/MarkdownPostLayout.astro`, `title`, `pubDate` (`"YYYY-MM-DD"` string), optional `tags`, `description`, `archived`. Contract in `src/lib/types.ts`; discovery in `src/lib/posts.ts` (top-level `*.md` only).
- Images: `public/images/...`, referenced with absolute paths.
- Routes: `/` (post list), `/tags` (search + tag filter, reachable from tag links and the search palette), `/posts/<slug>`, `/rss.xml`. `/blog` redirects to `/`.
- Header nav has a single "Blog" link; there is no About page.

## Guardrails

1. Do not change public post URLs (`/posts/<slug>`).
2. Keep the site fully static and core content readable without JavaScript.
3. Keep Markdown processing in the Sätteri pipeline in `astro.config.mjs`.
4. Reuse existing tokens, fonts, and components; follow the "terminal on paper" look (warm neutrals, moss accent, no cards/heavy shadows).
5. Deploys go through `.github/workflows/deploy.yml` (custom domain, `BASE_PATH=/`, `SITE_URL=https://blog.leodnlv.com`).
