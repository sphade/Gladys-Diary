<script lang="ts">
	import Sidebar from '$lib/components/app/Sidebar.svelte';
	import Editor from '$lib/components/app/Editor.svelte';
	import EmptyState from '$lib/components/app/EmptyState.svelte';
	import ShortcutHandler from '$lib/components/app/ShortcutHandler.svelte';
	import CommandPalette from '$lib/components/app/CommandPalette.svelte';
	import { formatDateTime } from '$lib/components/app/utils';
	import type { Note, Folder } from '$lib/components/app/types';
	import { createAutosave } from '$lib/utils/autosave';

	let { data } = $props();

	let sidebarOpen = $state(true);
	let commandPaletteOpen = $state(false);

	let folders = $state<Folder[]>(
		data.folders.map((f: { id: string; name: string; parentId: null; isSpecial: boolean }) => ({
			id: f.id,
			name: f.name,
			parentId: f.parentId,
			isSpecial: f.isSpecial
		}))
	);

	let notes = $state<Note[]>(
		data.letters.map((l: { id: string; folderId: string | null; title: string; content: string; isPublic: boolean; createdAt: string; updatedAt: string }) => ({
			id: l.id,
			folderId: l.folderId,
			title: l.title,
			content: l.content,
			isPublic: l.isPublic,
			createdAt: new Date(l.createdAt),
			updatedAt: new Date(l.updatedAt)
		}))
	);
	let activeNoteId = $state<string | null>(notes.length > 0 ? notes[0].id : null);
	let activeNote = $derived(notes.find((n) => n.id === activeNoteId) ?? null);

	// Track notes whose POST is still in-flight so autosave doesn't PATCH a 404
	const pendingCreates = new Map<string, Promise<void>>();

	// Autosave: debounced save for content/title changes
	const autosave = createAutosave(
		async () => {
			if (!activeNoteId) return;
			const note = notes.find((n) => n.id === activeNoteId);
			if (!note) return;

			// Wait for the create to finish before attempting a PATCH
			const pending = pendingCreates.get(note.id);
			if (pending) await pending;

			await fetch(`/api/letters/${note.id}`, {
				method: 'PATCH',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ title: note.title, content: note.content })
			});
		},
		1000
	);

	// Flush pending autosave when switching notes
	let previousNoteId: string | null = null;
	$effect(() => {
		if (activeNoteId !== previousNoteId && previousNoteId !== null) {
			autosave.flush();
		}
		previousNoteId = activeNoteId;
	});

	function createNote(folderId: string | null = null): void {
		const now = new Date();
		const title = formatDateTime(now);
		const id = crypto.randomUUID();
		const targetFolder = folderId ? folders.find((f) => f.id === folderId) : null;
		const isPublic = targetFolder?.isSpecial ?? false;

		// Optimistic UI
		notes = [
			{ id, folderId, title, content: '', isPublic, createdAt: now, updatedAt: now },
			...notes
		];
		activeNoteId = id;

		// Fire API call — track the promise so autosave waits for it
		const createPromise = (async () => {
			try {
				await fetch('/api/letters', {
					method: 'POST',
					headers: { 'Content-Type': 'application/json' },
					body: JSON.stringify({ id, folderId, title, content: '', isPublic })
				});
			} catch (e) {
				console.error('Failed to create letter:', e);
			} finally {
				pendingCreates.delete(id);
			}
		})();
		pendingCreates.set(id, createPromise);
	}

	function createFolderWithName(name: string): void {
		const id = crypto.randomUUID();
		// Optimistic UI
		folders = [...folders, { id, name, parentId: null, isSpecial: false }];

		// Fire API call
		(async () => {
			try {
				const res = await fetch('/api/folders', {
					method: 'POST',
					headers: { 'Content-Type': 'application/json' },
					body: JSON.stringify({ name })
				});
				if (res.ok) {
					const created = await res.json();
					folders = folders.map((f) => (f.id === id ? { ...f, id: created.id } : f));
					// Update any notes that reference the temp folder ID
					notes = notes.map((n) => (n.folderId === id ? { ...n, folderId: created.id } : n));
				}
			} catch (e) {
				console.error('Failed to create folder:', e);
			}
		})();
	}

	function createQuickNote(): void {
		createNote();
	}

	function updateTitle(title: string): void {
		if (activeNoteId === null) return;
		// Optimistic UI update
		notes = notes.map((n) =>
			n.id === activeNoteId
				? { ...n, title: title || formatDateTime(n.createdAt), updatedAt: new Date() }
				: n
		);
		autosave.trigger();
	}

	function updateContent(content: string): void {
		if (activeNoteId === null) return;
		// Optimistic UI update
		notes = notes.map((n) =>
			n.id === activeNoteId ? { ...n, content, updatedAt: new Date() } : n
		);
		autosave.trigger();
	}

	function renameNote(id: string, newTitle: string): void {
		const effectiveTitle = newTitle || notes.find((n) => n.id === id)?.title || '';
		// Optimistic UI
		notes = notes.map((n) =>
			n.id === id ? { ...n, title: effectiveTitle, updatedAt: new Date() } : n
		);

		// Fire API call
		(async () => {
			try {
				await fetch(`/api/letters/${id}`, {
					method: 'PATCH',
					headers: { 'Content-Type': 'application/json' },
					body: JSON.stringify({ title: effectiveTitle })
				});
			} catch (e) {
				console.error('Failed to rename letter:', e);
			}
		})();
	}

	function renameFolder(id: string, newName: string): void {
		// Optimistic UI
		folders = folders.map((f) => (f.id === id ? { ...f, name: newName || f.name } : f));

		// Fire API call
		(async () => {
			try {
				await fetch(`/api/folders/${id}`, {
					method: 'PATCH',
					headers: { 'Content-Type': 'application/json' },
					body: JSON.stringify({ name: newName || folders.find((f) => f.id === id)?.name })
				});
			} catch (e) {
				console.error('Failed to rename folder:', e);
			}
		})();
	}

	function moveNoteToFolder(noteId: string, folderId: string | null): void {
		const targetFolder = folderId ? folders.find((f) => f.id === folderId) : null;
		const isPublic = targetFolder?.isSpecial ?? false;

		// Optimistic UI
		notes = notes.map((n) =>
			n.id === noteId ? { ...n, folderId, isPublic, updatedAt: new Date() } : n
		);

		// Fire API call
		(async () => {
			try {
				const note = notes.find((n) => n.id === noteId);
				if (!note) return;
				await fetch(`/api/letters/${noteId}/move`, {
					method: 'PATCH',
					headers: { 'Content-Type': 'application/json' },
					body: JSON.stringify({ folderId, title: note.title, content: note.content, isPublic })
				});
			} catch (e) {
				console.error('Failed to move letter:', e);
			}
		})();
	}

	function deleteNote(id: string): void {
		// Optimistic UI
		notes = notes.filter((n) => n.id !== id);
		if (activeNoteId === id) activeNoteId = notes[0]?.id ?? null;

		// Fire API call
		(async () => {
			try {
				await fetch(`/api/letters/${id}`, { method: 'DELETE' });
			} catch (e) {
				console.error('Failed to delete letter:', e);
			}
		})();
	}

	function deleteFolder(id: string): void {
		// Don't delete special folders
		const folder = folders.find((f) => f.id === id);
		if (folder?.isSpecial) return;

		// Optimistic UI — move notes out of folder first
		notes = notes.map((n) => (n.folderId === id ? { ...n, folderId: null } : n));
		folders = folders.filter((f) => f.id !== id);

		// Fire API call
		(async () => {
			try {
				await fetch(`/api/folders/${id}`, { method: 'DELETE' });
			} catch (e) {
				console.error('Failed to delete folder:', e);
			}
		})();
	}
