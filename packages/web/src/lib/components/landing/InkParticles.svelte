<script lang="ts">
	import { shouldAnimate } from './utils';

	interface InkMote {
		id: number;
		x: number;
		y: number;
		size: number;
		opacity: number;
		delay: number;
		duration: number;
	}

	let prefersReducedMotion = $state(false);
	let animate = $derived(shouldAnimate(prefersReducedMotion));

	const motes: InkMote[] = Array.from({ length: 30 }, (_, i) => ({
		id: i,
		x: Math.random() * 100,
		y: Math.random() * 100,
		size: 1 + Math.random() * 3,
		opacity: 0.05 + Math.random() * 0.15,
		delay: Math.random() * 8,
		duration: 6 + Math.random() * 10
	}));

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

<div class="pointer-events-none absolute inset-0 z-[1] overflow-hidden" aria-hidden="true">
	{#each motes as mote (mote.id)}
		<div
			class="absolute rounded-full"
			class:ink-float={animate}
			style="
				left: {mote.x}%;
				top: {mote.y}%;
				width: {mote.size}px;
				height: {mote.size}px;
				opacity: {mote.opacity};
				background: rgba(180, 150, 90, 0.6);
				box-shadow: 0 0 {mote.size * 2}px rgba(180, 150, 90, 0.2);
				animation-delay: {mote.delay}s;
				animation-duration: {mote.duration}s;
			"
		></div>
	{/each}
</div>

<style>
	@keyframes ink-float {
		0%,
		100% {
			transform: translateY(0) translateX(0);
			opacity: var(--mote-opacity, 0.1);
		}
		25% {
			transform: translateY(-15px) translateX(5px);
			opacity: calc(var(--mote-opacity, 0.1) * 1.5);
		}
		50% {
			transform: translateY(-8px) translateX(-3px);
			opacity: var(--mote-opacity, 0.1);
		}
		75% {
			transform: translateY(-20px) translateX(8px);
			opacity: calc(var(--mote-opacity, 0.1) * 0.7);
		}
	}

	.ink-float {
		animation: ink-float ease-in-out infinite;
	}

	@media (prefers-reduced-motion: reduce) {
		.ink-float {
			animation: none;
		}
	}
</style>
