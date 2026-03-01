# Implementation Plan: DB-Backed Letters & Folders

## Overview

Replace all hardcoded mock data in the Gladys Diary app with real database-backed CRUD. Implementation proceeds bottom-up: types and validation first, then server endpoints, then client-side encryption/decryption wiring, autosave, and finally component integration. Each step builds on the previous one so there's no orphaned code.

## Tasks

- [x] 1. Update client types and add Zod validation schemas
  - [x] 1.1 Update `src/lib/components/app/types.ts` to use string IDs and add `isPublic`, `isSpecial`, `iv`, `titleIv` fields
    - Change `Note.id` from `number` to `string`
    - Change `Note.folderId` from `number | null` to `string | null`
    - Add `isPublic: boolean`, `iv: string | null`, `titleIv: string | null` to `Note`
    - Change `Folder.id` from `number` to `string`
    - Change `Folder.parentId` from `number | null` to `string | null`
    - Add `isSpecial: boolean` to `Folder`
    - _Requirements: 13.1, 13.2, 13.3, 13.4, 13.5, 13.6_

  - [x] 1.2 Create `src/lib/server/validation.ts` with Zod schemas for all API payloads
    - `createLetterSchema`, `updateLetterSchema`, `moveLetterSchema`, `createFolderSchema`, `renameFolderSchema`
    - _Requirements: 4.1, 5.1, 7.1, 8.1, 10.1_

- [x] 2. Implement server load function and letter API endpoints
  - [x] 2.1 Create `src/routes/app/+page.server.ts` load function
    - Query folders sorted by `createdAt` ascending and letters sorted by `updatedAt` descending for the authenticated user
    - Return empty arrays if DB is unavailable
    - Serialize dates as ISO strings
    - _Requirements: 1.1, 1.2, 1.3, 2.1, 2.2, 2.3, 2.4_

  - [x] 2.2 Create `src/routes/api/letters/+server.ts` (POST — create letter)
    - Validate body with `createLetterSchema`
    - Generate nanoid, insert record, return created letter
    - Handle public vs private (encryption fields)
    - Return 401 if unauthenticated
    - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5_

  - [x] 2.3 Create `src/routes/api/letters/[id]/+server.ts` (PATCH — update, DELETE — delete)
    - PATCH: validate with `updateLetterSchema`, verify ownership, update record, update `updatedAt`
    - DELETE: verify ownership, remove record
    - Return 404 if not found or not owned, 401 if unauthenticated
    - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.5, 5.6, 6.1, 6.2, 6.3, 11.1, 11.2, 11.3, 11.4_

  - [x] 2.4 Create `src/routes/api/letters/[id]/move/+server.ts` (PATCH — move letter)
    - Validate with `moveLetterSchema`, verify ownership of letter and target folder
    - Update `folderId`, `isPublic`, content fields, and encryption metadata
    - _Requirements: 10.1, 10.2, 10.3, 10.4_

  - [ ]* 2.5 Write property tests for letter endpoints
    - **Property 7: Create letter stores correct values and returns the record**
    - **Property 8: Update letter persists new values faithfully**
    - **Property 10: Delete letter removes the record**
    - **Property 15: Move letter updates folderId and toggles public/private correctly**
    - **Validates: Requirements 4.1–4.4, 5.1–5.5, 6.1, 10.1–10.3, 11.1–11.3**

- [x] 3. Implement folder API endpoints
  - [x] 3.1 Create `src/routes/api/folders/+server.ts` (POST — create folder)
    - Validate with `createFolderSchema`, generate nanoid, set `isSpecial` to false
    - Return 401 if unauthenticated
    - _Requirements: 7.1, 7.2, 7.3_

  - [x] 3.2 Create `src/routes/api/folders/[id]/+server.ts` (PATCH — rename, DELETE — delete)
    - PATCH: validate with `renameFolderSchema`, verify ownership, update name
    - DELETE: verify ownership, prevent deletion of special folders (403), remove record
    - Return 404 if not found or not owned, 401 if unauthenticated
    - _Requirements: 8.1, 8.2, 8.3, 9.1, 9.2, 9.3, 9.4, 9.5_

  - [ ]* 3.3 Write property tests for folder endpoints
    - **Property 11: Create folder produces correct defaults**
    - **Property 12: Rename folder persists the new name**
    - **Property 13: Delete folder removes it and orphans its letters**
    - **Property 14: Special folders cannot be deleted**
    - **Validates: Requirements 7.1–7.2, 8.1, 9.1–9.4**

- [x] 4. Checkpoint — server endpoints
  - Ensure all tests pass, ask the user if questions arise.

