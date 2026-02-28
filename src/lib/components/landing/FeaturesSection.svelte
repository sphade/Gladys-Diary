<script lang="ts">
	import VictorianOrnament from './VictorianOrnament.svelte';

	interface Feature {
		icon: string;
		title: string;
		description: string;
	}

	const features: Feature[] = [
		{
			icon: 'M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253',
			title: 'Daily Letters',
			description: 'Write every day. Your thoughts deserve a home that honours them, not a feed that buries them.'
		},
		{
			icon: 'M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z',
			title: 'Time Capsules',
			description: 'Seal a note to your future self. It vanishes into the fog and returns when the time is right.'
		},
		{
			icon: 'M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z',
			title: 'Community',
			description: 'Share your letters with fellow writers. Build an audience around your words, not your persona.'
		}
	];

	let visible = $state(false);

	$effect(() => {
		const observer = new IntersectionObserver(
			(entries) => {
				if (entries[0].isIntersecting) visible = true;
			},
			{ threshold: 0.1 }
		);
		const el = document.querySelector('.features-section');
		if (el) observer.observe(el);
		return () => observer.disconnect();
	});
</script>

<div id="features" class="features-section relative mx-auto max-w-5xl px-6 py-20">
	<div class="mb-16 text-center">
		<p
			class="mb-3 text-xs tracking-[0.3em] uppercase"
			style="font-family: 'IM Fell DW Pica SC', serif; color: rgba(180, 150, 100, 0.4);"
		>
			Provisions for the Writer
		</p>
		<h2
			class="text-3xl md:text-4xl"
			style="font-family: 'Playfair Display', serif; background: linear-gradient(to bottom, rgba(220, 190, 130, 0.9), rgba(160, 130, 70, 0.5)); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text;"
		>
			Everything You Need, Nothing You Don't
		</h2>
		<VictorianOrnament class="mt-4" width="160" />
	</div>

	<div class="grid gap-8 md:grid-cols-3">
		{#each features as feature, i}
			<div
				class="group rounded-sm p-6 transition-all duration-500"
				class:feature-visible={visible}
				style="
					border: 1px solid rgba(160, 130, 70, 0.08);
					background: rgba(20, 16, 10, 0.4);
					animation-delay: {i * 0.15}s;
				"
			>
				<div
					class="mb-4 flex h-10 w-10 items-center justify-center rounded-sm transition-all duration-500 group-hover:shadow-lg"
					style="background: rgba(160, 120, 50, 0.1); border: 1px solid rgba(160, 130, 70, 0.1);"
				>
					<svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5" style="color: rgba(200, 160, 80, 0.6);">
						<path stroke-linecap="round" stroke-linejoin="round" d={feature.icon} />
					</svg>
				</div>
				<h3
					class="mb-2 text-lg"
					style="font-family: 'Playfair Display', serif; color: rgba(220, 190, 130, 0.8);"
				>{feature.title}</h3>
				<p
					class="text-sm leading-relaxed"
					style="font-family: 'Cormorant Garamond', serif; color: rgba(180, 160, 120, 0.45);"
				>{feature.description}</p>
			</div>
		{/each}
	</div>
</div>

<style>
	@keyframes feature-rise {
		from {
			opacity: 0;
			transform: translateY(20px);
		}
		to {
			opacity: 1;
			transform: translateY(0);
		}
	}

	.feature-visible {
		animation: feature-rise 0.8s cubic-bezier(0.16, 1, 0.3, 1) both;
	}

	@media (prefers-reduced-motion: reduce) {
		.feature-visible {
			animation: none;
			opacity: 1;
		}
	}
</style>
