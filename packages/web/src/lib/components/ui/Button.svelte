<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { HTMLButtonAttributes } from 'svelte/elements';

	interface ButtonProps extends HTMLButtonAttributes {
		variant?: 'gold' | 'brown';
		href?: string;
		children: Snippet;
		showArrow?: boolean;
	}

	let {
		variant = 'brown',
		href,
		children,
		showArrow = true,
		disabled = false,
		class: className = '',
		...rest
	}: ButtonProps = $props();

	const baseClasses =
		'group relative inline-flex items-center justify-center overflow-hidden rounded-sm text-sm font-medium tracking-wide transition-all duration-500 hover:scale-[1.02] hover:shadow-2xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500 active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none';

	const variantClasses: Record<string, string> = {
		brown:
			'border border-amber-700/30 bg-gradient-to-b from-amber-800/90 to-amber-950/90 text-amber-100 hover:border-amber-600/50 hover:shadow-amber-700/20',
		gold: 'border text-amber-100 hover:shadow-amber-600/15'
	};

	const goldStyle =
		'border-color: rgba(200, 165, 70, 0.35); background: linear-gradient(to bottom, rgba(190, 155, 60, 0.85), rgba(160, 120, 40, 0.9));';
</script>

{#if href}
	<a
		{href}
		class="{baseClasses} {variantClasses[variant]} px-8 py-3.5 {className}"
		style="font-family: 'IM Fell DW Pica SC', serif; {variant === 'gold' ? goldStyle : ''}"
	>
		<span class="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-amber-400/10 to-transparent transition-transform duration-700 group-hover:translate-x-full"></span>
		<span class="relative inline-flex items-center gap-2">
			{@render children()}
			{#if showArrow}
				<svg class="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
					<path stroke-linecap="round" stroke-linejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3" />
				</svg>
			{/if}
		</span>
	</a>
{:else}
	<button
		{disabled}
		class="{baseClasses} {variantClasses[variant]} w-full py-3.5 {className}"
		style="font-family: 'IM Fell DW Pica SC', serif; {variant === 'gold' ? goldStyle : ''}"
		{...rest}
	>
		<span class="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-amber-400/10 to-transparent transition-transform duration-700 group-hover:translate-x-full"></span>
		<span class="relative inline-flex items-center justify-center gap-2">
			{@render children()}
			{#if showArrow && !disabled}
				<svg class="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
					<path stroke-linecap="round" stroke-linejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3" />
				</svg>
			{/if}
		</span>
	</button>
{/if}