- [x] 5. Implement autosave module and client-side encryption helpers
  - [x] 5.1 Create `src/lib/utils/autosave.ts` with `createAutosave` function
    - Debounce by 1 second, queue changes while in-flight, retry on failure
    - Export `trigger` and `flush` methods
    - _Requirements: 12.1, 12.2, 12.3, 12.4_

  - [ ]* 5.2 Write property test for autosave debounce
    - **Property 16: Autosave debounce coalesces rapid triggers**
    - **Validates: Requirements 12.1, 12.3**

  - [x] 5.3 Create `prepareLetterPayload` and `decryptLetters` helper functions in `src/routes/app/letterCrypto.ts`
    - `prepareLetterPayload`: encrypt title+content for private, pass through for public
    - `decryptLetters`: decrypt private letters after load, leave public unchanged
    - _Requirements: 3.1, 3.2, 3.4, 15.1, 15.2, 15.3, 15.4_

  - [ ]* 5.4 Write property tests for encryption helpers
    - **Property 6: Encryption round trip preserves plaintext**
    - **Property 5: Public letters pass through decryption unchanged**
    - **Property 17: Save payload matches encryption expectations**
    - **Validates: Requirements 3.1, 3.2, 3.4, 15.1–15.4**

- [x] 6. Checkpoint — autosave and encryption
  - Ensure all tests pass, ask the user if questions arise.

- [x] 7. Wire `+page.svelte` to database and remove mock data
  - [x] 7.1 Update `+page.svelte` to receive data from load function and decrypt private letters on mount
    - Replace hardcoded `folders` and `notes` arrays with data from `$props()` page data
    - Remove `nextId` counter
    - Call `decryptLetters` on load for private letters
    - Handle missing encryption key (prompt unlock)
    - _Requirements: 3.3, 14.1, 14.2, 14.3, 14.4_

  - [x] 7.2 Replace all mutation functions in `+page.svelte` with API calls
    - `createNote` → POST `/api/letters` (encrypt if private)
    - `updateTitle` / `updateContent` → wire through autosave → PATCH `/api/letters/[id]`
    - `deleteNote` → DELETE `/api/letters/[id]`
    - `createFolderWithName` → POST `/api/folders`
    - `renameFolder` → PATCH `/api/folders/[id]`
    - `deleteFolder` → DELETE `/api/folders/[id]`
    - `moveNoteToFolder` → PATCH `/api/letters/[id]/move` (handle encryption toggle)
    - `renameNote` → PATCH `/api/letters/[id]` (encrypt title if private)
    - Keep optimistic UI updates, fire API calls after
    - _Requirements: 4.1, 5.1, 6.1, 7.1, 8.1, 9.1, 10.1, 11.1, 12.2_

  - [x] 7.3 Integrate autosave into the editor content update flow
    - Create autosave instance with `createAutosave`
    - `onUpdateContent` triggers autosave instead of direct API call
    - Encrypt content before sending if letter is private
    - _Requirements: 12.1, 12.2, 12.3, 12.4, 15.1, 15.2_

- [x] 8. Update components for string IDs and new fields
  - [x] 8.1 Update `Sidebar.svelte` to use string IDs, `isSpecial` field, and hide delete for special folders
    - Change all ID-related props and callbacks from `number` to `string`
    - Use `isSpecial` to hide delete button on special folders
    - _Requirements: 13.7, 9.4_

  - [x] 8.2 Update `Editor.svelte`, `CommandPalette.svelte`, and `EmptyState.svelte` for string IDs
    - Change `note.id` and related props from `number` to `string`
    - `CommandPalette` `onSelect` callback takes `string`
    - _Requirements: 13.7_

  - [ ]* 8.3 Write property tests for load function data shape
    - **Property 1: Load function returns only the authenticated user's records**
    - **Property 2: Folders are sorted by createdAt ascending**
    - **Property 3: Letters are sorted by updatedAt descending**
    - **Property 4: Private letters retain encryption metadata through load**
    - **Validates: Requirements 1.1, 1.3, 2.1, 2.2, 2.3**

  - [ ]* 8.4 Write property test for ownership check
    - **Property 9: Ownership check rejects cross-user mutations**
    - **Validates: Requirements 5.2, 6.2, 8.2, 9.3, 10.4, 11.4**

- [x] 9. Final checkpoint
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for faster MVP
- Each task references specific requirements for traceability
- Checkpoints ensure incremental validation
- Property tests validate universal correctness properties from the design document
- The design uses TypeScript throughout (SvelteKit strict mode), so all code examples and implementations use TypeScript
