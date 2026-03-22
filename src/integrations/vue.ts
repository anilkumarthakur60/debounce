import { onBeforeUnmount } from 'vue';
import { debounce, throttle } from '../core/index';
import type { DebouncedFunction, DebounceOptions, ThrottledFunction, ThrottleOptions } from '../types/index';

/**
 * Vue 3 composable for debouncing a callback function.
 * Automatically handles cleanup on component unmount.
 *
 * @template Args - The argument types of the callback
 * @param callback - Function to debounce
 * @param delay - Debounce delay in milliseconds
 * @param options - Debounce configuration options
 * @returns Debounced function with cancel, flush, and pending methods
 *
 * @example
 * ```typescript
 * const { handleSearch } = useDebounce((query: string) => {
 *   fetchResults(query);
 * }, 500);
 *
 * // Use in template or component logic
 * ```
 */
export function useDebounce<Args extends unknown[]>(
    callback: (...args: Args) => void,
    delay: number,
    options?: DebounceOptions
): DebouncedFunction<Args> {
    const debounced = debounce(callback, delay, options);

    onBeforeUnmount(() => {
        debounced.cancel();
    });

    return debounced;
}

/**
 * Vue 3 composable for throttling a callback function.
 * Automatically handles cleanup on component unmount.
 *
 * @template Args - The argument types of the callback
 * @param callback - Function to throttle
 * @param wait - Throttle wait time in milliseconds
 * @param options - Throttle configuration options
 * @returns Throttled function with cancel, flush, and pending methods
 *
 * @example
 * ```typescript
 * const { handleScroll } = useThrottle(() => {
 *   updateScrollPosition();
 * }, 100);
 * ```
 */
export function useThrottle<Args extends unknown[]>(
    callback: (...args: Args) => void,
    wait: number,
    options?: ThrottleOptions
): ThrottledFunction<Args> {
    const throttled = throttle(callback, wait, options);

    onBeforeUnmount(() => {
        throttled.cancel();
    });

    return throttled;
}
