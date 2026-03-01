# Design Document: Remove Client-Side Encryption

## Overview

This design covers the removal of zero-knowledge client-side encryption (AES-256-GCM + PBKDF2) from Gladys Diary and the transition to plaintext letter storage in PostgreSQL. The current encryption architecture introduces UX friction (flash of empty content on load, fragile key recovery, password caching in `sessionStorage`, crypto overhead on every autosave) without proportional security benefit — the app already enforces session-based auth (`WHERE user_id = ?`), TLS in transit, and PostgreSQL encryption at rest.

The change touches every layer: database schema, API endpoints, Zod validation, client-side state management, auth flows, and the autosave pipeline. A one-time migration script handles decrypting existing encrypted letters.

## Architecture

The current architecture has an encryption layer sitting between the client and the API:

```mermaid
graph LR
    subgraph Current Flow
        A[Editor] -->|plaintext| B[letterCrypto.ts]
        B -->|encrypt| C[API /letters]
        C -->|ciphertext| D[(PostgreSQL)]
        D -->|ciphertext| C
        C -->|ciphertext| B
        B -->|decrypt in onMount| A
    end
```

After removal, the flow simplifies to direct plaintext:

```mermaid
graph LR
    subgraph New Flow
        A[Editor] -->|plaintext| C[API /letters]
        C -->|plaintext| D[(PostgreSQL)]
        D -->|plaintext| C
        C -->|plaintext via SSR load| A
    end
```

Key architectural changes:

1. **Delete crypto modules** — `src/lib/utils/crypto.ts` and `src/routes/app/letterCrypto.ts` are removed entirely.
2. **Delete encryption-meta infrastructure** — The `encryption_meta` table, its Drizzle schema, relations, and the `/api/encryption-meta` endpoint are all removed.
3. **Drop encryption columns** — `iv` and `title_iv` columns are dropped from the `letter` table via a Drizzle migration.
4. **SSR-first loading** — Letters load as plaintext from `+page.server.ts` and are initialized synchronously in the component (no `onMount` decrypt step), eliminating the flash of empty content.
5. **Simplified auth flows** — Signup and login no longer derive/recover encryption keys or call the encryption-meta API.
6. **Simplified autosave** — The save callback sends plaintext directly without calling `ensureEncryptionKey` or `prepareLetterPayload`.
7. **Migration script** — A standalone Node/Bun script decrypts existing encrypted letters using the user's password, then stores them as plaintext and nulls out the IV columns before they're dropped.

## Components and Interfaces

### Files to Delete

| File | Reason |
|---|---|
| `src/lib/utils/crypto.ts` | Entire encryption module (AES-GCM, PBKDF2, key caching, password caching) |
| `src/routes/app/letterCrypto.ts` | Letter encrypt/decrypt wrapper (`decryptLetters`, `prepareLetterPayload`, `RawLetter`, `SavePayload`) |
| `src/routes/api/encryption-meta/+server.ts` | GET/POST handlers for PBKDF2 salt and key-check storage |

### Files to Modify

| File | Changes |
|---|---|
| `src/lib/server/db/schema.ts` | Remove `encryptionMeta` table, `encryptionMetaRelations`, and `iv`/`titleIv` columns from `letter` |
| `src/lib/server/validation.ts` | Remove `iv`/`titleIv` fields from `createLetterSchema`, `updateLetterSchema`, `moveLetterSchema` |
| `src/lib/components/app/types.ts` | Remove `iv`/`titleIv` from `Note` interface |
| `src/routes/app/+page.server.ts` | Stop returning `iv`/`titleIv` in letter objects |
| `src/routes/app/+page.svelte` | Remove all crypto imports, `onMount` decrypt logic, `decryptionError` state; initialize `notes` from SSR data directly; simplify `createNote`, `renameNote`, `moveNoteToFolder`, autosave callback to send plaintext |
| `src/routes/api/letters/+server.ts` | Stop writing/returning `iv`/`titleIv` |
| `src/routes/api/letters/[id]/+server.ts` | Stop accepting/writing/returning `iv`/`titleIv` |
| `src/routes/signup/+page.svelte` | Remove crypto imports and `setupEncryptionKey`/`setEncryptionKey`/`cachePassword`/encryption-meta POST call |
| `src/routes/login/+page.svelte` | Remove crypto imports and `recoverEncryptionKey`/`setEncryptionKey`/`cachePassword`/`setupEncryptionKey`/encryption-meta fetch |

### Files to Create

| File | Purpose |
|---|---|
| `scripts/migrate-decrypt-letters.ts` | One-time migration script to decrypt existing encrypted letters |
| Drizzle migration (generated) | Drops `encryption_meta` table and `iv`/`title_iv` columns from `letter` |

### Simplified Interfaces

After the change, the `Note` interface becomes:

```typescript
export interface Note {
  id: string;
  folderId: string | null;
  title: string;
  content: string;
  isPublic: boolean;
  createdAt: Date;
  updatedAt: Date;
}
```

