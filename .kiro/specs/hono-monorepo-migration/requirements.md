# Requirements Document

## Introduction

Migrate the existing Gladys Diary monolithic SvelteKit application into a Bun workspaces monorepo with three packages: a Hono-based API backend (`packages/api`), a SvelteKit frontend (`packages/web`), and a shared library (`packages/shared`). The migration separates all server-side concerns (database access, authentication, API routes) into the Hono backend while the SvelteKit frontend becomes a pure UI layer that communicates with the API via Hono RPC for type-safe calls. All existing functionality (letters CRUD, folders CRUD, authentication, autosave) is preserved with zero data loss. The deployment target remains Cloudflare (Pages for the frontend, Workers for the API).

## Glossary

- **Monorepo**: A single repository containing multiple packages managed by Bun workspaces
- **Hono_API**: The backend service built with the Hono framework, responsible for all API routes, database access, and authentication
- **SvelteKit_Frontend**: The frontend application built with SvelteKit, responsible for rendering UI and communicating with the Hono_API via RPC
- **Shared_Package**: A shared TypeScript package containing Drizzle ORM schemas, Zod validators, and TypeScript types used by both Hono_API and SvelteKit_Frontend
- **Hono_RPC_Client**: A type-safe client generated from Hono route definitions, used by SvelteKit_Frontend to call Hono_API endpoints
- **Bun_Workspaces**: Bun's built-in monorepo workspace feature configured via the root `package.json`
- **Letters_API**: The set of endpoints for creating, reading, updating, moving, and deleting letters
- **Folders_API**: The set of endpoints for creating, renaming, and deleting folders
- **Auth_Middleware**: Hono middleware that validates session tokens via better-auth and attaches user context to requests
- **better-auth**: The authentication library used for email/password authentication and session management

## Requirements

### Requirement 1: Monorepo Structure

**User Story:** As a developer, I want the project organized as a Bun workspaces monorepo with clearly separated packages, so that frontend and backend concerns are decoupled and can be developed, tested, and deployed independently.

#### Acceptance Criteria

1. THE Monorepo SHALL contain a root `package.json` with a `workspaces` field listing `packages/api`, `packages/web`, and `packages/shared`
2. THE Monorepo SHALL use Bun workspaces for dependency resolution and package linking without requiring Turborepo or any additional monorepo tooling
3. THE Shared_Package SHALL be importable by both Hono_API and SvelteKit_Frontend using the workspace package name
4. THE Monorepo SHALL contain a root `tsconfig.json` with shared TypeScript strict-mode settings that each package extends
5. WHEN a developer runs `bun install` from the root directory, THE Monorepo SHALL install dependencies for all three packages

### Requirement 2: Shared Package

**User Story:** As a developer, I want Drizzle schemas, Zod validators, and TypeScript types in a shared package, so that the API and frontend use identical type definitions and validation logic.

#### Acceptance Criteria

1. THE Shared_Package SHALL export all Drizzle ORM table definitions (letter, folder, user, session, account, verification) and their relations
2. THE Shared_Package SHALL export all Zod validation schemas (createLetterSchema, updateLetterSchema, moveLetterSchema, createFolderSchema, renameFolderSchema)
3. THE Shared_Package SHALL export TypeScript types inferred from the Drizzle schema for Letter, Folder, and User entities
4. THE Shared_Package SHALL have no dependency on SvelteKit-specific modules (`$env`, `$app`, `./$types`)
5. THE Shared_Package SHALL have no dependency on Hono-specific modules

### Requirement 3: Hono API Backend

**User Story:** As a developer, I want all API routes and database access consolidated in a Hono backend, so that the backend can be deployed and scaled independently from the frontend.

#### Acceptance Criteria

1. THE Hono_API SHALL expose the following letter endpoints: POST `/api/letters`, PATCH `/api/letters/:id`, DELETE `/api/letters/:id`, and PATCH `/api/letters/:id/move`
2. THE Hono_API SHALL expose the following folder endpoints: POST `/api/folders`, PATCH `/api/folders/:id`, and DELETE `/api/folders/:id`
3. THE Hono_API SHALL expose a GET `/api/app-data` endpoint that returns the authenticated user's session, folders, and letters in a single response
4. THE Hono_API SHALL initialize the Drizzle ORM database client using the Shared_Package schema definitions and a `DATABASE_URL` environment variable
5. THE Hono_API SHALL use Zod validators from the Shared_Package to validate all incoming request bodies
6. WHEN the Hono_API receives a request with an invalid body, THE Hono_API SHALL return a 400 status code with a descriptive error message
7. THE Hono_API SHALL export route types compatible with Hono RPC so that SvelteKit_Frontend can generate a type-safe client

### Requirement 4: Authentication Migration

**User Story:** As a developer, I want better-auth integrated with Hono, so that authentication is handled entirely by the API backend while the frontend auth client continues to work seamlessly.

#### Acceptance Criteria

1. THE Hono_API SHALL integrate better-auth using the Hono adapter, handling all `/api/auth/**` routes
2. THE Auth_Middleware SHALL validate session tokens from request cookies on every protected endpoint
3. WHEN a request lacks a valid session token, THE Auth_Middleware SHALL return a 401 status code
4. THE Hono_API SHALL create default folders ("My Letters" and "Community") for newly registered users via the better-auth `databaseHooks.user.create.after` hook
5. THE SvelteKit_Frontend SHALL use the better-auth Svelte client (`createAuthClient`) configured to point to the Hono_API base URL for sign-up, sign-in, and sign-out operations
6. WHEN a user signs in via the SvelteKit_Frontend, THE better-auth client SHALL set session cookies scoped to work with cross-origin requests between SvelteKit_Frontend and Hono_API

