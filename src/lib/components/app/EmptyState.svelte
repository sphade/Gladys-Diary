<script lang="ts">
	interface Props {
		onNewNote: () => void;
	}

	let { onNewNote }: Props = $props();
</script>

<div class="flex h-full flex-col items-center justify-center text-center">
	<!-- Quill pen icon -->
	<svg class="mb-4 h-10 w-10 text-stone-300 dark:text-amber-100/20" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
		<path stroke-linecap="round" stroke-linejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10" />
	</svg>
	<p class="text-sm text-stone-400 dark:text-amber-100/35" style="font-family: 'Cormorant Garamond', serif; font-size: 1rem;">Select a note or begin a new letter</p>
	<button
		type="button"
		onclick={onNewNote}
		class="mt-4 inline-flex items-center gap-2 rounded-sm border border-amber-700/30 bg-gradient-to-b from-amber-800/90 to-amber-950/90 px-5 py-2 text-sm text-amber-100 transition-all duration-300 hover:border-amber-600/50 hover:shadow-lg hover:shadow-amber-900/20 active:scale-[0.98]"
		style="font-family: 'IM Fell DW Pica SC', serif;"
	>
		New letter
	</button>
</div>