The Zod schemas simplify to:

```typescript
export const createLetterSchema = z.object({
  id: z.string().uuid().optional(),
  folderId: z.string().nullable().optional(),
  title: z.string().default(''),
  content: z.string().default(''),
  isPublic: z.boolean().default(false)
});

export const updateLetterSchema = z.object({
  title: z.string().optional(),
  content: z.string().optional(),
  isPublic: z.boolean().optional()
});

export const moveLetterSchema = z.object({
  folderId: z.string().nullable(),
  title: z.string(),
  content: z.string(),
  isPublic: z.boolean()
});
```

### Simplified App Page Data Flow

The `+page.svelte` component initializes notes synchronously from SSR data instead of decrypting in `onMount`:

```typescript
// Before: notes = $state<Note[]>([]) then onMount decrypt
// After: direct initialization from server data
let notes = $state<Note[]>(
  data.letters.map((l) => ({
    id: l.id,
    folderId: l.folderId,
    title: l.title,
    content: l.content,
    isPublic: l.isPublic,
    createdAt: new Date(l.createdAt),
    updatedAt: new Date(l.updatedAt)
  }))
);
```

The autosave callback simplifies to a direct PATCH with plaintext:

```typescript
const autosave = createAutosave(async () => {
  if (!activeNoteId) return;
  const note = notes.find((n) => n.id === activeNoteId);
  if (!note) return;
  const pending = pendingCreates.get(note.id);
  if (pending) await pending;
  await fetch(`/api/letters/${note.id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title: note.title, content: note.content })
  });
}, 1000);
```


## Data Models

### Letter Table (After Migration)

```sql
CREATE TABLE letter (
  id          TEXT PRIMARY KEY,
  user_id     TEXT NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
  folder_id   TEXT REFERENCES folder(id) ON DELETE SET NULL,
  title       TEXT NOT NULL DEFAULT '',
  content     TEXT NOT NULL DEFAULT '',
  is_public   BOOLEAN NOT NULL DEFAULT false,
  created_at  TIMESTAMP NOT NULL DEFAULT now(),
  updated_at  TIMESTAMP NOT NULL DEFAULT now()
);
```

Removed columns: `iv TEXT`, `title_iv TEXT`.

### Dropped Table

```sql
DROP TABLE encryption_meta;
```

This table stored `salt`, `key_check`, `key_check_iv` per user for PBKDF2 key derivation verification. No longer needed.

### Drizzle Schema (letter, after)

```typescript
export const letter = pgTable(
  'letter',
  {
    id: text('id').primaryKey(),
    userId: text('user_id').notNull().references(() => user.id, { onDelete: 'cascade' }),
    folderId: text('folder_id').references(() => folder.id, { onDelete: 'set null' }),
    title: text('title').notNull().default(''),
    content: text('content').notNull().default(''),
    isPublic: boolean('is_public').default(false).notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().$onUpdate(() => new Date()).notNull()
  },
  (table) => [
    index('letter_userId_idx').on(table.userId),
    index('letter_folderId_idx').on(table.folderId),
    index('letter_isPublic_idx').on(table.isPublic)
  ]
);
```

### Migration Script Design

The `scripts/migrate-decrypt-letters.ts` script:

1. Accepts a user email and password as CLI arguments
2. Connects to the database directly using the `DATABASE_URL` env var
3. Fetches the user's `encryption_meta` record to get the PBKDF2 salt and key-check values
4. Derives the AES-256-GCM key from the password + salt using the same PBKDF2 parameters (600,000 iterations, SHA-256)
5. Verifies the key against the stored key-check value
6. Queries all letters for that user where `iv IS NOT NULL AND title_iv IS NOT NULL`
7. For each encrypted letter:
   - Decrypts `title` using `title_iv` and `content` using `iv`
   - Updates the row with plaintext `title`, `content`, and sets `iv = NULL`, `title_iv = NULL`
   - On failure: logs the letter ID and skips (does not delete ciphertext)
8. Reports summary: total processed, successful, failed

This script must run per-user since the server never stored encryption keys. It uses the Web Crypto API (available in Node 20+ and Bun) with the same parameters as `crypto.ts`.


## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Validation schemas strip encryption fields

*For any* input object passed to `createLetterSchema`, `updateLetterSchema`, or `moveLetterSchema` that contains `iv` or `titleIv` fields, the parsed output should not contain those fields — they should be silently stripped or cause a validation error.

**Validates: Requirements 3.1**

### Property 2: API write operations never persist encryption fields

*For any* letter created via POST or updated via PATCH (including move), the resulting database record should have `iv = NULL` and `titleIv = NULL`. No API write path should ever store non-null values for these columns.

**Validates: Requirements 3.2, 3.3, 3.4**

### Property 3: Letter responses omit encryption fields

*For any* letter returned by the API (POST response, PATCH response) or by the server `load` function, the JSON object should not contain `iv` or `titleIv` keys.

**Validates: Requirements 3.5, 3.6, 7.1**

### Property 4: All letters are displayed regardless of former encryption status

*For any* list of letters returned by the server load (mix of formerly-private and public), the client should initialize notes with the same count — no letters are filtered out due to missing encryption keys.

**Validates: Requirements 7.4**

### Property 5: Save operations send plaintext matching note state

*For any* note with arbitrary title and content, when the autosave, createNote, renameNote, or moveNoteToFolder function builds a request payload, the payload's `title` and `content` fields should be identical to the note's in-memory `title` and `content` — no transformation applied.

**Validates: Requirements 8.1, 8.2, 8.3, 8.4**

### Property 6: Migration decrypt round-trip

*For any* letter that was encrypted with AES-256-GCM using a known password and salt, running the migration script's decrypt logic with the correct password should produce the original plaintext title and content, and set `iv` and `titleIv` to null.

**Validates: Requirements 9.1, 9.4**

### Property 7: Auth-based letter isolation

*For any* two distinct users A and B, and any letter owned by user A, an API request authenticated as user B targeting that letter (SELECT, UPDATE, or DELETE) should return a 404 response and leave the letter unchanged.

**Validates: Requirements 10.1, 10.2, 10.3**

## Error Handling

### Migration Script Errors

- **Wrong password**: The key-check verification fails during `recoverEncryptionKey`. The script should exit with a clear error message before attempting any decryption.
- **Corrupt ciphertext**: Individual letter decryption fails (e.g., truncated base64, wrong IV). The script logs the letter ID and skips it, preserving the original ciphertext in the database. This satisfies Requirement 9.3.
- **Missing encryption_meta**: If a user has no encryption metadata record, the script exits with an error indicating the user has no encryption setup.
- **Database connection failure**: Standard error handling — the script exits with the connection error.

### API Error Handling (Unchanged)

The existing API error handling remains intact:
- 401 for unauthenticated requests
- 400 for invalid request bodies (Zod validation)
- 404 for letters not belonging to the authenticated user
- 500 for database unavailability

No new error conditions are introduced by this change. The removal of encryption actually eliminates several error paths:
- `ensureEncryptionKey` returning null (no longer possible)
- `prepareLetterPayload` throwing "Encryption key required" (no longer possible)
- `decryptLetters` failing due to corrupt keys (no longer possible)
- `recoverEncryptionKey` failing on login (no longer possible)

## Testing Strategy

### Property-Based Testing

Use `fast-check` as the property-based testing library (already available in the Bun/Vitest ecosystem).

Each property test should run a minimum of 100 iterations and be tagged with a comment referencing the design property.

**Property tests to implement:**

1. **Zod schema stripping** (Property 1): Generate arbitrary objects with `iv`/`titleIv` fields mixed with valid letter fields. Parse through each schema and assert the output never contains `iv` or `titleIv`.
   - Tag: `Feature: remove-client-encryption, Property 1: Validation schemas strip encryption fields`

2. **API responses omit encryption fields** (Property 3): Generate random letter data, create/update via API, and assert the JSON response never contains `iv` or `titleIv` keys.
   - Tag: `Feature: remove-client-encryption, Property 3: Letter responses omit encryption fields`

3. **Save payload identity** (Property 5): Generate random note objects with arbitrary title/content strings. Build the save payload and assert `payload.title === note.title` and `payload.content === note.content`.
   - Tag: `Feature: remove-client-encryption, Property 5: Save operations send plaintext matching note state`

4. **Migration decrypt round-trip** (Property 6): Generate random plaintext strings, encrypt them with a random password using the same AES-256-GCM + PBKDF2 parameters, then decrypt using the migration logic and assert the output matches the original plaintext.
   - Tag: `Feature: remove-client-encryption, Property 6: Migration decrypt round-trip`

5. **Auth-based isolation** (Property 7): Generate two random user IDs and a letter owned by user A. Simulate an API query scoped to user B and assert it returns no results.
   - Tag: `Feature: remove-client-encryption, Property 7: Auth-based letter isolation`

### Unit Tests

Unit tests complement property tests for specific examples and edge cases:

- **Schema deletion verification**: Assert that importing from `crypto.ts` or `letterCrypto.ts` fails (modules don't exist).
- **Note type shape**: Assert the `Note` interface has exactly the expected keys (no `iv`, `titleIv`).
- **Migration edge cases**: Test with empty content, empty title, letters that are already plaintext (null IVs), and corrupt ciphertext that should be skipped.
- **Autosave without encryption error check**: Verify the `isRetryable` callback is either removed or no longer checks for encryption-specific errors.
- **Server load returns all letters**: Given a mix of formerly-encrypted and public letters (all now plaintext), assert the load function returns all of them.

### Test Configuration

- Runtime: Vitest with `--run` flag (no watch mode)
- PBT library: `fast-check`
- Minimum iterations: 100 per property test
- Each property test must reference its design document property via tag comment
