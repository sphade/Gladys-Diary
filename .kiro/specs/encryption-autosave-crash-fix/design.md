# Encryption Autosave Crash Fix — Bugfix Design

## Overview

Three interrelated bugs cause private letter creation to fail silently and the browser tab to freeze after a page refresh. The root cause is that the client-side encryption key (AES-256-GCM `CryptoKey`) is stored only in a module-level variable (`_cachedKey`) that is wiped on page reload. When the key is missing, `prepareLetterPayload` throws, and the autosave's `execute()` function enters infinite synchronous recursion via its catch/finally loop.

The fix has three parts:
1. Persist the user's password in `sessionStorage` so the encryption key can be re-derived after a page refresh
2. Make `createNote` and the autosave callback handle a missing key gracefully instead of throwing
3. Break the infinite recursion in `createAutosave` by distinguishing retryable from non-retryable errors and capping retry attempts

## Glossary

- **Bug_Condition (C)**: The encryption key is `null` when a private letter operation (create or autosave) is attempted — occurs after any page refresh
- **Property (P)**: Private letter operations either recover the key transparently or fail gracefully without crashing
- **Preservation**: Public letter creation, public letter autosave, transient-error retry behavior, and existing login/signup key derivation must remain unchanged
- **`_cachedKey`**: Module-level `CryptoKey | null` in `src/lib/utils/crypto.ts` — the only place the encryption key is stored, lost on refresh
- **`prepareLetterPayload`**: Function in `src/routes/app/letterCrypto.ts` that encrypts private letters or passes public letters through as plaintext; throws when key is `null` for private letters
- **`createAutosave`**: Factory in `src/lib/utils/autosave.ts` that returns debounced `trigger`/`flush` — contains the infinite recursion bug in its `execute()` function
- **Non-retryable error**: An error that will fail identically on every retry (e.g., missing encryption key) — retrying is pointless and harmful
- **Retryable error**: A transient error (e.g., network timeout) that may succeed on a subsequent attempt

## Bug Details

### Fault Condition

The bug manifests when a user performs any private letter operation (create, edit/autosave) after a page refresh. The `_cachedKey` variable is `null` because it only lives in module scope and is never persisted. `prepareLetterPayload` throws `"Encryption key required for private letters"`, and the autosave's `execute()` catch block sets `pendingAfterInflight = true`, causing the finally block to call `execute()` again synchronously — repeating forever.

**Formal Specification:**
```
FUNCTION isBugCondition(input)
  INPUT: input of type { note: Note, key: CryptoKey | null, source: "create" | "autosave" }
  OUTPUT: boolean

  RETURN input.note.isPublic = false
         AND input.key = null
         AND input.source IN ["create", "autosave"]
END FUNCTION
```

### Examples

- User logs in, creates a private letter, writes content, refreshes the page, then edits the letter → autosave fires → `getEncryptionKey()` returns `null` → `prepareLetterPayload` throws → autosave enters infinite recursion → browser tab freezes
- User logs in, refreshes the page, clicks "New Note" (no folder selected, `isPublic=false`) → `createNote` calls `prepareLetterPayload(note, null)` → throws → letter added to UI optimistically but never persisted → next refresh loses it entirely
- User logs in, creates a private letter, refreshes, types a single character → autosave triggers → infinite loop → must force-kill the tab
- User logs in, creates a public letter in a special folder, refreshes, edits it → autosave fires → `prepareLetterPayload` skips encryption for public letters → saves successfully (NOT a bug condition)

## Expected Behavior

### Preservation Requirements

**Unchanged Behaviors:**
- Public letter creation must continue to work without requiring an encryption key — `prepareLetterPayload` already passes public letters through as plaintext
- Public letter autosave must continue to save successfully without encryption
- Transient network errors in autosave must continue to trigger a retry on the next cycle
- Login page must continue to derive the encryption key from the password via `recoverEncryptionKey` and call `setEncryptionKey`
- Signup page must continue to generate the encryption key via `setupEncryptionKey` and call `setEncryptionKey`
- AES-256-GCM encryption/decryption of private letter content and titles must remain unchanged when the key IS available
- The autosave debounce timing (default 1000ms) and flush-on-note-switch behavior must remain unchanged

