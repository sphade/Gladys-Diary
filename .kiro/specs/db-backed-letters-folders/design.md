# Design Document: DB-Backed Letters & Folders

## Overview

This design replaces all hardcoded mock data in the Gladys Diary app with real database-backed CRUD operations. The app currently renders folders and letters from in-memory arrays defined in `+page.svelte`. After this change, all data flows through SvelteKit load functions (read) and API endpoints (write), with client-side AES-256-GCM encryption for private letters.

The architecture follows SvelteKit conventions: a `+page.server.ts` load function fetches folders and letters server-side, while `+server.ts` API routes handle mutations. The client manages encryption/decryption transparently — the server never sees plaintext for private letters.

Key design decisions:
- **Load function over client-side fetch** for initial data: follows SvelteKit best practice, provides SSR data, and avoids loading spinners.
- **JSON API endpoints over form actions** for mutations: the editor autosaves on keystroke debounce, which doesn't fit the form submission model. API endpoints allow fire-and-forget saves from `$effect` or event handlers.
- **Zod validation on every endpoint**: runtime validation of all incoming payloads per the TypeScript strict convention.
- **Optimistic UI with server reconciliation**: mutations update local `$state` immediately, then fire the API call. On failure, the UI retries on the next debounce cycle rather than rolling back (simpler UX for autosave).

## Architecture

```mermaid
graph TD
    subgraph Browser
        A[+page.svelte] -->|$state| B[Sidebar]
        A -->|$state| C[Editor]
        A -->|$state| D[CommandPalette]
        C -->|onUpdate debounced| E[Autosave Logic]
        E -->|encrypt if private| F[crypto.ts]
        F -->|fetch| G[API Endpoints]
        A -->|create/delete/move/rename| G
    end

    subgraph Server
        H[+page.server.ts load] -->|Drizzle query| I[(PostgreSQL)]
        G -->|Zod validate + Drizzle| I
    end

    H -->|SSR page data| A
```

### Data Flow

1. **Page load**: `+page.server.ts` queries all folders and letters for the authenticated user via Drizzle, returns them as serialized JSON in page data.
2. **Client hydration**: `+page.svelte` receives data via `$props()` from the load function. Private letters arrive encrypted — the client decrypts them using the in-memory `CryptoKey`.
3. **Mutations**: User actions (create, rename, delete, move, update content) call API endpoints via `fetch`. The page updates local `$state` optimistically.
4. **Autosave**: The editor's `onUpdate` callback feeds into a debounce function (1s). When it fires, the content is encrypted (if private) and sent to `PATCH /api/letters/[id]`.

## Components and Interfaces

### Updated Client Types (`src/lib/components/app/types.ts`)

```typescript
export interface Note {
  id: string;
  folderId: string | null;
  title: string;
  content: string;
  isPublic: boolean;
  iv: string | null;
  titleIv: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface Folder {
  id: string;
  name: string;
  parentId: string | null;
  isSpecial: boolean;
}
```

Changes from current types:
- `id` fields: `number` → `string` (nanoid from DB)
- `Note` gains `isPublic`, `iv`, `titleIv` fields
- `Folder` gains `isSpecial` field

### Load Function (`src/routes/app/+page.server.ts`)

```typescript
import type { PageServerLoad } from './$types';
import { db } from '$lib/server/db';
import { folder, letter } from '$lib/server/db/schema';
import { eq, asc, desc } from 'drizzle-orm';

export const load: PageServerLoad = async ({ parent }) => {
  const { user } = await parent();

  if (!db) {
    return { folders: [], letters: [] };
  }

  const [folders, letters] = await Promise.all([
    db.select().from(folder).where(eq(folder.userId, user.id)).orderBy(asc(folder.createdAt)),
    db.select().from(letter).where(eq(letter.userId, user.id)).orderBy(desc(letter.updatedAt))
  ]);

  return {
    folders: folders.map(f => ({
      id: f.id,
      name: f.name,
      parentId: null,
      isSpecial: f.isSpecial
    })),
    letters: letters.map(l => ({
      id: l.id,
      folderId: l.folderId,
      title: l.title,
      content: l.content,
      isPublic: l.isPublic,
      iv: l.iv,
      titleIv: l.titleIv,
      createdAt: l.createdAt.toISOString(),
      updatedAt: l.updatedAt.toISOString()
    }))
  };
};
```

