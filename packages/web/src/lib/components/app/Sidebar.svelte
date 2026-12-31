<script lang="ts">
	import type { Note, Folder } from './types';
	import { authClient } from '$lib/auth-client';
	import { goto } from '$app/navigation';

	interface Props {
		folders: Folder[];
		notes: Note[];
		activeNoteId: string | null;
		onSelectNote: (id: string) => void;
		onNewNote: () => void;
		onNewFolder: (name: string) => void;
		onClose: () => void;
		onRenameNote: (id: string, name: string) => void;
		onRenameFolder: (id: string, name: string) => void;
		onMoveNote: (noteId: string, folderId: string | null) => void;
		onDeleteNote: (id: string) => void;
		onDeleteFolder: (id: string) => void;
	}

	let {
		folders, notes, activeNoteId, onSelectNote, onNewNote, onNewFolder, onClose,
		onRenameNote, onRenameFolder, onMoveNote, onDeleteNote, onDeleteFolder
	}: Props = $props();

	let search = $state('');
	let expandedFolders = $state<Set<string>>(new Set());
	let creatingFolder = $state(false);
	let newFolderName = $state('');
	let renamingNoteId = $state<string | null>(null);
	let renamingFolderId = $state<string | null>(null);
	let renameValue = $state('');
	let dragNoteId = $state<string | null>(null);
	let dropTarget = $state<string | null | 'root'>(null);
	let newFolderInput: HTMLInputElement | undefined = $state();
	let renameInput: HTMLInputElement | undefined = $state();

	let filteredNotes = $derived(
		search.trim()
			? notes.filter((n) => n.title.toLowerCase().includes(search.toLowerCase()) || n.content.toLowerCase().includes(search.toLowerCase()))
			: notes
	);

	function toggleFolder(id: string): void {
		const next = new Set(expandedFolders);
		if (next.has(id)) next.delete(id); else next.add(id);
		expandedFolders = next;
	}

	function notesInFolder(fid: string | null): Note[] { return filteredNotes.filter((n) => n.folderId === fid); }

	function formatDate(d: Date): string {
		const now = new Date();
		const diff = now.getTime() - d.getTime();
		if (diff < 60_000) return 'just now';
		if (diff < 3_600_000) return `${Math.floor(diff / 60_000)}m ago`;
		if (diff < 86_400_000) return `${Math.floor(diff / 3_600_000)}h ago`;
		return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
	}

	function startCreatingFolder(): void { creatingFolder = true; newFolderName = ''; setTimeout(() => newFolderInput?.focus(), 0); }
	function submitNewFolder(): void { const n = newFolderName.trim(); if (n) onNewFolder(n); creatingFolder = false; newFolderName = ''; }
	function startRenameNote(id: string, t: string): void { renamingNoteId = id; renameValue = t; setTimeout(() => renameInput?.select(), 0); }
	function startRenameFolder(id: string, n: string): void { renamingFolderId = id; renameValue = n; setTimeout(() => renameInput?.select(), 0); }
	function submitRename(): void {
		const v = renameValue.trim();
		if (renamingNoteId !== null && v) onRenameNote(renamingNoteId, v);
		if (renamingFolderId !== null && v) onRenameFolder(renamingFolderId, v);
		renamingNoteId = null; renamingFolderId = null; renameValue = '';
	}
	function dragStart(e: DragEvent, id: string): void {
		dragNoteId = id;
		e.dataTransfer?.setData('text/plain', String(id));

		// Create a solid drag ghost so it doesn't look transparent/ghostly
		const note = notes.find((n) => n.id === id);
		if (note && e.dataTransfer) {
			const ghost = document.createElement('div');
			ghost.textContent = note.title;
			ghost.style.cssText = 'position:fixed;top:-1000px;left:-1000px;padding:4px 10px;border-radius:6px;font-size:13px;font-family:inherit;color:#e8d8a8;background:#28231a;border:1px solid #3d3528;white-space:nowrap;max-width:200px;overflow:hidden;text-overflow:ellipsis;z-index:9999;';
			document.body.appendChild(ghost);
			e.dataTransfer.setDragImage(ghost, 0, 0);
			requestAnimationFrame(() => ghost.remove());
		}
	}
	function dragOver(e: DragEvent, fid: string | null): void { if (dragNoteId === null) return; e.preventDefault(); dropTarget = fid ?? 'root'; }
	function dragLeave(): void { dropTarget = null; }
	function drop(e: DragEvent, fid: string | null): void { e.preventDefault(); if (dragNoteId !== null) onMoveNote(dragNoteId, fid); dragNoteId = null; dropTarget = null; }
	function dragEnd(): void { dragNoteId = null; dropTarget = null; }

	let loggingOut = $state(false);
	async function logout(): Promise<void> {
		loggingOut = true;
		try {
			await authClient.signOut();
			await goto('/login');
		} finally {
			loggingOut = false;
		}
	}
