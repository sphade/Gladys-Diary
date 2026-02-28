<script lang="ts">
	import Sidebar from '$lib/components/app/Sidebar.svelte';
	import Editor from '$lib/components/app/Editor.svelte';
	import EmptyState from '$lib/components/app/EmptyState.svelte';
	import ShortcutHandler from '$lib/components/app/ShortcutHandler.svelte';
	import CommandPalette from '$lib/components/app/CommandPalette.svelte';
	import { formatDateTime } from '$lib/components/app/utils';
	import type { Note, Folder } from '$lib/components/app/types';

	let sidebarOpen = $state(true);
	let commandPaletteOpen = $state(false);
	let nextId = $state(5);

	let folders = $state<Folder[]>([
		{ id: 1, name: 'Personal', parentId: null },
		{ id: 2, name: 'Letters', parentId: null }
	]);

	const welcomeContent = '<p>This is your space. Quiet, simple, yours.</p><p>Everything you write here saves as you type. No buttons to click, no drafts to manage. Just open a new letter and begin.</p><h2>A few things to know</h2><ul><li><strong>Ctrl+J</strong> — Toggle the sidebar</li><li><strong>Ctrl+P</strong> — Search your letters</li><li><strong>Ctrl+Shift+L</strong> — Start a new letter</li><li><strong>Ctrl+/</strong> — Open the command menu</li></ul><p>That\'s it. No settings to configure, no preferences to set. We made the choices so you don\'t have to.</p><hr><p><em>Now delete this note and write your first letter.</em></p>';

	const letterContent = '<p>Dear writer,</p><p>If you\'re reading this, you\'ve decided to give yourself something rare — a place to think out loud, without judgement, without an audience, without a word count.</p><blockquote><p>The act of writing is the act of discovering what you believe.</p></blockquote><p>This is what Gladys was built for. Not productivity. Not note-taking. <strong>Writing.</strong> The kind that happens when you sit down with nothing but a blank page and the quiet hum of your own thoughts.</p><h2>What a letter looks like</h2><p>Some days it\'s a single paragraph — a feeling you needed to name before it slipped away. Other days it pours out of you:</p><ol><li>The conversation you keep replaying</li><li>The idea that won\'t leave you alone</li><li>The version of tomorrow you\'re afraid to want</li></ol><p>There are no rules here. Write in fragments. Write in full sentences. Write the <em>unsendable</em> things. Bold the parts that matter. <u>Underline</u> what you want to remember.</p><h2>Time capsules</h2><p>Sometimes you\'ll write something meant for a future version of yourself. A note sealed with a date, tucked away, delivered back to you when the time comes — like finding a letter in an old coat pocket.</p><p>Press <strong>Ctrl+/</strong> and choose <em>Time Capsule</em> when you\'re ready to try it.</p><h3>One last thing</h3><p>Your words are sacred here. We will never correct your spelling, suggest a better sentence, or finish your thoughts for you. What you type is what stays.</p><hr><p>This is your diary. This is your letter. Begin.</p><p><em>— Gladys</em></p>';

	let notes = $state<Note[]>([
		{
			id: 1,
			folderId: null,
			title: 'Welcome to Gladys',
			content: welcomeContent,
			createdAt: new Date(),
			updatedAt: new Date()
		},
		{
			id: 2,
			folderId: null,
			title: 'A Letter to You',
			content: letterContent,
			createdAt: new Date(Date.now() - 60_000),
			updatedAt: new Date(Date.now() - 60_000)
		},
		{
			id: 3,
			folderId: 1,
			title: 'First thoughts',
			content: '<h2>First thoughts</h2><p>The blank page is not empty — it\'s full of possibility.</p>',
			createdAt: new Date(Date.now() - 86_400_000),
			updatedAt: new Date(Date.now() - 3_600_000)
		},
		{
			id: 4,
			folderId: 2,
			title: 'On beginnings',
			content: '<h2>On beginnings</h2><blockquote><p>Every great story begins with a single word.</p></blockquote><p>And every diary begins with the courage to be honest with yourself.</p>',
			createdAt: new Date(Date.now() - 172_800_000),
			updatedAt: new Date(Date.now() - 7_200_000)
		}
	]);

	let activeNoteId = $state<number | null>(2);
	let activeNote = $derived(notes.find((n) => n.id === activeNoteId) ?? null);

	function createNote(): void {
		const id = nextId++;
		const now = new Date();
		const title = formatDateTime(now);
		notes = [{ id, folderId: null, title, content: '', createdAt: now, updatedAt: now }, ...notes];
		activeNoteId = id;
	}

	function createFolderWithName(name: string): void {
		const id = nextId++;
		folders = [...folders, { id, name, parentId: null }];
	}

	function createQuickNote(): void {
		const id = nextId++;
		const now = new Date();
		const title = formatDateTime(now);
		notes = [{ id, folderId: null, title, content: '', createdAt: now, updatedAt: now }, ...notes];
		activeNoteId = id;
	}

	function updateTitle(title: string): void {
		if (activeNoteId === null) return;
		notes = notes.map((n) =>
			n.id === activeNoteId ? { ...n, title: title || formatDateTime(n.createdAt), updatedAt: new Date() } : n
		);
	}

	function updateContent(content: string): void {
		if (activeNoteId === null) return;
		notes = notes.map((n) => (n.id === activeNoteId ? { ...n, content, updatedAt: new Date() } : n));
	}

	function renameNote(id: number, newTitle: string): void {
		notes = notes.map((n) => (n.id === id ? { ...n, title: newTitle || n.title, updatedAt: new Date() } : n));
	}

	function renameFolder(id: number, newName: string): void {
		folders = folders.map((f) => (f.id === id ? { ...f, name: newName || f.name } : f));
	}

	function moveNoteToFolder(noteId: number, folderId: number | null): void {
		notes = notes.map((n) => (n.id === noteId ? { ...n, folderId, updatedAt: new Date() } : n));
	}

	function deleteNote(id: number): void {
		notes = notes.filter((n) => n.id !== id);
		if (activeNoteId === id) activeNoteId = notes[0]?.id ?? null;
	}

	function deleteFolder(id: number): void {
		// Move notes out of folder first
		notes = notes.map((n) => (n.folderId === id ? { ...n, folderId: null } : n));
		folders = folders.filter((f) => f.id !== id);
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
			onNewNote={createNote}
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
				<EmptyState onNewNote={createNote} />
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
