# Requirements Document

## Introduction

Gladys Diary currently uses zero-knowledge client-side encryption (AES-256-GCM + PBKDF2) for private letters. This architecture causes significant UX problems: a flash of empty content on page load while decryption runs in `onMount`, a fragile key derivation/recovery flow, password caching in `sessionStorage`, and crypto overhead on every autosave cycle. The encryption layer adds complexity without proportional benefit — the app already enforces session-based auth with `WHERE user_id = ?` on every query, TLS encrypts data in transit, and PostgreSQL provides encryption at rest.

This spec removes client-side encryption entirely and moves to plaintext storage in PostgreSQL, matching the approach used by Notion, Substack, and similar writing platforms. Privacy is maintained through auth-based access control.

## Glossary

- **Letter**: A diary entry stored in the `letter` database table. Can be private or public.
- **App_Page**: The main SvelteKit page component at `src/routes/app/+page.svelte` that renders the editor, sidebar, and manages letter state.
- **Page_Server_Load**: The SvelteKit server-side `load` function at `src/routes/app/+page.server.ts` that fetches letters and folders from the database.
- **Letters_API**: The set of REST endpoints under `src/routes/api/letters/` that handle letter CRUD operations.
- **Encryption_Meta_API**: The REST endpoint at `src/routes/api/encryption-meta/+server.ts` that stores and retrieves PBKDF2 salt and key-check values.
- **Crypto_Module**: The client-side encryption utility at `src/lib/utils/crypto.ts` containing AES-256-GCM encrypt/decrypt, PBKDF2 key derivation, and session key caching.
- **Letter_Crypto_Module**: The helper module at `src/routes/app/letterCrypto.ts` that wraps encryption/decryption for letter payloads.
- **Validation_Schemas**: The Zod schemas in `src/lib/server/validation.ts` used to validate API request bodies.
- **Note_Type**: The TypeScript interface at `src/lib/components/app/types.ts` defining the shape of a letter in client state.
- **Autosave_Controller**: The debounced save utility at `src/lib/utils/autosave.ts`.
- **Signup_Page**: The signup page at `src/routes/signup/+page.svelte`.
- **Login_Page**: The login page at `src/routes/login/+page.svelte`.
- **DB_Schema**: The Drizzle ORM schema at `src/lib/server/db/schema.ts`.
- **Migration_Script**: A one-time script or Drizzle migration that decrypts existing encrypted letters and re-stores them as plaintext.

## Requirements

### Requirement 1: Remove Client-Side Encryption Module

**User Story:** As a developer, I want to remove the client-side encryption code, so that the codebase is simpler and free of unused crypto dependencies.

#### Acceptance Criteria

1. THE Crypto_Module SHALL be deleted or emptied so that no AES-256-GCM encryption, PBKDF2 key derivation, key caching, or password caching functions are exported.
2. THE Letter_Crypto_Module SHALL be removed entirely, as decryption and payload preparation are no longer needed.
3. WHEN any component previously imported from the Crypto_Module or Letter_Crypto_Module, THE App_Page SHALL have those imports removed without introducing build errors.

### Requirement 2: Remove Encryption Metadata Infrastructure

**User Story:** As a developer, I want to remove the encryption metadata table and API endpoint, so that the system no longer manages PBKDF2 salts and key-check values.

#### Acceptance Criteria

1. THE Encryption_Meta_API SHALL be deleted so that no GET or POST handler exists at `/api/encryption-meta`.
2. THE DB_Schema SHALL remove the `encryptionMeta` table definition and its associated relations.
3. THE DB_Schema SHALL remove the `iv` and `titleIv` columns from the `letter` table definition.
4. A Drizzle migration SHALL be generated that drops the `encryption_meta` table and the `iv` and `title_iv` columns from the `letter` table.

### Requirement 3: Remove Encryption Fields from API Layer

**User Story:** As a developer, I want the letter API endpoints to stop accepting and returning encryption-related fields, so that the API surface is clean and plaintext-only.

#### Acceptance Criteria

1. THE Validation_Schemas SHALL remove the `iv` and `titleIv` fields from `createLetterSchema`, `updateLetterSchema`, and `moveLetterSchema`.
2. THE Letters_API POST handler SHALL stop writing `iv` or `titleIv` values to the database.
3. THE Letters_API PATCH handler SHALL stop accepting or writing `iv` or `titleIv` values.
4. THE Letters_API move handler SHALL stop accepting or writing `iv` or `titleIv` values.
5. WHEN the Letters_API returns a letter object in a JSON response, THE Letters_API SHALL omit the `iv` and `titleIv` fields.
6. THE Page_Server_Load SHALL omit `iv` and `titleIv` from the letter objects returned to the client.

