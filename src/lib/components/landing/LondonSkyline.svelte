<script lang="ts">
	let scrollY = $state(0);

	$effect(() => {
		function handleScroll(): void {
			scrollY = window.scrollY;
		}
		window.addEventListener('scroll', handleScroll, { passive: true });
		return () => window.removeEventListener('scroll', handleScroll);
	});
</script>

<div
	class="pointer-events-none absolute bottom-0 left-0 z-[3] w-full"
	style="transform: translateY({scrollY * 0.1}px);"
	aria-hidden="true"
>
	<svg viewBox="0 0 1440 220" class="h-auto w-full" preserveAspectRatio="none" fill="none">
		<!-- Big Ben / Elizabeth Tower -->
		<rect x="180" y="40" width="18" height="180" class="fill-neutral-900/90 dark:fill-[#0a0806]" />
		<rect x="175" y="30" width="28" height="15" class="fill-neutral-900/90 dark:fill-[#0a0806]" />
		<polygon points="189,0 175,30 203,30" class="fill-neutral-900/90 dark:fill-[#0a0806]" />
		<rect
			x="183"
			y="55"
			width="12"
			height="8"
			rx="2"
			class="fill-amber-900/20 dark:fill-amber-500/10"
		/>

		<!-- Parliament buildings -->
		<rect
			x="210"
			y="100"
			width="120"
			height="120"
			class="fill-neutral-900/85 dark:fill-[#0c0a07]"
		/>
		<rect x="215" y="90" width="15" height="130" class="fill-neutral-900/90 dark:fill-[#0a0806]" />
		<rect x="250" y="85" width="12" height="135" class="fill-neutral-900/90 dark:fill-[#0a0806]" />
		<rect x="290" y="80" width="15" height="140" class="fill-neutral-900/90 dark:fill-[#0a0806]" />
		<rect x="320" y="90" width="10" height="130" class="fill-neutral-900/90 dark:fill-[#0a0806]" />
		<!-- Parliament windows (gaslight glow) -->
		{#each [225, 240, 260, 275, 300, 315] as wx}
			<rect
				x={wx}
				y="115"
				width="6"
				height="10"
				rx="1"
				class="fill-amber-700/15 dark:fill-amber-500/8"
			/>
			<rect
				x={wx}
				y="140"
				width="6"
				height="10"
				rx="1"
				class="fill-amber-700/12 dark:fill-amber-500/6"
			/>
		{/each}

		<!-- Tower Bridge left tower -->
		<rect x="560" y="50" width="24" height="170" class="fill-neutral-900/90 dark:fill-[#0a0806]" />
		<rect x="555" y="42" width="34" height="12" class="fill-neutral-900/90 dark:fill-[#0a0806]" />
		<polygon points="572,20 555,42 589,42" class="fill-neutral-900/90 dark:fill-[#0a0806]" />
		<!-- Tower Bridge right tower -->
		<rect x="640" y="50" width="24" height="170" class="fill-neutral-900/90 dark:fill-[#0a0806]" />
		<rect x="635" y="42" width="34" height="12" class="fill-neutral-900/90 dark:fill-[#0a0806]" />
		<polygon points="652,20 635,42 669,42" class="fill-neutral-900/90 dark:fill-[#0a0806]" />
		<!-- Bridge span -->
		<rect x="584" y="80" width="56" height="6" class="fill-neutral-900/85 dark:fill-[#0c0a07]" />
		<rect x="560" y="130" width="104" height="5" class="fill-neutral-900/80 dark:fill-[#0c0a07]" />
		<!-- Bridge cables -->
		<line
			x1="572"
			y1="42"
			x2="612"
			y2="80"
			class="stroke-neutral-900/60 dark:stroke-[#0a0806]"
			stroke-width="1.5"
		/>
		<line
			x1="652"
			y1="42"
			x2="612"
			y2="80"
			class="stroke-neutral-900/60 dark:stroke-[#0a0806]"
			stroke-width="1.5"
		/>

		<!-- St Paul's Cathedral dome -->
		<rect x="850" y="100" width="80" height="120" class="fill-neutral-900/85 dark:fill-[#0c0a07]" />
		<ellipse cx="890" cy="100" rx="45" ry="35" class="fill-neutral-900/85 dark:fill-[#0c0a07]" />
		<rect x="883" y="55" width="14" height="45" class="fill-neutral-900/90 dark:fill-[#0a0806]" />
		<ellipse cx="890" cy="55" rx="10" ry="8" class="fill-neutral-900/90 dark:fill-[#0a0806]" />
		<circle cx="890" cy="45" r="4" class="fill-neutral-900/90 dark:fill-[#0a0806]" />
		<!-- Dome windows -->
		{#each [860, 875, 890, 905] as dx}
			<rect
				x={dx}
				y="110"
				width="5"
				height="12"
				rx="1"
				class="fill-amber-700/10 dark:fill-amber-500/6"
			/>
		{/each}

		<!-- The Shard (modern London touch) -->
		<polygon points="1080,10 1070,220 1090,220" class="fill-neutral-900/80 dark:fill-[#0c0a07]" />
		<line
			x1="1080"
			y1="30"
			x2="1080"
			y2="220"
			class="stroke-amber-700/8 dark:stroke-amber-500/5"
			stroke-width="0.5"
		/>

		<!-- Generic Victorian rooftops -->
		<rect x="0" y="160" width="170" height="60" class="fill-neutral-900/80 dark:fill-[#0c0a07]" />
		<polygon points="0,160 85,130 170,160" class="fill-neutral-900/85 dark:fill-[#0a0806]" />
		{#each [20, 50, 80, 110, 140] as cx}
			<rect
				x={cx}
				y="170"
				width="4"
				height="8"
				rx="1"
				class="fill-amber-700/10 dark:fill-amber-500/5"
			/>
		{/each}

		<rect x="350" y="140" width="190" height="80" class="fill-neutral-900/80 dark:fill-[#0c0a07]" />
		<polygon points="350,140 445,110 540,140" class="fill-neutral-900/85 dark:fill-[#0a0806]" />
		<!-- Chimneys -->
		<rect x="380" y="105" width="8" height="35" class="fill-neutral-900/90 dark:fill-[#0a0806]" />
		<rect x="510" y="110" width="8" height="30" class="fill-neutral-900/90 dark:fill-[#0a0806]" />

		<rect x="680" y="150" width="150" height="70" class="fill-neutral-900/80 dark:fill-[#0c0a07]" />
		<polygon points="680,150 755,120 830,150" class="fill-neutral-900/85 dark:fill-[#0a0806]" />
		<rect x="710" y="115" width="6" height="35" class="fill-neutral-900/90 dark:fill-[#0a0806]" />

		<rect x="950" y="145" width="110" height="75" class="fill-neutral-900/80 dark:fill-[#0c0a07]" />
		<polygon points="950,145 1005,115 1060,145" class="fill-neutral-900/85 dark:fill-[#0a0806]" />

		<rect
			x="1100"
			y="150"
			width="140"
			height="70"
			class="fill-neutral-900/80 dark:fill-[#0c0a07]"
		/>
		<polygon points="1100,150 1170,125 1240,150" class="fill-neutral-900/85 dark:fill-[#0a0806]" />
		<rect x="1130" y="118" width="7" height="32" class="fill-neutral-900/90 dark:fill-[#0a0806]" />
		<rect x="1210" y="122" width="7" height="28" class="fill-neutral-900/90 dark:fill-[#0a0806]" />

		<rect
			x="1260"
			y="155"
			width="180"
			height="65"
			class="fill-neutral-900/80 dark:fill-[#0c0a07]"
		/>
		<polygon points="1260,155 1350,130 1440,155" class="fill-neutral-900/85 dark:fill-[#0a0806]" />
	</svg>

	<!-- Gaslight glow dots along the bottom -->
	<div class="absolute bottom-[90px] left-0 flex w-full justify-around px-20">
		{#each Array(8) as _, i}
			<div
				class="gaslight h-1.5 w-1.5 rounded-full bg-amber-600/40 dark:bg-amber-500/30"
				style="animation-delay: {i * 0.4}s;"
			></div>
		{/each}
	</div>
</div>

<style>
	@keyframes gaslight-flicker {
		0%,
		100% {
			opacity: 0.4;
			box-shadow: 0 0 6px 2px rgba(217, 119, 6, 0.15);
		}
		25% {
			opacity: 0.6;
			box-shadow: 0 0 10px 4px rgba(217, 119, 6, 0.25);
		}
		50% {
			opacity: 0.35;
			box-shadow: 0 0 4px 1px rgba(217, 119, 6, 0.1);
		}
		75% {
			opacity: 0.55;
			box-shadow: 0 0 8px 3px rgba(217, 119, 6, 0.2);
		}
	}

	.gaslight {
		animation: gaslight-flicker 3s ease-in-out infinite;
	}

	@media (prefers-reduced-motion: reduce) {
		.gaslight {
			animation: none;
			opacity: 0.4;
		}
	}
</style>
