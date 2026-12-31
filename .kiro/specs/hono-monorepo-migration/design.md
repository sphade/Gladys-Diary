# Design Document: Hono Monorepo Migration

## Overview

This design describes the migration of Gladys Diary from a monolithic SvelteKit application into a Bun workspaces monorepo with three packages:

- **`packages/shared`** — Drizzle ORM schemas, Zod validators, and TypeScript types shared between API and frontend
- **`packages/api`** — Hono-based REST API handling all database access, authentication, and business logic; deployed to Cloudflare Workers
- **`packages/web`** — SvelteKit frontend as a pure UI layer with no direct database access; deployed to Cloudflare Pages

The migration preserves all existing functionality (letters CRUD, folders CRUD, authentication, autosave) with zero data loss. The key architectural change is that the SvelteKit frontend no longer imports `drizzle-orm`, `postgres`, or any database driver — it communicates with the Hono API exclusively via the Hono RPC client (`hc`) for compile-time type safety.

### Key Design Decisions

1. **Hono RPC over plain fetch** — The Hono RPC client provides end-to-end type safety between API route definitions and frontend calls. When an API route signature changes, TypeScript catches it at build time in the frontend.

2. **Shared package for schemas** — Drizzle table definitions, Zod validators, and inferred TypeScript types live in `packages/shared` so both packages use identical definitions. This eliminates type drift.

3. **better-auth Hono adapter** — The existing better-auth setup migrates from the SvelteKit plugin to the Hono adapter. The SvelteKit frontend uses `createAuthClient` pointed at the API's base URL. Session cookies work cross-origin via `credentials: 'include'` and proper CORS configuration.

4. **No Turborepo** — Bun workspaces handles dependency resolution and package linking natively. No additional monorepo tooling is needed.

5. **Drizzle Kit stays in `packages/api`** — Migration configs reference the shared schema but live in the API package since that's where database access happens.

## Architecture

```mermaid
graph TB
    subgraph "Monorepo Root"
        direction TB
        ROOT["package.json (workspaces)"]
        TSCONFIG["tsconfig.json (base)"]
        ENV[".env / .env.dev / .env.staging"]
    end

    subgraph "packages/shared"
        SCHEMA["Drizzle Schema<br/>(user, session, account,<br/>verification, folder, letter)"]
        VALIDATORS["Zod Validators<br/>(createLetter, updateLetter,<br/>moveLetter, createFolder,<br/>renameFolder)"]
        TYPES["TypeScript Types<br/>(Letter, Folder, User, etc.)"]
    end

    subgraph "packages/api"
        HONO["Hono App"]
        AUTH_MW["Auth Middleware<br/>(better-auth)"]
        LETTERS_R["Letters Routes"]
        FOLDERS_R["Folders Routes"]
        APPDATA_R["App Data Route"]
        DB_CLIENT["Drizzle DB Client"]
        WRANGLER["wrangler.toml"]
    end

    subgraph "packages/web"
        SVELTEKIT["SvelteKit App"]
        RPC["Hono RPC Client (hc)"]
        AUTH_CLIENT["better-auth Client"]
        PAGES["Pages / Components"]
    end

    ROOT --> SCHEMA
    ROOT --> HONO
    ROOT --> SVELTEKIT

    SCHEMA --> HONO
    VALIDATORS --> HONO
    TYPES --> SVELTEKIT
    SCHEMA --> DB_CLIENT

    HONO --> AUTH_MW
    HONO --> LETTERS_R
    HONO --> FOLDERS_R
    HONO --> APPDATA_R

    SVELTEKIT --> RPC
    RPC -->|"type-safe calls"| HONO
    AUTH_CLIENT -->|"/api/auth/**"| AUTH_MW
    SVELTEKIT --> PAGES
```

### Request Flow

```mermaid
sequenceDiagram
    participant Browser
    participant SvelteKit as packages/web (SvelteKit)
    participant Hono as packages/api (Hono)
    participant DB as PostgreSQL

    Note over Browser,SvelteKit: Initial page load
    Browser->>SvelteKit: GET /app
    SvelteKit->>Hono: GET /api/app-data (with cookies)
    Hono->>Hono: Auth middleware validates session
    Hono->>DB: Query folders + letters
    DB-->>Hono: Results
    Hono-->>SvelteKit: JSON { user, folders, letters }
    SvelteKit-->>Browser: Rendered HTML + hydration data

    Note over Browser,Hono: Client-side mutations (e.g. autosave)
    Browser->>Hono: PATCH /api/letters/:id (with cookies)
    Hono->>Hono: Auth middleware validates session
    Hono->>Hono: Zod validation
    Hono->>DB: UPDATE letter
    DB-->>Hono: Updated record
    Hono-->>Browser: JSON updated letter
```

