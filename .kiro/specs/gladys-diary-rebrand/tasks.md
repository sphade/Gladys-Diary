# Implementation Plan: Gladys Diary Rebrand

## Overview

Rebrand the app from "notsidian" to "Gladys Diary", adopt shadcn-svelte components in the app section, add three keyboard shortcuts (sidebar toggle, command palette, quick note), and create a command palette component. All changes are frontend-only.

## Tasks

- [x] 1. Rebrand all "notsidian" references to "Gladys Diary"
  - [x] 1.1 Update Sidebar header text from "notsidian" to "Gladys Diary"
    - In `src/lib/components/app/Sidebar.svelte`, change the header `<span>` text
    - _Requirements: 1.1_
  - [x] 1.2 Update landing page and nav branding
    - In `src/lib/components/landing/HeroContent.svelte`, change the `<h1>` text from "notsidian" to "Gladys Diary"
    - In `src/lib/components/landing/NavBar.svelte`, change `aria-label="notsidian home"` to `aria-label="Gladys Diary home"`
    - _Requirements: 1.2, 1.3_
  - [x] 1.3 Update auth pages branding
    - In `src/routes/login/+page.svelte`, change `<title>Log in — notsidian</title>` to `Log in — Gladys Diary` and the logo link text
    - In `src/routes/signup/+page.svelte`, change `<title>Sign up — notsidian</title>` to `Sign up — Gladys Diary`, the `<h1>` from "Welcome to notsidian" to "Welcome to Gladys Diary", and the logo link text
    - _Requirements: 1.4, 1.5_
  - [x] 1.4 Update app page document title and welcome note
    - In `src/routes/app/+page.svelte`, change the `<title>` tag from "notsidian" to "Gladys Diary"
    - Update the welcome note title from "Welcome to notsidian" to "Welcome to Gladys Diary" and update the content to reflect the new shortcuts (Ctrl+J, Ctrl+B for command palette, Ctrl+T for quick note)
    - _Requirements: 1.6, 1.7_

- [x] 2. Install shadcn-svelte UI components
  - Run `npx shadcn-svelte@latest add button input command dialog` to generate components into `src/lib/components/ui/`
  - Verify the generated components exist and compile correctly
  - _Requirements: 2.1, 2.2, 2.3_

- [x] 3. Adopt shadcn-svelte components in app section
  - [x] 3.1 Replace custom buttons in Sidebar with shadcn Button
    - In `src/lib/components/app/Sidebar.svelte`, import and use the shadcn `Button` component for the "Note" button, "Folder" button, and "Close sidebar" button
    - Preserve existing visual style using variant and size props, apply custom classes as needed
    - _Requirements: 2.1, 2.4, 2.5_
  - [x] 3.2 Replace custom search input in Sidebar with shadcn Input
    - In `src/lib/components/app/Sidebar.svelte`, import and use the shadcn `Input` component for the search field
    - Keep the search icon overlay and existing styling/spacing
    - _Requirements: 2.2, 2.4, 2.5_
  - [x] 3.3 Replace custom button in EmptyState with shadcn Button
    - In `src/lib/components/app/EmptyState.svelte`, import and use the shadcn `Button` component for the "New note" button
    - _Requirements: 2.1, 2.4, 2.5_

- [x] 4. Checkpoint — Verify rebrand and shadcn adoption
  - Ensure all tests pass, ask the user if questions arise.

