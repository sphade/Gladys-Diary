/**
 * Creates a debounced autosave controller that queues changes while
 * a save is in-flight and retries on failure.
 *
 * @param saveFn - Async function that persists the current state
 * @param delayMs - Debounce delay in milliseconds (default: 1000)
 * @param options - Optional configuration for retry behavior
 * @param options.isRetryable - Predicate to determine if an error is retryable (default: all errors retryable)
 * @param options.maxRetries - Maximum consecutive failures before stopping retries (default: 3)
 * @returns Object with `trigger` (debounced save) and `flush` (immediate save)
 */
export function createAutosave(
	saveFn: () => Promise<void>,
	delayMs: number = 1000,
	options?: { isRetryable?: (error: unknown) => boolean; maxRetries?: number }
): { trigger: () => void; flush: () => Promise<void> } {
	const isRetryable = options?.isRetryable ?? (() => true);
	const maxRetries = options?.maxRetries ?? 3;

	let timer: ReturnType<typeof setTimeout> | null = null;
	let inflight = false;
	let pendingAfterInflight = false;
	let consecutiveFailures = 0;

	async function execute(): Promise<void> {
		if (inflight) {
			pendingAfterInflight = true;
			return;
		}
		inflight = true;
		try {
			await saveFn();
			consecutiveFailures = 0;
		} catch (error: unknown) {
			consecutiveFailures++;
			if (isRetryable(error) && consecutiveFailures < maxRetries) {
				pendingAfterInflight = true;
			}
		} finally {
			inflight = false;
			if (pendingAfterInflight) {
				pendingAfterInflight = false;
				execute();
			}
		}
	}

	function trigger(): void {
		if (timer) clearTimeout(timer);
		timer = setTimeout(() => {
			timer = null;
			execute();
		}, delayMs);
	}

	async function flush(): Promise<void> {
		if (timer) {
			clearTimeout(timer);
			timer = null;
		}
		await execute();
	}

	return { trigger, flush };
}
