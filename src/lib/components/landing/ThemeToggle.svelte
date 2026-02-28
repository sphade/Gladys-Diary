<script lang="ts">
	import type { Theme } from './data';
	import { resolveTheme, toggleTheme } from './utils';

	let theme: Theme = $state('dark');

	function readStoredTheme(): Theme | null {
		try {
			const stored = localStorage.getItem('theme');
			if (stored === 'dark' || stored === 'light') return stored;
		} catch { /* noop */ }
		return null;
	}

	function persistTheme(value: Theme): void {
		try { localStorage.setItem('theme', value); } catch { /* noop */ }
	}

	function applyTheme(value: Theme): void {
		if (value === 'dark') {
			document.documentElement.classList.add('dark');
		} else {
			document.documentElement.classList.remove('dark');
		}
	}

	function handleToggle(): void {
		theme = toggleTheme(theme);
		applyTheme(theme);
		persistTheme(theme);
	}

	$effect(() => {
		const stored = readStoredTheme();
		const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
		theme = resolveTheme(stored, systemPrefersDark);
		applyTheme(theme);
	});
</script>

<button
	type="button"
	class="fixed bottom-5 left-5 z-50 flex items-center rounded-sm p-1 shadow-sm backdrop-blur-xl transition-all duration-300"
	style="border: 1px solid rgba(160, 130, 70, 0.15); background: rgba(20, 16, 10, 0.7);"
	aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
	onclick={handleToggle}
>
	<span
		class="flex items-center rounded-sm px-3 py-1 text-xs font-medium transition-all duration-300"
		style="font-family: 'Cormorant Garamond', serif; {theme === 'dark'
			? 'background: rgba(160, 120, 50, 0.2); color: rgba(220, 190, 130, 0.9);'
			: 'color: rgba(160, 140, 100, 0.4);'}"
	>
		Dusk
	</span>
	<span
		class="flex items-center rounded-sm px-3 py-1 text-xs font-medium transition-all duration-300"
		style="font-family: 'Cormorant Garamond', serif; {theme === 'light'
			? 'background: rgba(160, 120, 50, 0.2); color: rgba(220, 190, 130, 0.9);'
			: 'color: rgba(160, 140, 100, 0.4);'}"
	>
		Dawn
	</span>
</button>
