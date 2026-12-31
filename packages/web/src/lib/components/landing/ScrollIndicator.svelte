<script lang="ts">
	import { getScrollIndicatorOpacity, shouldAnimate } from './utils';

	let scrollY: number = $state(0);
	let reducedMotion: boolean = $state(false);

	const opacity: number = $derived(getScrollIndicatorOpacity(scrollY, 100));
	const animate: boolean = $derived(shouldAnimate(reducedMotion));

	$effect(() => {
		function handleScroll(): void {
			scrollY = window.scrollY;
		}
		const mql = window.matchMedia('(prefers-reduced-motion: reduce)');
		reducedMotion = mql.matches;
		function handleMotionChange(e: MediaQueryListEvent): void {
			reducedMotion = e.matches;
		}
		window.addEventListener('scroll', handleScroll, { passive: true });
		mql.addEventListener('change', handleMotionChange);
		return () => {
			window.removeEventListener('scroll', handleScroll);
			mql.removeEventListener('change', handleMotionChange);
		};
	});
</script>

<div
	class="fixed bottom-5 right-5 z-50 flex items-center gap-2 transition-opacity duration-500"
	style="opacity: {opacity}"
	aria-hidden="true"
>
	<span
		class="text-xs italic"
		style="font-family: 'Cormorant Garamond', serif; color: rgba(160, 140, 100, 0.35);"
	>Scroll to explore</span>
	<div
		class="flex h-8 w-8 items-center justify-center rounded-sm backdrop-blur-xl"
		style="border: 1px solid rgba(160, 130, 70, 0.15); background: rgba(20, 16, 10, 0.5);"
	>
		<svg
			class="h-3.5 w-3.5 {animate ? 'bounce-arrow' : ''}"
			style="color: rgba(180, 150, 100, 0.4);"
			fill="none"
			viewBox="0 0 24 24"
			stroke="currentColor"
			stroke-width="2"
		>
			<path stroke-linecap="round" stroke-linejoin="round" d="M19 9l-7 7-7-7" />
		</svg>
	</div>
</div>

<style>
	@keyframes bounce-down {
		0%, 100% {
			transform: translateY(0);
		}
		50% {
			transform: translateY(3px);
		}
	}

	.bounce-arrow {
		animation: bounce-down 2s ease-in-out infinite;
	}

	@media (prefers-reduced-motion: reduce) {
		.bounce-arrow {
			animation: none;
		}
	}
</style>
