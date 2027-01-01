<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# Project Development Guidelines

This file is the source of truth for how work is done in this repository. When it conflicts with habits or training-data assumptions, this file wins.

## Hard constraints

If a task seems to require breaking one of these, stop and ask.

1. **Next.js App Router only.** No Pages Router.
2. **TypeScript everywhere.** Strict mode, including `noUncheckedIndexedAccess` and `noImplicitOverride`.
3. **No `any`.** Use `unknown` and narrow. If unavoidable, justify it in a comment on the same line.
4. **Real API calls only.** No mocked or hardcoded result data.
5. **Secrets stay server-side.** Never prefix a secret with `NEXT_PUBLIC_`.
6. **No UI component libraries.** Tailwind CSS only.
7. **Realistic scope.** Focused implementation over gold-plating.

## Product

A learning search tool. A visitor searches a topic and gets an AI overview with citations, plus materials labelled by credibility and difficulty. No accounts: saved items and history live in `localStorage`. The only external data provider is Exa.

## Stack

Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4, Zustand. Yarn 4 with `nodeLinker: node-modules`. Tailwind v4 has no `tailwind.config.ts`: theme tokens are defined with `@theme` in `app/globals.css`.

## Layout

```
app/                Pages, route handlers (app/api), robots, sitemap, llms.txt, icons
components/         UI components
lib/api/            Exa HTTP client, raw response types, route helpers
lib/exa/            Search, content, follow-up and trending use cases
lib/config/         Subjects: labels, trending queries, trusted domains
lib/store/          Browser-side library state
lib/                Types, scoring, cache, and the helpers below
```

## One place for each thing

| Need | Use |
| --- | --- |
| Site name, description, origin | `lib/site.ts` |
| Page metadata, noindex | `pageMetadata` / `NOINDEX` in `lib/seo.ts` |
| Internal URLs with parameters | `lib/routes.ts` |
| Difficulty levels and labels | `lib/difficulty.ts` |
| Subjects | `lib/config/categories.ts` |
| FAQ copy | `lib/faq.ts` |
| Icons | `components/Icon.tsx` |
| Client calls to our API | `lib/hooks/usePostJson.ts` |
| Data passed to client components | `toLibraryItem` in `lib/library.ts` |
| Structured data | `components/JsonLd.tsx` |

## Rules

- Raw Exa shapes stay in `lib/api/types.ts`. Normalize to the types in `lib/types.ts` before data reaches a component.
- Route handlers set `runtime = "nodejs"`, validate input, and return `{ error: { code, message } }` on failure. Provider error text is logged, never returned.
- Load data in server components where possible. Add `"use client"` only for interaction.
- Every prop of a client component is serialized into the page: pass only the fields it uses.
- Do not add a root `app/loading.tsx`: it turns 404s into streamed 200s. Put loading states in the segment that needs them.
- Semantic HTML, labelled controls, visible focus states, loading and error states.

## Search visibility

- Indexable pages: `/` and `/topics/[subject]`. `/search`, `/learn/[id]` and `/library` are `noindex`; `robots.ts` also blocks the first two, because they are unbounded and cost an Exa call per crawl.
- A new indexable page needs `pageMetadata`, one `<h1>`, and an entry in `app/sitemap.ts` and `app/llms.txt/route.ts`.
- FAQ text, JSON-LD and llms.txt all come from `lib/faq.ts`. Every claim there must match the code: update it when scoring, difficulty or storage changes.
- Never add invented ratings, counts, dates or testimonials.

## Before finishing

```bash
yarn lint
yarn build
yarn tsc --noEmit
```

There is no test suite. Check UI changes in a browser at phone and desktop widths.
