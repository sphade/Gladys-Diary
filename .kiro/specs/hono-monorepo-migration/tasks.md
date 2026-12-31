# Implementation Plan: Hono Monorepo Migration

## Overview

Migrate the Gladys Diary monolithic SvelteKit app into a Bun workspaces monorepo with three packages: `packages/shared` (Drizzle schemas, Zod validators, types), `packages/api` (Hono backend), and `packages/web` (SvelteKit frontend). Each task builds incrementally — shared package first, then API, then frontend rewiring — ending with full integration.

## Tasks

- [x] 1. Scaffold monorepo structure and shared package
  - [x] 1.1 Create root monorepo package.json and tsconfig.json
    - Create root `package.json` with `"workspaces": ["packages/shared", "packages/api", "packages/web"]` and root scripts (`dev`, `dev:api`, `dev:web`, `build`, `check`, `db:generate`, `db:migrate`, `db:push`)
    - Create root `tsconfig.json` with shared strict-mode settings (strict, esModuleInterop, forceConsistentCasingInFileNames, resolveJsonModule, skipLibCheck, sourceMap, moduleResolution: bundler, module: ESNext, target: ESNext)
    - _Requirements: 1.1, 1.2, 1.4_

  - [x] 1.2 Create `packages/shared` with Drizzle schema, Zod validators, and types
    - Create `packages/shared/package.json` with name `@gladys/shared`, type module, exports `"./src/index.ts"`, dependencies on `drizzle-orm` and `zod`
    - Create `packages/shared/tsconfig.json` extending root tsconfig
    - Move `src/lib/server/db/schema.ts` and `src/lib/server/db/auth.schema.ts` into `packages/shared/src/schema/` (split into `tables.ts`, `auth.ts`, `relations.ts`)
    - Move `src/lib/server/validation.ts` into `packages/shared/src/validators.ts`
    - Create `packages/shared/src/types.ts` with `Letter`, `Folder`, `User`, `NewLetter`, `NewFolder` types inferred from Drizzle schema
    - Create `packages/shared/src/index.ts` barrel export for all schemas, validators, and types
    - Ensure no imports from `$env`, `$app`, `./$types`, or any Hono/SvelteKit-specific modules
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5_

  - [ ]* 1.3 Write unit tests for shared package exports
    - Create `packages/shared/src/__tests__/exports.unit.test.ts`
    - Verify all expected Drizzle table definitions are exported (user, session, account, verification, folder, letter)
    - Verify all Zod validators are exported (createLetterSchema, updateLetterSchema, moveLetterSchema, createFolderSchema, renameFolderSchema)
    - Verify all TypeScript types are exported
    - Verify no SvelteKit-specific or Hono-specific imports exist in the shared package source
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5_

- [x] 2. Checkpoint — Shared package compiles and tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [x] 3. Implement Hono API backend — auth and middleware
  - [x] 3.1 Scaffold `packages/api` with Hono app entry point
    - Create `packages/api/package.json` with name `@gladys/api`, type module, dependency on `@gladys/shared` (workspace:*), `hono`, `@hono/zod-validator`, `better-auth`, `drizzle-orm`, `postgres`
    - Create `packages/api/tsconfig.json` extending root tsconfig
    - Create `packages/api/src/index.ts` with Hono app, CORS middleware (origin from env, credentials: true), and route mounting
    - Create `packages/api/src/db.ts` — initialize Drizzle client using `@gladys/shared` schema and `DATABASE_URL` env var
    - Export `AppType` from the Hono app for RPC client usage
    - _Requirements: 3.4, 3.7, 9.1_

  - [x] 3.2 Implement auth middleware and better-auth integration
    - Create `packages/api/src/auth.ts` — configure better-auth with Hono adapter, email/password enabled, drizzleAdapter using shared schema, databaseHooks for default folder creation on user signup ("My Letters" + "Community")
    - Create `packages/api/src/routes/auth.ts` — mount better-auth handler on `/api/auth/**`
    - Create `packages/api/src/middleware/auth.ts` — `requireAuth` middleware that validates session via `auth.api.getSession()`, returns 401 if no session, sets `user` and `session` on context
    - _Requirements: 4.1, 4.2, 4.3, 4.4_

  - [ ]* 3.3 Write property test for auth middleware (Property 1)
    - **Property 1: Auth middleware rejects unauthenticated requests**
    - Create `packages/api/src/__tests__/auth.pbt.test.ts`
    - For any protected endpoint and any request without a valid session cookie, verify 401 is returned
    - For any request with a valid session cookie, verify 401 is NOT returned
    - **Validates: Requirements 4.2, 4.3**