### API Endpoints

All endpoints live under `src/routes/api/` and follow a consistent pattern:
1. Check `locals.user` — return 401 if missing
2. Validate body with Zod
3. Execute Drizzle query with ownership check
4. Return JSON response


#### Letters API (`src/routes/api/letters/+server.ts`)

| Method | Path | Purpose | Body |
|--------|------|---------|------|
| POST | `/api/letters` | Create letter | `{ folderId?, title, content, iv?, titleIv?, isPublic }` |

#### Letter by ID API (`src/routes/api/letters/[id]/+server.ts`)

| Method | Path | Purpose | Body |
|--------|------|---------|------|
| PATCH | `/api/letters/[id]` | Update letter | `{ title?, content?, iv?, titleIv?, isPublic? }` |
| DELETE | `/api/letters/[id]` | Delete letter | — |

#### Letter Move API (`src/routes/api/letters/[id]/move/+server.ts`)

| Method | Path | Purpose | Body |
|--------|------|---------|------|
| PATCH | `/api/letters/[id]/move` | Move to folder | `{ folderId, title, content, iv?, titleIv?, isPublic }` |

The move endpoint is separate because moving between a special and regular folder requires re-sending the letter content (encrypted or plaintext) alongside the folder change.

#### Folders API (`src/routes/api/folders/+server.ts`)

| Method | Path | Purpose | Body |
|--------|------|---------|------|
| POST | `/api/folders` | Create folder | `{ name }` |

#### Folder by ID API (`src/routes/api/folders/[id]/+server.ts`)

| Method | Path | Purpose | Body |
|--------|------|---------|------|
| PATCH | `/api/folders/[id]` | Rename folder | `{ name }` |
| DELETE | `/api/folders/[id]` | Delete folder | — |

### Zod Schemas (`src/lib/server/validation.ts`)

```typescript
import { z } from 'zod';

export const createLetterSchema = z.object({
  folderId: z.string().nullable().optional(),
  title: z.string().default(''),
  content: z.string().default(''),
  iv: z.string().nullable().optional(),
  titleIv: z.string().nullable().optional(),
  isPublic: z.boolean().default(false)
});

export const updateLetterSchema = z.object({
  title: z.string().optional(),
  content: z.string().optional(),
  iv: z.string().nullable().optional(),
  titleIv: z.string().nullable().optional(),
  isPublic: z.boolean().optional()
});

export const moveLetterSchema = z.object({
  folderId: z.string().nullable(),
  title: z.string(),
  content: z.string(),
  iv: z.string().nullable().optional(),
  titleIv: z.string().nullable().optional(),
  isPublic: z.boolean()
});

export const createFolderSchema = z.object({
  name: z.string().min(1).max(100)
});

export const renameFolderSchema = z.object({
  name: z.string().min(1).max(100)
});
```

### Client-Side Encryption/Decryption Flow

#### Decryption on Load (in `+page.svelte`)

After receiving letters from the load function, the page decrypts private letters:

```typescript
async function decryptLetters(
  rawLetters: RawLetter[],
  key: CryptoKey
): Promise<Note[]> {
  return Promise.all(
    rawLetters.map(async (l) => {
      if (!l.isPublic && l.iv && l.titleIv) {
        const [title, content] = await Promise.all([
          decrypt(key, l.title, l.titleIv),
          decrypt(key, l.content, l.iv)
        ]);
        return { ...l, title, content, createdAt: new Date(l.createdAt), updatedAt: new Date(l.updatedAt) };
      }
      return { ...l, createdAt: new Date(l.createdAt), updatedAt: new Date(l.updatedAt) };
    })
  );
}
```

