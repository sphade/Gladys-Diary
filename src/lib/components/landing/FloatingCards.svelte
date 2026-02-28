<script lang="ts">
	import { FLOATING_CARDS } from './data';
	import { getVisibleCards, shouldAnimate } from './utils';

	let viewportWidth = $state(1024);
	let prefersReducedMotion = $state(false);

	let visibleCards = $derived(getVisibleCards(FLOATING_CARDS, viewportWidth));
	let animate = $derived(shouldAnimate(prefersReducedMotion));

	const sizeClasses: Record<'sm' | 'md' | 'lg', string> = {
		sm: 'w-24 h-16',
		md: 'w-36 h-24',
		lg: 'w-48 h-32'
	};

	$effect(() => {
		viewportWidth = window.innerWidth;

		function handleResize(): void {
			viewportWidth = window.innerWidth;
		}

		window.addEventListener('resize', handleResize);
		return () => window.removeEventListener('resize', handleResize);
	});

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

<div class="pointer-events-none absolute inset-0" aria-hidden="true">
	{#each visibleCards as card, i}
		<div
			class="absolute overflow-hidden rounded-2xl border border-white/[0.08] bg-neutral-800/90 shadow-2xl shadow-black/20 backdrop-blur-sm dark:border-white/[0.06] dark:bg-neutral-800/80 dark:shadow-black/40 {sizeClasses[card.size]}"
			class:floating-card={animate}
			style="top: {card.position.top}; left: {card.position.left}; --rotation: {card.rotation}deg; transform: rotate({card.rotation}deg); z-index: {10 + i}; animation-delay: {i * 0.7}s; opacity: 0.55;"
		>
			<img
				src={card.src}
				alt={card.alt}
				loading="lazy"
				class="h-full w-full object-cover"
			/>
		</div>
	{/each}
</div>

<style>
	@keyframes float {
		0%, 100% {
			transform: translateY(0) rotate(var(--rotation));
		}
		50% {
			transform: translateY(-10px) rotate(var(--rotation));
		}
	}

	.floating-card {
		animation: float 6s ease-in-out infinite;
	}

	@media (prefers-reduced-motion: reduce) {
		.floating-card {
			animation: none;
		}
	}
</style>
