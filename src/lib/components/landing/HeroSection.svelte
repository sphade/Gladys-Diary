<script lang="ts">
	import NavBar from './NavBar.svelte';
	import HeroContent from './HeroContent.svelte';
	import OrbitingCards from './OrbitingCards.svelte';
	import FogLayer from './FogLayer.svelte';
	import LondonSkyline from './LondonSkyline.svelte';
	import InkParticles from './InkParticles.svelte';
	import QuillAnimation from './QuillAnimation.svelte';
	import ThemeToggle from './ThemeToggle.svelte';
	import ScrollIndicator from './ScrollIndicator.svelte';
	import EditorPreview from './EditorPreview.svelte';
	import FeaturesSection from './FeaturesSection.svelte';
	import NewspaperClipping from './NewspaperClipping.svelte';
	import HandwrittenLetter from './HandwrittenLetter.svelte';
	import QuoteSection from './QuoteSection.svelte';
	import CtaSection from './CtaSection.svelte';
	import VictorianOrnament from './VictorianOrnament.svelte';
</script>

<!-- Hero: full viewport, Old London atmosphere -->
<section
	class="relative h-screen w-full overflow-hidden transition-colors duration-700"
	style="background: linear-gradient(180deg, #0d0b07 0%, #14100a 40%, #1a150e 70%, #0f0c08 100%);"
>
	<!-- Parchment texture overlay -->
	<div
		class="absolute inset-0 z-0 opacity-[0.015]"
		style="background-image: url('data:image/svg+xml,%3Csvg viewBox=%220 0 256 256%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cfilter id=%22n%22%3E%3CfeTurbulence type=%22fractalNoise%22 baseFrequency=%220.65%22 numOctaves=%224%22 stitchTiles=%22stitch%22/%3E%3C/filter%3E%3Crect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23n)%22/%3E%3C/svg%3E'); background-repeat: repeat; background-size: 256px 256px;"
		aria-hidden="true"
	></div>

	<!-- Warm central gaslight glow -->
	<div
		class="absolute top-[40%] left-1/2 z-0 h-[600px] w-[800px] -translate-x-1/2 -translate-y-1/2 rounded-full blur-[120px]"
		style="background: radial-gradient(ellipse, rgba(180, 130, 50, 0.12) 0%, rgba(140, 90, 30, 0.06) 40%, transparent 70%);"
		aria-hidden="true"
	></div>

	<!-- Outer vignette for depth -->
	<div
		class="absolute inset-0 z-[1]"
		style="background: radial-gradient(ellipse at center, transparent 20%, rgba(10, 8, 5, 0.6) 100%);"
		aria-hidden="true"
	></div>

	<!-- Atmospheric layers -->
	<InkParticles />
	<FogLayer />
	<LondonSkyline />
	<QuillAnimation />

	<NavBar />

	<!-- Orbiting cards layer -->
	<OrbitingCards />

	<!-- Centered hero text -->
	<div class="relative z-20 flex h-full items-center justify-center">
		<HeroContent />
	</div>

	<ThemeToggle />
	<ScrollIndicator />
</section>

<!-- Editor preview section -->
<section
	class="relative w-full overflow-hidden py-20 md:py-32"
	style="background: linear-gradient(180deg, #0f0c08 0%, #14100a 50%, #0f0c08 100%);"
>
	<!-- Continuation glow -->
	<div
		class="absolute top-0 left-1/2 z-0 h-[400px] w-[600px] -translate-x-1/2 -translate-y-1/2 rounded-full blur-[120px]"
		style="background: radial-gradient(ellipse, rgba(160, 120, 50, 0.06) 0%, transparent 70%);"
		aria-hidden="true"
	></div>

	<div class="relative z-10">
		<EditorPreview />
	</div>
</section>

<!-- Features section -->
<section
	class="relative w-full overflow-hidden"
	style="background: linear-gradient(180deg, #0f0c08 0%, #12100b 50%, #0f0c08 100%);"
>
	<FeaturesSection />
</section>

<!-- Newspaper broadsheet section -->
<section
	class="relative w-full overflow-hidden"
	style="background: linear-gradient(180deg, #0f0c08 0%, #14110b 50%, #0f0c08 100%);"
>
	<NewspaperClipping />
</section>

<!-- Handwritten letter section -->
<section
	class="relative w-full overflow-hidden"
	style="background: linear-gradient(180deg, #0f0c08 0%, #12100b 50%, #0f0c08 100%);"
>
	<HandwrittenLetter />
</section>

<!-- Quote section -->
<section class="relative w-full overflow-hidden" style="background: #0f0c08;">
	<QuoteSection />
</section>

<!-- CTA section -->
<section
	class="relative w-full overflow-hidden"
	style="background: linear-gradient(180deg, #0f0c08 0%, #14100a 50%, #0d0b07 100%);"
>
	<CtaSection />
</section>

<!-- Footer -->
<footer class="relative w-full overflow-hidden py-12" style="background: #0a0806;">
	<VictorianOrnament class="mb-8" />
	<div class="mx-auto max-w-5xl px-6">
		<div class="flex flex-col items-center justify-between gap-6 sm:flex-row">
			<div class="flex items-center gap-2">
				<svg
					class="h-4 w-4"
					viewBox="0 0 16 16"
					fill="currentColor"
					style="color: rgba(200, 160, 80, 0.4);"
				>
					<path
						d="M13.5 1C11 1 8.5 3 7 5.5L5.5 8.5C5 9.5 4 10.5 3 11L1.5 11.5C1.2 11.6 1 11.9 1 12.2V14.5C1 14.8 1.3 15 1.6 14.9L4 14C5 13.5 6 12.5 6.5 11.5L9.5 5.5C11 3 13 1.5 14.5 1.5C14.8 1.5 15 1.3 15 1C15 0.7 14.3 1 13.5 1Z"
					/>
				</svg>
				<span
					class="text-sm tracking-tight"
					style="font-family: 'Playfair Display', serif; color: rgba(180, 150, 100, 0.4);"
					>Gladys Diary</span
				>
			</div>
			<div class="flex items-center gap-4">
				<a
					href="/terms"
					class="text-xs transition-colors hover:text-amber-200/60"
					style="font-family: 'Cormorant Garamond', serif; color: rgba(160, 140, 100, 0.25);"
				>
					Terms & Conditions
				</a>
				<p
					class="text-xs"
					style="font-family: 'Cormorant Garamond', serif; color: rgba(160, 140, 100, 0.25);"
				>
					&copy; {new Date().getFullYear()} Gladys Diary. All rights reserved.
				</p>
			</div>
		</div>
	</div>
</footer>
