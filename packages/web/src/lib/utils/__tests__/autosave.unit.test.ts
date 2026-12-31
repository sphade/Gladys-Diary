import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { createAutosave } from '../autosave';

describe('createAutosave', () => {
	beforeEach(() => {
		vi.useFakeTimers();
	});

	afterEach(() => {
		vi.useRealTimers();
	});

	it('debounces rapid triggers into a single save call', async () => {
		const saveFn = vi.fn().mockResolvedValue(undefined);
		const { trigger } = createAutosave(saveFn, 1000);

		trigger();
		trigger();
		trigger();

		expect(saveFn).not.toHaveBeenCalled();

		await vi.advanceTimersByTimeAsync(1000);

		expect(saveFn).toHaveBeenCalledTimes(1);
	});

	it('resets the debounce timer on each trigger', async () => {
		const saveFn = vi.fn().mockResolvedValue(undefined);
		const { trigger } = createAutosave(saveFn, 1000);

		trigger();
		await vi.advanceTimersByTimeAsync(800);
		trigger(); // resets the timer

		await vi.advanceTimersByTimeAsync(800);
		expect(saveFn).not.toHaveBeenCalled();

		await vi.advanceTimersByTimeAsync(200);
		expect(saveFn).toHaveBeenCalledTimes(1);
	});

	it('queues a save when triggered while in-flight', async () => {
		let resolveInflight: () => void;
		const saveFn = vi.fn().mockImplementation(
			() => new Promise<void>((resolve) => { resolveInflight = resolve; })
		);
		const { trigger } = createAutosave(saveFn, 1000);

		// First trigger fires after debounce
		trigger();
		await vi.advanceTimersByTimeAsync(1000);
		expect(saveFn).toHaveBeenCalledTimes(1);

		// Trigger again while first save is in-flight
		trigger();
		await vi.advanceTimersByTimeAsync(1000);

		// Resolve the first in-flight save
		resolveInflight!();
		await vi.advanceTimersByTimeAsync(0);

		// The queued save should have executed
		expect(saveFn).toHaveBeenCalledTimes(2);
	});

	it('retries on failure by marking as pending', async () => {
		let callCount = 0;
		const saveFn = vi.fn().mockImplementation(() => {
			callCount++;
			if (callCount === 1) return Promise.reject(new Error('network error'));
			return Promise.resolve();
		});
		const { trigger } = createAutosave(saveFn, 1000);

		// First trigger — will fail, then retry immediately via pendingAfterInflight
		trigger();
		await vi.advanceTimersByTimeAsync(1000);

		// Both the failed call and the automatic retry should have happened
		expect(saveFn).toHaveBeenCalledTimes(2);
	});

	it('flush cancels pending timer and saves immediately', async () => {
		const saveFn = vi.fn().mockResolvedValue(undefined);
		const { trigger, flush } = createAutosave(saveFn, 1000);

		trigger();
		expect(saveFn).not.toHaveBeenCalled();

		await flush();
		expect(saveFn).toHaveBeenCalledTimes(1);

		// The original timer should not fire a duplicate save
		await vi.advanceTimersByTimeAsync(1000);
		expect(saveFn).toHaveBeenCalledTimes(1);
	});

	it('flush with no pending timer still executes save', async () => {
		const saveFn = vi.fn().mockResolvedValue(undefined);
		const { flush } = createAutosave(saveFn, 1000);

		await flush();
		expect(saveFn).toHaveBeenCalledTimes(1);
	});

	it('uses default 1000ms delay', async () => {
		const saveFn = vi.fn().mockResolvedValue(undefined);
		const { trigger } = createAutosave(saveFn);

		trigger();
		await vi.advanceTimersByTimeAsync(999);
		expect(saveFn).not.toHaveBeenCalled();

		await vi.advanceTimersByTimeAsync(1);
		expect(saveFn).toHaveBeenCalledTimes(1);
	});
});