**Scope:**
All inputs where `note.isPublic = true` OR `key !== null` should be completely unaffected by this fix. This includes:
- All public letter operations (create, edit, autosave, move)
- All private letter operations when the key is available in memory (fresh login, no refresh)
- Mouse/keyboard interactions unrelated to saving
- Folder creation, renaming, deletion

## Hypothesized Root Cause

Based on the code analysis, the three bugs have a shared root cause with distinct manifestation points:

1. **Encryption key not persisted across page loads** (`crypto.ts`): `_cachedKey` is a module-level variable. On page refresh, the JS module re-initializes and `_cachedKey` resets to `null`. The comment in the code acknowledges this: _"The CryptoKey can't be serialized to sessionStorage directly. We store a flag and re-derive on page reload from a cached password."_ — but this re-derivation was never implemented. The password needs to be cached in `sessionStorage` so `getEncryptionKey` can re-derive the key on demand.

2. **No graceful handling of missing key** (`+page.svelte`, `letterCrypto.ts`): Both `createNote` and the autosave callback call `prepareLetterPayload(note, key)` without checking if `key` is `null` first. `prepareLetterPayload` correctly throws for private letters with no key, but the callers don't handle this case — `createNote` has a generic `catch` that only logs, and the autosave callback has no try/catch at all (it relies on `createAutosave`'s catch, which is broken).

3. **Infinite recursion in autosave error handling** (`autosave.ts`): The `execute()` function's catch block unconditionally sets `pendingAfterInflight = true`. The finally block then calls `execute()` again. If `saveFn` throws synchronously (or rejects immediately), this creates a tight loop: `execute → throw → catch (set pending) → finally (call execute) → throw → ...`. There's no distinction between retryable and non-retryable errors, and no retry cap.

## Correctness Properties

Property 1: Fault Condition — Private letter operations recover or fail gracefully when key is missing

_For any_ input where a private letter operation is attempted and `getEncryptionKey()` returns `null` (isBugCondition returns true), the fixed system SHALL either (a) re-derive the encryption key from the cached password in `sessionStorage` and complete the operation successfully, or (b) if no cached password exists, skip the operation without throwing an unhandled error and without entering infinite recursion, keeping the browser tab responsive.

**Validates: Requirements 2.1, 2.2, 2.3, 2.4**

Property 2: Preservation — Public letters and available-key operations unchanged

_For any_ input where the bug condition does NOT hold (public letter operations, or private letter operations where the key IS available in memory), the fixed system SHALL produce exactly the same behavior as the original system, preserving public letter plaintext saving, private letter AES-256-GCM encryption, autosave debounce timing, transient error retry behavior, and login/signup key derivation flows.

**Validates: Requirements 3.1, 3.2, 3.3, 3.4, 3.5, 3.6**

## Fix Implementation

### Changes Required

Assuming our root cause analysis is correct:

**File**: `src/lib/utils/crypto.ts`

**Functions**: `setEncryptionKey`, `getEncryptionKey`, + new `cachePassword`, `getCachedPassword`

**Specific Changes**:
1. **Add password caching in sessionStorage**: Add `cachePassword(password: string)` that stores the password in `sessionStorage` under a known key, and `getCachedPassword(): string | null` that retrieves it. This enables key re-derivation after page refresh.
2. **Make `getEncryptionKey` async with auto-recovery**: Add a new `ensureEncryptionKey(): Promise<CryptoKey | null>` function that checks `_cachedKey` first, and if null, attempts to fetch encryption metadata from `/api/encryption-meta` and re-derive the key using the cached password from `sessionStorage`. Falls back to `null` if no cached password exists.
3. **Update `clearEncryptionKey` to also clear sessionStorage**: When the key is cleared (e.g., on logout), also remove the cached password from `sessionStorage`.

