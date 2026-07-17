<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# Project Development Guidelines

This file is the source of truth for how work must be done in this repository. When anything here conflicts with habits, training-data assumptions, or patterns found elsewhere, this file wins. The condensed, enforceable version of these rules lives in `.cursor/rules/`.

## HARD CONSTRAINTS (NON-NEGOTIABLE)

These are absolute. If a task seems to require breaking one, STOP and ask for clarification.

1. **Next.js App Router only.** No Pages Router.
2. **TypeScript throughout.** Every source file is `.ts`/`.tsx`.
3. **No `any`.** Prefer `unknown` + narrowing. If truly unavoidable, add an inline comment on the same line explaining why.
4. **Real API integrations only.** Use actual calls to real services (ElevenLabs, Exa, Wispr). No mocked or hardcoded data unless explicitly requested for dev/testing.
5. **Server-side API keys.** Secrets stay server-side only. Never prefix a secret with `NEXT_PUBLIC_` and never let it reach the browser.
6. **No UI component libraries.** No shadcn, MUI, Chakra, Radix, Ant Design, Headless UI, DaisyUI, or similar. Tailwind CSS only.
7. **Realistic scope.** Favor pragmatic, focused implementation over gold-plating.

## Project Overview

- **Stack:** Next.js 16 (App Router) · TypeScript (strict) · Node.js runtime for server code · Tailwind CSS v4. Single Next.js app, no separate backend.
- **Package manager:** Yarn (`nodeLinker: node-modules`). Use `yarn`, not `npm`.
- **Data:** External APIs integrated via server-side Route Handlers with typed errors and caching.
- **Architecture:** Feature-first organization with clear separation of concerns.

**Framework version notes:** This repo uses Next.js 16 and Tailwind v4. Tailwind v4 uses `@import "tailwindcss";` in `app/globals.css` with automatic content detection — there is **no `tailwind.config.ts`** and **no `@tailwind base/components/utilities` directives**. Theme tokens are defined with `@theme` in `globals.css`.

### Folder structure (feature-first, root-level — no `src/`)

```
app/            # App Router: layout, pages, globals.css
app/api/        # Route Handlers (Node runtime) — REST endpoints
components/     # Presentational + client components (Tailwind only)
lib/            # Shared logic, utilities & types
lib/api/        # API clients and integrations
```

## Common Development Commands

```bash
# Setup
cp .env.local.example .env.local   # then fill in required API keys
yarn install

# Development
yarn dev             # start dev server at http://localhost:3000

# Linting & type checking
yarn lint            # ESLint (eslint-config-next)
yarn lint --fix      # auto-fix
yarn tsc --noEmit    # type-check

# Building
yarn build           # production build (also runs type checking)
yarn start           # serve the production build
```

## Architecture Principles

### Layered architecture

- **Routes (`app/api/*`):** request handling, validation, calling external APIs, returning typed responses. Add `export const runtime = 'nodejs'` for server-side functionality.
- **Pages (`app/*`):** RSC data loading for first paint, composing client components.
- **Feature components (`components/*`):** business logic, user interactions, UI behavior.
- **Utilities (`lib/*`):** API clients, helpers, shared types, reusable logic.

### Type boundaries

- Raw API response shapes live in `lib/api/types.ts`.
- App-facing DTOs live in `lib/types.ts`.
- Never leak raw provider payloads to the client; normalize first.

### State management

- Server state for API data (RSC or our routes).
- Local component state for UI interactions.
- URL search params for shareable application state.
- Global state only when genuinely necessary (this project uses Zustand for game state).

### Component design

Single responsibility, small and focused, minimal dependencies, composition over inheritance.

## Code Standards

### Type safety

- Strict typing always (`strict`, `noUncheckedIndexedAccess`, `noImplicitOverride` enabled).
- Avoid `any` (Hard Constraint #3). Prefer `unknown` + narrowing.
- Use explicit types at module boundaries; model domain concepts with meaningful types.

### Function design

Keep functions focused and pure where possible. Reduce nesting with early returns. Extract reusable logic into `lib/`.

### Error handling

- Every route returns a typed error envelope `{ error: { code, message } }` and never throws to the client.
- Handle API failures gracefully with fallbacks or user-friendly messages.
- Wrap risky UI components in React error boundaries.

### Code organization

Group related files; keep structure predictable. Follow existing naming conventions; avoid circular dependencies. Keep configuration centralized in `lib/`.

## User Experience

- Accessibility in all UI work (semantic HTML, labels, focus states).
- Loading states and error feedback for async operations.
- Responsive design across device sizes.
- Project-specific: every voice action must have a click fallback for demo reliability.

## Code Review Checklist

Before considering work complete:

**Hard constraints**
- [ ] No `any` without an inline justification comment.
- [ ] No UI component libraries added to `package.json`.
- [ ] API keys remain server-side (no `NEXT_PUBLIC_` on secrets).

**Architecture & quality**
- [ ] Correct layer placement; proper separation of concerns.
- [ ] Code is readable, maintainable, appropriately sized.
- [ ] Raw API data normalized before reaching the UI.

**Type safety**
- [ ] Types accurate with minimal escape hatches; no needless assertions.

**Quality gate**
- [ ] `yarn lint` passes cleanly.
- [ ] `yarn build` succeeds without errors.

## Development Workflow

1. Understand requirements and review Hard Constraints.
2. Explore existing architecture and reuse established patterns.
3. Plan the implementation with realistic scope.
4. Implement incrementally with frequent testing.
5. Run quality checks (`yarn lint`, `yarn build`).

## When Uncertain

Ask clarifying questions rather than making assumptions. Prefer established project patterns over novel approaches. Never trade away a Hard Constraint for convenience.
