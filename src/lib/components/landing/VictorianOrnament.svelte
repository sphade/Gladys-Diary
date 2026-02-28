<script lang="ts">
	interface Props {
		width?: string;
		class?: string;
	}

	let { width = '280', class: className = '' }: Props = $props();
</script>

<div class="flex items-center justify-center gap-3 {className}" aria-hidden="true">
	<svg viewBox="0 0 120 20" class="h-4 opacity-30 dark:opacity-20" style="width: {width}px;" fill="none">
		<!-- Left flourish -->
		<path d="M0,10 Q8,2 16,10 Q24,18 32,10" stroke="currentColor" stroke-width="0.8" class="text-amber-700 dark:text-amber-500/60" />
		<circle cx="36" cy="10" r="1.5" class="fill-amber-700/50 dark:fill-amber-500/30" />
		<path d="M40,10 Q44,4 48,10 Q52,16 56,10" stroke="currentColor" stroke-width="0.8" class="text-amber-700 dark:text-amber-500/60" />
		<!-- Center diamond -->
		<polygon points="60,4 64,10 60,16 56,10" class="fill-amber-700/30 dark:fill-amber-500/20" stroke="currentColor" stroke-width="0.5" />
		<!-- Right flourish (mirrored) -->
		<path d="M64,10 Q68,4 72,10 Q76,16 80,10" stroke="currentColor" stroke-width="0.8" class="text-amber-700 dark:text-amber-500/60" />
		<circle cx="84" cy="10" r="1.5" class="fill-amber-700/50 dark:fill-amber-500/30" />
		<path d="M88,10 Q96,2 104,10 Q112,18 120,10" stroke="currentColor" stroke-width="0.8" class="text-amber-700 dark:text-amber-500/60" />
	</svg>
</div>