## Components and Interfaces

### packages/shared

```typescript
// packages/shared/src/index.ts — public API

// Drizzle table definitions
export { user, session, account, verification } from './schema/auth';
export { folder, letter } from './schema/tables';
export { folderRelations, letterRelations, userRelations, sessionRelations, accountRelations } from './schema/relations';

// Zod validators
export {
  createLetterSchema,
  updateLetterSchema,
  moveLetterSchema,
  createFolderSchema,
  renameFolderSchema
} from './validators';

// TypeScript types (inferred from Drizzle)
export type { Letter, Folder, User, NewLetter, NewFolder } from './types';
```

**Package config:**
```json
{
  "name": "@gladys/shared",
  "type": "module",
  "exports": { ".": "./src/index.ts" },
  "dependencies": {
    "drizzle-orm": "^0.45.1",
    "zod": "^4.3.6"
  }
}
```

### packages/api

```typescript
// packages/api/src/index.ts — Hono app entry point

import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { letterRoutes } from './routes/letters';
import { folderRoutes } from './routes/folders';
import { appDataRoute } from './routes/app-data';
import { authRoutes } from './routes/auth';

const app = new Hono()
  .use('/*', cors({ origin: ORIGIN, credentials: true }))
  .route('/api/auth', authRoutes)
  .route('/api', letterRoutes)
  .route('/api', folderRoutes)
  .route('/api', appDataRoute);

export type AppType = typeof app;
export default app;
```

**Auth middleware:**
```typescript
// packages/api/src/middleware/auth.ts

import { createMiddleware } from 'hono/factory';
import { auth } from '../auth';

export const requireAuth = createMiddleware(async (c, next) => {
  const session = await auth.api.getSession({ headers: c.req.raw.headers });
  if (!session) {
    return c.json({ error: 'Unauthorized' }, 401);
  }
  c.set('user', session.user);
  c.set('session', session.session);
  await next();
});
```

**Letter routes (example):**
```typescript
// packages/api/src/routes/letters.ts

import { Hono } from 'hono';
import { zValidator } from '@hono/zod-validator';
import { createLetterSchema, updateLetterSchema, moveLetterSchema } from '@gladys/shared';
import { requireAuth } from '../middleware/auth';
import { db } from '../db';

export const letterRoutes = new Hono()
  .post('/letters', requireAuth, zValidator('json', createLetterSchema), async (c) => {
    // Insert letter, return 201
  })
  .patch('/letters/:id', requireAuth, zValidator('json', updateLetterSchema), async (c) => {
    // Update letter fields, return updated letter
  })
  .delete('/letters/:id', requireAuth, async (c) => {
    // Delete letter, return 204
  })
  .patch('/letters/:id/move', requireAuth, zValidator('json', moveLetterSchema), async (c) => {
    // Move letter, set isPublic based on target folder, return updated letter
  });
```

**App data route:**
```typescript
// packages/api/src/routes/app-data.ts

import { Hono } from 'hono';
import { requireAuth } from '../middleware/auth';

export const appDataRoute = new Hono()
  .get('/app-data', requireAuth, async (c) => {
    const user = c.get('user');
    // Query folders + letters for user, return { user, folders, letters }
  });
```

**Package config:**
```json
{
  "name": "@gladys/api",
  "type": "module",
  "dependencies": {
    "@gladys/shared": "workspace:*",
    "@hono/zod-validator": "^0.5.0",
    "better-auth": "^1.4.18",
    "drizzle-orm": "^0.45.1",
    "hono": "^4.7.0",
    "postgres": "^3.4.8"
  }
}
```

### packages/web

```typescript
// packages/web/src/lib/api.ts — Hono RPC client

import { hc } from 'hono/client';
import type { AppType } from '@gladys/api';
import { PUBLIC_API_URL } from '$env/static/public';

export const api = hc<AppType>(PUBLIC_API_URL);
```

**Server-side data loading:**
```typescript
// packages/web/src/routes/app/+layout.server.ts

import type { LayoutServerLoad } from './$types';
import { redirect } from '@sveltejs/kit';
import { API_URL } from '$env/static/private';

export const load: LayoutServerLoad = async ({ cookies }) => {
  const res = await fetch(`${API_URL}/api/app-data`, {
    headers: { cookie: cookies.serialize() }
  });

  if (res.status === 401) {
    throw redirect(302, '/login');
  }

  return await res.json();
};
```

