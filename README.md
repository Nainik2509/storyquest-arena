# StoryQuest Arena

Search any topic and get an AI overview with source links, plus learning materials labelled by credibility and difficulty. No sign-up: the library is stored in the browser.

Built with Next.js 16 (App Router), TypeScript, Tailwind CSS v4 and the [Exa](https://exa.ai) API.

## Setup

Needs Node.js 20+ and Yarn 4 (`corepack enable`).

```bash
yarn install
cp .env.local.example .env.local
```

| Variable | Purpose |
| --- | --- |
| `EXA_API_KEY` | Server-side Exa key. Required. |
| `NEXT_PUBLIC_APP_URL` | Public origin, used for canonical URLs, sitemap, robots, llms.txt and share images. Read at build time. |

## Commands

```bash
yarn dev            # http://localhost:3000
yarn lint
yarn tsc --noEmit
yarn build
yarn start
```

## Pages

| URL | Indexed | Content |
| --- | --- | --- |
| `/` | Yes | Search, trending materials, how it works |
| `/topics/[subject]` | Yes | Materials for one subject, revalidated hourly |
| `/search` | No | Results, AI overview, filters |
| `/learn/[id]` | No | Reader for one source |
| `/library` | No | Saved and recently viewed |

## Project layout

```text
app/          # Pages, API routes, robots, sitemap, llms.txt, icons, share image
components/   # UI components
lib/          # Exa client, normalization, scoring, site and SEO helpers
```

Conventions for contributors and coding agents are in [AGENTS.md](AGENTS.md).

## Deploying

1. Set `EXA_API_KEY` and `NEXT_PUBLIC_APP_URL` (the real `https://` origin) before building.
2. Submit `/sitemap.xml` in Google Search Console and Bing Webmaster Tools.

The API routes have no rate limit, so add one at the host before public launch: each uncached request costs an Exa call.