- [x] 4. Implement Hono API — letter routes
  - [x] 4.1 Implement letter CRUD endpoints
    - Create `packages/api/src/routes/letters.ts` with:
      - `POST /letters` — validate with `createLetterSchema`, insert letter, return 201
      - `PATCH /letters/:id` — validate with `updateLetterSchema`, partial update, return updated letter
      - `DELETE /letters/:id` — delete letter scoped to user, return 204
      - `PATCH /letters/:id/move` — validate with `moveLetterSchema`, set isPublic based on target folder's isSpecial, return updated letter
    - All endpoints use `requireAuth` middleware
    - All endpoints scope queries to authenticated user (return 404 for cross-user access)
    - _Requirements: 3.1, 3.5, 3.6, 7.1, 7.2, 7.3, 7.4, 7.5, 7.6_

  - [ ]* 4.2 Write property test for letter creation round trip (Property 3)
    - **Property 3: Letter creation round trip**
    - Create `packages/api/src/__tests__/letters.pbt.test.ts`
    - For any valid letter creation payload, POST returns 201 with all provided fields, generated id, userId matching auth user, and valid ISO timestamps
    - **Validates: Requirements 7.1**

  - [ ]* 4.3 Write property test for letter partial update (Property 4)
    - **Property 4: Letter partial update preserves unspecified fields**
    - Add to `packages/api/src/__tests__/letters.pbt.test.ts`
    - For any existing letter and any non-empty subset of updatable fields, PATCH updates exactly those fields and leaves others unchanged (except updatedAt)
    - **Validates: Requirements 7.2**

  - [ ]* 4.4 Write property test for move sets isPublic (Property 5)
    - **Property 5: Move sets isPublic based on target folder type**
    - Add to `packages/api/src/__tests__/letters.pbt.test.ts`
    - For any letter and any target folder (special/non-special/null), move sets isPublic correctly
    - **Validates: Requirements 7.3, 7.4**

  - [ ]* 4.5 Write property test for letter deletion (Property 6)
    - **Property 6: Letter deletion removes the record**
    - Add to `packages/api/src/__tests__/letters.pbt.test.ts`
    - For any existing letter, DELETE returns 204 and the letter no longer appears in app-data
    - **Validates: Requirements 7.5**

- [x] 5. Implement Hono API — folder routes and app-data
  - [x] 5.1 Implement folder CRUD endpoints
    - Create `packages/api/src/routes/folders.ts` with:
      - `POST /folders` — validate with `createFolderSchema`, insert folder with isSpecial=false, return 201
      - `PATCH /folders/:id` — validate with `renameFolderSchema`, update name, return updated folder
      - `DELETE /folders/:id` — check isSpecial (return 403 if true), delete folder scoped to user, return 204
    - All endpoints use `requireAuth` middleware
    - All endpoints scope queries to authenticated user (return 404 for cross-user access)
    - _Requirements: 3.2, 3.5, 3.6, 8.1, 8.2, 8.3, 8.4, 8.5_

  - [x] 5.2 Implement GET /api/app-data endpoint
    - Create `packages/api/src/routes/app-data.ts`
    - Return authenticated user's session info, all folders (ordered by createdAt asc), and all letters (ordered by updatedAt desc) in a single JSON response
    - Use `requireAuth` middleware
    - _Requirements: 3.3_

  - [ ]* 5.3 Write property test for folder creation (Property 7)
    - **Property 7: Folder creation defaults isSpecial to false**
    - Create `packages/api/src/__tests__/folders.pbt.test.ts`
    - For any valid folder name, POST returns 201 with isSpecial=false
    - **Validates: Requirements 8.1**

  - [ ]* 5.4 Write property test for folder rename (Property 8)
    - **Property 8: Folder rename updates only the name**
    - Add to `packages/api/src/__tests__/folders.pbt.test.ts`
    - For any existing non-special folder and any valid new name, PATCH updates name and leaves isSpecial, userId, createdAt unchanged
    - **Validates: Requirements 8.2**

  - [ ]* 5.5 Write property test for folder deletion (Property 9)
    - **Property 9: Folder deletion removes the record**
    - Add to `packages/api/src/__tests__/folders.pbt.test.ts`
    - For any existing non-special folder, DELETE returns 204 and the folder no longer appears in app-data
    - **Validates: Requirements 8.3**

  - [ ]* 5.6 Write property test for validation errors (Property 2)
    - **Property 2: Invalid request bodies produce 400 errors**
    - Create `packages/api/src/__tests__/validation.pbt.test.ts`
    - For any endpoint that accepts a JSON body and any request body that fails Zod validation, verify 400 is returned and no database mutation occurs
    - **Validates: Requirements 3.6**

  - [ ]* 5.7 Write property test for cross-user isolation (Property 10)
    - **Property 10: Cross-user resource isolation**
    - Create `packages/api/src/__tests__/isolation.pbt.test.ts`
    - For any resource owned by user A and any request from user B, verify 404 is returned and the resource is unchanged
    - **Validates: Requirements 7.6, 8.5**