#### Encryption Before Save

```typescript
async function prepareLetterPayload(
  note: Note,
  key: CryptoKey | null
): Promise<SavePayload> {
  if (note.isPublic) {
    return { title: note.title, content: note.content, isPublic: true, iv: null, titleIv: null };
  }
  if (!key) throw new Error('Encryption key required for private letters');
  const [titleEnc, contentEnc] = await Promise.all([
    encrypt(key, note.title),
    encrypt(key, note.content)
  ]);
  return {
    title: titleEnc.ciphertext,
    content: contentEnc.ciphertext,
    iv: contentEnc.iv,
    titleIv: titleEnc.iv,
    isPublic: false
  };
}
```

### Autosave Module (`src/lib/utils/autosave.ts`)

```typescript
export function createAutosave(
  saveFn: () => Promise<void>,
  delayMs: number = 1000
): { trigger: () => void; flush: () => Promise<void> } {
  let timer: ReturnType<typeof setTimeout> | null = null;
  let inflight = false;
  let pendingAfterInflight = false;

  async function execute(): Promise<void> {
    if (inflight) {
      pendingAfterInflight = true;
      return;
    }
    inflight = true;
    try {
      await saveFn();
    } catch {
      // Retry on next trigger (Req 12.4)
      pendingAfterInflight = true;
    } finally {
      inflight = false;
      if (pendingAfterInflight) {
        pendingAfterInflight = false;
        execute();
      }
    }
  }

  function trigger(): void {
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => { timer = null; execute(); }, delayMs);
  }

  async function flush(): Promise<void> {
    if (timer) { clearTimeout(timer); timer = null; }
    await execute();
  }

  return { trigger, flush };
}
```

### Component Prop Changes

All components that accept `number` IDs will be updated to accept `string` IDs:

| Component | Prop Changes |
|-----------|-------------|
| `Sidebar.svelte` | `activeNoteId: string \| null`, all callback ID params become `string`, `Folder` gains `isSpecial` |
| `Editor.svelte` | `note.id` becomes `string`, `currentNoteId` becomes `string` |
| `CommandPalette.svelte` | `onSelect: (noteId: string) => void` |
| `EmptyState.svelte` | No changes (no ID references) |
| `+page.svelte` | All state variables use `string` IDs, mock data removed, data comes from load function |

### Sidebar Special Folder Protection

The Sidebar will hide the delete button for folders where `isSpecial === true`, preventing the user from attempting to delete special folders. The API endpoint also enforces this server-side.

## Data Models

### Existing Database Schema (no changes needed)

The schema in `src/lib/server/db/schema.ts` already defines the correct tables:

```mermaid
erDiagram
    user ||--o{ folder : has
    user ||--o{ letter : has
    user ||--o| encryptionMeta : has
    folder ||--o{ letter : contains

    folder {
        text id PK
        text name
        text user_id FK
        boolean is_special
        timestamp created_at
        timestamp updated_at
    }

    letter {
        text id PK
        text user_id FK
        text folder_id FK
        text title
        text content
        text iv
        text title_iv
        boolean is_public
        timestamp created_at
        timestamp updated_at
    }

    encryptionMeta {
        text id PK
        text user_id FK
        text salt
        text key_check
        text key_check_iv
        timestamp created_at
    }
```

### Data Serialization Between Server and Client

The load function returns dates as ISO strings. The client parses them back to `Date` objects after decryption. This avoids SvelteKit serialization issues with `Date` objects in page data.

```typescript
// Server returns:
interface RawLetter {
  id: string;
  folderId: string | null;
  title: string;        // encrypted ciphertext or plaintext
  content: string;      // encrypted ciphertext or plaintext
  isPublic: boolean;
  iv: string | null;
  titleIv: string | null;
  createdAt: string;    // ISO string
  updatedAt: string;    // ISO string
}

// Client transforms to Note after decryption
```


## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Load function returns only the authenticated user's records

*For any* user with an arbitrary set of folders and letters in the database, the load function should return exactly the folders and letters belonging to that user — no records from other users, and no missing records.

