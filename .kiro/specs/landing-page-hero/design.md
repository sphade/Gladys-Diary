# Design Document: Landing Page Hero

## Overview

The landing page hero section is a full-viewport, cinematic introduction to the markdown notes app. It lives at the root route (`/`) and is visible to unauthenticated visitors. The design draws from the Cosmos (cosmos.so) aesthetic: a dark immersive background, large centered typography, a cycling subtitle word in a pill badge, floating image cards in an orbital arrangement, and minimal chrome.

The hero is built entirely with SvelteKit (Svelte 5 runes), Tailwind CSS v4, and TypeScript. No external component libraries or animation libraries are used. All animations use CSS transitions/keyframes and respect `prefers-reduced-motion`. The section is server-side rendered with progressive enhancement for animations.

## Architecture

The hero section is a self-contained set of Svelte components rendered on the landing page route. There is no server-side data fetching required — all content (headline text, cycling words, card image paths) is static and defined in the component tree.

```mermaid
graph TD
    A["+page.svelte (landing route)"] --> B["HeroSection.svelte"]
    B --> C["NavBar.svelte"]
    B --> D["HeroContent.svelte (headline + subtitle)"]
    B --> E["FloatingCards.svelte"]
    B --> F["ThemeToggle.svelte"]
    B --> G["ScrollIndicator.svelte"]
    D --> H["CyclingWord.svelte"]
```

### Rendering Strategy

- **SSR-first**: The hero layout, headline, subtitle (with initial word), nav bar, and card placeholders all render server-side. No layout shift on hydration.
- **Client-side enhancement**: The cycling word animation, scroll-based fade-out of the scroll indicator, and theme toggle interactivity activate after hydration.
- **No +page.server.ts needed**: All hero content is static. No load function required.

### Theme Strategy

Dark mode is the default. On initial load:
1. Check `localStorage` for a saved preference.
2. If none, check `prefers-color-scheme` media query.
3. Apply the resolved theme by toggling a `dark` class on `<html>`.
4. Manual toggle overrides system preference and persists to `localStorage`.

This aligns with Tailwind v4's `dark:` variant (which uses the `dark` class selector by default).


## Components and Interfaces

### Component Tree

All components live in `src/lib/components/landing/`.

#### 1. HeroSection.svelte

The root container for the entire hero. Occupies `100vh` and `100vw`. Manages the overall layout grid.

```svelte
<!-- Props: none -->
<!-- Responsibilities:
  - Full viewport container (h-screen w-full)
  - Dark background (bg-neutral-950 dark:bg-neutral-950, light: bg-white)
  - Positions children: NavBar top, content center, toggle bottom-left, scroll bottom-right
  - Relative positioning context for FloatingCards
-->
```

#### 2. NavBar.svelte

Fixed transparent nav bar at the top of the hero.

```typescript
// No props — content is static
interface NavLink {
  label: string;
  href: string;
}
```

- Logo/app name on the left
- Navigation links center/right
- "Log In" and "Sign Up" buttons on the right
- Transparent/semi-transparent background (`bg-transparent` or `bg-black/10 backdrop-blur-sm`)
- Mobile: links collapse into a hamburger menu below 768px (`md:` breakpoint)
- Mobile menu state managed with `$state` rune

#### 3. HeroContent.svelte

Centered headline and subtitle block.

```svelte
<!-- Props: none — text is hardcoded per product guidelines -->
<!-- Contains:
  - Headline: large responsive text (text-5xl md:text-7xl lg:text-8xl)
  - Subtitle with inline CyclingWord component
-->
```

#### 4. CyclingWord.svelte

The animated pill badge that cycles through words.

```typescript
interface CyclingWordProps {
  words: string[];       // List of words to cycle through (minimum 4)
  interval?: number;     // Milliseconds between transitions (default: 3000)
}
```

- Displays one word at a time inside a pill badge (`rounded-full px-3 py-1 bg-indigo-500/20 text-indigo-400`)
- Vertical slide + fade transition between words using CSS `transform` and `opacity`
- Uses `$state` for current index, `$effect` with `setInterval` for cycling
- Respects `prefers-reduced-motion`: disables animation, shows static first word

#### 5. FloatingCards.svelte

