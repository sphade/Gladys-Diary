<script lang="ts">
	import { NAV_LINKS } from './data';

	let mobileMenuOpen = $state(false);

	function toggleMenu(): void {
		mobileMenuOpen = !mobileMenuOpen;
	}

	function closeMenu(): void {
		mobileMenuOpen = false;
	}

	function handleKeydown(event: KeyboardEvent): void {
		if (event.key === 'Escape' && mobileMenuOpen) {
			closeMenu();
		}
	}
</script>

<svelte:window onkeydown={handleKeydown} />

<nav class="fixed top-0 left-0 z-50 w-full pt-4" aria-label="Main navigation">
	<div
		class="mx-auto flex w-fit items-center gap-1 rounded-sm border px-2 py-1.5 shadow-lg backdrop-blur-2xl"
		style="border-color: rgba(160, 130, 70, 0.15); background: rgba(20, 16, 10, 0.7); box-shadow: 0 4px 30px rgba(0, 0, 0, 0.3);"
	>
		<a
			href="/"
			aria-label="Gladys Diary home"
			class="flex items-center gap-1.5 rounded-sm px-3 py-1.5 text-sm font-semibold tracking-tight transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500"
			style="font-family: 'Playfair Display', serif; color: rgba(220, 190, 130, 0.9);"
		>
			<!-- Quill icon -->
			<svg class="h-4 w-4" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true" style="color: rgba(200, 160, 80, 0.7);">
				<path d="M13.5 1C11 1 8.5 3 7 5.5L5.5 8.5C5 9.5 4 10.5 3 11L1.5 11.5C1.2 11.6 1 11.9 1 12.2V14.5C1 14.8 1.3 15 1.6 14.9L4 14C5 13.5 6 12.5 6.5 11.5L9.5 5.5C11 3 13 1.5 14.5 1.5C14.8 1.5 15 1.3 15 1C15 0.7 14.3 1 13.5 1Z" />
			</svg>
			<span class="hidden sm:inline">Gladys</span>
		</a>

		<div class="hidden items-center md:flex">
			{#each NAV_LINKS as link}
				<a
					href={link.href}
					class="rounded-sm px-3.5 py-1.5 text-[13px] transition-colors hover:text-amber-200/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500"
					style="font-family: 'Cormorant Garamond', serif; color: rgba(160, 140, 100, 0.5);"
				>{link.label}</a>
			{/each}
		</div>

		<div class="hidden h-4 w-px md:block" style="background: rgba(160, 130, 70, 0.15);"></div>

		<div class="hidden items-center gap-1 md:flex">
			<a
				href="/login"
				class="rounded-sm px-3.5 py-1.5 text-[13px] transition-colors hover:text-amber-200/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500"
				style="font-family: 'Cormorant Garamond', serif; color: rgba(160, 140, 100, 0.5);"
			>Log In</a>
			<a
				href="/signup"
				class="rounded-sm px-4 py-1.5 text-[13px] font-medium tracking-wide transition-all duration-300 hover:shadow-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500"
				style="font-family: 'IM Fell DW Pica SC', serif; background: linear-gradient(to bottom, rgba(160, 120, 50, 0.8), rgba(120, 80, 30, 0.9)); color: rgba(255, 240, 200, 0.9); border: 1px solid rgba(180, 140, 60, 0.3);"
			>Sign up</a>
		</div>

		<button
			type="button"
			class="inline-flex items-center justify-center rounded-sm p-1.5 transition-colors md:hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500"
			style="color: rgba(180, 150, 100, 0.6);"
			aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
			aria-expanded={mobileMenuOpen}
			aria-controls="mobile-menu"
			onclick={toggleMenu}
		>
			{#if mobileMenuOpen}
				<svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
			{:else}
				<svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M4 6h16M4 12h16M4 18h16" /></svg>
			{/if}
		</button>
	</div>

	{#if mobileMenuOpen}
		<div
			id="mobile-menu"
			class="mx-auto mt-2 w-fit rounded-sm px-4 pb-4 pt-3 shadow-lg backdrop-blur-2xl md:hidden"
			style="border: 1px solid rgba(160, 130, 70, 0.15); background: rgba(20, 16, 10, 0.85);"
		>
			<div class="flex flex-col gap-1">
				{#each NAV_LINKS as link}
					<a
						href={link.href}
						class="rounded-sm px-3 py-2 text-sm transition-colors hover:text-amber-200/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500"
						style="font-family: 'Cormorant Garamond', serif; color: rgba(160, 140, 100, 0.5);"
						onclick={closeMenu}
					>{link.label}</a>
				{/each}
				<div class="mt-1 flex flex-col gap-1 border-t pt-2" style="border-color: rgba(160, 130, 70, 0.15);">
					<a
						href="/login"
						class="rounded-sm px-3 py-2 text-center text-sm transition-colors hover:text-amber-200/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500"
						style="font-family: 'Cormorant Garamond', serif; color: rgba(160, 140, 100, 0.5);"
						onclick={closeMenu}
					>Log In</a>
					<a
						href="/signup"
						class="rounded-sm px-3 py-2 text-center text-sm font-medium tracking-wide transition-all duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500"
						style="font-family: 'IM Fell DW Pica SC', serif; background: linear-gradient(to bottom, rgba(160, 120, 50, 0.8), rgba(120, 80, 30, 0.9)); color: rgba(255, 240, 200, 0.9);"
						onclick={closeMenu}
					>Sign up</a>
				</div>
			</div>
		</div>
	{/if}
</nav>