- [x] 5. Add keyboard shortcuts and command palette
  - [x] 5.1 Create ShortcutHandler component
    - Create `src/lib/components/app/ShortcutHandler.svelte`
    - Accept props: `onToggleSidebar`, `onToggleCommandPalette`, `onQuickNote` (all `() => void`)
    - Use `svelte:window` to listen for `keydown` events
    - Check `e.ctrlKey || e.metaKey` for cross-platform support
    - Handle `j` → call `onToggleSidebar`, `b` → call `onToggleCommandPalette`, `t` → call `onQuickNote`
    - Call `e.preventDefault()` for all matched shortcuts
    - Do NOT check `e.target` for input/textarea — shortcuts fire regardless of focus
    - _Requirements: 3.1, 3.2, 3.3, 3.4, 4.1, 4.2, 4.9, 5.1, 5.5, 5.6, 6.1, 6.2_
  - [x] 5.2 Remove Ctrl+B bold shortcut from Editor
    - In `src/lib/components/app/Editor.svelte`, remove the `if (e.key === 'b')` block from `handleKeydown`
    - Keep Ctrl+I (italic) and Ctrl+K (link) shortcuts unchanged
    - _Requirements: 4.10_
  - [x] 5.3 Create CommandPalette component
    - Create `src/lib/components/app/CommandPalette.svelte`
    - Accept props: `open: boolean`, `notes: Note[]`, `onSelect: (noteId: number) => void`, `onClose: () => void`
    - Build on shadcn-svelte `Command` + `Dialog` components
    - Auto-focus search input when opened
    - Filter notes by title (case-insensitive substring match)
    - Show all notes when search input is empty
    - Close on Escape, outside click, or note selection
    - Display "No notes found." when no results match
    - _Requirements: 4.3, 4.4, 4.5, 4.6, 4.7, 4.8_
  - [x] 5.4 Wire shortcuts and command palette into app page
    - In `src/routes/app/+page.svelte`:
    - Add `commandPaletteOpen` state (`$state(false)`)
    - Add `createQuickNote()` function that creates a note titled with current date-time formatted as `"YYYY-MM-DD HH:MM"`
    - Extract the date formatting into a `formatDateTime(date: Date): string` utility function in `src/lib/components/app/utils.ts`
    - Import and include `ShortcutHandler` with callbacks: toggle `sidebarOpen`, toggle `commandPaletteOpen`, call `createQuickNote`
    - Import and include `CommandPalette` with `open={commandPaletteOpen}`, `notes`, `onSelect` (set active note + close palette), `onClose`
    - _Requirements: 3.1, 3.2, 4.1, 4.2, 4.5, 5.1, 5.2, 5.3, 5.4_

- [x] 6. Checkpoint — Verify shortcuts and command palette
  - Ensure all tests pass, ask the user if questions arise.

- [ ]* 7. Property-based tests for shortcuts and utilities
  - [ ]* 7.1 Write property test: sidebar toggle is an involution
    - **Property 1: Sidebar toggle is an involution**
    - Generate random boolean initial states, simulate toggle, verify state flips. Simulate twice, verify round-trip.
    - Use `fast-check` with minimum 100 iterations
    - **Validates: Requirements 3.1, 3.2**
  - [ ]* 7.2 Write property test: command palette toggle is an involution
    - **Property 2: Command palette toggle is an involution**
    - Same pattern as sidebar toggle but for command palette state.
    - Use `fast-check` with minimum 100 iterations
    - **Validates: Requirements 4.1, 4.2**
  - [ ]* 7.3 Write property test: command palette filters notes by title
    - **Property 3: Command palette filters notes by title**
    - Generate random arrays of Note objects with arbitrary titles and random search strings. Verify filtered output matches expected subset (case-insensitive).
    - Use `fast-check` with minimum 100 iterations
    - **Validates: Requirements 4.4, 4.8**
  - [ ]* 7.4 Write property test: quick note is prepended to notes list
    - **Property 4: Quick note is prepended to notes list**
    - Generate random arrays of Note objects of varying lengths. Call quick note creation. Verify list is one longer and first element is the new note.
    - Use `fast-check` with minimum 100 iterations
    - **Validates: Requirements 5.1, 5.4**
  - [ ]* 7.5 Write property test: quick note title matches date-time format
    - **Property 5: Quick note title matches date-time format**
    - Generate random Date objects. Call `formatDateTime`. Verify output matches `/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/` and parsed components match input date.
    - Use `fast-check` with minimum 100 iterations
    - **Validates: Requirements 5.2**

- [x] 8. Final checkpoint — Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for faster MVP
- shadcn-svelte components are only adopted in the `/app` route — landing and auth pages keep custom styling
- The existing Ctrl+B bold shortcut in the Editor is explicitly removed to avoid conflict with the command palette
- All shortcuts use `ctrlKey || metaKey` for Windows/Linux and macOS support
- Property tests use `fast-check` v4 (already in devDependencies)
