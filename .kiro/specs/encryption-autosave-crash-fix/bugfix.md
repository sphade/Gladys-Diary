# Bugfix Requirements Document

## Introduction

Three interrelated critical bugs in the letter creation and autosave system all stem from the same root cause: the client-side encryption key (`_cachedKey` in `crypto.ts`) is stored only in a module-level variable that is lost on page refresh. After a refresh, any operation that attempts to encrypt a private letter throws "Encryption key required for private letters", which causes letter creation to fail silently and triggers an infinite recursion loop in the autosave error handler that freezes the browser tab.

## Bug Analysis

### Current Behavior (Defect)

1.1 WHEN a user creates a new private letter (no folder selected, `isPublic=false`) after a page refresh THEN the system throws "Encryption key required for private letters" because `getEncryptionKey()` returns `null`, and the letter is never persisted to the database

1.2 WHEN a user creates a private letter that fails to persist (due to 1.1) and then refreshes the page THEN the system loses the letter entirely because it only existed in local state and was never saved to the server

1.3 WHEN the autosave fires for a private letter and `getEncryptionKey()` returns `null` THEN the system enters infinite synchronous recursion: `execute()` → `saveFn` throws → catch sets `pendingAfterInflight = true` → finally calls `execute()` again → same throw → repeat indefinitely, freezing the browser tab

1.4 WHEN the autosave `saveFn` throws a non-retryable error (such as a missing encryption key) THEN the system treats it identically to a transient/retryable error by unconditionally setting `pendingAfterInflight = true` and retrying immediately

### Expected Behavior (Correct)

2.1 WHEN a user creates a new private letter after a page refresh and the encryption key is unavailable THEN the system SHALL either recover the encryption key from persistent storage or gracefully handle the missing key without throwing an unhandled error, ensuring the letter creation does not silently fail

2.2 WHEN a private letter is created THEN the system SHALL ensure the letter is persisted to the database before considering the creation complete, so that the letter survives a page refresh

2.3 WHEN the autosave `saveFn` throws any error THEN the system SHALL NOT enter infinite recursion; it SHALL limit retry attempts or break the retry cycle so the browser tab remains responsive

2.4 WHEN the autosave `saveFn` throws a non-retryable error (e.g., missing encryption key) THEN the system SHALL distinguish it from transient errors and NOT schedule an immediate retry that would repeat the same failure

### Unchanged Behavior (Regression Prevention)

3.1 WHEN a user creates a public letter (in a special folder or explicitly public) THEN the system SHALL CONTINUE TO create the letter without requiring an encryption key, persisting it to the database as plaintext

3.2 WHEN the autosave fires for a public letter THEN the system SHALL CONTINUE TO save the letter successfully without encryption

3.3 WHEN the autosave `saveFn` fails due to a transient network error THEN the system SHALL CONTINUE TO retry the save on the next trigger cycle

3.4 WHEN a user logs in via the login page THEN the system SHALL CONTINUE TO derive and set the encryption key from the password so that private letters can be encrypted and decrypted within that session

3.5 WHEN a user signs up via the signup page THEN the system SHALL CONTINUE TO generate and set the encryption key from the password so that private letters can be encrypted and decrypted within that session

3.6 WHEN the encryption key is available in memory and a private letter is saved via autosave THEN the system SHALL CONTINUE TO encrypt the title and content using AES-256-GCM before sending to the server