### Requirement 5: Hono RPC Type-Safe Client

**User Story:** As a developer, I want a type-safe RPC client for calling the Hono API from SvelteKit, so that API calls are validated at compile time and refactoring is safe.

#### Acceptance Criteria

1. THE SvelteKit_Frontend SHALL use the Hono RPC client (`hc`) to make all API calls to the Hono_API
2. THE Hono_RPC_Client SHALL provide compile-time type checking for request parameters, request bodies, and response types
3. THE SvelteKit_Frontend SHALL configure the Hono_RPC_Client base URL via an environment variable (`PUBLIC_API_URL`)
4. WHEN a Hono_API route signature changes, THE TypeScript compiler SHALL report type errors in the SvelteKit_Frontend at build time

### Requirement 6: SvelteKit Frontend Adaptation

**User Story:** As a developer, I want the SvelteKit frontend to be a pure UI layer that fetches data from the Hono API, so that it contains no direct database access or server-side business logic.

#### Acceptance Criteria

1. THE SvelteKit_Frontend SHALL contain no imports from `drizzle-orm`, `postgres`, or any database driver packages
2. THE SvelteKit_Frontend SHALL replace all existing `fetch('/api/...')` calls in `+page.svelte` components with Hono_RPC_Client calls
3. THE SvelteKit_Frontend SHALL load initial app data (user session, folders, letters) via a SvelteKit `+layout.server.ts` load function that calls the Hono_API `/api/app-data` endpoint
4. THE SvelteKit_Frontend SHALL forward request cookies from the browser to the Hono_API in server-side load functions to maintain authenticated sessions
5. THE SvelteKit_Frontend SHALL preserve the existing redirect-to-login behavior when no valid session exists

### Requirement 7: Letters CRUD Parity

**User Story:** As a user, I want all letter operations (create, edit, move, delete) to work identically after the migration, so that my writing workflow is uninterrupted.

#### Acceptance Criteria

1. WHEN a user creates a letter, THE Hono_API SHALL insert a new letter record with the provided title, content, folderId, and isPublic fields and return the created letter with a 201 status code
2. WHEN a user updates a letter, THE Hono_API SHALL update only the provided fields (title, content, isPublic) and return the updated letter
3. WHEN a user moves a letter to a special folder, THE Hono_API SHALL set the letter's isPublic field to true
4. WHEN a user moves a letter to a non-special folder or to no folder, THE Hono_API SHALL set the letter's isPublic field to false
5. WHEN a user deletes a letter, THE Hono_API SHALL remove the letter record and return a 204 status code
6. WHEN a user attempts to modify a letter owned by a different user, THE Hono_API SHALL return a 404 status code
7. THE autosave mechanism in the SvelteKit_Frontend SHALL continue to function by calling the Hono_API PATCH endpoint for letters

### Requirement 8: Folders CRUD Parity

**User Story:** As a user, I want all folder operations (create, rename, delete) to work identically after the migration, so that my organization structure is preserved.

#### Acceptance Criteria

1. WHEN a user creates a folder, THE Hono_API SHALL insert a new folder record with isSpecial set to false and return the created folder with a 201 status code
2. WHEN a user renames a folder, THE Hono_API SHALL update the folder name and return the updated folder
3. WHEN a user deletes a folder, THE Hono_API SHALL remove the folder record and return a 204 status code
4. IF a user attempts to delete a special folder, THEN THE Hono_API SHALL return a 403 status code with a descriptive error message
5. WHEN a user attempts to modify a folder owned by a different user, THE Hono_API SHALL return a 404 status code

### Requirement 9: Environment and Configuration

**User Story:** As a developer, I want multi-environment configuration to work across the monorepo, so that I can develop locally and deploy to staging and production without manual config changes.

#### Acceptance Criteria

1. THE Hono_API SHALL read configuration from environment variables (DATABASE_URL, BETTER_AUTH_SECRET, ORIGIN, DATABASE_CA_CERT)
2. THE SvelteKit_Frontend SHALL read the API base URL from a public environment variable (PUBLIC_API_URL)
3. THE Monorepo SHALL support dotenvx for multi-environment configuration (.env, .env.dev, .env.staging) at the root level
4. THE Hono_API SHALL contain its own Drizzle Kit configuration files for database migrations, referencing the Shared_Package schema
5. WHEN a developer runs database migration commands, THE Monorepo SHALL support environment-specific migration scripts (dev, staging, production) from the root or the api package

### Requirement 10: Deployment Configuration

**User Story:** As a developer, I want clear deployment targets for each package, so that the frontend and API can be deployed to Cloudflare independently.

#### Acceptance Criteria

1. THE SvelteKit_Frontend SHALL remain deployable to Cloudflare Pages using the existing `@sveltejs/adapter-cloudflare`
2. THE Hono_API SHALL be deployable to Cloudflare Workers
3. THE SvelteKit_Frontend build process SHALL produce output that does not include any server-side database code
4. THE Hono_API SHALL include a `wrangler.toml` configuration file for Cloudflare Workers deployment
