import type { ThrottledFunction, ThrottleOptions } from '../types/index';

/**
 * Creates a throttled function that invokes `func` at most once per `wait` milliseconds.
 *
 * @template Args   - The argument types of the function to throttle
 * @template Return - The return type of the function to throttle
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
export function throttle<Args extends unknown[], Return = void>(
  func: (...args: Args) => Return,
  wait: number,
  options?: ThrottleOptions
): ThrottledFunction<Args, Return> {
  const { leading = true, trailing = true } = options || {};

  let timeoutId: ReturnType<typeof setTimeout> | undefined;
  let maxWaitTimeoutId: ReturnType<typeof setTimeout> | undefined;
  let lastInvokeTime = leading ? 0 : Date.now();
  let lastArgs: Args | undefined;
  // Capture call context once at entry for use in deferred setTimeout callbacks
  let callContext: unknown;
  let result: Return | undefined;

  function invokeFunc(time: number, args: Args, context: unknown): Return {
    lastArgs = undefined;
    lastInvokeTime = time;
    result = func.apply(context, args) as Return;
    return result;
  }

  const throttled = function (this: unknown, ...args: Args): void {
    const time = Date.now();
    const isInvoking = lastInvokeTime === 0 && !leading ? false : time - lastInvokeTime >= wait;

    lastArgs = args;
    callContext = this;

    if (isInvoking) {
      invokeFunc(time, args, this);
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
      timeoutId = setTimeout(
        () => {
          if (lastArgs !== undefined) {
            invokeFunc(Date.now(), lastArgs, callContext);
          }
          timeoutId = undefined;
        },
        wait - (time - lastInvokeTime)
      );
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

  throttled.flush = (): Return | undefined => {
    if (lastArgs !== undefined) {
      invokeFunc(Date.now(), lastArgs, callContext);
    }
    throttled.cancel();
    return result;
  };

  throttled.pending = (): boolean => {
    return timeoutId !== undefined || maxWaitTimeoutId !== undefined;
  };

  return throttled;
}