</script>

<svelte:head>
	<title>{activeNote ? activeNote.title + ' — Gladys Diary' : 'Gladys Diary'}</title>
</svelte:head>

<div class="flex h-screen overflow-hidden bg-[#faf6ef] text-stone-900 dark:bg-[#0d0b07] dark:text-amber-100/90">
	<ShortcutHandler
		onToggleSidebar={() => (sidebarOpen = !sidebarOpen)}
		onToggleCommandPalette={() => (commandPaletteOpen = !commandPaletteOpen)}
		onQuickNote={createQuickNote}
	/>

	{#if sidebarOpen}
		<Sidebar
			{folders}
			{notes}
			{activeNoteId}
			onSelectNote={(id) => (activeNoteId = id)}
			onNewNote={() => createNote()}
			onNewFolder={createFolderWithName}
			onClose={() => (sidebarOpen = false)}
			onRenameNote={renameNote}
			onRenameFolder={renameFolder}
			onMoveNote={moveNoteToFolder}
			onDeleteNote={deleteNote}
			onDeleteFolder={deleteFolder}
		/>
	{/if}

	<div class="flex min-h-0 flex-1 flex-col">
		<main class="min-h-0 flex-1">
			{#if activeNote}
				<Editor
					note={activeNote}
					onUpdateTitle={updateTitle}
					onUpdateContent={updateContent}
					{sidebarOpen}
					onToggleSidebar={() => (sidebarOpen = !sidebarOpen)}
				/>
			{:else}
				<EmptyState onNewNote={() => createNote()} />
			{/if}
		</main>
	</div>

	<CommandPalette
		open={commandPaletteOpen}
		{notes}
		onSelect={(noteId) => {
			activeNoteId = noteId;
			commandPaletteOpen = false;
		}}
		onClose={() => (commandPaletteOpen = false)}
	/>
</div>
