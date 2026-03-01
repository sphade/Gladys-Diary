# Requirements Document

## Introduction

Wire the Gladys Diary app from hardcoded mock data to real database-backed CRUD for letters and folders. Private letters are encrypted client-side (AES-256-GCM) before being persisted; public letters in special folders are stored as plaintext. All mutations go through SvelteKit server endpoints, and the editor autosaves content as the user types.

## Glossary

- **App**: The Gladys Diary SvelteKit application
- **Load_Function**: A SvelteKit `+page.server.ts` or `+layout.server.ts` `load` export that fetches data server-side before rendering
- **API_Endpoint**: A SvelteKit `+server.ts` route that handles JSON HTTP requests for CRUD operations
- **Letter**: A diary entry stored in the `letter` database table, identified by a text (UUID/nanoid) primary key
- **Folder**: A grouping container stored in the `folder` database table, identified by a text (UUID/nanoid) primary key
- **Special_Folder**: A Folder with `isSpecial = true` whose contents are automatically public
- **Encryption_Key**: An AES-256-GCM CryptoKey derived client-side via PBKDF2 from the user's password; never sent to the server
- **Sidebar**: The left-panel component displaying folders and letters
- **Editor**: The Tiptap-based rich text editor component
- **Autosave**: Debounced automatic persistence of letter content as the user types
- **Client_Types**: The TypeScript interfaces (`Note`, `Folder`) in `src/lib/components/app/types.ts`

## Requirements

### Requirement 1: Load Folders from Database

**User Story:** As a user, I want my folders to load from the database when I open the app, so that I see my real folder structure instead of hardcoded data.

#### Acceptance Criteria

1. WHEN a user navigates to the app page, THE Load_Function SHALL query all Folder records belonging to the authenticated user and return them to the page.
2. IF the database is unavailable, THEN THE Load_Function SHALL return an empty folder list and allow the page to render.
3. THE Load_Function SHALL return folders sorted by `createdAt` ascending.

### Requirement 2: Load Letters from Database

**User Story:** As a user, I want my letters to load from the database when I open the app, so that I see my real letters instead of mock data.

#### Acceptance Criteria

1. WHEN a user navigates to the app page, THE Load_Function SHALL query all Letter records belonging to the authenticated user and return them to the page.
2. THE Load_Function SHALL return letters sorted by `updatedAt` descending so the most recently edited letter appears first.
3. THE Load_Function SHALL return the encrypted title, content, IV, and titleIv fields for private letters so the client can decrypt them.
4. THE Load_Function SHALL return plaintext title and content for public letters (letters where `isPublic` is true).

### Requirement 3: Client-Side Decryption of Private Letters

**User Story:** As a user, I want my private letters decrypted in the browser after loading, so that only I can read my diary entries.

#### Acceptance Criteria

1. WHEN private letters are loaded from the server, THE App SHALL decrypt each letter's title using the Encryption_Key and the letter's `titleIv` field.
2. WHEN private letters are loaded from the server, THE App SHALL decrypt each letter's content using the Encryption_Key and the letter's `iv` field.
3. IF the Encryption_Key is not available in client memory, THEN THE App SHALL prompt the user to unlock their vault before displaying private letters.
4. THE App SHALL leave public letters unmodified (no decryption attempt).

### Requirement 4: Create Letter via API Endpoint

**User Story:** As a user, I want to create new letters that are saved to the database, so that my writing persists across sessions.

#### Acceptance Criteria

1. WHEN the user creates a new letter, THE API_Endpoint SHALL insert a new Letter record with a generated nanoid, the authenticated user's ID, an empty title defaulting to the current datetime, and empty content.
2. WHEN the new letter belongs to a Special_Folder, THE API_Endpoint SHALL store the title and content as plaintext and set `isPublic` to true.
3. WHEN the new letter does not belong to a Special_Folder, THE API_Endpoint SHALL accept encrypted title, content, IV, and titleIv from the client and store them as-is.
4. THE API_Endpoint SHALL return the created Letter record including its generated ID.
5. IF the user is not authenticated, THEN THE API_Endpoint SHALL respond with HTTP 401.

### Requirement 5: Update Letter via API Endpoint

**User Story:** As a user, I want my letter edits saved to the database, so that changes persist.

#### Acceptance Criteria

1. WHEN the user updates a letter's title or content, THE API_Endpoint SHALL update the corresponding Letter record in the database.
2. THE API_Endpoint SHALL verify that the Letter belongs to the authenticated user before updating.
3. IF the letter is private, THEN THE API_Endpoint SHALL accept and store the encrypted title, content, IV, and titleIv from the client.
4. IF the letter is public, THEN THE API_Endpoint SHALL accept and store plaintext title and content.
5. THE API_Endpoint SHALL update the `updatedAt` timestamp on every save.
6. IF the Letter does not exist or does not belong to the user, THEN THE API_Endpoint SHALL respond with HTTP 404.

### Requirement 6: Delete Letter via API Endpoint

**User Story:** As a user, I want to delete letters, so that I can remove entries I no longer want.

#### Acceptance Criteria

1. WHEN the user deletes a letter, THE API_Endpoint SHALL remove the Letter record from the database.
2. THE API_Endpoint SHALL verify that the Letter belongs to the authenticated user before deleting.
3. IF the Letter does not exist or does not belong to the user, THEN THE API_Endpoint SHALL respond with HTTP 404.

### Requirement 7: Create Folder via API Endpoint

**User Story:** As a user, I want to create new folders that are saved to the database, so that I can organize my letters.

