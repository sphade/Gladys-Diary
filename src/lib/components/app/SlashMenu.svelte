<script lang="ts">
	import { onMount } from 'svelte';

	interface Props {
		x: number;
		y: number;
		onSelect: (command: string) => void;
		onClose: () => void;
	}

	let { x, y, onSelect, onClose }: Props = $props();

	let menuEl: HTMLDivElement | undefined = $state();
	let selectedIndex = $state(0);

	const commands = [
		{ id: 'capsule', label: 'Time Capsule', icon: '🕰️', desc: 'Note to your future self' },
		{ id: 'h1', label: 'Heading 1', icon: 'H1', desc: 'Large heading' },
		{ id: 'h2', label: 'Heading 2', icon: 'H2', desc: 'Medium heading' },
		{ id: 'h3', label: 'Heading 3', icon: 'H3', desc: 'Small heading' },
		{ id: 'bullet', label: 'Bullet List', icon: '•', desc: 'Unordered list' },
		{ id: 'ordered', label: 'Numbered List', icon: '1.', desc: 'Ordered list' },
		{ id: 'quote', label: 'Quote', icon: '"', desc: 'Blockquote' },
		{ id: 'code', label: 'Code Block', icon: '</>', desc: 'Code snippet' },
		{ id: 'divider', label: 'Divider', icon: '—', desc: 'Horizontal rule' }
	];

	function handleKeydown(e: KeyboardEvent): void {
		if (e.key === 'Escape') { onClose(); return; }
		if (e.key === 'ArrowDown') { e.preventDefault(); selectedIndex = (selectedIndex + 1) % commands.length; return; }
		if (e.key === 'ArrowUp') { e.preventDefault(); selectedIndex = (selectedIndex - 1 + commands.length) % commands.length; return; }
		if (e.key === 'Enter') { e.preventDefault(); onSelect(commands[selectedIndex].id); return; }
	}

	function handleClickOutside(e: MouseEvent): void {
		if (menuEl && !menuEl.contains(e.target as Node)) onClose();
	}

	onMount(() => {
		document.addEventListener('keydown', handleKeydown);
		document.addEventListener('mousedown', handleClickOutside);
		return () => {
			document.removeEventListener('keydown', handleKeydown);
			document.removeEventListener('mousedown', handleClickOutside);
		};
	});
</script>

<div
	bind:this={menuEl}
	class="fixed z-50 w-56 rounded-xl border py-1.5 shadow-xl border-stone-200 bg-white dark:border-amber-800/[0.15] dark:bg-[#14100a]"
	style="left: {x}px; top: {y}px;"
	role="listbox"
	aria-label="Slash commands"
>
	<div class="px-2.5 pb-1.5 pt-1">
		<span class="text-[10px] font-medium uppercase tracking-wider text-stone-400 dark:text-amber-100/30" style="font-family: 'IM Fell DW Pica SC', serif;">Commands</span>
	</div>
	{#each commands as cmd, i (cmd.id)}
		<button
			type="button"
			role="option"
			aria-selected={i === selectedIndex}
			onclick={() => onSelect(cmd.id)}
			onmouseenter={() => (selectedIndex = i)}
			class="flex w-full items-center gap-2.5 px-2.5 py-1.5 text-left transition-colors {i === selectedIndex
				? 'bg-amber-500/10 text-amber-700 dark:text-amber-400'
				: 'text-stone-700 dark:text-amber-100/70'}"
		>
			<span class="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-medium bg-stone-100 dark:bg-amber-800/[0.08]">{cmd.icon}</span>
			<div class="min-w-0">
				<div class="truncate text-xs font-medium">{cmd.label}</div>
				<div class="truncate text-[10px] opacity-50">{cmd.desc}</div>
			</div>
		</button>
	{/each}
</div>