**File**: `src/lib/utils/autosave.ts`

**Function**: `createAutosave`

**Specific Changes**:
4. **Add non-retryable error detection**: Accept an optional `isRetryable?: (error: unknown) => boolean` parameter. Default to treating all errors as retryable (preserving current behavior for callers that don't pass it).
5. **Only set `pendingAfterInflight = true` for retryable errors**: In the catch block, check `isRetryable(error)`. If non-retryable, do NOT set `pendingAfterInflight`, breaking the infinite loop.
6. **Add a max retry cap**: Add a `maxRetries` counter (default: 3) that resets on successful save. If consecutive retries exceed the cap, stop retrying until the next explicit `trigger()` call.

**File**: `src/routes/app/+page.svelte`

**Function**: autosave callback, `createNote`

**Specific Changes**:
7. **Use `ensureEncryptionKey` in autosave callback**: Replace `getEncryptionKey()` with `await ensureEncryptionKey()` so the key is re-derived if missing. If still null for a private letter, skip the save (non-retryable).
8. **Use `ensureEncryptionKey` in `createNote`**: Same pattern — attempt key recovery before calling `prepareLetterPayload`. If key is unavailable for a private letter, show a user-facing error state instead of silently failing.
9. **Pass `isRetryable` to `createAutosave`**: Classify "Encryption key required" errors as non-retryable.

**File**: `src/routes/login/+page.svelte`

**Function**: `handleSubmit`

**Specific Changes**:
10. **Cache password after successful login**: After `setEncryptionKey(key)`, call `cachePassword(password)` to persist the password in `sessionStorage` for key re-derivation on refresh.

**File**: `src/routes/signup/+page.svelte`

**Function**: `handleSubmit`

**Specific Changes**:
11. **Cache password after successful signup**: After `setEncryptionKey(keySetup.key)`, call `cachePassword(password)` to persist the password in `sessionStorage`.

## Testing Strategy

### Validation Approach

The testing strategy follows a two-phase approach: first, surface counterexamples that demonstrate the bugs on unfixed code, then verify the fixes work correctly and preserve existing behavior. The autosave module is pure TypeScript and highly testable in isolation. The crypto module can be tested with mocked `sessionStorage` and `fetch`. The Svelte page integration is harder to unit test but the core logic lives in the utility modules.

### Exploratory Fault Condition Checking

**Goal**: Surface counterexamples that demonstrate the bugs BEFORE implementing the fix. Confirm or refute the root cause analysis. If we refute, we will need to re-hypothesize.

**Test Plan**: Write tests against the unfixed `createAutosave` and `getEncryptionKey` to observe the failure modes. Run these on the UNFIXED code to confirm the infinite recursion and missing key behavior.

**Test Cases**:
1. **Autosave Infinite Recursion Test**: Create an autosave with a `saveFn` that always rejects immediately. Call `trigger()` and advance timers. Observe that `saveFn` is called an unbounded number of times (will demonstrate infinite recursion on unfixed code).
2. **Missing Key After Refresh Test**: Call `getEncryptionKey()` without prior `setEncryptionKey()` — returns `null`. Pass `null` to `prepareLetterPayload` for a private note — throws (will demonstrate the unhandled error on unfixed code).
3. **Autosave With Throwing saveFn Test**: Create an autosave where `saveFn` throws synchronously. Call `flush()`. Observe stack overflow or excessive calls (will demonstrate the recursion on unfixed code).

**Expected Counterexamples**:
- `saveFn` called hundreds/thousands of times in a tight loop when it always rejects
- `prepareLetterPayload` throws unhandled "Encryption key required for private letters"
- Possible root cause confirmed: catch block unconditionally sets `pendingAfterInflight = true` with no retry cap or error classification

### Fix Checking

**Goal**: Verify that for all inputs where the bug condition holds, the fixed functions produce the expected behavior.

**Pseudocode:**
```
FOR ALL input WHERE isBugCondition(input) DO
  result := fixedAutosave.execute(input)
  ASSERT NOT infiniteRecursion(result)
  ASSERT retryCount <= maxRetries
  ASSERT browserResponsive(result)
END FOR

FOR ALL input WHERE isBugCondition(input) AND cachedPasswordExists DO
  key := ensureEncryptionKey()
  ASSERT key !== null
  ASSERT canEncrypt(key, input.note)
END FOR
```

### Preservation Checking

**Goal**: Verify that for all inputs where the bug condition does NOT hold, the fixed functions produce the same result as the original functions.

**Pseudocode:**
```
FOR ALL input WHERE NOT isBugCondition(input) DO
  ASSERT createAutosave_original(input) = createAutosave_fixed(input)
END FOR

FOR ALL note WHERE note.isPublic = true DO
  ASSERT prepareLetterPayload_original(note, null) = prepareLetterPayload_fixed(note, null)
END FOR
```

**Testing Approach**: Property-based testing is recommended for preservation checking because:
- It generates many test cases automatically across the input domain (varying debounce timings, error sequences, note types)
- It catches edge cases that manual unit tests might miss (e.g., rapid trigger/flush interleaving)
- It provides strong guarantees that behavior is unchanged for all non-buggy inputs

**Test Plan**: Observe behavior on UNFIXED code first for public letter saves and successful private letter saves, then write property-based tests capturing that behavior.

**Test Cases**:
1. **Public Letter Autosave Preservation**: Verify that public letters continue to save without encryption, producing identical API payloads before and after the fix
2. **Successful Private Letter Autosave Preservation**: When the key IS available, verify that private letters are encrypted identically (same flow, same payload structure) before and after the fix
3. **Transient Error Retry Preservation**: Verify that network errors still trigger a retry on the next cycle, same as before the fix
4. **Debounce Timing Preservation**: Verify that the debounce delay, timer reset, and flush behavior remain identical

### Unit Tests

- Test `createAutosave` with a permanently-failing `saveFn` — verify it stops retrying after `maxRetries` consecutive failures
- Test `createAutosave` with `isRetryable` returning `false` — verify no retry is scheduled
- Test `createAutosave` with `isRetryable` returning `true` — verify retry IS scheduled (up to cap)
- Test `ensureEncryptionKey` returns cached key when available
- Test `ensureEncryptionKey` re-derives key from sessionStorage password when `_cachedKey` is null
- Test `ensureEncryptionKey` returns null when no cached password exists
- Test `cachePassword` / `getCachedPassword` round-trip via sessionStorage
- Test `clearEncryptionKey` also clears sessionStorage

### Property-Based Tests

- Generate random sequences of `trigger()`, `flush()`, and timer advances with a mix of succeeding and failing `saveFn` — verify the call count never exceeds `triggers + maxRetries` (no unbounded recursion)
- Generate random `Note` objects with varying `isPublic` flags — verify `prepareLetterPayload` never throws for public notes regardless of key state, and correctly encrypts private notes when key is provided
- Generate random error/success sequences for `saveFn` — verify the retry counter resets after each success and caps at `maxRetries` after consecutive failures

### Integration Tests

- Test full flow: login → create private letter → refresh simulation (clear `_cachedKey`) → edit letter → verify autosave recovers key from sessionStorage and saves successfully
- Test full flow: login → create private letter → clear both `_cachedKey` AND sessionStorage → edit letter → verify autosave skips gracefully without freezing
- Test full flow: login → create public letter → refresh simulation → edit letter → verify autosave saves without needing encryption key
- Test that logout clears both `_cachedKey` and the sessionStorage cached password
