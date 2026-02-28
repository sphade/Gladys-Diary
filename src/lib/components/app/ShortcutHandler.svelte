<script lang="ts">
	interface Props {
		onToggleSidebar: () => void;
		onToggleCommandPalette: () => void;
		onQuickNote: () => void;
	}

	const { onToggleSidebar, onToggleCommandPalette, onQuickNote }: Props = $props();

	function handleKeydown(e: KeyboardEvent): void {
		if (!(e.ctrlKey || e.metaKey)) return;

		// Ctrl+Shift+L — new letter
		if (e.shiftKey && e.key === 'L') {
			e.preventDefault();
			onQuickNote();
			return;
		}

		if (e.shiftKey) return;

		switch (e.key) {
			case 'j':
				e.preventDefault();
				onToggleSidebar();
				break;
			case 'p':
				e.preventDefault();
				onToggleCommandPalette();
				break;
		}
	}
</script>

<svelte:window onkeydown={handleKeydown} />
