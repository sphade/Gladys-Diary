# Implementation Plan: Remove Client-Side Encryption

## Overview

Remove zero-knowledge client-side encryption (AES-256-GCM + PBKDF2) from Gladys Diary and transition to plaintext letter storage. The implementation proceeds bottom-up: schema and types first, then API layer, then client-side pages, then cleanup of deleted modules, and finally the migration script for existing data.

## Tasks

- [x] 1. Update database schema and types
  - [x] 1.1 Remove encryption columns and table from Drizzle schema
    - Remove `iv` and `titleIv` columns from the `letter` table in `src/lib/server/db/schema.ts`
    - Remove the `encryptionMeta` table definition and `encryptionMetaRelations` from `src/lib/server/db/schema.ts`
    - Remove encryption-related comments from the `letter` table
    - _Requirements: 2.2, 2.3_

  - [x] 1.2 Remove encryption fields from Zod validation schemas
    - Remove `iv` and `titleIv` fields from `createLetterSchema`, `updateLetterSchema`, and `moveLetterSchema` in `src/lib/server/validation.ts`
    - _Requirements: 3.1_

  - [x] 1.3 Remove encryption fields from Note interface
    - Remove `iv` and `titleIv` properties from the `Note` interface in `src/lib/components/app/types.ts`
    - _Requirements: 4.1, 4.2_

  - [ ]* 1.4 Write property test for Zod schema stripping
    - **Property 1: Validation schemas strip encryption fields**
    - Generate arbitrary objects with `iv`/`titleIv` fields mixed with valid letter fields, parse through each schema, assert output never contains `iv` or `titleIv`
    - Use `fast-check` in `src/lib/server/__tests__/validation.pbt.test.ts`
    - **Validates: Requirements 3.1**

- [x] 2. Simplify API layer
  - [x] 2.1 Simplify POST handler in `src/routes/api/letters/+server.ts`
    - Stop writing `iv` or `titleIv` to the database (remove from `record` object)
    - Omit `iv` and `titleIv` from the JSON response
    - _Requirements: 3.2, 3.5_

  - [x] 2.2 Simplify PATCH handler in `src/routes/api/letters/[id]/+server.ts`
    - Remove `iv`/`titleIv` from `updateFields` conditional writes
    - Omit `iv` and `titleIv` from the JSON response
    - _Requirements: 3.3, 3.5_

  - [x] 2.3 Simplify move handler in `src/routes/api/letters/[id]/move/+server.ts`
    - Remove `iv`/`titleIv` from the `.set()` call
    - Omit `iv` and `titleIv` from the JSON response
    - _Requirements: 3.4, 3.5_

  - [x] 2.4 Simplify server load function in `src/routes/app/+page.server.ts`
    - Remove `iv` and `titleIv` from the letter objects returned to the client
    - _Requirements: 3.6, 7.1_

  - [x] 2.5 Delete the encryption-meta API endpoint
    - Delete `src/routes/api/encryption-meta/+server.ts`
    - _Requirements: 2.1_

- [x] 3. Checkpoint — Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [x] 4. Simplify client-side pages
  - [x] 4.1 Refactor `src/routes/app/+page.svelte` to remove all encryption logic
    - Remove imports of `RawLetter`, `decryptLetters`, `prepareLetterPayload` from `./letterCrypto`
    - Remove imports of `getEncryptionKey`, `ensureEncryptionKey` from `$lib/utils/crypto`
    - Remove `onMount` import (no longer needed for decrypt step)
    - Remove `decryptionError` state variable and all conditional logic referencing it
    - Initialize `notes` directly from `data.letters` during component initialization (not in `onMount`)
    - Simplify autosave callback to send plaintext `title` and `content` directly (no `ensureEncryptionKey` or `prepareLetterPayload`)
    - Remove the `isRetryable` encryption error check from `createAutosave` options
    - Simplify `createNote` to POST plaintext `title`, `content`, `id`, `folderId`, `isPublic` without encryption
    - Remove `iv: null, titleIv: null` from optimistic note objects in `createNote`
    - Simplify `renameNote` to PATCH plaintext title directly (remove `encrypt` import and encryption branch)
    - Simplify `moveNoteToFolder` to PATCH plaintext `title`, `content`, `folderId`, `isPublic` without `prepareLetterPayload`
    - _Requirements: 1.3, 7.2, 7.3, 7.4, 8.1, 8.2, 8.3, 8.4, 8.5_

  - [x] 4.2 Simplify signup page `src/routes/signup/+page.svelte`
    - Remove import of `setupEncryptionKey`, `setEncryptionKey`, `cachePassword` from `$lib/utils/crypto`
    - Remove the `try/catch` block that calls `setupEncryptionKey`, POSTs to `/api/encryption-meta`, `setEncryptionKey`, and `cachePassword`
    - After successful signup, redirect directly to `/app`
    - _Requirements: 5.1, 5.2_

  - [x] 4.3 Simplify login page `src/routes/login/+page.svelte`
    - Remove import of `recoverEncryptionKey`, `setEncryptionKey`, `cachePassword`, `setupEncryptionKey` from `$lib/utils/crypto`
    - Remove the `try/catch` block that fetches `/api/encryption-meta`, calls `recoverEncryptionKey`/`setupEncryptionKey`, `setEncryptionKey`, and `cachePassword`
    - After successful login, redirect directly to `/app`
    - _Requirements: 6.1, 6.2_

