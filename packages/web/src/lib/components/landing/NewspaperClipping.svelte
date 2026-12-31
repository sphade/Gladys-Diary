<script lang="ts">
	let visible = $state(false);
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
		const observer = new IntersectionObserver(
			(entries) => {
				if (entries[0].isIntersecting) visible = true;
			},
			{ threshold: 0.15 }
		);
		const el = document.querySelector('.newspaper-section');
		if (el) observer.observe(el);
		return () => observer.disconnect();
	});
</script>

<div class="newspaper-section relative mx-auto max-w-4xl px-6 py-16">
	<!-- Newspaper masthead -->
	<div class="mb-10 text-center" class:clip-visible={visible && !prefersReducedMotion}>
		<div class="mx-auto mb-3 h-px w-full max-w-2xl" style="background: linear-gradient(to right, transparent, rgba(160, 130, 70, 0.3), transparent);"></div>
		<h2
			class="text-4xl tracking-wide md:text-5xl"
			style="font-family: 'Libre Baskerville', serif; color: rgba(220, 190, 130, 0.85); letter-spacing: 0.08em;"
		>
			THE GLADYS GAZETTE
		</h2>
		<div class="mx-auto mt-1 flex items-center justify-center gap-3">
			<div class="h-px flex-1 max-w-24" style="background: rgba(160, 130, 70, 0.2);"></div>
			<p
				class="text-[10px] tracking-[0.25em] uppercase"
				style="font-family: 'IM Fell DW Pica SC', serif; color: rgba(160, 140, 100, 0.35);"
			>
				London &bull; Est. 2025 &bull; For Writers of Distinction
			</p>
			<div class="h-px flex-1 max-w-24" style="background: rgba(160, 130, 70, 0.2);"></div>
		</div>
		<div class="mx-auto mt-3 h-[2px] w-full max-w-2xl" style="background: linear-gradient(to right, transparent, rgba(160, 130, 70, 0.3), transparent);"></div>
		<div class="mx-auto mt-0.5 h-px w-full max-w-2xl" style="background: linear-gradient(to right, transparent, rgba(160, 130, 70, 0.15), transparent);"></div>
	</div>

	<!-- Newspaper columns -->
	<div
		class="grid gap-6 md:grid-cols-3"
		class:columns-visible={visible && !prefersReducedMotion}
	>
		<!-- Column 1: Main story -->
		<div class="md:col-span-2 md:border-r md:pr-6" style="border-color: rgba(160, 130, 70, 0.1);">
			<h3
				class="mb-3 text-2xl leading-tight"
				style="font-family: 'Playfair Display', serif; color: rgba(220, 190, 130, 0.8);"
			>
				A New Sanctuary for the Written Word Opens Its Doors
			</h3>
			<div class="mb-3 h-px w-16" style="background: rgba(160, 130, 70, 0.2);"></div>
			<div class="columns-2 gap-4 text-sm leading-relaxed" style="font-family: 'Cormorant Garamond', serif; color: rgba(180, 160, 120, 0.45); column-rule: 1px solid rgba(160, 130, 70, 0.08);">
				<p class="mb-3">
					In an age of fleeting digital missives and ephemeral correspondence, a most remarkable establishment has appeared upon the literary scene. Gladys Diary, as it is known to its growing circle of devoted patrons, offers what so many modern contrivances have failed to provide: a place of quiet contemplation for the written word.
				</p>
				<p class="mb-3">
					The premise is disarmingly simple. Each day, one sits down and writes. Not for an audience, not for applause, but for the singular pleasure of committing thought to page. The entries, called "letters" in the parlance of the house, become a chronicle of one's inner life.
				</p>
				<p>
					"We believe your writing is sacred," remarked the founders, with a conviction that would not be out of place in the reading rooms of the British Museum. "What you type is what stays. No corrections imposed, no suggestions offered."
				</p>
			</div>
		</div>

		<!-- Column 2: Side stories -->
		<div class="space-y-5">
			<div>
				<h4
					class="mb-2 text-sm font-bold uppercase tracking-wider"
					style="font-family: 'Libre Baskerville', serif; color: rgba(200, 170, 110, 0.6); font-size: 11px;"
				>
					Time Capsule Dispatches
				</h4>
				<div class="mb-2 h-px" style="background: rgba(160, 130, 70, 0.12);"></div>
				<p
					class="text-sm leading-relaxed"
					style="font-family: 'Cormorant Garamond', serif; color: rgba(180, 160, 120, 0.4);"
				>
					A most ingenious feature permits the writer to seal a note to one's future self. The missive vanishes, as if swallowed by the Thames fog, only to resurface at the appointed hour, delivered faithfully to one's post.
				</p>
			</div>

			<div>
				<h4
					class="mb-2 text-sm font-bold uppercase tracking-wider"
					style="font-family: 'Libre Baskerville', serif; color: rgba(200, 170, 110, 0.6); font-size: 11px;"
				>
					Community of Letters
				</h4>
				<div class="mb-2 h-px" style="background: rgba(160, 130, 70, 0.12);"></div>
				<p
					class="text-sm leading-relaxed"
					style="font-family: 'Cormorant Garamond', serif; color: rgba(180, 160, 120, 0.4);"
				>
					For those inclined to share their prose with kindred spirits, special folders exist wherein all compositions are published to the community — a literary salon for the modern age.
				</p>
			</div>

			<!-- Wax seal decoration -->
			<div class="flex justify-center pt-2" aria-hidden="true">
				<div class="wax-seal relative flex h-14 w-14 items-center justify-center rounded-full" style="background: radial-gradient(circle at 35% 35%, rgba(180, 60, 40, 0.5), rgba(140, 30, 20, 0.6) 50%, rgba(100, 20, 15, 0.5)); box-shadow: inset 0 2px 4px rgba(255, 200, 150, 0.15), 0 2px 8px rgba(0, 0, 0, 0.4);">
					<span
						class="text-lg"
						style="font-family: 'Playfair Display', serif; color: rgba(255, 220, 180, 0.5);"
					>G</span>
					<!-- Seal texture ring -->
					<div class="absolute inset-1 rounded-full" style="border: 1px solid rgba(255, 200, 150, 0.1);"></div>
					<div class="absolute inset-2.5 rounded-full" style="border: 1px solid rgba(255, 200, 150, 0.08);"></div>
				</div>
			</div>
		</div>
	</div>

	<!-- Bottom rule -->
	<div class="mt-8 h-[2px] w-full" style="background: linear-gradient(to right, transparent, rgba(160, 130, 70, 0.2), transparent);"></div>
</div>

<style>
	@keyframes clip-fade {
		from { opacity: 0; transform: translateY(15px); }
		to { opacity: 1; transform: translateY(0); }
	}

	@keyframes columns-stagger {
		from { opacity: 0; transform: translateY(20px); }
		to { opacity: 1; transform: translateY(0); }
	}

	.clip-visible {
		animation: clip-fade 0.8s cubic-bezier(0.16, 1, 0.3, 1) both;
	}

	.columns-visible {
		animation: columns-stagger 0.9s cubic-bezier(0.16, 1, 0.3, 1) 0.2s both;
	}

	@media (prefers-reduced-motion: reduce) {
		.clip-visible, .columns-visible {
			animation: none;
			opacity: 1;
		}
	}
</style>
