# Implementation Plan: Landing Page Hero

## Overview

Build the cinematic hero section for the landing page using SvelteKit (Svelte 5 runes), Tailwind CSS v4, and TypeScript. Implementation proceeds bottom-up: utility functions and static data first, then individual components, then composition and wiring into the route. Property-based tests use fast-check with Vitest.

## Tasks

- [x] 1. Set up project structure and utility functions
  - [x] 1.1 Create static data constants and TypeScript types
    - Create `src/lib/components/landing/data.ts` with `NavLink` interface, `FloatingCard` interface, `Theme` type, `CYCLING_WORDS`, `FLOATING_CARDS`, and `NAV_LINKS` arrays
    - Define `FloatingCard` with `src`, `alt`, `rotation`, `position` (`top`/`left` strings), and `size` (`'sm' | 'md' | 'lg'`)
    - Populate `FLOATING_CARDS` with 6 cards using percentage-based positions and placeholder images
    - _Requirements: 4.2, 5.1, 5.2, 5.6, 2.2_

  - [x] 1.2 Create pure utility functions
    - Create `src/lib/components/landing/utils.ts` with the following functions:
    - `getNextWordIndex(currentIndex: number, listLength: number): number` — returns `(currentIndex + 1) % listLength`
    - `getVisibleCards(cards: FloatingCard[], viewportWidth: number): FloatingCard[]` — returns subset of cards when viewport < 768px (first 2-3 cards), full array otherwise
    - `toggleTheme(current: Theme): Theme` — returns opposite theme
    - `resolveTheme(stored: Theme | null, systemPrefersDark: boolean): Theme` — returns stored if non-null, else dark/light based on system preference
    - `getScrollIndicatorOpacity(scrollY: number, threshold: number): number` — returns 1 when scrollY ≤ threshold, 0 when scrollY > threshold (or a linear fade)
    - `shouldAnimate(prefersReducedMotion: boolean): boolean` — returns `!prefersReducedMotion`
    - _Requirements: 4.2, 5.5, 6.3, 6.4, 6.5, 7.4, 8.5_

  - [x] 1.3 Add fast-check as a dev dependency
    - Add `fast-check` to devDependencies for property-based testing
    - _Requirements: 8 (testing infrastructure)_

  - [ ]* 1.4 Write property tests for utility functions (Properties 1, 5, 6, 7, 8)
    - Create `src/lib/components/landing/__tests__/utils.test.ts`
    - **Property 1: Cycling word completeness** — For any list of N words (N ≥ 4), after N consecutive calls to `getNextWordIndex`, every index 0..N-1 is visited exactly once. **Validates: Requirements 4.2**
    - **Property 5: Theme toggle round-trip** — For any theme state, `toggleTheme(toggleTheme(theme))` equals the original theme. **Validates: Requirements 6.3**
    - **Property 6: Theme resolution priority** — For any stored preference and system preference, `resolveTheme` returns stored when non-null, system fallback otherwise. **Validates: Requirements 6.4, 6.5**
    - **Property 7: Scroll indicator visibility** — For any scrollY and threshold, opacity is > 0 when scrollY ≤ threshold and 0 when scrollY > threshold. **Validates: Requirements 7.4**
    - **Property 8: Reduced motion respect** — For any boolean, `shouldAnimate(true)` is false and `shouldAnimate(false)` is true. **Validates: Requirements 8.5**

  - [ ]* 1.5 Write property tests for static data (Properties 2, 3)
    - Create `src/lib/components/landing/__tests__/data.test.ts`
    - **Property 2: Card count invariant** — `FLOATING_CARDS.length` is between 4 and 8 inclusive. **Validates: Requirements 5.1**
    - **Property 3: Card data validity** — Every card has non-zero rotation, non-empty `src`, non-empty `alt`. **Validates: Requirements 5.2, 5.6, 8.2**

  - [ ]* 1.6 Write property test for mobile card reduction (Property 4)
    - Add to `src/lib/components/landing/__tests__/utils.test.ts`
    - **Property 4: Mobile card reduction** — For any viewport width < 768 and any valid card array (length 4-8), `getVisibleCards` returns fewer cards than the input. **Validates: Requirements 5.5**

- [x] 2. Checkpoint - Verify utility layer
  - Ensure all tests pass, ask the user if questions arise.