- [x] 5. Delete crypto modules
  - [x] 5.1 Delete `src/lib/utils/crypto.ts`
    - _Requirements: 1.1_

  - [x] 5.2 Delete `src/routes/app/letterCrypto.ts`
    - _Requirements: 1.2_

- [x] 6. Checkpoint — Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [x] 7. Generate database migration
  - [x] 7.1 Generate Drizzle migration to drop encryption columns and table
    - Run `bunx drizzle-kit generate` to create a migration that drops the `encryption_meta` table and the `iv`/`title_iv` columns from the `letter` table
    - Verify the generated SQL is correct before applying
    - _Requirements: 2.2, 2.3, 2.4_

- [x] 8. Create migration script for existing encrypted letters
  - [x] 8.1 Create `scripts/migrate-decrypt-letters.ts`
    - Accept user email and password as CLI arguments
    - Connect to PostgreSQL using `DATABASE_URL` env var (host: localhost, port: 5433, user: postgres, password: admin, db: gladysDiaryDb)
    - Fetch the user's `encryption_meta` record to get PBKDF2 salt and key-check values
    - Derive AES-256-GCM key from password + salt using PBKDF2 (600,000 iterations, SHA-256) via Web Crypto API
    - Verify key against stored key-check value
    - Query all letters for that user where `iv IS NOT NULL AND title_iv IS NOT NULL`
    - For each encrypted letter: decrypt title (using `title_iv`) and content (using `iv`), update row with plaintext and set `iv = NULL`, `title_iv = NULL`
    - On individual letter failure: log the letter ID and skip without deleting ciphertext
    - Report summary: total processed, successful, failed
    - _Requirements: 9.1, 9.2, 9.3, 9.4_

  - [ ]* 8.2 Write property test for migration decrypt round-trip
    - **Property 6: Migration decrypt round-trip**
    - Generate random plaintext strings, encrypt with a random password using AES-256-GCM + PBKDF2 (same parameters), decrypt using the migration logic, assert output matches original plaintext
    - Use `fast-check` in `scripts/__tests__/migrate-decrypt.pbt.test.ts`
    - **Validates: Requirements 9.1, 9.4**

- [x] 9. Update existing autosave tests
  - [x] 9.1 Update autosave PBT and unit tests
    - Review `src/lib/utils/__tests__/autosave.pbt.test.ts` — the infinite recursion tests reference encryption error messages but test generic error behavior; update comments to remove encryption references if needed
    - Review `src/lib/utils/__tests__/autosave.unit.test.ts` — no encryption-specific logic, should pass as-is
    - Review `src/lib/utils/__tests__/autosave.preservation.pbt.test.ts` — no encryption-specific logic, should pass as-is
    - _Requirements: 8.5_

- [x] 10. Final checkpoint — Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for faster MVP
- The migration script (task 8) must run per-user since the server never stored encryption keys
- Auth-based access control (Requirement 10) is already enforced via `WHERE user_id = ?` on all queries — no code changes needed, just verification during checkpoints
- Run `bunx drizzle-kit generate` for migrations, not `npx`
- Run tests with `bunx vitest --run` for single execution
