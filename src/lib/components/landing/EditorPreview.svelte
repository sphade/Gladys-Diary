<script lang="ts">
	import VictorianOrnament from './VictorianOrnament.svelte';
	import { shouldAnimate } from './utils';

	let prefersReducedMotion = $state(false);
	let animate = $derived(shouldAnimate(prefersReducedMotion));
	let visible = $state(false);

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
			{ threshold: 0.15 }
		);
		const el = document.querySelector('.editor-preview');
		if (el) observer.observe(el);
		return () => observer.disconnect();
	});
</script>

<div
	class="editor-preview relative mx-auto w-full max-w-3xl px-6"
	class:animate-in={animate && visible}
	aria-hidden="true"
>
	<!-- Warm glow behind the editor -->
	<div
		class="absolute -inset-8 z-0 rounded-3xl blur-3xl"
		style="background: radial-gradient(ellipse, rgba(160, 120, 50, 0.08) 0%, transparent 70%);"
	></div>

	<!-- Section heading -->
	<div class="relative z-10 mb-12 text-center">
		<p
			class="mb-3 text-xs tracking-[0.3em] uppercase"
			style="font-family: 'IM Fell DW Pica SC', serif; color: rgba(180, 150, 100, 0.4);"
		>
			The Writing Chamber
		</p>
		<h2
			class="text-3xl md:text-4xl"
			style="font-family: 'Playfair Display', serif; background: linear-gradient(to bottom, rgba(220, 190, 130, 0.9), rgba(160, 130, 70, 0.5)); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text;"
		>
			Where Words Come Alive
		</h2>
		<VictorianOrnament class="mt-4" width="160" />
	</div>

	<!-- Editor window -->
	<div
		class="relative z-10 overflow-hidden rounded-sm shadow-2xl"
		style="border: 1px solid rgba(160, 130, 70, 0.15); background: rgba(18, 15, 10, 0.95); box-shadow: 0 25px 60px rgba(0, 0, 0, 0.5), 0 0 80px rgba(160, 120, 50, 0.05);"
	>
		<!-- Title bar -->
		<div class="flex items-center gap-2 px-4 py-3" style="border-bottom: 1px solid rgba(160, 130, 70, 0.1);">
			<div class="flex gap-1.5">
				<span class="h-3 w-3 rounded-full" style="background: rgba(180, 80, 60, 0.6);"></span>
				<span class="h-3 w-3 rounded-full" style="background: rgba(180, 150, 60, 0.5);"></span>
				<span class="h-3 w-3 rounded-full" style="background: rgba(80, 140, 80, 0.5);"></span>
			</div>
			<div class="flex-1 text-center">
				<span class="text-xs" style="font-family: 'Cormorant Garamond', serif; color: rgba(160, 140, 100, 0.4);">a letter to myself.md</span>
			</div>
			<div class="w-[52px]"></div>
		</div>

		<!-- Sidebar + Editor body -->
		<div class="flex">
			<!-- Sidebar -->
			<div class="hidden w-48 shrink-0 p-3 sm:block" style="border-right: 1px solid rgba(160, 130, 70, 0.08); background: rgba(15, 12, 8, 0.5);">
				<div class="mb-3 flex items-center gap-2 px-1">
					<svg class="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" style="color: rgba(160, 140, 100, 0.3);">
						<path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
					</svg>
					<span class="text-[11px]" style="font-family: 'Cormorant Garamond', serif; color: rgba(160, 140, 100, 0.25);">Search letters...</span>
				</div>
				<div class="space-y-0.5">
					<div class="rounded-sm px-2.5 py-1.5" style="background: rgba(160, 120, 50, 0.08);">
						<p class="text-[11px] font-medium" style="font-family: 'Cormorant Garamond', serif; color: rgba(220, 190, 130, 0.7);">A letter to myself</p>
						<p class="text-[10px]" style="color: rgba(160, 140, 100, 0.3);">Just now</p>
					</div>
					<div class="rounded-sm px-2.5 py-1.5">
						<p class="text-[11px]" style="font-family: 'Cormorant Garamond', serif; color: rgba(160, 140, 100, 0.4);">Morning reflections</p>
						<p class="text-[10px]" style="color: rgba(160, 140, 100, 0.25);">2h ago</p>
					</div>
					<div class="rounded-sm px-2.5 py-1.5">
						<p class="text-[11px]" style="font-family: 'Cormorant Garamond', serif; color: rgba(160, 140, 100, 0.4);">London fog</p>
						<p class="text-[10px]" style="color: rgba(160, 140, 100, 0.25);">Yesterday</p>
					</div>
					<div class="rounded-sm px-2.5 py-1.5">
						<p class="text-[11px]" style="font-family: 'Cormorant Garamond', serif; color: rgba(160, 140, 100, 0.4);">Time capsule</p>
						<p class="text-[10px]" style="color: rgba(160, 140, 100, 0.25);">3 days ago</p>
					</div>
				</div>
			</div>

			<!-- Editor content -->
			<div class="flex-1 p-6 sm:p-8">
				<div class="space-y-4 text-sm leading-relaxed" style="font-family: 'Cormorant Garamond', serif;">
					<p class="text-xl font-semibold" style="font-family: 'Playfair Display', serif; color: rgba(220, 190, 130, 0.85);">
						<span style="color: rgba(180, 140, 60, 0.5);">#</span> A letter to myself
					</p>
					<p style="color: rgba(180, 160, 120, 0.55);">
						The fog rolled in this evening, thick as velvet, swallowing the streetlamps one by one. There is something
						<span class="italic" style="color: rgba(220, 190, 130, 0.7);">profoundly honest</span>
						about writing when the world outside has gone quiet.
					</p>
					<p style="color: rgba(180, 160, 120, 0.55);">
						I find that the best thoughts arrive uninvited, like old friends who know the way to your door without needing directions.
					</p>
					<div class="rounded-sm px-4 py-3" style="border-left: 2px solid rgba(160, 120, 50, 0.3); background: rgba(160, 120, 50, 0.04);">
						<p style="color: rgba(180, 160, 120, 0.45);">
							<span style="color: rgba(160, 120, 50, 0.5);">&gt;</span>
							"I never travel without my diary. One should always have something sensational to read in the train."
						</p>
					</div>
					<p style="color: rgba(180, 160, 120, 0.55);">
						<span style="color: rgba(180, 140, 60, 0.5);">##</span> Tomorrow's promise
					</p>
					<p style="color: rgba(180, 160, 120, 0.55);">
						- Keep writing, even when the words resist<span class="typing-cursor inline-block h-4 w-0.5 translate-y-0.5" style="background: rgba(200, 160, 70, 0.6);"></span>
					</p>
				</div>
			</div>
		</div>
	</div>
</div>

<style>
	@keyframes fade-up {
		from {
			opacity: 0;
			transform: translateY(30px) scale(0.98);
		}
		to {
			opacity: 1;
			transform: translateY(0) scale(1);
		}
	}

	@keyframes blink {
		0%, 100% { opacity: 1; }
		50% { opacity: 0; }
	}

	.animate-in {
		animation: fade-up 1s ease-out both;
	}

	.typing-cursor {
		animation: blink 1.2s step-end infinite;
	}

	@media (prefers-reduced-motion: reduce) {
		.animate-in {
			animation: none;
			opacity: 1;
		}
		.typing-cursor {
			animation: none;
			opacity: 1;
		}
	}
</style>
