import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import fc from 'fast-check';
import { createAutosave } from '../autosave';

/**
 * Preservation Property Tests — Autosave Debounce, Retry, and Flush Behavior
 *
 * **Validates: Requirements 3.2, 3.3**
 *
 * These tests capture the baseline behavior of `createAutosave` that MUST be
 * preserved after the infinite recursion fix is applied. They test the happy
 * path behaviors (succeeding saves, single-failure retry, flush) which all
 * work correctly on the UNFIXED code.
 *
 * All tests should PASS on both unfixed and fixed code.
 */

describe('Autosave Preservation — Property-Based Tests', () => {
	beforeEach(() => {
		vi.useFakeTimers();
	});

	afterEach(() => {
		vi.useRealTimers();
	});

	/**
	 * Property 2a (Debounce Coalescing):
	 * For any number of rapid trigger() calls, only one saveFn call occurs
	 * after advancing timers by the debounce delay.
	 *
	 * **Validates: Requirements 3.2**
	 */
	it('Property 2a: rapid trigger() calls coalesce into a single saveFn call', async () => {
		await fc.assert(
			fc.asyncProperty(
				fc.integer({ min: 1, max: 50 }),
				fc.integer({ min: 50, max: 3000 }),
				async (triggerCount, delayMs) => {
					const saveFn = vi.fn().mockResolvedValue(undefined);
					const { trigger } = createAutosave(saveFn, delayMs);

					// Fire trigger() N times rapidly (no time advancement between them)
					for (let i = 0; i < triggerCount; i++) {
						trigger();
					}

					// saveFn should not have been called yet (still debouncing)
					expect(saveFn).not.toHaveBeenCalled();

					// Advance past the debounce delay
					await vi.advanceTimersByTimeAsync(delayMs);

					// Exactly one saveFn call regardless of how many triggers
					expect(saveFn).toHaveBeenCalledTimes(1);
				}
			),
			{ numRuns: 50 }
		);
	});

	/**
	 * Property 2b (Transient Error Retry):
	 * For any saveFn that fails on call N then succeeds on call N+1,
	 * the retry happens exactly once via pendingAfterInflight — total calls = 2.
	 *
	 * **Validates: Requirements 3.3**
	 */
	it('Property 2b: single transient failure triggers exactly one retry', async () => {
		await fc.assert(
			fc.asyncProperty(
				fc.integer({ min: 50, max: 3000 }),
				fc.string({ minLength: 1, maxLength: 50 }),
				async (delayMs, errorMessage) => {
					let callCount = 0;
					const saveFn = vi.fn().mockImplementation(() => {
						callCount++;
						if (callCount === 1) {
							return Promise.reject(new Error(errorMessage));
						}
						return Promise.resolve();
					});

					const { trigger } = createAutosave(saveFn, delayMs);

					trigger();
					await vi.advanceTimersByTimeAsync(delayMs);

					// Allow microtask queue to drain for the retry
					await vi.advanceTimersByTimeAsync(0);

					// First call fails, catch sets pendingAfterInflight = true,
					// finally calls execute() again, second call succeeds.
					// Total: exactly 2 calls.
					expect(saveFn).toHaveBeenCalledTimes(2);
				}
			),
			{ numRuns: 50 }
		);
	});

	/**
	 * Property 2c (Flush Immediate Execution):
	 * For any sequence of trigger() calls followed by flush(),
	 * saveFn is called exactly once (flush cancels timer and executes).
	 *
	 * **Validates: Requirements 3.2**
	 */
	it('Property 2c: flush() after trigger() calls results in exactly one saveFn call', async () => {
		await fc.assert(
			fc.asyncProperty(
				fc.integer({ min: 1, max: 50 }),
				fc.integer({ min: 50, max: 3000 }),
				async (triggerCount, delayMs) => {
					const saveFn = vi.fn().mockResolvedValue(undefined);
					const { trigger, flush } = createAutosave(saveFn, delayMs);

					// Fire trigger() N times
					for (let i = 0; i < triggerCount; i++) {
						trigger();
					}

					// saveFn not called yet (debounce timer still pending)
					expect(saveFn).not.toHaveBeenCalled();

					// flush() cancels the pending timer and executes immediately
					await flush();

					expect(saveFn).toHaveBeenCalledTimes(1);

					// Advance past the original debounce delay — no duplicate save
					await vi.advanceTimersByTimeAsync(delayMs);
					expect(saveFn).toHaveBeenCalledTimes(1);
				}
			),
			{ numRuns: 50 }
		);
	});
});
