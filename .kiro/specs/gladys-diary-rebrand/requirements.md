# Requirements Document

## Introduction

This feature covers rebranding the app from "notsidian" to "Gladys Diary", adopting shadcn-svelte components in the app section, and adding three keyboard shortcuts for sidebar toggle, command palette, and quick note creation. All changes are frontend-only with no backend modifications.

## Glossary

- **App**: The Gladys Diary markdown notes application
- **Sidebar**: The left-side navigation panel displaying folders and notes
- **Editor**: The main content area where users write and edit markdown notes
- **Command_Palette**: A modal overlay with a search input that allows users to search for notes by title and navigate to them
- **Note**: A markdown document with a title, content, and timestamps
- **Shortcut_Handler**: The component responsible for listening to and dispatching global keyboard shortcuts
- **shadcn_Components**: Pre-built UI components from the shadcn-svelte library used to replace custom UI elements

## Requirements

### Requirement 1: Rebrand App Name

**User Story:** As a user, I want the app to be called "Gladys Diary" so that the branding is consistent across all pages.

#### Acceptance Criteria

1. THE App SHALL display "Gladys Diary" in place of "notsidian" in the Sidebar header text
2. THE App SHALL display "Gladys Diary" in place of "notsidian" in the landing page hero heading
3. THE App SHALL display "Gladys Diary" in place of "notsidian" in the NavBar logo link
4. THE App SHALL display "Gladys Diary" in place of "notsidian" in the login page logo and page title
5. THE App SHALL display "Gladys Diary" in place of "notsidian" in the signup page heading and page title
6. THE App SHALL display "Gladys Diary" in place of "notsidian" in the app page document title
7. THE App SHALL display "Gladys Diary" in place of "notsidian" in the welcome note title and content

### Requirement 2: Adopt shadcn-svelte Components in App Section

**User Story:** As a developer, I want to use shadcn-svelte components in the app section so that the UI is consistent and maintainable.

#### Acceptance Criteria

1. THE App SHALL use shadcn-svelte Button components in place of custom-styled button elements in the Sidebar and EmptyState components
2. THE App SHALL use a shadcn-svelte Input component in place of the custom-styled search input in the Sidebar
3. THE App SHALL use a shadcn-svelte Dialog or Command component as the foundation for the Command_Palette
4. WHEN shadcn-svelte components are adopted, THE App SHALL preserve the existing dark mode support using Tailwind dark: variants
5. WHEN shadcn-svelte components are adopted, THE App SHALL maintain the existing visual style and spacing of the app section

### Requirement 3: Toggle Sidebar Shortcut

**User Story:** As a user, I want to press Ctrl+J to toggle the sidebar so that I can quickly maximize my writing space.

#### Acceptance Criteria

1. WHEN the user presses Ctrl+J and the Sidebar is open, THE Shortcut_Handler SHALL close the Sidebar
2. WHEN the user presses Ctrl+J and the Sidebar is closed, THE Shortcut_Handler SHALL open the Sidebar
3. WHEN the user presses Ctrl+J, THE Shortcut_Handler SHALL prevent the default browser behavior for that key combination
4. THE Shortcut_Handler SHALL support both Ctrl+J on Windows/Linux and Cmd+J on macOS

### Requirement 4: Command Palette Shortcut

**User Story:** As a user, I want to press Ctrl+B to open a command palette so that I can quickly search for and navigate to any note.

> **Note:** Ctrl+B currently triggers bold formatting in the Editor. Assigning Ctrl+B to the Command_Palette replaces the bold shortcut. The Editor SHALL no longer handle Ctrl+B for bold formatting.

#### Acceptance Criteria

1. WHEN the user presses Ctrl+B and the Command_Palette is closed, THE Shortcut_Handler SHALL open the Command_Palette
2. WHEN the user presses Ctrl+B and the Command_Palette is open, THE Shortcut_Handler SHALL close the Command_Palette
3. WHEN the Command_Palette is open, THE Command_Palette SHALL display a search input that is automatically focused
4. WHEN the user types in the Command_Palette search input, THE Command_Palette SHALL filter the list of notes by title matching the search query
5. WHEN the user selects a note from the Command_Palette results, THE Command_Palette SHALL navigate to that note and close the palette
6. WHEN the user presses Escape while the Command_Palette is open, THE Command_Palette SHALL close without navigating
7. WHEN the user clicks outside the Command_Palette overlay, THE Command_Palette SHALL close without navigating
8. WHEN the Command_Palette is open, THE Command_Palette SHALL display all notes when the search input is empty
9. THE Shortcut_Handler SHALL support both Ctrl+B on Windows/Linux and Cmd+B on macOS
10. THE Editor SHALL remove the existing Ctrl+B bold formatting shortcut to avoid conflict with the Command_Palette shortcut

### Requirement 5: Quick Note Creation Shortcut

**User Story:** As a user, I want to press Ctrl+T to create a new note with the current date and time as its title so that I can start writing immediately without naming the note.

#### Acceptance Criteria

1. WHEN the user presses Ctrl+T, THE Shortcut_Handler SHALL create a new Note
2. WHEN a new Note is created via Ctrl+T, THE App SHALL set the Note title to the current date and time formatted as "YYYY-MM-DD HH:MM" (e.g., "2026-07-10 02:49")
3. WHEN a new Note is created via Ctrl+T, THE App SHALL set the new Note as the active note in the Editor
4. WHEN a new Note is created via Ctrl+T, THE App SHALL add the new Note to the top of the notes list in the Sidebar
5. WHEN the user presses Ctrl+T, THE Shortcut_Handler SHALL prevent the default browser behavior for that key combination (opening a new tab)
6. THE Shortcut_Handler SHALL support both Ctrl+T on Windows/Linux and Cmd+T on macOS

### Requirement 6: Keyboard Shortcut Scope

**User Story:** As a user, I want keyboard shortcuts to work only in the app section so that they do not interfere with other pages.

#### Acceptance Criteria

1. THE Shortcut_Handler SHALL register keyboard shortcuts only on the app route (/app)
2. WHILE the user is focused on a text input or textarea within the Editor, THE Shortcut_Handler SHALL still respond to Ctrl+J, Ctrl+B, and Ctrl+T shortcuts
