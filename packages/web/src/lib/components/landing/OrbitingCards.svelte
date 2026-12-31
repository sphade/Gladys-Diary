<script lang="ts">
	import { VORTEX_CARDS } from './data';

	interface CardState {
		x: number;
		y: number;
		scale: number;
		opacity: number;
		rotation: number;
		zIndex: number;
		blur: number;
	}

	let viewportWidth = $state(1024);
	let viewportHeight = $state(768);
	let prefersReducedMotion = $state(false);

	let baseRx = $derived(viewportWidth * 0.42);
	let baseRy = $derived(viewportHeight * 0.42);
	let visibleCount = $derived(viewportWidth < 640 ? 18 : viewportWidth < 1024 ? 32 : VORTEX_CARDS.length);

	let cardStates = $state<CardState[]>(
		VORTEX_CARDS.map(() => ({ x: 0, y: 0, scale: 0.3, opacity: 0, rotation: 0, zIndex: 0, blur: 0 }))
	);

	$effect(() => {
		viewportWidth = window.innerWidth;
		viewportHeight = window.innerHeight;
		function handleResize(): void {
			viewportWidth = window.innerWidth;
			viewportHeight = window.innerHeight;
		}
		window.addEventListener('resize', handleResize);
		return () => window.removeEventListener('resize', handleResize);
	});

	$effect(() => {
		const mql = window.matchMedia('(prefers-reduced-motion: reduce)');
		prefersReducedMotion = mql.matches;
		function handleChange(e: MediaQueryListEvent): void { prefersReducedMotion = e.matches; }
		mql.addEventListener('change', handleChange);
		return () => mql.removeEventListener('change', handleChange);
	});

	$effect(() => {
		const angles = VORTEX_CARDS.map((c) => c.angle);
		let animId: number;
		let lastTime = 0;

		if (prefersReducedMotion) {
			const states: CardState[] = VORTEX_CARDS.map((card) => {
				const rx = baseRx * card.radius;
				const ry = baseRy * card.radius;
				return {
					x: Math.cos(card.angle) * rx,
					y: Math.sin(card.angle) * ry,
					scale: card.scale,
					opacity: card.opacity * 0.5,
					rotation: 0,
					zIndex: Math.round(card.radius * 10),
					blur: card.radius < 0.4 ? 2 : 0
				};
			});
			cardStates = states;
			return;
		}

		function tick(time: number): void {
			if (lastTime === 0) lastTime = time;
			const dt = Math.min(time - lastTime, 50);
			lastTime = time;
			const t = time * 0.001;

			const states: CardState[] = [];
			for (let i = 0; i < VORTEX_CARDS.length; i++) {
				const card = VORTEX_CARDS[i];

				const ringIdx = card.radius > 1.4 ? 0 : card.radius > 1.15 ? 1 : card.radius > 0.9 ? 2 : card.radius > 0.65 ? 3 : card.radius > 0.4 ? 4 : 5;
				const dir = ringIdx % 2 === 0 ? 1 : -1;

				angles[i] += 0.00015 * card.speed * dir * dt;

				const breathe = 1 + Math.sin(t * 0.25 + i * 0.5) * 0.04;
				const rx = baseRx * card.radius * breathe;
				const ry = baseRy * card.radius * breathe;

				const x = Math.cos(angles[i]) * rx;
				const y = Math.sin(angles[i]) * ry;

				const depthRaw = (Math.sin(angles[i]) + 1) / 2;
				const dynamicScale = card.scale * (0.6 + depthRaw * 0.4);
				const dynamicOpacity = card.opacity * (0.2 + depthRaw * 0.6);
				const tilt = Math.cos(angles[i]) * 8 * dir;
				const blur = depthRaw < 0.2 ? 3 : depthRaw < 0.35 ? 1.5 : 0;

				states.push({
					x, y,
					scale: dynamicScale,
					opacity: dynamicOpacity,
					rotation: tilt,
					zIndex: Math.round((depthRaw * 0.6 + card.radius * 0.4) * 30),
					blur
				});
			}
			cardStates = states;
			animId = requestAnimationFrame(tick);
		}

		animId = requestAnimationFrame(tick);
		return () => cancelAnimationFrame(animId);
	});
</script>

<div class="pointer-events-none absolute inset-0 z-10 overflow-hidden" aria-hidden="true">
	{#each VORTEX_CARDS.slice(0, visibleCount) as card, i}
		{@const s = cardStates[i]}
		<div
			class="absolute left-1/2 top-1/2 will-change-transform"
			style="transform: translate(calc(-50% + {s.x}px), calc(-50% + {s.y}px)) scale({s.scale}) rotate({s.rotation}deg); opacity: {s.opacity}; z-index: {s.zIndex}; filter: blur({s.blur}px) sepia(0.4);"
		>
			<div
				class="h-24 w-36 overflow-hidden rounded-sm shadow-xl md:h-32 md:w-48"
				style="border: 1px solid rgba(160, 130, 70, 0.08); box-shadow: 0 8px 32px rgba(0, 0, 0, 0.4), 0 0 0 1px rgba(160, 130, 70, 0.05);"
			>
				<img src={card.src} alt={card.alt} loading="lazy" class="h-full w-full object-cover" style="filter: sepia(0.3) brightness(0.7);" />
			</div>
		</div>
	{/each}
</div>