**Validates: Requirements 1.1, 2.1**

### Property 2: Folders are sorted by createdAt ascending

*For any* list of folders returned by the load function, each folder's `createdAt` should be less than or equal to the next folder's `createdAt`.

**Validates: Requirements 1.3**

### Property 3: Letters are sorted by updatedAt descending

*For any* list of letters returned by the load function, each letter's `updatedAt` should be greater than or equal to the next letter's `updatedAt`.

**Validates: Requirements 2.2**

### Property 4: Private letters retain encryption metadata through load

*For any* private letter (isPublic=false) stored in the database with non-null `iv` and `titleIv`, the load function should return those fields intact and non-null.

**Validates: Requirements 2.3**

### Property 5: Public letters pass through the decryption pipeline unchanged

*For any* public letter (isPublic=true), the client-side decryption pipeline should return the letter with its title and content unmodified.

**Validates: Requirements 2.4, 3.4**

### Property 6: Encryption round trip preserves plaintext

*For any* plaintext string and any valid AES-256-GCM CryptoKey, encrypting then decrypting the string should produce the original plaintext. This applies to both title and content fields.

**Validates: Requirements 3.1, 3.2, 15.1, 15.2**

### Property 7: Create letter stores correct values and returns the record

*For any* valid create-letter request (with folderId, title, content, encryption fields, and isPublic flag), the API endpoint should return a record whose fields match the input, with a valid generated ID and the authenticated user's ID. Public letters should have null iv/titleIv; private letters should store the provided iv/titleIv.

**Validates: Requirements 4.1, 4.2, 4.3, 4.4**

### Property 8: Update letter persists new values faithfully

*For any* letter owned by the authenticated user and any valid update payload (title, content, iv, titleIv, isPublic), after the update the database record should reflect exactly the new values. The `updatedAt` timestamp should be greater than or equal to its previous value.

**Validates: Requirements 5.1, 5.3, 5.4, 5.5, 11.1, 11.2, 11.3**

### Property 9: Ownership check rejects cross-user mutations

*For any* letter or folder owned by user A, an API request from user B to update, delete, move, or rename that resource should be rejected with HTTP 404.

**Validates: Requirements 5.2, 6.2, 8.2, 9.3, 10.4, 11.4**

### Property 10: Delete letter removes the record

*For any* letter owned by the authenticated user, after deletion the letter should no longer exist in the database.

**Validates: Requirements 6.1**

### Property 11: Create folder produces correct defaults

*For any* valid folder name, the create-folder endpoint should return a record with the provided name, the authenticated user's ID, `isSpecial` set to false, and a valid generated ID.

**Validates: Requirements 7.1, 7.2**

### Property 12: Rename folder persists the new name

*For any* folder owned by the authenticated user and any valid new name, after rename the database record should have the new name.

**Validates: Requirements 8.1**

### Property 13: Delete folder removes it and orphans its letters

*For any* non-special folder owned by the authenticated user, after deletion the folder should no longer exist and all letters that had that folder's ID should have `folderId` set to null.

**Validates: Requirements 9.1, 9.2**

### Property 14: Special folders cannot be deleted

*For any* folder where `isSpecial` is true, the delete endpoint should reject the request (HTTP 403 or 400), and the folder should remain in the database.

**Validates: Requirements 9.4**

### Property 15: Move letter updates folderId and toggles public/private correctly

*For any* letter and any target folder (or null for root), after a move: the letter's `folderId` should match the target. If the target is a special folder, `isPublic` should be true and `iv`/`titleIv` should be null. If the target is a regular folder or null, `isPublic` should be false and `iv`/`titleIv` should be non-null.

**Validates: Requirements 10.1, 10.2, 10.3**

### Property 16: Autosave debounce coalesces rapid triggers

*For any* sequence of N triggers fired within the debounce window (1 second), the save function should be called exactly once after the last trigger. If a save is in-flight when the debounce fires, the pending change should be queued and executed after the in-flight request completes.