Container that positions 4-8 image cards in an orbital/scattered layout.

```typescript
interface FloatingCard {
  src: string;           // Image path (placeholder screenshot)
  alt: string;           // Alt text for accessibility
  rotation: number;      // Rotation angle in degrees (e.g., -6 to 6)
  position: {            // Absolute position as percentages
    top: string;
    left: string;
  };
  size: 'sm' | 'md' | 'lg';  // Card size variant
}
```

- Cards positioned absolutely within the HeroSection
- Each card has: rounded corners (`rounded-xl`), subtle shadow (`shadow-2xl`), slight rotation (`rotate-[Xdeg]`), and a border
- Cards use `z-index` layering to create depth
- On mobile (<768px): hide cards or show only 2-3 to preserve readability
- Images use `loading="lazy"` attribute
- Subtle floating animation via CSS keyframes (disabled with `prefers-reduced-motion`)

#### 6. ThemeToggle.svelte

A button in the bottom-left corner that toggles dark/light mode.

```typescript
// No props — reads/writes theme state
// Uses $state for current theme
// Persists to localStorage
// Toggles 'dark' class on document.documentElement
```

- Icon-based toggle (sun/moon icons, inline SVG)
- `aria-label="Toggle dark mode"` / `aria-label="Toggle light mode"`
- Smooth color transition on the hero via `transition-colors duration-300` on the HeroSection
- Fixed position: `fixed bottom-4 left-4`

#### 7. ScrollIndicator.svelte

A subtle prompt in the bottom-right corner.

```typescript
// No props
// Uses $state + $effect to track scroll position
// Fades out when user scrolls past threshold
```

- Displays "Scroll to explore" text with a downward chevron icon
- Gentle bounce animation via CSS keyframes
- `aria-hidden="true"` (decorative element)
- Fades out using opacity transition when `window.scrollY > threshold`
- Fixed position: `fixed bottom-4 right-4`
- Respects `prefers-reduced-motion`: no bounce animation

### File Structure

```
src/lib/components/landing/
  HeroSection.svelte
  NavBar.svelte
  HeroContent.svelte
  CyclingWord.svelte
  FloatingCards.svelte
  ThemeToggle.svelte
  ScrollIndicator.svelte
```

The landing page route (`src/routes/+page.svelte`) imports and renders `HeroSection.svelte`.

## Data Models

No database models are required for this feature. All data is static and defined inline:

### Static Data Structures

```typescript
// Cycling words for the subtitle
const CYCLING_WORDS: string[] = [
  'thoughts',
  'ideas',
  'notes',
  'drafts',
  'stories'
];

// Floating card definitions
const FLOATING_CARDS: FloatingCard[] = [
  // 6 cards with predefined positions, rotations, and placeholder images
  // Positions are percentage-based for responsive scaling
];

// Navigation links
const NAV_LINKS: NavLink[] = [
  { label: 'Features', href: '#features' },
  { label: 'Pricing', href: '#pricing' },
  { label: 'About', href: '#about' }
];
```

### Theme State

Theme preference is stored in `localStorage` under the key `"theme"` with values `"dark"` or `"light"`. This is not a database model — it's client-side only, per-session persistence.

```typescript
type Theme = 'dark' | 'light';

// Read: localStorage.getItem('theme')
// Write: localStorage.setItem('theme', theme)
// Fallback: window.matchMedia('(prefers-color-scheme: dark)').matches
```


## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Cycling word completeness

*For any* list of N cycling words (where N ≥ 4), after N consecutive transitions, every word in the list should have been displayed exactly once before the cycle repeats.

**Validates: Requirements 4.2**

### Property 2: Card count invariant

*For any* valid floating cards configuration, the number of cards must be between 4 and 8 inclusive.

**Validates: Requirements 5.1**

### Property 3: Card data validity

*For any* floating card in the configuration, it must have: a non-zero rotation angle, a non-empty image `src`, a non-empty `alt` text, and the `loading="lazy"` attribute set.

**Validates: Requirements 5.2, 5.6, 8.2**

### Property 4: Mobile card reduction

*For any* viewport width below 768px and any valid card configuration, the number of visible cards should be strictly less than the total number of cards in the configuration.

