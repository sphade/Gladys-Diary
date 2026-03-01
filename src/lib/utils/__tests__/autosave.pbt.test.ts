import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import fc from 'fast-check';
import { createAutosave } from '../autosave';

/**
 * Bug Condition Exploration Test — Autosave Infinite Recursion
 *
 * **Validates: Requirements 1.3, 1.4, 2.3, 2.4**
 *
 * Property 1: Fault Condition — Autosave Infinite Recursion on Non-Retryable Error
 *
 * When saveFn always rejects (simulating a persistent error such as a network
 * failure or server error), the autosave execute() function should NOT enter
 * infinite recursion. The saveFn call count must be bounded (≤ 5).
 *
 * On UNFIXED code, this test is EXPECTED TO FAIL because:
 *   execute() → saveFn rejects → catch sets pendingAfterInflight = true
 *   → finally calls execute() again → saveFn rejects → repeat forever
 *
 * Strategy: We cap the mock at CALL_LIMIT rejections then resolve, so the
 * recursion terminates and we can observe the actual call count. On unfixed
 * code the count will hit CALL_LIMIT (way above MAX_ALLOWED_CALLS), failing
 * the assertion. On fixed code the count will be ≤ MAX_ALLOWED_CALLS.
 */

const MAX_ALLOWED_CALLS = 5;
const CALL_LIMIT = 100;

describe('Autosave Infinite Recursion — Bug Condition Exploration', () => {
	beforeEach(() => {
		vi.useFakeTimers();
	});

	afterEach(() => {
		vi.useRealTimers();
	});

	it('trigger() path: saveFn call count is bounded when saveFn always rejects', async () => {
		await fc.assert(
			fc.asyncProperty(
				fc.string({ minLength: 1, maxLength: 100 }),
				fc.integer({ min: 50, max: 2000 }),
				async (errorMessage, delayMs) => {
					let callCount = 0;
					const saveFn = vi.fn().mockImplementation(() => {
						callCount++;
						// Reject up to CALL_LIMIT times, then resolve to break the loop
						if (callCount <= CALL_LIMIT) {
							return Promise.reject(new Error(errorMessage));
						}
						return Promise.resolve();
					});

					const { trigger } = createAutosave(saveFn, delayMs);

					trigger();
					await vi.advanceTimersByTimeAsync(delayMs);

					// Allow microtask queue to drain for any pending recursion
					await vi.advanceTimersByTimeAsync(0);

					// On unfixed code, saveFn will be called CALL_LIMIT times (100)
					// due to infinite recursion. We assert it must be bounded to ≤ 5.
					expect(saveFn.mock.calls.length).toBeLessThanOrEqual(MAX_ALLOWED_CALLS);
				}
			),
			{ numRuns: 20, timeout: 15000 }
		);
	});

	it('flush() path: saveFn call count is bounded when saveFn always rejects', async () => {
		await fc.assert(
			fc.asyncProperty(
				fc.string({ minLength: 1, maxLength: 100 }),
				fc.integer({ min: 50, max: 2000 }),
				async (errorMessage, delayMs) => {
					let callCount = 0;
					const saveFn = vi.fn().mockImplementation(() => {
						callCount++;
						if (callCount <= CALL_LIMIT) {
							return Promise.reject(new Error(errorMessage));
						}
						return Promise.resolve();
					});

					const { flush } = createAutosave(saveFn, delayMs);

					await flush();

					// Allow microtask queue to drain
					await vi.advanceTimersByTimeAsync(0);

					// On unfixed code, flush → execute() → infinite recursion
					expect(saveFn.mock.calls.length).toBeLessThanOrEqual(MAX_ALLOWED_CALLS);
				}
			),
			{ numRuns: 20, timeout: 15000 }
		);
	});
});