- [x] 6. Checkpoint — API compiles and all tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [x] 7. Implement Hono API — deployment config
  - [x] 7.1 Create wrangler.toml and Drizzle Kit configs for packages/api
    - Create `packages/api/wrangler.toml` for Cloudflare Workers deployment
    - Move/create Drizzle Kit config files (`drizzle.config.ts`, `drizzle-dev.config.ts`, `drizzle-staging.config.ts`) in `packages/api/`, referencing `@gladys/shared` schema
    - Add `db:generate`, `db:migrate`, `db:push` scripts to `packages/api/package.json`
    - Add `dev` script to `packages/api/package.json` (e.g., `wrangler dev` or `bun run --hot src/index.ts`)
    - _Requirements: 9.4, 9.5, 10.2, 10.4_

- [x] 8. Adapt SvelteKit frontend as pure UI layer
  - [x] 8.1 Scaffold `packages/web` and move SvelteKit app
    - Create `packages/web/package.json` with name `@gladys/web`, type module, dependencies on `@gladys/api` (workspace:*, type-only), `@gladys/shared` (workspace:*), `hono`, `better-auth`
    - Move all SvelteKit files (`src/`, `static/`, `svelte.config.js`, `vite.config.ts`, `app.html`, `app.d.ts`) into `packages/web/`
    - Create `packages/web/tsconfig.json` extending root tsconfig
    - Add `PUBLIC_API_URL` and `API_URL` environment variables to `.env` files
    - Remove all `drizzle-orm`, `postgres`, and database driver imports from `packages/web/`
    - _Requirements: 6.1, 9.2, 9.3_

  - [x] 8.2 Create Hono RPC client and update auth client
    - Create `packages/web/src/lib/api.ts` — instantiate `hc<AppType>(PUBLIC_API_URL)` using the type export from `@gladys/api`
    - Update `packages/web/src/lib/auth-client.ts` — configure `createAuthClient({ baseURL: PUBLIC_API_URL })` to point at the Hono API
    - _Requirements: 5.1, 5.2, 5.3, 4.5_

  - [x] 8.3 Rewrite server-side data loading to call Hono API
    - Rewrite `packages/web/src/routes/app/+layout.server.ts` to fetch from `${API_URL}/api/app-data` with forwarded cookies, redirect to `/login` on 401
    - Remove `packages/web/src/routes/app/+page.server.ts` (data now comes from layout)
    - Remove `packages/web/src/lib/server/` directory entirely (db client, auth, validation all live in packages/api and packages/shared now)
    - Remove `packages/web/src/hooks.server.ts` (auth is handled by the API)
    - _Requirements: 6.3, 6.4, 6.5_

  - [x] 8.4 Replace all fetch calls with Hono RPC client calls
    - In `packages/web/src/routes/app/+page.svelte`, replace all `fetch('/api/letters/...')` and `fetch('/api/folders/...')` calls with `api.api.letters...` and `api.api.folders...` RPC calls
    - Update autosave's `saveFn` to use the RPC client instead of raw fetch
    - Ensure `credentials: 'include'` is set for cross-origin cookie forwarding on client-side calls
    - _Requirements: 5.1, 5.4, 6.2, 7.7_

  - [x] 8.5 Update SvelteKit deployment config
    - Ensure `svelte.config.js` still uses `@sveltejs/adapter-cloudflare`
    - Verify the build output contains no server-side database code
    - _Requirements: 10.1, 10.3_

- [x] 9. Checkpoint — Frontend compiles and types check
  - Ensure all tests pass, ask the user if questions arise.

- [x] 10. Root-level cleanup and environment config
  - [x] 10.1 Update root environment and scripts
    - Update `.env`, `.env.dev`, `.env.staging` with `PUBLIC_API_URL` and `API_URL` variables
    - Move `scripts/` directory to root or update paths as needed
    - Remove old SvelteKit API route files from `packages/web/src/routes/api/` (letters, folders, encryption-meta)
    - Ensure `bun install` from root resolves all workspace dependencies
    - _Requirements: 1.5, 9.2, 9.3_

- [x] 11. Final checkpoint — Full monorepo builds and all tests pass
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for faster MVP
- Each task references specific requirements for traceability
- Checkpoints ensure incremental validation
- Property tests validate universal correctness properties from the design document
- The database schema is unchanged — this is a purely architectural migration with zero data loss
- `@gladys/api` is imported by `packages/web` only for the `AppType` type — no runtime API code is bundled into the frontend