**Client-side API calls (example — autosave):**
```typescript
// In +page.svelte, replacing fetch('/api/letters/...') with RPC:
import { api } from '$lib/api';

// Before: await fetch(`/api/letters/${note.id}`, { method: 'PATCH', ... })
// After:
await api.api.letters[':id'].$patch({
  param: { id: note.id },
  json: { title: note.title, content: note.content }
});
```

**Auth client:**
```typescript
// packages/web/src/lib/auth-client.ts
import { createAuthClient } from 'better-auth/svelte';
import { PUBLIC_API_URL } from '$env/static/public';

export const authClient = createAuthClient({
  baseURL: PUBLIC_API_URL
});
```

**Package config:**
```json
{
  "name": "@gladys/web",
  "type": "module",
  "dependencies": {
    "@gladys/api": "workspace:*",
    "@gladys/shared": "workspace:*",
    "better-auth": "^1.4.18",
    "hono": "^4.7.0"
  }
}
```

Note: `@gladys/api` is a dev/type-only dependency — it's imported only for the `AppType` type export used by the Hono RPC client. No API runtime code is bundled into the frontend.

### Root Monorepo

```json
{
  "name": "gladys-diary",
  "private": true,
  "workspaces": ["packages/shared", "packages/api", "packages/web"],
  "scripts": {
    "dev": "bun --filter '*' dev",
    "dev:api": "bun --filter @gladys/api dev",
    "dev:web": "bun --filter @gladys/web dev",
    "build": "bun --filter '*' build",
    "check": "bun --filter '*' check",
    "db:generate": "bun --filter @gladys/api db:generate",
    "db:migrate": "bun --filter @gladys/api db:migrate",
    "db:push": "bun --filter @gladys/api db:push"
  }
}
```

**Root tsconfig.json:**
```json
{
  "compilerOptions": {
    "strict": true,
    "esModuleInterop": true,
    "forceConsistentCasingInFileNames": true,
    "resolveJsonModule": true,
    "skipLibCheck": true,
    "sourceMap": true,
    "moduleResolution": "bundler",
    "module": "ESNext",
    "target": "ESNext"
  }
}
```

## Data Models

The database schema is unchanged. The migration is purely architectural — no schema changes, no data migration.

### Existing Schema (moves to packages/shared)

```mermaid
erDiagram
    USER {
        text id PK
        text name
        text email UK
        boolean email_verified
        text image
        timestamp created_at
        timestamp updated_at
    }

    SESSION {
        text id PK
        timestamp expires_at
        text token UK
        timestamp created_at
        timestamp updated_at
        text ip_address
        text user_agent
        text user_id FK
    }

    ACCOUNT {
        text id PK
        text account_id
        text provider_id
        text user_id FK
        text access_token
        text refresh_token
        text id_token
        timestamp access_token_expires_at
        timestamp refresh_token_expires_at
        text scope
        text password
        timestamp created_at
        timestamp updated_at
    }

    VERIFICATION {
        text id PK
        text identifier
        text value
        timestamp expires_at
        timestamp created_at
        timestamp updated_at
    }

    FOLDER {
        text id PK
        text name
        text user_id FK
        boolean is_special
        timestamp created_at
        timestamp updated_at
    }

    LETTER {
        text id PK
        text user_id FK
        text folder_id FK
        text title
        text content
        boolean is_public
        timestamp created_at
        timestamp updated_at
    }

    USER ||--o{ SESSION : has
    USER ||--o{ ACCOUNT : has
    USER ||--o{ FOLDER : owns
    USER ||--o{ LETTER : writes
    FOLDER ||--o{ LETTER : contains
```

### TypeScript Types (inferred from Drizzle in packages/shared)

```typescript
// packages/shared/src/types.ts
import type { InferSelectModel, InferInsertModel } from 'drizzle-orm';
import { letter, folder, user } from './schema/tables';

export type Letter = InferSelectModel<typeof letter>;
export type NewLetter = InferInsertModel<typeof letter>;
export type Folder = InferSelectModel<typeof folder>;
export type NewFolder = InferInsertModel<typeof folder>;
export type User = InferSelectModel<typeof user>;
```

### API Response Shapes

The API serializes timestamps to ISO strings for JSON transport. Response types:

