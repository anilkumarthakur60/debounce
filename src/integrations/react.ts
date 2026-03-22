import { useEffect, useMemo, useRef } from 'react';
import { debounce, throttle } from '../core/index';
import type { DebouncedFunction, DebounceOptions, ThrottledFunction, ThrottleOptions } from '../types/index';

/**
 * React hook for debouncing a callback function.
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
 * const handleSearch = useDebounce((query: string) => {
 *   fetchResults(query);
 * }, 500);
 *
 * return <input onChange={(e) => handleSearch(e.target.value)} />;
 * ```
 */
export function useDebounce<Args extends unknown[]>(
    callback: (...args: Args) => void,
    delay: number,
    options?: DebounceOptions
): DebouncedFunction<Args> {
    const callbackRef = useRef<(...args: Args) => void>(callback);

    useEffect(() => {
        callbackRef.current = callback;
    }, [callback]);

    const debounced = useMemo(
        () =>
            debounce(
                (...args: Args) => callbackRef.current(...args),
                delay,
                options
            ),
        [delay, options]
    );

    useEffect(() => {
        return () => {
            debounced.cancel();
        };
    }, [debounced]);

    return debounced;
}

/**
 * React hook for throttling a callback function.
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
 * const handleScroll = useThrottle(() => {
 *   updateScrollPosition();
 * }, 100);
 *
 * return <div onScroll={handleScroll} />;
 * ```
 */
export function useThrottle<Args extends unknown[]>(
    callback: (...args: Args) => void,
    wait: number,
    options?: ThrottleOptions
): ThrottledFunction<Args> {
    const callbackRef = useRef<(...args: Args) => void>(callback);

    useEffect(() => {
        callbackRef.current = callback;
    }, [callback]);

    const throttled = useMemo(
        () =>
            throttle(
                (...args: Args) => callbackRef.current(...args),
                wait,
                options
            ),
        [wait, options]
    );

    useEffect(() => {
        return () => {
            throttled.cancel();
        };
    }, [throttled]);

    return throttled;
}
