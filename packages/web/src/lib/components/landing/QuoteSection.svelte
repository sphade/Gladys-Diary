<script lang="ts">
	import VictorianOrnament from './VictorianOrnament.svelte';

	let visible = $state(false);

	$effect(() => {
		const observer = new IntersectionObserver(
			(entries) => {
				if (entries[0].isIntersecting) visible = true;
			},
			{ threshold: 0.2 }
		);
		const el = document.querySelector('.quote-section');
		if (el) observer.observe(el);
		return () => observer.disconnect();
	});
</script>

<div class="quote-section relative py-24 text-center" class:quote-visible={visible}>
	<VictorianOrnament class="mb-8" />

	<!-- Newspaper-style quote box -->
	<div class="mx-auto max-w-2xl px-8">
		<div
			class="relative px-8 py-10"
			style="border-top: 2px solid rgba(160, 130, 70, 0.15); border-bottom: 2px solid rgba(160, 130, 70, 0.15);"
		>
			<!-- Large decorative quotation mark -->
			<span
				class="absolute -top-6 left-4 text-6xl leading-none"
				style="font-family: 'Playfair Display', serif; color: rgba(160, 130, 70, 0.12);"
				aria-hidden="true"
			>&ldquo;</span>

			<blockquote>
				<p
					class="text-2xl leading-relaxed md:text-3xl"
					style="font-family: 'Cormorant Garamond', serif; color: rgba(200, 170, 110, 0.6); font-style: italic;"
				>
					I never travel without my diary. One should always have something sensational to read in the train.
				</p>
			</blockquote>

			<span
				class="absolute -bottom-6 right-4 text-6xl leading-none"
				style="font-family: 'Playfair Display', serif; color: rgba(160, 130, 70, 0.12);"
				aria-hidden="true"
			>&rdquo;</span>
		</div>

		<footer class="mt-6">
			<cite
				class="text-sm not-italic tracking-wide"
				style="font-family: 'IM Fell DW Pica SC', serif; color: rgba(160, 140, 100, 0.35);"
			>
				Oscar Wilde
			</cite>
			<p
				class="mt-1 text-xs italic"
				style="font-family: 'Cormorant Garamond', serif; color: rgba(160, 140, 100, 0.2);"
			>
				The Importance of Being Earnest, 1895
			</p>
		</footer>

		<!-- Handwritten annotation -->
		<p
			class="mt-6 text-sm"
			style="font-family: 'Dancing Script', cursive; color: rgba(190, 160, 100, 0.45); transform: rotate(-2deg);"
			aria-hidden="true"
		>
			^ couldn't agree more
		</p>
	</div>

	<VictorianOrnament class="mt-8" />
</div>

<style>
	@keyframes quote-fade {
		from {
			opacity: 0;
			transform: scale(0.97);
		}
		to {
			opacity: 1;
			transform: scale(1);
		}
	}

	.quote-visible {
		animation: quote-fade 1.2s cubic-bezier(0.16, 1, 0.3, 1) both;
	}

	@media (prefers-reduced-motion: reduce) {
		.quote-visible {
			animation: none;
			opacity: 1;
		}
	}
</style>
