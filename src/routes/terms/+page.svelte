<script lang="ts">
	import NavBar from '$lib/components/landing/NavBar.svelte';
	import VictorianOrnament from '$lib/components/landing/VictorianOrnament.svelte';
</script>

<svelte:head>
	<title>Terms & Conditions | Gladys Diary</title>
</svelte:head>

<div
	class="relative min-h-screen w-full overflow-hidden transition-colors duration-700"
	style="background: linear-gradient(180deg, #0d0b07 0%, #14100a 40%, #1a150e 70%, #0f0c08 100%); color: rgba(220, 190, 130, 0.9);"
>
	<!-- Parchment texture overlay -->
	<div
		class="pointer-events-none absolute inset-0 z-0 opacity-[0.015]"
		style="background-image: url('data:image/svg+xml,%3Csvg viewBox=%220 0 256 256%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cfilter id=%22n%22%3E%3CfeTurbulence type=%22fractalNoise%22 baseFrequency=%220.65%22 numOctaves=%224%22 stitchTiles=%22stitch%22/%3E%3C/filter%3E%3Crect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23n)%22/%3E%3C/svg%3E'); background-repeat: repeat; background-size: 256px 256px;"
		aria-hidden="true"
	></div>

	<!-- Warm central gaslight glow -->
	<div
		class="pointer-events-none absolute top-0 left-1/2 z-0 h-[600px] w-[800px] -translate-x-1/2 -translate-y-1/2 rounded-full blur-[120px]"
		style="background: radial-gradient(ellipse, rgba(180, 130, 50, 0.08) 0%, rgba(140, 90, 30, 0.04) 40%, transparent 70%);"
		aria-hidden="true"
	></div>

	<NavBar />

	<main class="relative z-10 mx-auto max-w-3xl px-6 py-32 md:py-40">
		<div class="mb-12 text-center">
			<VictorianOrnament class="mx-auto mb-6 w-32 md:w-48" />
			<h1
				class="mb-4 text-4xl font-bold tracking-tight md:text-5xl"
				style="font-family: 'Playfair Display', serif; text-shadow: 0 2px 10px rgba(0,0,0,0.5);"
			>
				Terms & Conditions
			</h1>
			<p
				class="text-lg italic"
				style="font-family: 'Cormorant Garamond', serif; color: rgba(180, 150, 100, 0.7);"
			>
				Last Updated: October 24th, 1893
			</p>
		</div>

		<div
			class="max-w-none space-y-8 text-[1.1rem] leading-relaxed"
			style="font-family: 'Cormorant Garamond', serif; color: rgba(200, 180, 140, 0.85);"
		>
			<section>
				<h2
					class="mb-4 text-2xl font-semibold"
					style="font-family: 'Playfair Display', serif; color: rgba(220, 190, 130, 1);"
				>
					1. Acceptance of Terms
				</h2>
				<p>
					By utilizing the services of Gladys Diary, you herein agree to be bound by the following
					terms, conditions, and covenants. If you do not agree with any part of these terms, you
					are respectfully advised to put down your quill and cease use of our ledger.
				</p>
			</section>

			<section>
				<h2
					class="mb-4 text-2xl font-semibold"
					style="font-family: 'Playfair Display', serif; color: rgba(220, 190, 130, 1);"
				>
					2. Use of the Ledger
				</h2>
				<p>
					The diary is provided for your personal, non-commercial journaling. You agree to use the
					ink and pages solely for lawful purposes and in a manner that does not infringe upon the
					rights, or restrict the use and enjoyment of this service by any other individual of good
					standing.
				</p>
			</section>

			<section>
				<h2
					class="mb-4 text-2xl font-semibold"
					style="font-family: 'Playfair Display', serif; color: rgba(220, 190, 130, 1);"
				>
					3. Privacy and Secrecy of Entries
				</h2>
				<p>
					Your thoughts are a private sanctuary. We employ the finest cryptographic wax seals to
					protect your entries. However, the proprietor assumes no liability for the disclosure of
					thoughts should your personal cipher be compromised by negligence or by malicious actors
					beyond our reasonable control.
				</p>
			</section>

			<section>
				<h2
					class="mb-4 text-2xl font-semibold"
					style="font-family: 'Playfair Display', serif; color: rgba(220, 190, 130, 1);"
				>
					4. Modifications to the Service
				</h2>
				<p>
					The publisher reserves the right, at any time, to modify or discontinue, temporarily or
					permanently, the ledger service (or any part thereof) with or without warning. We shall
					not be held liable to you or to any third party for any modification, suspension, or
					discontinuance of the service.
				</p>
			</section>

			<section>
				<h2
					class="mb-4 text-2xl font-semibold"
					style="font-family: 'Playfair Display', serif; color: rgba(220, 190, 130, 1);"
				>
					5. Jurisdiction
				</h2>
				<p>
					These terms shall be governed by and construed in accordance with the laws of the realm.
					Any disputes arising in connection with these terms shall be subject to the exclusive
					jurisdiction of the courts of London.
				</p>
			</section>
		</div>

		<div class="mt-16 flex flex-col items-center">
			<VictorianOrnament class="w-24 rotate-180 opacity-50 md:w-32" />
			<div class="mt-8 text-center">
				<a
					href="/"
					class="inline-block rounded-sm px-6 py-2.5 text-sm font-medium tracking-wide transition-all duration-300 hover:shadow-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500"
					style="font-family: 'IM Fell DW Pica SC', serif; background: linear-gradient(to bottom, rgba(160, 120, 50, 0.1), rgba(120, 80, 30, 0.2)); color: rgba(220, 190, 130, 0.9); border: 1px solid rgba(180, 140, 60, 0.3);"
				>
					Return Home
				</a>
			</div>
		</div>
	</main>

	<!-- Footer -->
	<footer
		class="relative mt-auto w-full overflow-hidden border-t py-12"
		style="background: #0a0806; border-color: rgba(160, 130, 70, 0.1);"
	>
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
</div>
