import type { DebouncedFunction } from '../types/index';

interface IdleDeadline {
  didTimeout: boolean;
  timeRemaining(): number;
}
type IdleCallback = (deadline: IdleDeadline) => void;

interface IdleGlobals {
  requestIdleCallback?: (cb: IdleCallback, opts?: { timeout?: number }) => number;
  cancelIdleCallback?: (id: number) => void;
}

/**
 * Idle-callback-based debounce. Defers invocation until the browser is idle
 * (or until `timeout` ms have elapsed, whichever comes first). Use for
 * non-critical work — analytics, prefetching, log batching — that shouldn't
 * compete with user interactions.
 *
 * Falls back to `setTimeout(fn, timeout ?? 0)` where `requestIdleCallback`
 * isn't available (Safari, Node.js).
 *
 * @param func    - The function to defer.
 * @param timeout - Maximum delay before forcing invocation. @default 1000
 *
 * @example
 * ```typescript
 * const reportMetrics = idleDebounce(() => analytics.flush(), 2000);
 * window.addEventListener('mousemove', reportMetrics);
 * ```
 */
export function idleDebounce<Args extends unknown[], Return = void>(
  func: (...args: Args) => Return,
  timeout = 1000
): DebouncedFunction<Args, Return> {
  const g = globalThis as IdleGlobals;
  const requestIdle =
    typeof g.requestIdleCallback === 'function'
      ? g.requestIdleCallback.bind(globalThis)
      : (cb: IdleCallback): number =>
          setTimeout(
            () => cb({ didTimeout: true, timeRemaining: () => 0 }),
            timeout
          ) as unknown as number;
  const cancelIdle =
    typeof g.cancelIdleCallback === 'function'
      ? g.cancelIdleCallback.bind(globalThis)
      : (id: number): void => clearTimeout(id as unknown as ReturnType<typeof setTimeout>);

  let handle: number | undefined;
  let lastArgs: Args | undefined;
  let callContext: unknown;
  let result: Return | undefined;

  function flushPending(): Return | undefined {
    if (lastArgs !== undefined) {
      const args = lastArgs;
      const ctx = callContext;
      lastArgs = undefined;
      callContext = undefined;
      result = func.apply(ctx, args) as Return;
    }
    return result;
  }

  const debounced = function (this: unknown, ...args: Args): void {
    lastArgs = args;
    callContext = this;
    if (handle !== undefined) cancelIdle(handle);
    handle = requestIdle(
      () => {
        handle = undefined;
        flushPending();
      },
      { timeout }
    );
  };

  debounced.cancel = (): void => {
    if (handle !== undefined) {
      cancelIdle(handle);
      handle = undefined;
    }
    lastArgs = undefined;
    callContext = undefined;
  };

  debounced.flush = (): Return | undefined => {
    if (handle !== undefined) {
      cancelIdle(handle);
      handle = undefined;
    }
    return flushPending();
  };

  debounced.pending = (): boolean => handle !== undefined;

  return debounced;
}