**Validates: Requirements 12.1, 12.3**

### Property 17: Save payload matches encryption expectations

*For any* note, the `prepareLetterPayload` function should produce: for public notes — plaintext title/content with null iv/titleIv; for private notes — ciphertext title/content with non-null iv/titleIv. The iv and titleIv should be fresh (different from any previous save).

**Validates: Requirements 15.3, 15.4**

## Error Handling

### Server-Side Errors

| Scenario | Response | Behavior |
|----------|----------|----------|
| User not authenticated | 401 Unauthorized | All API endpoints check `locals.user` first |
| Resource not found or not owned | 404 Not Found | Ownership verified via `WHERE userId = ? AND id = ?` |
| Attempt to delete special folder | 403 Forbidden | Check `isSpecial` before deletion |
| Invalid request body | 400 Bad Request | Zod validation rejects malformed payloads |
| Database unavailable | Load: empty arrays; API: 500 | Load function gracefully degrades; API endpoints let the error propagate |

### Client-Side Errors

| Scenario | Behavior |
|----------|----------|
| Encryption key not in memory | Show unlock prompt before displaying private letters |
| Autosave fetch fails | Mark as pending, retry on next debounce cycle |
| Decryption fails (wrong key) | Show error state for that letter, don't crash the app |
| API returns 404 on mutation | Remove the stale item from local state (it was deleted elsewhere) |

### Error Propagation Strategy

- API endpoints use SvelteKit's `error()` helper for structured error responses.
- The client wraps all `fetch` calls in try/catch. Autosave failures are silent (retry on next cycle). User-initiated actions (create, delete, rename) show a brief toast or inline error if the request fails.
- No global error boundary needed — errors are handled per-operation.

## Testing Strategy

### Dual Testing Approach

This feature requires both unit tests and property-based tests for comprehensive coverage:

- **Property-based tests** verify universal correctness properties across randomized inputs (using `fast-check`, already in devDependencies)
- **Unit tests** cover specific examples, edge cases, error conditions, and integration points

### Property-Based Testing

Library: `fast-check` (v4.5.3, already installed)

Configuration:
- Minimum 100 iterations per property test
- Each test tagged with: `Feature: db-backed-letters-folders, Property {N}: {title}`
- Each correctness property maps to exactly one property-based test

Key test files:
- `src/lib/utils/__tests__/crypto.property.test.ts` — Property 6 (encryption round trip)
- `src/lib/utils/__tests__/autosave.property.test.ts` — Property 16 (debounce coalescing)
- `src/routes/api/__tests__/letters.property.test.ts` — Properties 7, 8, 10, 15 (letter CRUD + move)
- `src/routes/api/__tests__/folders.property.test.ts` — Properties 11, 12, 13, 14 (folder CRUD + special protection)
- `src/routes/api/__tests__/ownership.property.test.ts` — Property 9 (cross-user rejection)
- `src/routes/api/__tests__/load.property.test.ts` — Properties 1, 2, 3, 4, 5 (load function)
- `src/lib/utils/__tests__/payload.property.test.ts` — Property 17 (save payload)

### Unit Testing

Key test files:
- `src/routes/api/__tests__/letters.unit.test.ts` — 401 on unauthenticated, 404 on missing letter, specific create/update examples
- `src/routes/api/__tests__/folders.unit.test.ts` — 401 on unauthenticated, 404 on missing folder, specific create/rename examples
- `src/lib/utils/__tests__/autosave.unit.test.ts` — Retry on failure (Req 12.4), specific debounce timing examples
- `src/lib/utils/__tests__/crypto.unit.test.ts` — Decrypt with wrong key throws, empty string encryption

### Prerequisites

The following packages need to be installed before implementation:
- `zod` — runtime validation of API request bodies (referenced in tech-stack conventions)
- `vitest` — test runner (devDependency)
- `fast-check` is already installed (v4.5.3)

### Test Runner

Use Vitest (via `bunx vitest --run`) for single-execution test runs. No watch mode in CI.