```typescript
// Letter response (used by all letter endpoints)
interface LetterResponse {
  id: string;
  userId: string;
  folderId: string | null;
  title: string;
  content: string;
  isPublic: boolean;
  createdAt: string; // ISO 8601
  updatedAt: string; // ISO 8601
}

// Folder response (used by all folder endpoints)
interface FolderResponse {
  id: string;
  name: string;
  userId: string;
  isSpecial: boolean;
  createdAt: string; // ISO 8601
  updatedAt: string; // ISO 8601
}

// App data response (GET /api/app-data)
interface AppDataResponse {
  user: { id: string; name: string; email: string };
  folders: FolderResponse[];
  letters: LetterResponse[];
}
```


## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Auth middleware rejects unauthenticated requests

*For any* protected API endpoint (letters, folders, app-data) and *for any* request that lacks a valid session cookie, the Hono API should return a 401 status code. Conversely, *for any* request with a valid session cookie, the request should not receive a 401.

**Validates: Requirements 4.2, 4.3**

### Property 2: Invalid request bodies produce 400 errors

*For any* API endpoint that accepts a JSON body and *for any* request body that fails Zod validation (missing required fields, wrong types, constraint violations), the Hono API should return a 400 status code with a descriptive error message, and no database mutation should occur.

**Validates: Requirements 3.6**

### Property 3: Letter creation round trip

*For any* valid letter creation payload (with valid title, content, folderId, and isPublic), posting it to `POST /api/letters` should return a 201 status code and a response body containing all the provided fields plus a generated id, userId matching the authenticated user, and valid ISO timestamp strings for createdAt and updatedAt.

**Validates: Requirements 7.1**

### Property 4: Letter partial update preserves unspecified fields

*For any* existing letter and *for any* non-empty subset of updatable fields (title, content, isPublic), patching the letter with only that subset should update exactly those fields and leave all other fields unchanged (except updatedAt which should advance).

**Validates: Requirements 7.2**

### Property 5: Move sets isPublic based on target folder type

*For any* existing letter and *for any* target folder (or null), moving the letter should set `isPublic` to `true` if the target folder's `isSpecial` is `true`, and to `false` if the target folder is non-special or null.

**Validates: Requirements 7.3, 7.4**

### Property 6: Letter deletion removes the record

*For any* existing letter owned by the authenticated user, sending `DELETE /api/letters/:id` should return a 204 status code, and a subsequent `GET /api/app-data` should not include that letter in the response.

**Validates: Requirements 7.5**

### Property 7: Folder creation defaults isSpecial to false

*For any* valid folder name (1–100 characters), posting it to `POST /api/folders` should return a 201 status code with `isSpecial` set to `false`, and the folder should appear in subsequent `GET /api/app-data` responses.

**Validates: Requirements 8.1**

### Property 8: Folder rename updates only the name

*For any* existing non-special folder and *for any* valid new name, patching the folder should update the name field and leave isSpecial, userId, and createdAt unchanged.

**Validates: Requirements 8.2**

### Property 9: Folder deletion removes the record

*For any* existing non-special folder owned by the authenticated user, sending `DELETE /api/folders/:id` should return a 204 status code, and the folder should no longer appear in subsequent `GET /api/app-data` responses.

**Validates: Requirements 8.3**

### Property 10: Cross-user resource isolation

*For any* letter or folder owned by user A, and *for any* authenticated request from user B (where A ≠ B), attempts to read, update, move, or delete that resource should return a 404 status code, and the resource should remain unchanged.

**Validates: Requirements 7.6, 8.5**

## Error Handling

### API Error Responses

All Hono API errors follow a consistent JSON shape:

```typescript
interface ErrorResponse {
  error: string; // Human-readable error message
}
```

| Status | Condition | Example |
|--------|-----------|---------|
| 400 | Zod validation failure | Missing required field, wrong type, string too long |
| 401 | Missing or invalid session cookie | No cookie, expired session, tampered token |
| 403 | Forbidden operation | Attempting to delete a special folder |
| 404 | Resource not found or not owned by user | Letter/folder doesn't exist, or belongs to another user |
| 500 | Internal server error | Database connection failure |

### Design Decisions

