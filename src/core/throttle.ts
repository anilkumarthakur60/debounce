import type { ThrottledFunction, ThrottleOptions } from '../types/index';

/**
 * Creates a throttled function that invokes `func` at most once per `wait` ms.
 *
 * Honors `leading`, `trailing`, an optional `maxWait` cap, and an `AbortSignal`
 * for lifetime control.
 *
 * @template Args   - The argument types of the function to throttle
 * @template Return - The return type of the function to throttle
 *
 * @example
 * ```typescript
 * const handleScroll = throttle(() => trackPosition(), 100);
 * window.addEventListener('scroll', handleScroll);
 * ```
 */
export function throttle<Args extends unknown[], Return = void>(
  func: (...args: Args) => Return,
  wait: number,
  options?: ThrottleOptions
): ThrottledFunction<Args, Return> {
  const { leading = true, trailing = true, maxWait, signal } = options ?? {};
  const resolvedMaxWait = maxWait !== undefined ? Math.max(maxWait, wait) : wait;

  let timeoutId: ReturnType<typeof setTimeout> | undefined;
  let lastInvokeTime: number | undefined;
  let lastArgs: Args | undefined;
  let callContext: unknown;
  let result: Return | undefined;
  let aborted = false;

  function invokeFunc(time: number, args: Args, context: unknown): Return {
    lastArgs = undefined;
    lastInvokeTime = time;
    result = func.apply(context, args) as Return;
    return result;
  }

  function clearTimers(): void {
    if (timeoutId !== undefined) {
      clearTimeout(timeoutId);
      timeoutId = undefined;
    }
  }

  const throttled = function (this: unknown, ...args: Args): void {
    if (aborted) return;

    const time = Date.now();
    // First call: with leading=true, fire immediately. With leading=false,
    // schedule for `wait` ms from now.
    const isFirstCall = lastInvokeTime === undefined;
    const elapsed = isFirstCall ? 0 : time - (lastInvokeTime as number);
    const isInvoking = isFirstCall ? leading : elapsed >= resolvedMaxWait;

    lastArgs = args;
    callContext = this;

    if (isInvoking) {
      invokeFunc(time, args, this);
      clearTimers();
      return;
    }

    if (isFirstCall && !leading) {
      // Initialize the cooldown clock so trailing fires at wait ms from first call.
      lastInvokeTime = time;
    }

    if (timeoutId === undefined && trailing) {
      const remaining = Math.max(0, resolvedMaxWait - elapsed);
      timeoutId = setTimeout(() => {
        timeoutId = undefined;
        if (lastArgs !== undefined) {
          invokeFunc(Date.now(), lastArgs, callContext);
        }
      }, remaining);
    }
  };

  throttled.cancel = (): void => {
    clearTimers();
    lastArgs = undefined;
    callContext = undefined;
    lastInvokeTime = undefined;
  };

  throttled.flush = (): Return | undefined => {
    if (lastArgs !== undefined) {
      invokeFunc(Date.now(), lastArgs, callContext);
    }
    throttled.cancel();
    return result;
  };

  throttled.pending = (): boolean => timeoutId !== undefined;

  if (signal) {
    if (signal.aborted) {
      aborted = true;
    } else {
      signal.addEventListener(
        'abort',
        () => {
          aborted = true;
          throttled.cancel();
        },
        { once: true }
      );
    }
  }

  return throttled;
}
