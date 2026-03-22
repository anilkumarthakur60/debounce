import type { DebouncedFunction, DebounceOptions } from '../types/index';

/**
 * Creates a debounced function that delays invocation until after `wait` milliseconds
 * have elapsed since the last time it was invoked.
 *
 * @template Args - The argument types of the function to debounce
 * @param func - The function to debounce
 * @param wait - The number of milliseconds to delay
 * @param options - Configuration options
 * @returns A debounced function with `cancel`, `flush`, and `pending` methods
 *
 * @example
 * ```typescript
 * const handleSearch = debounce((query: string) => {
 *   console.log('Searching for:', query);
 * }, 300);
 *
 * handleSearch('typescript');
 * handleSearch('typescript'); // Only last call executes after 300ms
 * ```
 */
export function debounce<Args extends unknown[]>(
    func: (...args: Args) => void,
    wait: number,
    options?: DebounceOptions
): DebouncedFunction<Args> {
    const { leading = false, trailing = true, maxWait } = options || {};

    let timeoutId: ReturnType<typeof setTimeout> | undefined;
    let maxWaitTimeoutId: ReturnType<typeof setTimeout> | undefined;
    let lastInvokeTime = 0;
    let lastArgs: Args | undefined;
    let lastThis: unknown;
    let result: void;

    function invokeFunc(time: number): void {
        const args = lastArgs!;
        lastArgs = undefined;
        lastInvokeTime = time;
        result = func.apply(lastThis, args);
    }

    function shouldInvoke(time: number): boolean {
        if (lastInvokeTime === 0) return leading;
        const timeSinceLastInvoke = time - lastInvokeTime;
        return timeSinceLastInvoke >= wait;
    }

    const debounced = function (this: unknown, ...args: Args): void {
        const time = Date.now();
        const isInvoking = shouldInvoke(time);

        lastArgs = args;
        lastThis = this;

        // Clear existing timeout
        if (timeoutId !== undefined) {
            clearTimeout(timeoutId);
        }

        // Clear existing maxWait timeout
        if (maxWaitTimeoutId !== undefined) {
            clearTimeout(maxWaitTimeoutId);
        }

        if (isInvoking && leading) {
            invokeFunc(time);
        }

        timeoutId = setTimeout(() => {
            const time = Date.now();
            if (trailing && lastArgs !== undefined) {
                invokeFunc(time);
            }
            timeoutId = undefined;
            maxWaitTimeoutId = undefined;
        }, wait);

        // Handle maxWait
        if (maxWait !== undefined && maxWaitTimeoutId === undefined) {
            maxWaitTimeoutId = setTimeout(() => {
                if (lastArgs !== undefined) {
                    invokeFunc(Date.now());
                    if (timeoutId !== undefined) {
                        clearTimeout(timeoutId);
                        timeoutId = undefined;
                    }
                }
                maxWaitTimeoutId = undefined;
            }, maxWait);
        }
    };

    debounced.cancel = (): void => {
        if (timeoutId !== undefined) {
            clearTimeout(timeoutId);
        }
        if (maxWaitTimeoutId !== undefined) {
            clearTimeout(maxWaitTimeoutId);
        }
        timeoutId = undefined;
        maxWaitTimeoutId = undefined;
        lastArgs = undefined;
    };

    debounced.flush = (): void => {
        if (lastArgs !== undefined) {
            invokeFunc(Date.now());
        }
        debounced.cancel();
    };

    debounced.pending = (): boolean => {
        return timeoutId !== undefined || maxWaitTimeoutId !== undefined;
    };

    return debounced;
}
