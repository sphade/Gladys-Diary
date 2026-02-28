<script lang="ts">
	import VictorianOrnament from './VictorianOrnament.svelte';
	import Button from '$lib/components/ui/Button.svelte';

	let visible = $state(false);

	$effect(() => {
		const observer = new IntersectionObserver(
			(entries) => {
				if (entries[0].isIntersecting) visible = true;
			},
			{ threshold: 0.2 }
		);
		const el = document.querySelector('.cta-section');
		if (el) observer.observe(el);
		return () => observer.disconnect();
	});
</script>

<div class="cta-section relative py-24 text-center" class:cta-visible={visible}>
	<div class="mx-auto max-w-xl px-6">
		<p
			class="mb-3 text-xs tracking-[0.3em] uppercase"
			style="font-family: 'IM Fell DW Pica SC', serif; color: rgba(180, 150, 100, 0.35);"
		>
			Your Story Awaits
		</p>
		<h2
			class="mb-4 text-3xl md:text-4xl"
			style="font-family: 'Playfair Display', serif; background: linear-gradient(to bottom, rgba(220, 190, 130, 0.9), rgba(160, 130, 70, 0.5)); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text;"
		>
			Begin Your Chronicle
		</h2>
		<VictorianOrnament class="mb-6" width="140" />
		<p
			class="mb-10 text-base leading-relaxed"
			style="font-family: 'Cormorant Garamond', serif; color: rgba(180, 160, 120, 0.45);"
		>
			Join a community of writers who believe that every day deserves to be remembered. No cost to start. No strings attached.
		</p>

		<!-- Handwritten P.S. -->
		<p
			class="mb-8 text-sm italic"
			style="font-family: 'Dancing Script', cursive; color: rgba(190, 160, 100, 0.5); transform: rotate(-1deg);"
		>
			P.S. — Your first letter is waiting to be written.
		</p>
		<Button href="/signup" variant="gold" class="px-10 py-4">Start Writing Free</Button>
	</div>
</div>

<style>
	@keyframes cta-rise {
		from {
			opacity: 0;
			transform: translateY(20px);
		}
		to {
			opacity: 1;
			transform: translateY(0);
		}
	}

	.cta-visible {
		animation: cta-rise 1s cubic-bezier(0.16, 1, 0.3, 1) both;
	}

	@media (prefers-reduced-motion: reduce) {
		.cta-visible {
			animation: none;
			opacity: 1;
		}
	}
</style>
