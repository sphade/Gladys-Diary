import type { FloatingCard, Theme } from './data';

export function getNextWordIndex(currentIndex: number, listLength: number): number {
	return (currentIndex + 1) % listLength;
}

export function getVisibleCards(cards: FloatingCard[], viewportWidth: number): FloatingCard[] {
	if (viewportWidth < 768) {
		return cards.slice(0, 3);
	}
	return cards;
}

export function toggleTheme(current: Theme): Theme {
	return current === 'dark' ? 'light' : 'dark';
}

export function resolveTheme(stored: Theme | null, _systemPrefersDark: boolean): Theme {
	if (stored !== null) {
		return stored;
	}
	return 'dark';
}

export function getScrollIndicatorOpacity(scrollY: number, threshold: number): number {
	if (scrollY <= threshold) {
		return 1;
	}
	return 0;
}

export function shouldAnimate(prefersReducedMotion: boolean): boolean {
	return !prefersReducedMotion;
}
