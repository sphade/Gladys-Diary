# Design Document: Gladys Diary Rebrand

## Overview

This feature covers three areas of work, all frontend-only:

1. **Rebrand**: Replace every occurrence of "notsidian" with "Gladys Diary" across the app, landing page, auth pages, and document titles.
2. **shadcn-svelte adoption**: Replace custom-styled buttons and inputs in the app section with shadcn-svelte `Button`, `Input`, and `Command` (dialog-based command palette) components. The project already has the shadcn-svelte foundation installed (`cn`, `clsx`, `tailwind-merge`, `tw-animate-css`, `tailwind-variants`, `@lucide/svelte`) but no UI components have been added yet.
3. **Keyboard shortcuts**: Add a global shortcut handler scoped to `/app` that supports Ctrl+J (sidebar toggle), Ctrl+B (command palette), and Ctrl+T (quick note with date-time title). The existing Ctrl+B bold shortcut in the Editor is removed.

All changes are client-side. No database schema changes, no server endpoints, no auth modifications.

## Architecture

### Current State

```
+page.svelte (app)
├── Sidebar.svelte      ← custom buttons, custom input
├── Editor.svelte       ← handles Ctrl+B bold, Ctrl+I, Ctrl+K
└── EmptyState.svelte   ← custom button
```

State lives in `+page.svelte` as Svelte 5 `$state` runes: `sidebarOpen`, `notes`, `activeNoteId`, etc. Child components receive data and callbacks via `$props`.

### Target State

```
+page.svelte (app)
├── Sidebar.svelte      ← shadcn Button, shadcn Input
├── Editor.svelte       ← Ctrl+B removed, formatting shortcuts unchanged
├── EmptyState.svelte   ← shadcn Button
├── CommandPalette.svelte (NEW) ← shadcn Command + Dialog
└── ShortcutHandler.svelte (NEW) ← svelte:window keydown listener
```

```mermaid
graph TD
    A["+page.svelte"] -->|props/callbacks| B["Sidebar.svelte"]
    A -->|props/callbacks| C["Editor.svelte"]
    A -->|props/callbacks| D["EmptyState.svelte"]
    A -->|props/callbacks| E["CommandPalette.svelte"]
    A -->|contains| F["ShortcutHandler.svelte"]
    F -->|toggles| G["sidebarOpen state"]
    F -->|toggles| H["commandPaletteOpen state"]
    F -->|calls| I["createNote()"]
    E -->|filters| J["notes list"]
    E -->|calls| K["onSelectNote()"]
```

### Key Design Decisions

1. **ShortcutHandler as a dedicated component**: Rather than scattering `svelte:window` listeners across multiple components, a single `ShortcutHandler.svelte` component handles all global shortcuts. It receives callback props for each action. This keeps shortcut logic centralized and testable.

2. **CommandPalette as a standalone component**: The command palette wraps shadcn-svelte's `Command` component inside a `Dialog`. It receives the full notes list and filters client-side by title. This is consistent with the app's current client-side-only data model.

3. **shadcn-svelte components only in app section**: The landing page, login, and signup pages keep their custom styling. shadcn components are adopted only in the `/app` route to maintain the existing visual identity of marketing pages.

4. **Rebrand is a text-only change**: No logo redesign, no icon changes. Just string replacement of "notsidian" → "Gladys Diary" in all visible text and document titles.

## Components and Interfaces

### New Components

#### ShortcutHandler.svelte

```typescript
interface Props {
  onToggleSidebar: () => void;
  onToggleCommandPalette: () => void;
  onQuickNote: () => void;
}
```

- Uses `svelte:window` to listen for `keydown` events
- Checks `e.ctrlKey || e.metaKey` for cross-platform support
- Calls `e.preventDefault()` for matched shortcuts
- Handles: `j` → toggle sidebar, `b` → toggle command palette, `t` → quick note
- Does NOT check `e.target` for input/textarea — shortcuts fire regardless of focus (per Requirement 6.2)