#### Acceptance Criteria

1. WHEN the user creates a new folder, THE API_Endpoint SHALL insert a new Folder record with a generated nanoid, the authenticated user's ID, the provided name, and `isSpecial` set to false.
2. THE API_Endpoint SHALL return the created Folder record including its generated ID.
3. IF the user is not authenticated, THEN THE API_Endpoint SHALL respond with HTTP 401.

### Requirement 8: Rename Folder via API Endpoint

**User Story:** As a user, I want to rename folders, so that I can keep my organization meaningful.

#### Acceptance Criteria

1. WHEN the user renames a folder, THE API_Endpoint SHALL update the Folder's name in the database.
2. THE API_Endpoint SHALL verify that the Folder belongs to the authenticated user before updating.
3. IF the Folder does not exist or does not belong to the user, THEN THE API_Endpoint SHALL respond with HTTP 404.

### Requirement 9: Delete Folder via API Endpoint

**User Story:** As a user, I want to delete folders, so that I can clean up my organization.

#### Acceptance Criteria

1. WHEN the user deletes a folder, THE API_Endpoint SHALL remove the Folder record from the database.
2. WHEN a folder is deleted, THE API_Endpoint SHALL set `folderId` to null on all letters that belonged to that folder (handled by DB `onDelete: 'set null'`).
3. THE API_Endpoint SHALL verify that the Folder belongs to the authenticated user before deleting.
4. THE API_Endpoint SHALL prevent deletion of a Special_Folder.
5. IF the Folder does not exist or does not belong to the user, THEN THE API_Endpoint SHALL respond with HTTP 404.

### Requirement 10: Move Letter to Folder via API Endpoint

**User Story:** As a user, I want to drag letters between folders, so that I can reorganize my writing.

#### Acceptance Criteria

1. WHEN the user moves a letter to a different folder, THE API_Endpoint SHALL update the letter's `folderId` in the database.
2. WHEN a letter is moved into a Special_Folder, THE API_Endpoint SHALL set `isPublic` to true and the client SHALL send plaintext title and content (re-encrypted content is decrypted then stored as plaintext).
3. WHEN a letter is moved out of a Special_Folder into a regular folder or root, THE API_Endpoint SHALL set `isPublic` to false and the client SHALL send encrypted title, content, IV, and titleIv.
4. THE API_Endpoint SHALL verify that both the Letter and the target Folder belong to the authenticated user.

### Requirement 11: Rename Letter via API Endpoint

**User Story:** As a user, I want to rename letters, so that I can give them meaningful titles.

#### Acceptance Criteria

1. WHEN the user renames a letter, THE API_Endpoint SHALL update the letter's title in the database.
2. IF the letter is private, THEN THE API_Endpoint SHALL accept and store the encrypted title and titleIv from the client.
3. IF the letter is public, THEN THE API_Endpoint SHALL accept and store the plaintext title.
4. THE API_Endpoint SHALL verify that the Letter belongs to the authenticated user before updating.

### Requirement 12: Autosave with Debounce

**User Story:** As a user, I want my writing saved automatically as I type, so that I never lose work.

#### Acceptance Criteria

1. WHEN the user edits letter content in the Editor, THE App SHALL debounce the save operation by a minimum of 1 second after the last keystroke.
2. WHEN the debounce timer fires, THE App SHALL send the updated content to the API_Endpoint for persistence.
3. WHILE a save request is in flight, THE App SHALL queue subsequent changes and send them after the current request completes.
4. IF a save request fails, THEN THE App SHALL retry the save on the next debounce cycle.

### Requirement 13: Update Client Types to String IDs

**User Story:** As a developer, I want the client-side types to use string IDs matching the database schema, so that the frontend and backend are consistent.

#### Acceptance Criteria

1. THE Client_Types SHALL define `Note.id` as `string` instead of `number`.
2. THE Client_Types SHALL define `Note.folderId` as `string | null` instead of `number | null`.
3. THE Client_Types SHALL define `Folder.id` as `string` instead of `number`.
4. THE Client_Types SHALL define `Folder.parentId` as `string | null` instead of `number | null`.
5. THE Client_Types SHALL add `isPublic` as a `boolean` field on the `Note` interface.
6. THE Client_Types SHALL add `isSpecial` as a `boolean` field on the `Folder` interface.
7. WHEN the types are updated, THE App SHALL update all components (Sidebar, Editor, CommandPalette, page) to use string IDs.

### Requirement 14: Remove All Hardcoded Mock Data

**User Story:** As a developer, I want all mock data removed from the app page, so that the app relies entirely on the database.

#### Acceptance Criteria

1. THE App SHALL remove all hardcoded folder arrays from `+page.svelte`.
2. THE App SHALL remove all hardcoded letter/note arrays from `+page.svelte`.
3. THE App SHALL receive folders and letters from the Load_Function via page data instead.
4. THE App SHALL remove the `nextId` counter since IDs are now generated server-side.

### Requirement 15: Client-Side Encryption Before Save

**User Story:** As a user, I want my private letters encrypted before they leave my browser, so that the server never sees my plaintext diary entries.

#### Acceptance Criteria

1. WHEN saving a private letter, THE App SHALL encrypt the title using the Encryption_Key and generate a fresh titleIv.
2. WHEN saving a private letter, THE App SHALL encrypt the content using the Encryption_Key and generate a fresh IV.
3. WHEN saving a public letter (in a Special_Folder), THE App SHALL send plaintext title and content without encryption.
4. THE App SHALL include the IV and titleIv alongside the ciphertext in the save request.