### Requirement 4: Remove Encryption from Note Type

**User Story:** As a developer, I want the client-side Note type to reflect plaintext storage, so that no encryption artifacts remain in the type system.

#### Acceptance Criteria

1. THE Note_Type SHALL remove the `iv` and `titleIv` properties from the `Note` interface.
2. THE Note_Type change SHALL not introduce TypeScript compilation errors in any file that references the `Note` interface.

### Requirement 5: Simplify Signup Flow

**User Story:** As a user, I want signup to complete without encryption key setup, so that account creation is faster and more reliable.

#### Acceptance Criteria

1. WHEN a user submits the signup form, THE Signup_Page SHALL create the account and redirect to `/app` without calling `setupEncryptionKey`, `setEncryptionKey`, `cachePassword`, or the Encryption_Meta_API.
2. THE Signup_Page SHALL not import any functions from the Crypto_Module.

### Requirement 6: Simplify Login Flow

**User Story:** As a user, I want login to complete without encryption key recovery, so that sign-in is faster and does not fail due to missing or corrupt encryption metadata.

#### Acceptance Criteria

1. WHEN a user submits the login form, THE Login_Page SHALL authenticate and redirect to `/app` without calling `recoverEncryptionKey`, `setEncryptionKey`, `cachePassword`, `setupEncryptionKey`, or the Encryption_Meta_API.
2. THE Login_Page SHALL not import any functions from the Crypto_Module.

### Requirement 7: Server-Side Letter Loading (Eliminate Flash of Empty Content)

**User Story:** As a user, I want my letters to appear immediately when the app loads, so that there is no flash of empty content while decryption happens.

#### Acceptance Criteria

1. THE Page_Server_Load SHALL return letters with plaintext `title` and `content` fields directly from the database.
2. THE App_Page SHALL initialize the `notes` state from server-loaded data during component initialization, not inside `onMount`.
3. THE App_Page SHALL remove the `decryptionError` state and all conditional logic that filters notes based on encryption key availability.
4. WHEN the App_Page renders, THE App_Page SHALL display all letters (both private and public) without requiring any client-side decryption step.

### Requirement 8: Simplify Autosave to Plaintext

**User Story:** As a user, I want autosave to send my content directly without encryption overhead, so that saves are faster and more reliable.

#### Acceptance Criteria

1. WHEN the Autosave_Controller triggers a save, THE App_Page SHALL send the letter `title` and `content` as plaintext in the PATCH request body without calling `ensureEncryptionKey` or `prepareLetterPayload`.
2. THE App_Page `createNote` function SHALL send plaintext `title` and `content` in the POST request body without encryption.
3. THE App_Page `renameNote` function SHALL send the plaintext title in the PATCH request body without encrypting the title.
4. THE App_Page `moveNoteToFolder` function SHALL send plaintext `title` and `content` in the move PATCH request body without encryption.
5. THE Autosave_Controller `isRetryable` option SHALL remove the encryption key error check, as encryption errors are no longer possible.

### Requirement 9: Data Migration for Existing Encrypted Letters

**User Story:** As a developer, I want a migration path for existing encrypted letters, so that users do not lose their previously written content.

#### Acceptance Criteria

1. A Migration_Script SHALL be provided that can decrypt all existing encrypted letters (those with non-null `iv` and `titleIv` values) and update them to plaintext in the database.
2. THE Migration_Script SHALL require the user's password (or derived key) as input to perform decryption, since the server never stored the encryption key.
3. IF a letter cannot be decrypted (missing key, corrupt data), THEN THE Migration_Script SHALL log the letter ID and skip the letter without deleting the original ciphertext.
4. THE Migration_Script SHALL set `iv` and `titleIv` to null after successful decryption of each letter.

### Requirement 10: Maintain Auth-Based Access Control

**User Story:** As a user, I want my private letters to remain accessible only to me, so that removing encryption does not weaken privacy.

#### Acceptance Criteria

1. THE Letters_API SHALL enforce `WHERE user_id = ?` (matching the authenticated session user) on every SELECT, UPDATE, and DELETE query against the `letter` table.
2. THE Page_Server_Load SHALL fetch letters only for the authenticated user via `WHERE user_id = ?`.
3. IF a request targets a letter that does not belong to the authenticated user, THEN THE Letters_API SHALL return a 404 response.