**Validates: Requirements 5.5**

### Property 5: Theme toggle round-trip

*For any* initial theme state (dark or light), toggling the theme twice should return to the original theme state.

**Validates: Requirements 6.3**

### Property 6: Theme resolution priority

*For any* combination of system color scheme preference and stored localStorage preference, the resolved theme should equal the stored preference when one exists, and fall back to the system preference otherwise.

**Validates: Requirements 6.4, 6.5**

### Property 7: Scroll indicator visibility

*For any* scroll position value, the scroll indicator should be visible (opacity > 0) when scrollY is at or below the fade threshold, and hidden (opacity = 0) when scrollY exceeds the threshold.

**Validates: Requirements 7.4**

### Property 8: Reduced motion respect

*For any* component that uses animation (CyclingWord, FloatingCards, ScrollIndicator), when `prefers-reduced-motion: reduce` is active, all CSS animations and JavaScript-driven motion should be disabled.

**Validates: Requirements 8.5**

## Error Handling

This feature is a static, client-side landing page section with no server-side data fetching or user input processing. Error scenarios are minimal:

| Scenario | Handling |
|---|---|
| Image fails to load (FloatingCard) | Use CSS `background-color` fallback on the card container so the layout doesn't break. The `alt` text provides context. |
| localStorage unavailable (private browsing) | Wrap `localStorage` access in try/catch. Fall back to system preference detection via `matchMedia`. If both fail, default to dark mode. |
| JavaScript disabled | SSR ensures the hero layout, headline, subtitle (first word), nav bar, and cards render correctly. Cycling animation and theme toggle won't function, but the page remains usable in its default dark theme. |
| System preference detection fails | Default to dark mode per Requirement 6.1. |

## Testing Strategy

### Property-Based Tests

Use **fast-check** as the property-based testing library (TypeScript-native, works with Vitest).

Each correctness property maps to a single property-based test with a minimum of 100 iterations. Tests target the pure logic functions extracted from components:

| Property | Test Target | Approach |
|---|---|---|
| P1: Cycling word completeness | `getNextWordIndex(currentIndex, listLength)` utility | Generate random word lists (length 4-20), simulate N transitions, verify all indices visited |
| P2: Card count invariant | `FLOATING_CARDS` config validation | Generate random card arrays, validate length constraint |
| P3: Card data validity | `FloatingCard` type validation | Generate random card objects, validate required fields |
| P4: Mobile card reduction | `getVisibleCards(cards, viewportWidth)` utility | Generate random viewport widths and card arrays, verify count reduction below 768px |
| P5: Theme toggle round-trip | `toggleTheme(current)` utility | Generate random theme states, toggle twice, verify identity |
| P6: Theme resolution priority | `resolveTheme(stored, systemPref)` utility | Generate random combinations of stored/system preferences, verify priority |
| P7: Scroll indicator visibility | `getScrollIndicatorOpacity(scrollY, threshold)` utility | Generate random scroll positions and thresholds, verify opacity |
| P8: Reduced motion respect | `shouldAnimate(prefersReducedMotion)` utility | Generate random boolean values, verify animation is disabled when true |

Each test file includes a tag comment:
```typescript
// Feature: landing-page-hero, Property 1: Cycling word completeness
```

### Unit Tests

Unit tests complement property tests for specific examples and edge cases:

- NavBar renders logo, links, and auth buttons
- NavBar collapses to mobile layout at 768px breakpoint
- Headline and subtitle text are present in rendered output
- CyclingWord displays inside a pill badge element
- CyclingWord interval is between 2000ms and 4000ms
- ThemeToggle has correct ARIA labels for each state
- ScrollIndicator displays "Scroll to explore" text
- WCAG AA contrast ratio check for headline/subtitle colors in both themes
- Theme defaults to dark on initial load
- Keyboard navigation works on nav buttons (tabindex, focus indicators)

### Test Configuration

- **Runner**: Vitest (already available via Vite)
- **PBT Library**: fast-check (needs to be added as a dev dependency)
- **Iterations**: Minimum 100 per property test
- **Environment**: jsdom for DOM-dependent tests
- **Location**: `src/lib/components/landing/__tests__/`