#### CommandPalette.svelte

```typescript
interface Props {
  open: boolean;
  notes: Note[];
  onSelect: (noteId: number) => void;
  onClose: () => void;
}
```

- Built on shadcn-svelte `Command` + `Dialog` components
- Search input auto-focuses when opened
- Filters notes by title (case-insensitive substring match)
- Shows all notes when search is empty
- Closes on Escape, outside click, or note selection
- Each result shows note title

### Modified Components

#### Editor.svelte

- Remove the `if (e.key === 'b')` block from `handleKeydown`
- Keep Ctrl+I (italic) and Ctrl+K (link) shortcuts unchanged

#### Sidebar.svelte

- Replace custom `<button>` elements with shadcn `Button` component
- Replace custom `<input>` with shadcn `Input` component
- Preserve existing props interface — no changes to parent contract

#### EmptyState.svelte

- Replace custom `<button>` with shadcn `Button` component

#### +page.svelte (app)

- Add `commandPaletteOpen` state (`$state(false)`)
- Add `createQuickNote()` function that creates a note titled `"YYYY-MM-DD HH:MM"`
- Include `ShortcutHandler` and `CommandPalette` components
- Update welcome note title/content from "notsidian" to "Gladys Diary"
- Update document title from "notsidian" to "Gladys Diary"

### Rebrand Touchpoints (text changes only)

| File | Current Text | New Text |
|------|-------------|----------|
| `Sidebar.svelte` | `notsidian` (header) | `Gladys Diary` |
| `HeroContent.svelte` | `notsidian` (h1) | `Gladys Diary` |
| `NavBar.svelte` | `aria-label="notsidian home"` | `aria-label="Gladys Diary home"` |
| `login/+page.svelte` | `Log in — notsidian` (title), `notsidian` (logo) | `Log in — Gladys Diary`, `Gladys Diary` |
| `signup/+page.svelte` | `Sign up — notsidian` (title), `Welcome to notsidian` (h1), `notsidian` (logo) | `Sign up — Gladys Diary`, `Welcome to Gladys Diary`, `Gladys Diary` |
| `app/+page.svelte` | `notsidian` (document title), welcome note | `Gladys Diary`, updated welcome note |

### shadcn-svelte Components to Install

The following components need to be added via `npx shadcn-svelte@latest add`:

- `button` — replaces custom buttons in Sidebar, EmptyState
- `input` — replaces custom search input in Sidebar
- `command` — provides Command menu (includes CommandInput, CommandList, CommandItem, CommandEmpty, CommandGroup)
- `dialog` — wraps the Command component for the palette overlay

These will be generated into `src/lib/components/ui/`.

## Data Models

No new data models. The existing `Note` and `Folder` interfaces remain unchanged:

```typescript
interface Note {
  id: number;
  folderId: number | null;
  title: string;
  content: string;
  createdAt: Date;
  updatedAt: Date;
}

interface Folder {
  id: number;
  name: string;
  parentId: number | null;
}
```

The only data-related change is the quick note title format: `"YYYY-MM-DD HH:MM"` generated from `new Date()` at creation time. This uses the existing `Note` interface with no structural changes.


## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Sidebar toggle is an involution

*For any* boolean sidebar state (open or closed), dispatching a Ctrl+J keydown event should produce the opposite state. Dispatching it twice should return to the original state.

**Validates: Requirements 3.1, 3.2**

### Property 2: Command palette toggle is an involution

*For any* boolean command palette state (open or closed), dispatching a Ctrl+B keydown event should produce the opposite state. Dispatching it twice should return to the original state.

**Validates: Requirements 4.1, 4.2**

### Property 3: Command palette filters notes by title

*For any* list of notes with arbitrary titles and *for any* non-empty search string, the filtered results should contain exactly the notes whose titles include the search string (case-insensitive). When the search string is empty, all notes should be returned.

**Validates: Requirements 4.4, 4.8**

### Property 4: Quick note is prepended to notes list

