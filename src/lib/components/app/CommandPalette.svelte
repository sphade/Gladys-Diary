<script lang="ts">
	import { onMount } from 'svelte';
	import type { Note } from './types';

	let {
		open,
		notes,
		onSelect,
		onClose
	}: {
		open: boolean;
		notes: Note[];
		onSelect: (noteId: number) => void;
		onClose: () => void;
	} = $props();

	let search = $state('');
	let selectedIndex = $state(0);
	let inputEl: HTMLInputElement | undefined = $state();
	let panelEl: HTMLDivElement | undefined = $state();

	let filtered = $derived(
		search
			? notes.filter((n) => n.title.toLowerCase().includes(search.toLowerCase()))
			: notes
	);

	$effect(() => {
		if (open) {
			search = '';
			selectedIndex = 0;
			// Focus input on next tick
			requestAnimationFrame(() => inputEl?.focus());
		}
	});

	// Reset selection when filter changes
	$effect(() => {
		filtered;
		selectedIndex = 0;
	});

	function handleKeydown(e: KeyboardEvent): void {
		if (!open) return;

		if (e.key === 'Escape') {
			e.preventDefault();
			onClose();
			return;
		}
		if (e.key === 'ArrowDown') {
			e.preventDefault();
			selectedIndex = filtered.length ? (selectedIndex + 1) % filtered.length : 0;
			return;
		}
		if (e.key === 'ArrowUp') {
			e.preventDefault();
			selectedIndex = filtered.length ? (selectedIndex - 1 + filtered.length) % filtered.length : 0;
			return;
		}
		if (e.key === 'Enter') {
			e.preventDefault();
			if (filtered[selectedIndex]) {
				onSelect(filtered[selectedIndex].id);
				onClose();
			}
			return;
		}
	}

	function handleBackdropClick(e: MouseEvent): void {
		if (e.target === e.currentTarget) onClose();
	}
</script>

{#if open}
<!-- svelte-ignore a11y_no_static_element_interactions -->
<div
	class="fixed inset-0 z-50 flex items-start justify-center pt-[20vh]"
	style="background: rgba(10, 8, 5, 0.6); backdrop-filter: blur(4px);"
	onkeydown={handleKeydown}
	onclick={handleBackdropClick}
>
	<div
		bind:this={panelEl}
		class="w-full max-w-md overflow-hidden rounded-xl border shadow-2xl
			border-stone-200 bg-white
			dark:border-amber-800/[0.15] dark:bg-[#14100a]"
		role="dialog"
		aria-label="Search letters"
	>
		<!-- Search input -->
		<div class="flex items-center gap-2.5 border-b px-3.5 py-3
			border-stone-200 dark:border-amber-800/[0.1]">
			<svg class="h-4 w-4 shrink-0 text-stone-400 dark:text-amber-100/30" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
				<circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" />
			</svg>
			<input
				bind:this={inputEl}
				bind:value={search}
				type="text"
				placeholder="Search letters..."
				class="w-full bg-transparent text-sm outline-none placeholder:text-stone-400
					text-stone-900 dark:text-amber-100/90 dark:placeholder:text-amber-100/25"
				style="font-family: 'Cormorant Garamond', serif;"
			/>
			<kbd class="hidden shrink-0 rounded border px-1.5 py-0.5 text-[10px] font-medium sm:inline-block
				border-stone-200 bg-stone-100 text-stone-400
				dark:border-amber-800/[0.15] dark:bg-amber-800/[0.06] dark:text-amber-100/25"
				style="font-family: 'IM Fell DW Pica SC', serif;">ESC</kbd>
		</div>

		<!-- Results list -->
		<div class="max-h-64 overflow-y-auto py-1.5" role="listbox" aria-label="Letters">
			{#if filtered.length === 0}
				<div class="px-3.5 py-6 text-center text-sm text-stone-400 dark:text-amber-100/30"
					style="font-family: 'Cormorant Garamond', serif;">
					No letters found.
				</div>
			{:else}
				{#each filtered as note, i (note.id)}
					<button
						type="button"
						role="option"
						aria-selected={i === selectedIndex}
						onclick={() => { onSelect(note.id); onClose(); }}
						onmouseenter={() => (selectedIndex = i)}
						class="flex w-full items-center gap-2.5 px-3.5 py-2 text-left transition-colors
							{i === selectedIndex
								? 'bg-amber-500/10 text-amber-700 dark:text-amber-400'
								: 'text-stone-700 dark:text-amber-100/70'}"
					>
						<svg class="h-4 w-4 shrink-0 opacity-50" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
							<path d="M19 20H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v1m2 13a2 2 0 0 1-2-2V9a2 2 0 0 0-2-2H9" />
						</svg>
						<span class="truncate text-sm" style="font-family: 'Cormorant Garamond', serif;">
							{note.title}
						</span>
					</button>
				{/each}
			{/if}
		</div>
	</div>
</div>
{/if}
