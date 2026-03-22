import type { ThrottledFunction, ThrottleOptions } from '../types/index';

/**
 * Creates a throttled function that invokes `func` at most once per `wait` milliseconds.
 *
 * @template Args - The argument types of the function to throttle
 * @param func - The function to throttle
 * @param wait - The number of milliseconds to throttle
 * @param options - Configuration options
 * @returns A throttled function with `cancel`, `flush`, and `pending` methods
 *
 * @example
 * ```typescript
 * const handleScroll = throttle((event: Event) => {
 *   console.log('Scroll position:', window.scrollY);
 * }, 100);
 *
 * window.addEventListener('scroll', handleScroll);
 * ```
 */
export function throttle<Args extends unknown[]>(
    func: (...args: Args) => void,
    wait: number,
    options?: ThrottleOptions
): ThrottledFunction<Args> {
    const { leading = true, trailing = true } = options || {};

    let timeoutId: ReturnType<typeof setTimeout> | undefined;
    let maxWaitTimeoutId: ReturnType<typeof setTimeout> | undefined;
    let lastInvokeTime = leading ? 0 : Date.now();
    let lastArgs: Args | undefined;
    let lastThis: unknown;

    function invokeFunc(time: number): void {
        const args = lastArgs!;
        lastArgs = undefined;
        lastInvokeTime = time;
        func.apply(lastThis, args);
    }

    const throttled = function (this: unknown, ...args: Args): void {
        const time = Date.now();
        const isInvoking =
            lastInvokeTime === 0 && !leading ? false : time - lastInvokeTime >= wait;

        lastArgs = args;
        lastThis = this;

        if (isInvoking) {
            invokeFunc(time);
            if (timeoutId !== undefined) {
                clearTimeout(timeoutId);
                timeoutId = undefined;
            }
            if (maxWaitTimeoutId !== undefined) {
                clearTimeout(maxWaitTimeoutId);
                maxWaitTimeoutId = undefined;
            }
            return;
        }

        if (!timeoutId && trailing) {
            timeoutId = setTimeout(() => {
                if (lastArgs !== undefined) {
                    invokeFunc(Date.now());
                }
                timeoutId = undefined;
            }, wait - (time - lastInvokeTime));
        }
    };

    throttled.cancel = (): void => {
        if (timeoutId !== undefined) {
            clearTimeout(timeoutId);
        }
        if (maxWaitTimeoutId !== undefined) {
            clearTimeout(maxWaitTimeoutId);
        }
        timeoutId = undefined;
        maxWaitTimeoutId = undefined;
        lastArgs = undefined;
        lastInvokeTime = leading ? 0 : Date.now();
    };

    throttled.flush = (): void => {
        if (lastArgs !== undefined) {
            invokeFunc(Date.now());
        }
        throttled.cancel();
    };

    throttled.pending = (): boolean => {
        return timeoutId !== undefined || maxWaitTimeoutId !== undefined;
    };

    return throttled;
}
