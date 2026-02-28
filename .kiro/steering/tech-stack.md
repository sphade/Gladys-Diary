---
inclusion: always
---

# Tech Stack & Conventions

## Stack

- **Framework:** SvelteKit (Svelte 5 with runes)
- **Styling:** Tailwind CSS v4
- **Database:** PostgreSQL via Drizzle ORM
- **Auth:** better-auth (email/password)
- **Deployment:** Cloudflare Pages
- **Runtime:** Bun (local dev), Node.js (production)
- **Language:** TypeScript (strict)

## Project Structure

```
src/
  lib/
    server/       # Server-only code (db, auth, utilities)
      db/         # Drizzle schema and database client
    components/   # Reusable Svelte components
    stores/       # Svelte stores / state
    utils/        # Shared utility functions
  routes/         # SvelteKit file-based routing
```

## Conventions

### SvelteKit

- Use Svelte 5 runes (`$state`, `$derived`, `$effect`, `$props`) — no legacy reactive syntax.
- Server-side logic goes in `+page.server.ts` / `+layout.server.ts` / `+server.ts` files.
- Prefer `load` functions for data fetching over client-side fetch.
- Use form actions for mutations where possible.

### Drizzle ORM

- Schema lives in `src/lib/server/db/schema.ts`.
- Use `drizzle-kit` for migrations (`db:generate`, `db:migrate`, `db:push`).
- All database access happens server-side only.

### Styling

- Tailwind v4 utility classes directly in markup.
- No component library. Build UI from scratch to keep it minimal.
- Dark mode support from day one (use Tailwind's `dark:` variant).

### TypeScript

- Strict mode. No `any` unless absolutely unavoidable.
- Prefer explicit types over inference for function signatures.
- Use Zod for runtime validation of user input.

### General

- No client-side JavaScript frameworks beyond Svelte.
- Tiptap (ProseMirror-based) is the rich text editor engine (same as Substack). No other third-party editors.
- Keep dependencies minimal. Every new package needs a good reason.
- Prettier for formatting (already configured).
- Use `bunx` instead of `npx` for running package binaries (Bun is the local dev runtime).
