<script lang="ts">
	import { shouldAnimate } from './utils';

	interface FogParticle {
		id: number;
		x: number;
		y: number;
		size: number;
		opacity: number;
		speed: number;
		drift: number;
	}

	let prefersReducedMotion = $state(false);
	let animate = $derived(shouldAnimate(prefersReducedMotion));
	let particles = $state<FogParticle[]>([]);

	function createParticles(): FogParticle[] {
		const result: FogParticle[] = [];
		for (let i = 0; i < 20; i++) {
			result.push({
				id: i,
				x: Math.random() * 120 - 10,
				y: Math.random() * 100,
				size: 200 + Math.random() * 400,
				opacity: 0.03 + Math.random() * 0.06,
				speed: 0.008 + Math.random() * 0.015,
				drift: Math.random() * 0.3 - 0.15
			});
		}
		return result;
	}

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
		particles = createParticles();
		if (!animate) return;

		let animId: number;
		function tick(): void {
			particles = particles.map((p) => {
				let nx = p.x + p.speed;
				const ny = p.y + p.drift * 0.1;
				if (nx > 110) nx = -10;
				return { ...p, x: nx, y: ny };
			});
			animId = requestAnimationFrame(tick);
		}
		animId = requestAnimationFrame(tick);
		return () => cancelAnimationFrame(animId);
	});
</script>

<div class="pointer-events-none absolute inset-0 z-[2] overflow-hidden" aria-hidden="true">
	{#each particles as p (p.id)}
		<div
			class="absolute rounded-full"
			style="
				left: {p.x}%;
				top: {p.y}%;
				width: {p.size}px;
				height: {p.size}px;
				opacity: {p.opacity};
				background: radial-gradient(circle, rgba(200, 180, 150, 0.4) 0%, transparent 70%);
				filter: blur(40px);
				transform: translate(-50%, -50%);
			"
		></div>
	{/each}

	<!-- Static fog banks at bottom -->
	<div
		class="absolute bottom-0 left-0 h-[40%] w-full"
		style="background: linear-gradient(to top, rgba(20, 18, 14, 0.8) 0%, rgba(20, 18, 14, 0.3) 40%, transparent 100%);"
	></div>
	<div
		class="absolute bottom-0 left-0 hidden h-[25%] w-full dark:block"
		style="background: linear-gradient(to top, rgba(15, 12, 8, 0.9) 0%, transparent 100%);"
	></div>
</div>