- [x] 3. Implement individual UI components
  - [x] 3.1 Create NavBar.svelte
    - Create `src/lib/components/landing/NavBar.svelte`
    - App logo/name on the left
    - Navigation links from `NAV_LINKS` in center/right
    - "Log In" and "Sign Up" buttons on the right
    - Transparent/semi-transparent background with `backdrop-blur-sm`
    - Fixed positioning at top of viewport
    - Mobile hamburger menu below `md:` breakpoint (768px) using `$state` rune for open/close
    - Keyboard-navigable buttons with visible focus indicators
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5, 2.6, 8.4_

  - [x] 3.2 Create CyclingWord.svelte
    - Create `src/lib/components/landing/CyclingWord.svelte`
    - Accept `words` and optional `interval` props (default 3000ms)
    - Display current word in a pill badge (`rounded-full` with distinct background)
    - Vertical slide + fade CSS transition between words
    - Use `$state` for current index, `$effect` with `setInterval` for cycling
    - Respect `prefers-reduced-motion`: show static first word, no animation
    - _Requirements: 4.2, 4.3, 4.4, 4.5, 8.5_

  - [x] 3.3 Create HeroContent.svelte
    - Create `src/lib/components/landing/HeroContent.svelte`
    - Large responsive headline (`text-5xl md:text-7xl lg:text-8xl`)
    - Subtitle text with inline `CyclingWord` component
    - High-contrast text colors for both dark and light modes
    - Muted subtitle color with readable contrast
    - Centered layout
    - _Requirements: 3.1, 3.2, 3.3, 4.1, 4.6_

  - [x] 3.4 Create FloatingCards.svelte
    - Create `src/lib/components/landing/FloatingCards.svelte`
    - Render `FLOATING_CARDS` with absolute positioning using percentage-based coordinates
    - Each card: rounded corners, shadow, slight rotation, border, z-index layering
    - Images use `loading="lazy"` attribute
    - CSS fallback background color for failed image loads
    - Mobile (<768px): show only 2-3 cards using `getVisibleCards`
    - Subtle floating animation via CSS keyframes, disabled with `prefers-reduced-motion`
    - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.5, 5.6, 8.2, 8.5_

  - [x] 3.5 Create ThemeToggle.svelte
    - Create `src/lib/components/landing/ThemeToggle.svelte`
    - Sun/moon inline SVG icons
    - Toggle `dark` class on `document.documentElement`
    - Persist preference to `localStorage` (wrapped in try/catch)
    - On mount: resolve theme via `resolveTheme` (localStorage → system preference → dark default)
    - `aria-label` that updates based on current theme state
    - Fixed position bottom-left (`fixed bottom-4 left-4`)
    - _Requirements: 6.1, 6.2, 6.3, 6.4, 6.5, 8.3_

  - [x] 3.6 Create ScrollIndicator.svelte
    - Create `src/lib/components/landing/ScrollIndicator.svelte`
    - "Scroll to explore" text with downward chevron SVG icon
    - Gentle bounce animation via CSS keyframes
    - `aria-hidden="true"` (decorative)
    - Track `window.scrollY` with `$effect`, fade out via opacity transition past threshold
    - Use `getScrollIndicatorOpacity` utility
    - Fixed position bottom-right (`fixed bottom-4 right-4`)
    - Respect `prefers-reduced-motion`: no bounce animation
    - _Requirements: 7.1, 7.2, 7.3, 7.4, 8.3, 8.5_

- [x] 4. Checkpoint - Verify individual components
  - Ensure all tests pass, ask the user if questions arise.

- [x] 5. Compose HeroSection and wire into landing route
  - [x] 5.1 Create HeroSection.svelte
    - Create `src/lib/components/landing/HeroSection.svelte`
    - Full viewport container (`h-screen w-full`)
    - Dark background default, light mode support via Tailwind `dark:` variants
    - Relative positioning context for FloatingCards
    - Compose: NavBar (top), HeroContent (center), FloatingCards (scattered), ThemeToggle (bottom-left), ScrollIndicator (bottom-right)
    - Smooth `transition-colors duration-300` for theme switching
    - _Requirements: 1.1, 1.2, 1.3, 1.4_

  - [x] 5.2 Wire HeroSection into the landing page route
    - Update `src/routes/+page.svelte` to import and render `HeroSection`
    - No `+page.server.ts` needed (all content is static)
    - Verify SSR renders full layout without client-side JS
    - _Requirements: 1.1, 8.1_

- [x] 6. Final checkpoint - Full integration verification
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for faster MVP
- Each task references specific requirements for traceability
- Checkpoints ensure incremental validation
- Property tests validate universal correctness properties from the design document
- All components use Svelte 5 runes (`$state`, `$derived`, `$effect`) — no legacy reactive syntax
- No external component or animation libraries — CSS transitions/keyframes only
