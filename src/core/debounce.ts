import type { DebouncedFunction, DebounceOptions } from '../types/index';

/**
 * Creates a debounced function that delays invoking `func` until after `wait`
 * milliseconds have elapsed since the last time it was called.
 *
 * Supports leading-edge invocation, trailing-edge invocation, and a `maxWait`
 * cap that forces invocation if the function keeps being called continuously.
 *
 * @template Args   - Tuple of argument types the wrapped function accepts.
 * @template Return - Return type of the wrapped function.
 *
 * @param func    - The function to debounce.
 * @param wait    - Milliseconds to delay.
 * @param options - Behaviour options.
 * @returns A debounced wrapper with `cancel`, `flush`, and `pending` helpers.
 *
 * @example
 * ```typescript
 * const save = debounce(async (text: string) => api.save(text), 500);
 *
 * save('hello');  // deferred
 * save('world');  // resets timer — only 'world' is saved after 500 ms
 *
 * save.flush();   // force immediate invocation
 * save.cancel();  // drop pending invocation
 * ```
 */
export function debounce<Args extends unknown[], Return = void>(
  func: (...args: Args) => Return,
  wait: number,
  options?: DebounceOptions
): DebouncedFunction<Args, Return> {
  const { leading = false, trailing = true, maxWait } = options ?? {};
  const hasMaxWait = maxWait !== undefined;
  // When maxWait is set, the effective max-wait is at least `wait`.
  const resolvedMaxWait = hasMaxWait ? Math.max(maxWait as number, wait) : 0;

  let timeoutId: ReturnType<typeof setTimeout> | undefined;
  let maxWaitTimeoutId: ReturnType<typeof setTimeout> | undefined;
  let lastInvokeTime = 0;
  let lastCallTime: number | undefined;
  let lastArgs: Args | undefined;
  let callContext: unknown;
  let result: Return | undefined;

  // ─── Internal helpers ────────────────────────────────────────────────────

  function invokeFunc(time: number): Return {
    const args = lastArgs as Args;
    const context = callContext;
    lastArgs = undefined;
    callContext = undefined;
    lastInvokeTime = time;
    // `apply` thisArg is typed `any` in lib.d.ts — no explicit `any` here.
    result = func.apply(context, args) as Return;
    return result;
  }

  /**
   * Returns `true` when enough time has passed to trigger a new invocation.
   * Evaluated on every call and also when the trailing timer expires.
   */
  function shouldInvoke(time: number): boolean {
    if (lastCallTime === undefined) {
      // Very first call ever.
      return true;
    }
    const timeSinceLastCall = time - lastCallTime;
    const timeSinceLastInvoke = time - lastInvokeTime;
    return (
      timeSinceLastCall >= wait ||
      timeSinceLastCall < 0 || // system clock moved backward
      (hasMaxWait && timeSinceLastInvoke >= resolvedMaxWait)
    );
  }

  function trailingEdge(time: number): Return | undefined {
    timeoutId = undefined;

    // Always cancel the maxWait timer when the trailing edge fires.
    if (maxWaitTimeoutId !== undefined) {
      clearTimeout(maxWaitTimeoutId);
      maxWaitTimeoutId = undefined;
    }

    if (trailing && lastArgs !== undefined) {
      return invokeFunc(time);
    }

    lastArgs = undefined;
    callContext = undefined;
    return result;
  }

  function timerExpired(): void {
    const time = Date.now();
    if (shouldInvoke(time)) {
      trailingEdge(time);
      return;
    }
    // Not time yet — reschedule for the remaining duration.
    const timeSinceLastCall = lastCallTime !== undefined ? time - lastCallTime : 0;
    const timeSinceLastInvoke = time - lastInvokeTime;
    const timeWaiting = wait - timeSinceLastCall;
    const remaining = hasMaxWait
      ? Math.min(timeWaiting, resolvedMaxWait - timeSinceLastInvoke)
      : timeWaiting;
    timeoutId = setTimeout(timerExpired, remaining);
  }

  function leadingEdge(time: number): void {
    lastInvokeTime = time;
    timeoutId = setTimeout(timerExpired, wait);
    if (leading) {
      invokeFunc(time);
    }
  }

  // ─── Public debounced function ───────────────────────────────────────────

  const debounced = function (this: unknown, ...args: Args): void {
    const time = Date.now();
    const isInvoking = shouldInvoke(time);

    lastArgs = args;
    callContext = this;
    lastCallTime = time;

    if (isInvoking) {
      if (timeoutId === undefined) {
        // First call in a new quiet period.
        leadingEdge(time);
        return;
      }
      if (hasMaxWait) {
        // maxWait expired while the debounce timer was ticking:
        // invoke immediately and restart the wait window.
        clearTimeout(timeoutId);
        timeoutId = setTimeout(timerExpired, wait);
        invokeFunc(time);
        return;
      }
    }

    // Reset the trailing timer.
    if (timeoutId !== undefined) {
      clearTimeout(timeoutId);
    }
    timeoutId = setTimeout(timerExpired, wait);

    // Start the maxWait guard timer (only once per quiet period).
    if (hasMaxWait && maxWaitTimeoutId === undefined) {
      const timeSinceLastInvoke = time - lastInvokeTime;
      maxWaitTimeoutId = setTimeout(timerExpired, resolvedMaxWait - timeSinceLastInvoke);
    }
  };

  // ─── Helpers ─────────────────────────────────────────────────────────────

  debounced.cancel = (): void => {
    if (timeoutId !== undefined) {
      clearTimeout(timeoutId);
      timeoutId = undefined;
    }
    if (maxWaitTimeoutId !== undefined) {
      clearTimeout(maxWaitTimeoutId);
      maxWaitTimeoutId = undefined;
    }
    lastCallTime = undefined;
    lastArgs = undefined;
    callContext = undefined;
    lastInvokeTime = 0;
  };

  debounced.flush = (): Return | undefined => {
    if (timeoutId !== undefined) {
      return trailingEdge(Date.now());
    }
    return result;
  };

  debounced.pending = (): boolean => timeoutId !== undefined || maxWaitTimeoutId !== undefined;

  return debounced;
}