*For any* existing notes list of length N, creating a quick note via Ctrl+T should produce a list of length N+1 where the first element is the newly created note.

**Validates: Requirements 5.1, 5.4**

### Property 5: Quick note title matches date-time format

*For any* Date object, the formatting function used for quick note titles should produce a string matching the pattern `YYYY-MM-DD HH:MM` (i.e., `/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/`), and the components of the string should correspond to the year, month, day, hour, and minute of the input date.

**Validates: Requirements 5.2**

## Error Handling

This feature is entirely frontend with no network calls or server interactions. Error scenarios are minimal:

- **Shortcut conflicts**: The Ctrl+B bold shortcut is explicitly removed from the Editor to avoid conflict with the command palette. No other shortcut conflicts exist with the chosen key combinations.
- **Empty notes list**: The command palette handles an empty notes list gracefully — the Command component shows an empty state message ("No notes found.") when there are no results.
- **Date formatting edge cases**: The `formatDateTime` function uses zero-padded values from the Date API (`padStart(2, '0')`), which handles single-digit months, days, hours, and minutes correctly.

No new error states, error boundaries, or try/catch blocks are needed for this feature.

## Testing Strategy

### Property-Based Tests

Use `fast-check` (already installed) for property-based testing. Each property test runs a minimum of 100 iterations.

The following properties should be implemented as property-based tests:

1. **Sidebar toggle** — Generate random boolean initial states, simulate Ctrl+J, verify state flips. Simulate twice, verify round-trip.
   - Tag: `Feature: gladys-diary-rebrand, Property 1: Sidebar toggle is an involution`

2. **Command palette toggle** — Same pattern as sidebar toggle but for Ctrl+B and command palette state.
   - Tag: `Feature: gladys-diary-rebrand, Property 2: Command palette toggle is an involution`

3. **Command palette filtering** — Generate random arrays of Note objects with arbitrary titles and random search strings. Verify filtered output matches expected subset.
   - Tag: `Feature: gladys-diary-rebrand, Property 3: Command palette filters notes by title`

4. **Quick note prepend** — Generate random arrays of Note objects of varying lengths. Call the quick note creation function. Verify the new list is one longer and the first element is the new note.
   - Tag: `Feature: gladys-diary-rebrand, Property 4: Quick note is prepended to notes list`

5. **Date-time formatting** — Generate random Date objects. Call the formatting function. Verify the output matches the regex and the parsed components match the input date.
   - Tag: `Feature: gladys-diary-rebrand, Property 5: Quick note title matches date-time format`

### Unit Tests

Unit tests cover specific examples, edge cases, and integration points:

- **Rebrand verification**: Check that each component renders "Gladys Diary" instead of "notsidian" (one test per touchpoint from Requirement 1).
- **preventDefault**: Verify that Ctrl+J, Ctrl+B, and Ctrl+T events have `defaultPrevented` set to true.
- **Cross-platform modifiers**: Verify shortcuts respond to both `ctrlKey` and `metaKey`.
- **Escape closes palette**: Open command palette, press Escape, verify it closes without navigation.
- **Click outside closes palette**: Open command palette, click overlay, verify it closes.
- **Note selection navigates**: Open command palette, select a note, verify `onSelect` is called with the correct ID and palette closes.
- **Ctrl+B no longer bolds**: In the Editor, press Ctrl+B with selected text, verify no bold markers are inserted.
- **Auto-focus**: When command palette opens, verify the search input has focus.
- **Shortcuts fire from textarea**: Dispatch Ctrl+J from a focused textarea, verify sidebar toggles.

### Testing Library

- **Property-based**: `fast-check` v4 (already in devDependencies)
- **Unit/component**: Svelte's built-in testing utilities with Vitest (standard SvelteKit test setup)
- **Each property-based test**: Minimum 100 iterations via `fc.assert(fc.property(...), { numRuns: 100 })`
- **Each correctness property**: Implemented by a single property-based test