</script>

{#snippet noteItem(n: Note)}
	{#if renamingNoteId === n.id}
		<div class="mx-1 mb-px">
			<input bind:this={renameInput} bind:value={renameValue}
				onkeydown={(e) => { if (e.key === 'Enter') submitRename(); if (e.key === 'Escape') { renamingNoteId = null; } }}
				onblur={submitRename}
				class="sidebar-input w-full rounded-md px-2 py-[5px] text-[13px] outline-none" />
		</div>
	{:else}
		<!-- svelte-ignore a11y_no_static_element_interactions -->
		<div draggable="true" role="button" tabindex="0"
			ondragstart={(e) => dragStart(e, n.id)} ondragend={dragEnd}
			onclick={() => onSelectNote(n.id)} ondblclick={() => startRenameNote(n.id, n.title)}
			onkeydown={(e) => { if (e.key === 'Enter') onSelectNote(n.id); }}
			class="sidebar-item group mx-1 mb-px flex w-[calc(100%-8px)] cursor-pointer items-center gap-2 rounded-md px-2 py-[5px] text-left transition-colors duration-100"
			class:sidebar-item-active={activeNoteId === n.id}
		>
			<!-- Page icon -->
			<svg class="h-[18px] w-[18px] shrink-0 sidebar-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
				<path stroke-linecap="round" stroke-linejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
			</svg>
			<div class="min-w-0 flex-1">
				<span class="sidebar-text block truncate text-[13px] leading-tight">{n.title}</span>
			</div>
			<button type="button" onclick={(e) => { e.stopPropagation(); onDeleteNote(n.id); }}
				class="sidebar-delete shrink-0 rounded p-0.5 opacity-0 transition-opacity group-hover:opacity-100"
				aria-label="Delete note">
				<svg class="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
			</button>
		</div>
	{/if}
{/snippet}

<aside class="sidebar flex h-full w-60 shrink-0 flex-col">
	<!-- Header: workspace name -->
	<div class="flex h-11 items-center justify-between px-3">
		<div class="flex items-center gap-1.5">
			<svg class="h-4 w-4 sidebar-brand-icon" viewBox="0 0 16 16" fill="currentColor">
				<path d="M13.5 1C11 1 8.5 3 7 5.5L5.5 8.5C5 9.5 4 10.5 3 11L1.5 11.5C1.2 11.6 1 11.9 1 12.2V14.5C1 14.8 1.3 15 1.6 14.9L4 14C5 13.5 6 12.5 6.5 11.5L9.5 5.5C11 3 13 1.5 14.5 1.5C14.8 1.5 15 1.3 15 1C15 0.7 14.3 1 13.5 1Z" />
			</svg>
			<span class="sidebar-brand text-[13px] font-semibold tracking-tight" style="font-family: 'Playfair Display', serif;">Gladys Diary</span>
		</div>
		<button type="button" onclick={onClose}
			class="sidebar-close rounded p-1 transition-colors" aria-label="Close sidebar">
			<svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M11 19l-7-7 7-7m8 14l-7-7 7-7" /></svg>
		</button>
	</div>

	<!-- Quick actions row -->
	<div class="flex items-center gap-0.5 px-2 pb-1">
		<button type="button" onclick={onNewNote}
			class="sidebar-action flex flex-1 items-center gap-1.5 rounded-md px-2 py-[5px] text-[13px] transition-colors">
			<svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5"><path stroke-linecap="round" stroke-linejoin="round" d="M12 4v16m8-8H4" /></svg>
			<span>New letter</span>
		</button>
		<button type="button" onclick={startCreatingFolder}
			class="sidebar-action flex items-center gap-1 rounded-md px-2 py-[5px] text-[13px] transition-colors"
			aria-label="New folder">
			<svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5"><path stroke-linecap="round" stroke-linejoin="round" d="M12 10.5v6m3-3H9m4.06-7.19l-2.12-2.12a1.5 1.5 0 00-1.061-.44H4.5A2.25 2.25 0 002.25 6v12a2.25 2.25 0 002.25 2.25h15A2.25 2.25 0 0021.75 18V9a2.25 2.25 0 00-2.25-2.25h-5.379a1.5 1.5 0 01-1.06-.44z" /></svg>
		</button>
	</div>

	<!-- Search -->
	<div class="px-2 pb-2">
		<div class="relative">
			<svg class="absolute left-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 sidebar-search-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
			<input type="text" placeholder="Search..." bind:value={search}
				class="sidebar-search w-full rounded-md py-[5px] pl-7 pr-2 text-[13px] outline-none transition-colors" />
		</div>
	</div>

	{#if creatingFolder}
		<div class="px-2 pb-1.5">
			<input bind:this={newFolderInput} bind:value={newFolderName} placeholder="Folder name..."
				onkeydown={(e) => { if (e.key === 'Enter') submitNewFolder(); if (e.key === 'Escape') { creatingFolder = false; } }}
				onblur={submitNewFolder}
				class="sidebar-input w-full rounded-md px-2 py-[5px] text-[13px] outline-none" />
		</div>
	{/if}

	<!-- Section label -->
	<div class="flex items-center justify-between px-3 pb-1 pt-1">
		<span class="sidebar-label text-[11px] font-medium uppercase tracking-wider">Letters</span>
	</div>

	<nav class="flex-1 overflow-y-auto pb-4" aria-label="Notes">
		<!-- Unfiled notes -->
		<div class="transition-colors" role="group"
			class:sidebar-drop-active={dropTarget === 'root'}
			ondragover={(e) => dragOver(e, null)} ondragleave={dragLeave} ondrop={(e) => drop(e, null)}>
			{#each notesInFolder(null) as n (n.id)}
				{@render noteItem(n)}
			{/each}
		</div>

		<!-- Folders -->
		{#each folders as f (f.id)}
			<div class="mt-0.5">
				<div class="transition-colors" role="group"
					class:sidebar-drop-active={dropTarget === f.id}
					ondragover={(e) => dragOver(e, f.id)} ondragleave={dragLeave} ondrop={(e) => drop(e, f.id)}>
					{#if renamingFolderId === f.id}
						<div class="mx-1 py-0.5">
							<input bind:this={renameInput} bind:value={renameValue}
								onkeydown={(e) => { if (e.key === 'Enter') submitRename(); if (e.key === 'Escape') { renamingFolderId = null; } }}
								onblur={submitRename}
								class="sidebar-input w-full rounded-md px-2 py-[5px] text-[13px] outline-none" />
						</div>
					{:else}
						<!-- svelte-ignore a11y_no_static_element_interactions -->
						<div role="button" tabindex="0" onclick={() => toggleFolder(f.id)} ondblclick={() => startRenameFolder(f.id, f.name)}
							onkeydown={(e) => { if (e.key === 'Enter') toggleFolder(f.id); }}
							class="sidebar-folder group mx-1 flex cursor-pointer items-center gap-1 rounded-md px-2 py-[5px] text-left transition-colors duration-100">
							<svg class="h-3 w-3 shrink-0 transition-transform sidebar-chevron {expandedFolders.has(f.id) ? 'rotate-90' : ''}" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path stroke-linecap="round" stroke-linejoin="round" d="M9 5l7 7-7 7" /></svg>
							<svg class="h-[18px] w-[18px] shrink-0 sidebar-folder-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5"><path stroke-linecap="round" stroke-linejoin="round" d="M2.25 12.75V12A2.25 2.25 0 014.5 9.75h15A2.25 2.25 0 0121.75 12v.75m-8.69-6.44l-2.12-2.12a1.5 1.5 0 00-1.061-.44H4.5A2.25 2.25 0 002.25 6v12a2.25 2.25 0 002.25 2.25h15A2.25 2.25 0 0021.75 18V9a2.25 2.25 0 00-2.25-2.25h-5.379a1.5 1.5 0 01-1.06-.44z" /></svg>
							<span class="sidebar-folder-text flex-1 truncate text-[13px]">{f.name}</span>
							{#if !f.isSpecial}
							<button type="button" onclick={(e) => { e.stopPropagation(); onDeleteFolder(f.id); }}
								class="sidebar-delete shrink-0 rounded p-0.5 opacity-0 transition-opacity group-hover:opacity-100"
								aria-label="Delete folder">
								<svg class="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
							</button>
							{/if}
						</div>
					{/if}
				</div>
				{#if expandedFolders.has(f.id)}
					<div class="ml-4">
						{#each notesInFolder(f.id) as n (n.id)}
							{@render noteItem(n)}
						{/each}
					</div>
				{/if}
			</div>
		{/each}
	</nav>

	<!-- Logout -->
	<div class="sidebar-logout-area px-2 pb-3 pt-1">
		<button type="button" onclick={logout} disabled={loggingOut}
			class="sidebar-logout flex w-full items-center gap-2 rounded-md px-2 py-[5px] text-[13px] transition-colors"
			aria-label="Log out">
			<svg class="h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
				<path stroke-linecap="round" stroke-linejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15m3-3l3-3m0 0l-3-3m3 3H9" />
			</svg>
			<span>{loggingOut ? 'Logging out…' : 'Log out'}</span>
		</button>
	</div>
</aside>

<style>
	/* Sidebar container */
	.sidebar {
		background: #1a1714;
		border-right: 1px solid #2a2520;
		scrollbar-width: none;
		-ms-overflow-style: none;
	}
	.sidebar::-webkit-scrollbar { display: none; }

	/* Brand */
	.sidebar-brand { color: #d4b978; }
	.sidebar-brand-icon { color: #b89a52; }
	.sidebar-close { color: #7a7060; }
	.sidebar-close:hover { color: #c4a868; }

	/* Actions */
	.sidebar-action { color: #9a8e78; }
	.sidebar-action:hover { background: #252118; color: #d4b978; }

	/* Search */
	.sidebar-search {
		background: #1f1c17;
		border: 1px solid #2a2520;
		color: #c8b88a;
	}
	.sidebar-search:focus { background: #23201a; border-color: #3d3528; }
	.sidebar-search::placeholder { color: #6b6050; }
	.sidebar-search-icon { color: #6b6050; }

	/* Input (rename / new folder) */
	.sidebar-input {
		background: #23201a;
		border: 1px solid #3d3528;
		color: #d4c8a0;
	}
	.sidebar-input::placeholder { color: #6b6050; }

	/* Section label */
	.sidebar-label { color: #6b6050; }

	/* Note items */
	.sidebar-item:hover { background: #222018; }
	.sidebar-item-active { background: #28231a; }
	.sidebar-item-active .sidebar-text { color: #e8d8a8; }
	.sidebar-item-active .sidebar-icon { color: #c4a858; }
	.sidebar-text { color: #9a8e78; }
	.sidebar-item:hover .sidebar-text { color: #c8b88a; }
	.sidebar-icon { color: #5a5245; }
	.sidebar-item:hover .sidebar-icon { color: #8a7e68; }

	/* Folder items */
	.sidebar-folder:hover { background: #222018; }
	.sidebar-folder-text { color: #8a7e68; font-weight: 500; }
	.sidebar-folder:hover .sidebar-folder-text { color: #c8b88a; }
	.sidebar-folder-icon { color: #6b6050; }
	.sidebar-folder:hover .sidebar-folder-icon { color: #a89868; }
	.sidebar-chevron { color: #5a5245; }
	.sidebar-folder:hover .sidebar-chevron { color: #8a7e68; }

	/* Delete button */
	.sidebar-delete { color: #5a5245; }
	.sidebar-delete:hover { color: #f87171; }

	/* Drop target */
	.sidebar-drop-active { background: #28231a; border-radius: 6px; }

	/* Logout */
	.sidebar-logout-area { border-top: 1px solid #2a2520; }
	.sidebar-logout { color: #7a7060; }
	.sidebar-logout:hover { background: #252118; color: #d4b978; }
	.sidebar-logout:disabled { opacity: 0.5; cursor: not-allowed; }
</style>
