<script lang="ts">
	import { shouldAnimate } from './utils';

	let visible = $state(false);
	let prefersReducedMotion = $state(false);
	let animate = $derived(shouldAnimate(prefersReducedMotion));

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
		const observer = new IntersectionObserver(
			(entries) => {
				if (entries[0].isIntersecting) visible = true;
			},
			{ threshold: 0.2 }
		);
		const el = document.querySelector('.letter-section');
		if (el) observer.observe(el);
		return () => observer.disconnect();
	});
</script>

<div class="letter-section relative mx-auto max-w-2xl px-6 py-16">
	<div
		class="relative overflow-hidden rounded-sm p-8 sm:p-12"
		class:letter-visible={visible && animate}
		style="
			background: linear-gradient(145deg, rgba(45, 38, 25, 0.6), rgba(35, 28, 18, 0.8));
			border: 1px solid rgba(160, 130, 70, 0.12);
			box-shadow: 0 20px 60px rgba(0, 0, 0, 0.4), inset 0 1px 0 rgba(160, 130, 70, 0.06);
		"
	>
		<!-- Aged paper texture -->
		<div
			class="absolute inset-0 opacity-[0.03]"
			style="background-image: url('data:image/svg+xml,%3Csvg viewBox=%220 0 200 200%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cfilter id=%22n%22%3E%3CfeTurbulence type=%22fractalNoise%22 baseFrequency=%220.8%22 numOctaves=%223%22 stitchTiles=%22stitch%22/%3E%3C/filter%3E%3Crect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23n)%22/%3E%3C/svg%3E'); background-size: 200px;"
			aria-hidden="true"
		></div>

		<!-- Faint ruled lines -->
		<div class="absolute inset-x-8 top-8 bottom-8 sm:inset-x-12 sm:top-12 sm:bottom-12" aria-hidden="true">
			{#each Array(12) as _, i}
				<div
					class="absolute left-0 right-0 h-px"
					style="top: {(i + 1) * 7.7}%; background: rgba(160, 130, 70, 0.04);"
				></div>
			{/each}
			<!-- Red margin line -->
			<div
				class="absolute top-0 bottom-0 w-px"
				style="left: 8%; background: rgba(180, 60, 50, 0.06);"
			></div>
		</div>

		<!-- Letter content -->
		<div class="relative z-10">
			<!-- Date -->
			<p
				class="mb-6 text-right text-sm"
				style="font-family: 'Dancing Script', cursive; color: rgba(160, 130, 80, 0.45);"
			>
				23rd February, 2026
			</p>

			<!-- Salutation -->
			<p
				class="mb-4 text-lg"
				style="font-family: 'Dancing Script', cursive; color: rgba(190, 160, 100, 0.6);"
			>
				My Dearest Future Self,
			</p>

			<!-- Body -->
			<div class="space-y-3" style="font-family: 'Dancing Script', cursive; color: rgba(170, 145, 95, 0.5); font-size: 15px; line-height: 1.8;">
				<p>
					I write to you from a quiet evening in London, the kind where the fog sits low upon the rooftops and the world feels smaller, gentler, more forgiving.
				</p>
				<p>
					I have begun keeping this diary not because I have anything remarkable to say, but because I believe the unremarkable days are the ones most worth remembering. The cup of tea at half four. The way the light caught the rain on the window. The sentence I almost wrote but didn't.
				</p>
				<p>
					I wonder if you'll read this and smile, or if you'll have forgotten this evening entirely. Either way, I wanted you to know: we were here, and we were writing, and that was enough.
				</p>
			</div>

			<!-- Closing -->
			<div class="mt-6" style="font-family: 'Dancing Script', cursive; color: rgba(170, 145, 95, 0.5);">
				<p class="text-base">With warmth and ink-stained fingers,</p>
				<p class="mt-2 text-xl" style="color: rgba(190, 160, 100, 0.6);">
					— You
				</p>
			</div>

			<!-- Wax seal in corner -->
			<div class="absolute -bottom-2 -right-2 sm:bottom-2 sm:right-2" aria-hidden="true">
				<div
					class="flex h-12 w-12 items-center justify-center rounded-full"
					style="background: radial-gradient(circle at 35% 35%, rgba(180, 60, 40, 0.4), rgba(140, 30, 20, 0.5) 50%, rgba(100, 20, 15, 0.4)); box-shadow: inset 0 2px 4px rgba(255, 200, 150, 0.1), 0 2px 8px rgba(0, 0, 0, 0.3);"
				>
					<span style="font-family: 'Playfair Display', serif; color: rgba(255, 220, 180, 0.35); font-size: 14px;">G</span>
					<div class="absolute inset-1 rounded-full" style="border: 1px solid rgba(255, 200, 150, 0.08);"></div>
				</div>
			</div>
		</div>
	</div>

	<!-- Caption below letter -->
	<p
		class="mt-4 text-center text-xs italic"
		style="font-family: 'Cormorant Garamond', serif; color: rgba(180, 155, 110, 0.5);"
	>
		A time capsule letter — sealed today, delivered tomorrow
	</p>
</div>

<style>
	@keyframes letter-unfold {
		from {
			opacity: 0;
			transform: perspective(800px) rotateX(8deg) translateY(30px) scale(0.96);
		}
		to {
			opacity: 1;
			transform: perspective(800px) rotateX(0deg) translateY(0) scale(1);
		}
	}

	.letter-visible {
		animation: letter-unfold 1s cubic-bezier(0.16, 1, 0.3, 1) both;
	}

	@media (prefers-reduced-motion: reduce) {
		.letter-visible {
			animation: none;
			opacity: 1;
		}
	}
</style>
