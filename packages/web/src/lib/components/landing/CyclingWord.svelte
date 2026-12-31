<script lang="ts">
	import { getNextWordIndex } from './utils';

	interface CyclingWordProps {
		words: string[];
		interval?: number;
	}

	let { words, interval = 3000 }: CyclingWordProps = $props();

	let currentIndex = $state(0);
	let isTransitioning = $state(false);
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

	$effect(() => {
		if (prefersReducedMotion) return;
		const timer = setInterval(() => {
			isTransitioning = true;
			setTimeout(() => {
				currentIndex = getNextWordIndex(currentIndex, words.length);
				isTransitioning = false;
			}, 400);
		}, interval);
		return () => clearInterval(timer);
	});
</script>

<span
	class="inline-flex min-w-[6rem] items-center justify-center overflow-hidden border-b border-amber-700/30 px-3 py-0.5 dark:border-amber-600/20"
	aria-live="polite"
	aria-atomic="true"
>
	<span
		class="cycling-word inline-block italic"
		class:slide-out={isTransitioning && !prefersReducedMotion}
		class:slide-in={!isTransitioning && !prefersReducedMotion}
		class:no-motion={prefersReducedMotion}
		style="font-family: 'Cormorant Garamond', serif; color: rgba(210, 180, 120, 0.9);"
	>
		{words[currentIndex]}
	</span>
</span>

<style>
	.cycling-word {
		transition: transform 0.4s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.4s cubic-bezier(0.16, 1, 0.3, 1);
	}

	.slide-out {
		transform: translateY(-120%);
		opacity: 0;
	}

	.slide-in {
		transform: translateY(0);
		opacity: 1;
	}

	.no-motion {
		transition: none;
	}

	@media (prefers-reduced-motion: reduce) {
		.cycling-word {
			transition: none;
		}
	}
</style>
