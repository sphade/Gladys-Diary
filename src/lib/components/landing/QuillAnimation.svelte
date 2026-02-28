<script lang="ts">
	let prefersReducedMotion = $state(false);

	$effect(() => {
		const mql = window.matchMedia('(prefers-reduced-motion: reduce)');
		prefersReducedMotion = mql.matches;
		function handleChange(e: MediaQueryListEvent): void {
			prefersReducedMotion = e.matches;
		}
		mql.addEventListener('change', handleChange);
		return () => mql.removeEventListener('change', handleChange);
	});
</script>

<div class="pointer-events-none absolute right-[8%] top-[15%] z-[4] hidden lg:block" aria-hidden="true">
	<div class={prefersReducedMotion ? '' : 'quill-write'}>
		<svg viewBox="0 0 80 120" class="h-28 w-auto opacity-20 dark:opacity-15" fill="none">
			<!-- Quill feather -->
			<path
				d="M60,5 Q55,20 50,40 Q48,50 45,60 Q42,70 40,80 L42,80 Q50,55 55,35 Q58,25 62,15 Q65,8 70,3 Q65,2 60,5Z"
				class="fill-amber-800/60 dark:fill-amber-600/40"
			/>
			<!-- Feather barbs -->
			<path d="M62,8 Q68,12 72,8" stroke="currentColor" stroke-width="0.5" class="text-amber-700/40 dark:text-amber-500/25" />
			<path d="M58,18 Q65,22 70,16" stroke="currentColor" stroke-width="0.5" class="text-amber-700/40 dark:text-amber-500/25" />
			<path d="M55,28 Q62,32 67,25" stroke="currentColor" stroke-width="0.5" class="text-amber-700/40 dark:text-amber-500/25" />
			<!-- Quill shaft -->
			<line x1="50" y1="40" x2="38" y2="95" stroke="currentColor" stroke-width="1.2" class="text-amber-900/50 dark:text-amber-700/30" />
			<!-- Nib -->
			<path d="M38,95 L36,105 L40,105 L38,95Z" class="fill-amber-900/60 dark:fill-amber-700/40" />
			<!-- Ink drop -->
			<circle cx="38" cy="108" r="2" class="fill-amber-900/30 dark:fill-amber-600/20 ink-drop" />
		</svg>
	</div>
</div>

<style>
	@keyframes quill-writing {
		0%, 100% { transform: rotate(-2deg) translateY(0); }
		25% { transform: rotate(0deg) translateX(3px) translateY(2px); }
		50% { transform: rotate(1deg) translateX(6px) translateY(0); }
		75% { transform: rotate(-1deg) translateX(3px) translateY(1px); }
	}

	@keyframes ink-drip {
		0%, 80% { opacity: 0.3; transform: scale(1); }
		90% { opacity: 0.5; transform: scale(1.3); }
		100% { opacity: 0; transform: scale(0.8) translateY(4px); }
	}

	.quill-write {
		animation: quill-writing 4s ease-in-out infinite;
	}

	.ink-drop {
		animation: ink-drip 4s ease-in-out infinite;
	}

	@media (prefers-reduced-motion: reduce) {
		.quill-write, .ink-drop {
			animation: none;
		}
	}
</style>
