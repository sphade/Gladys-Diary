<script lang="ts">
	import CyclingWord from './CyclingWord.svelte';
	import VictorianOrnament from './VictorianOrnament.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import { CYCLING_WORDS } from './data';
	import { shouldAnimate } from './utils';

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
</script>

<div class="hero-content relative px-6 text-center" class:animate-in={animate}>
	<!-- Warm gaslight glow behind text -->
	<div
		class="absolute top-1/2 left-1/2 h-56 w-[500px] -translate-x-1/2 -translate-y-1/2 rounded-full blur-[100px]"
		style="background: radial-gradient(ellipse, rgba(180, 130, 60, 0.12) 0%, transparent 70%);"
		aria-hidden="true"
	></div>

	<!-- Decorative top ornament -->
	<VictorianOrnament class="mb-6" />

	<!-- Newspaper-style dateline -->
	<div class="relative mb-5">
		<div
			class="mx-auto mb-2 h-px w-64"
			style="background: linear-gradient(to right, transparent, rgba(160, 130, 70, 0.25), transparent);"
		></div>
		<p
			class="text-[10px] tracking-[0.35em] uppercase"
			style="font-family: 'Libre Baskerville', serif; color: rgba(180, 150, 100, 0.4);"
		>
			London &bull; Est. MMXXV &bull; A Writer's Sanctuary
		</p>
		<div
			class="mx-auto mt-2 h-px w-64"
			style="background: linear-gradient(to right, transparent, rgba(160, 130, 70, 0.25), transparent);"
		></div>
	</div>

	<h1
		class="relative text-6xl leading-[0.92] tracking-tight md:text-[8rem] lg:text-[10rem]"
		style="font-family: 'Playfair Display', serif;"
	>
		<span
			class="bg-gradient-to-b from-amber-100 via-amber-200/90 to-amber-800/50 bg-clip-text text-transparent dark:from-amber-50 dark:via-amber-100/80 dark:to-amber-700/40"
		>
			Gladys
		</span>
		<br />
		<span
			class="text-[0.55em] tracking-wide"
			style="font-family: 'Dancing Script', cursive; background: linear-gradient(to bottom, rgba(200, 170, 110, 0.9), rgba(160, 120, 60, 0.5)); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text;"
		>
			Diary
		</span>
	</h1>

	<!-- Ornament below title -->
	<VictorianOrnament class="mt-5 mb-6" width="200" />

	<!-- Handwritten margin note -->
	<div class="absolute top-8 -right-16 hidden rotate-[-4deg] lg:block" aria-hidden="true">
		<p
			class="text-sm"
			style="font-family: 'Dancing Script', cursive; color: rgba(190, 160, 100, 0.45);"
		>
			your words,<br />your story &hearts;
		</p>
	</div>

	<p
		class="relative mt-2 flex items-center justify-center gap-2 text-base md:text-lg"
		style="font-family: 'Cormorant Garamond', serif; color: rgba(180, 160, 120, 0.7);"
	>
		A writing space for your <CyclingWord words={CYCLING_WORDS} />
	</p>

	<!-- CTA -->
	<div class="relative mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row sm:gap-4">
		<Button href="/signup" variant="brown">Begin Writing</Button>
		<a
			href="#features"
			class="inline-flex items-center justify-center px-8 py-3.5 text-sm tracking-wide transition-colors duration-300 hover:text-amber-200/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500"
			style="font-family: 'Cormorant Garamond', serif; color: rgba(180, 160, 120, 0.5);"
		>
			Discover more
		</a>
	</div>
</div>

<style>
	@keyframes fade-up {
		from {
			opacity: 0;
			transform: translateY(40px) scale(0.96);
		}
		to {
			opacity: 1;
			transform: translateY(0) scale(1);
		}
	}

	.animate-in {
		animation: fade-up 1.2s cubic-bezier(0.16, 1, 0.3, 1) both;
		animation-delay: 0.3s;
	}

	@media (prefers-reduced-motion: reduce) {
		.animate-in {
			animation: none;
			opacity: 1;
		}
	}
</style>
