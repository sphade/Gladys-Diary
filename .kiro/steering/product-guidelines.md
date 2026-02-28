---
inclusion: always
---

# Product Guidelines — Gladys Diary

## Feature Decision Framework

Before adding any feature, it must pass these checks:

1. **Does it serve writing?** If the feature doesn't directly help someone write, organize, or find their notes, it doesn't belong.
2. **Does it require configuration?** If the user has to make a choice to use it, rethink the approach. Pick the right default and ship that.
3. **Does it touch the user's words?** Never modify, suggest changes to, or analyze the content of what the user writes. No spellcheck, no grammar, no AI, no autocomplete on their prose.
4. **Does it add complexity?** If it makes the app harder to understand at a glance, it's not worth it.

## Editor Behavior

- Tiptap (ProseMirror) is the editor engine — WYSIWYG rich text editing with toolbar, same as Substack.
- Support standard formatting: headings, bold, italic, underline, links, lists, code blocks, blockquotes.
- Live preview is acceptable but must be a simple toggle, not a split pane config.
- Keyboard shortcuts for common formatting (bold, italic, heading levels). Opinionated set, not customizable.
- No vim mode, no emacs mode, no custom keybindings.
- Autosave. No manual save button. Notes save as you type.

## Note Organization

- Flat folder structure or simple nested folders. No tags, no graph view, no backlink explorer.
- Special folders: folders where all content is auto-published to the community as "letters."
- Search by title and content. Simple full-text search, nothing fancy.
- Sort by last modified. That's it.

## Terminology

- **Letters**: Published diary entries in the community (equivalent of tweets).
- **Special Folders**: Folders whose contents are automatically shared to the community.
- **Time Capsule Notes**: Notes written to your future self, delivered via email at a scheduled date.

## Data Principles

- Notes stored as markdown in the database.
- Export as `.md` files at any time (bulk export).
- No proprietary metadata embedded in note content.
- User owns their data. Easy export, easy delete.

## Auth & Accounts

- Email and password only. No social logins (keeps it simple).
- One user = one workspace. No sharing, no teams (for now).

## UI Principles

- Minimal chrome. The editor takes up as much space as possible.
- Dark mode and light mode. Auto-detect system preference, allow manual toggle. No other themes.
- Fast. Every interaction should feel instant. No loading spinners for basic operations.
- Mobile responsive but desktop-first.