- **404 for cross-user access** — Returning 404 instead of 403 for resources owned by other users prevents information leakage (attacker can't determine if a resource exists).
- **Zod error messages** — The `@hono/zod-validator` middleware automatically formats Zod errors into descriptive messages. No custom error formatting needed.
- **Database unavailability** — If the database connection fails, the Drizzle client throws, and Hono's default error handler returns 500. A global `onError` handler logs the error and returns the standard error shape.

### Frontend Error Handling

The SvelteKit frontend handles API errors in two layers:

1. **Server-side load functions** — If `/api/app-data` returns 401, redirect to `/login`. Other errors surface as SvelteKit error pages.
2. **Client-side RPC calls** — Optimistic UI updates are already in place. Failed API calls log to console (existing behavior). No rollback mechanism currently — this is preserved as-is from the monolith.

### CORS Configuration

The Hono API configures CORS to allow requests from the SvelteKit frontend origin:

```typescript
cors({
  origin: env.ORIGIN, // e.g., 'https://gladysdiary.com'
  credentials: true,   // Allow cookies
  allowMethods: ['GET', 'POST', 'PATCH', 'DELETE'],
  allowHeaders: ['Content-Type']
})
```

## Testing Strategy

### Dual Testing Approach

This migration uses both unit tests and property-based tests:

- **Unit tests** — Verify specific examples, edge cases, integration points, and structural requirements (e.g., shared package exports the right symbols, no forbidden imports in frontend)
- **Property-based tests** — Verify universal properties across randomly generated inputs (e.g., all valid letter payloads produce 201, all invalid payloads produce 400)

### Property-Based Testing Configuration

- **Library**: `fast-check` (already in the project's devDependencies)
- **Test runner**: `vitest` (already configured)
- **Minimum iterations**: 100 per property test
- **Each property test references its design property** with a tag comment:
  ```typescript
  // Feature: hono-monorepo-migration, Property 1: Auth middleware rejects unauthenticated requests
  ```

### Test Organization

```
packages/api/src/__tests__/
  letters.unit.test.ts        # Letter endpoint examples + edge cases
  letters.pbt.test.ts         # Letter property-based tests (Properties 3, 4, 5, 6)
  folders.unit.test.ts        # Folder endpoint examples + edge cases
  folders.pbt.test.ts         # Folder property-based tests (Properties 7, 8, 9)
  auth.unit.test.ts           # Auth middleware examples (Property 1)
  auth.pbt.test.ts            # Auth property-based tests (Property 1)
  validation.pbt.test.ts      # Validation property-based tests (Property 2)
  isolation.pbt.test.ts       # Cross-user isolation tests (Property 10)
packages/shared/src/__tests__/
  exports.unit.test.ts        # Verify all expected exports exist
  validators.pbt.test.ts      # Zod schema round-trip tests
```

### Property-to-Test Mapping

Each correctness property maps to exactly one property-based test:

| Property | Test File | What It Generates |
|----------|-----------|-------------------|
| Property 1 | `auth.pbt.test.ts` | Random protected endpoints × valid/invalid sessions |
| Property 2 | `validation.pbt.test.ts` | Random invalid payloads for each endpoint |
| Property 3 | `letters.pbt.test.ts` | Random valid letter creation payloads |
| Property 4 | `letters.pbt.test.ts` | Random existing letters × random field subsets |
| Property 5 | `letters.pbt.test.ts` | Random letters × random target folders (special/non-special/null) |
| Property 6 | `letters.pbt.test.ts` | Random existing letters |
| Property 7 | `folders.pbt.test.ts` | Random valid folder names |
| Property 8 | `folders.pbt.test.ts` | Random existing folders × random new names |
| Property 9 | `folders.pbt.test.ts` | Random existing non-special folders |
| Property 10 | `isolation.pbt.test.ts` | Random resources × random non-owner users × random operations |

### Unit Test Coverage

Unit tests cover specific examples and edge cases not handled by property tests:

- **Auth**: Default folder creation on user signup (Req 4.4), cookie forwarding in SSR load functions
- **Letters**: Autosave integration (Req 7.7), move to folder that doesn't exist
- **Folders**: Special folder deletion returns 403 (Req 8.4 — edge case)
- **Structural**: Shared package has no SvelteKit/Hono imports (Req 2.4, 2.5), frontend has no drizzle/postgres imports (Req 6.1)
- **Configuration**: wrangler.toml exists (Req 10.4), Drizzle Kit config references shared schema (Req 9.4)

### Testing the Hono App

Tests use Hono's built-in `app.request()` method for fast, in-process testing without starting a server:

```typescript
import app from '../index';

const res = await app.request('/api/letters', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json', cookie: sessionCookie },
  body: JSON.stringify(payload)
});
```

The database layer is mocked using a test helper that provides an in-memory Drizzle instance or mocked query results, keeping tests fast and isolated.
