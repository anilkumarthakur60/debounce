import type { ThrottledFunction } from '../types/index';

/**
 * `requestAnimationFrame`-based throttle. The wrapped function fires at most
 * once per animation frame (~16ms at 60fps), aligned to the browser's paint
 * cycle. Ideal for scroll, resize, mousemove, and pointer handlers — using a
 * setTimeout-based throttle for these often drops frames or causes jank.
 *
 * Outside the browser (Node.js, tests) it falls back to `setTimeout(fn, 16)`.
 *
 * @example
 * ```typescript
 * const onScroll = rafThrottle(() => updateScrollIndicator());
 * window.addEventListener('scroll', onScroll, { passive: true });
 * ```
 */
export function rafThrottle<Args extends unknown[], Return = void>(
  func: (...args: Args) => Return
): ThrottledFunction<Args, Return> {
  const raf =
    typeof globalThis.requestAnimationFrame === 'function'
      ? globalThis.requestAnimationFrame
      : (cb: FrameRequestCallback): number =>
          setTimeout(() => cb(performance.now()), 16) as unknown as number;
  const cancelRaf =
    typeof globalThis.cancelAnimationFrame === 'function'
      ? globalThis.cancelAnimationFrame
      : (id: number): void => clearTimeout(id as unknown as ReturnType<typeof setTimeout>);

  let frameId: number | undefined;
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

  const throttled = function (this: unknown, ...args: Args): void {
    lastArgs = args;
    callContext = this;
    if (frameId !== undefined) return;
    frameId = raf(() => {
      frameId = undefined;
      flushPending();
    });
  };

  throttled.cancel = (): void => {
    if (frameId !== undefined) {
      cancelRaf(frameId);
      frameId = undefined;
    }
    lastArgs = undefined;
    callContext = undefined;
  };

  throttled.flush = (): Return | undefined => {
    if (frameId !== undefined) {
      cancelRaf(frameId);
      frameId = undefined;
    }
    return flushPending();
  };

  throttled.pending = (): boolean => frameId !== undefined;

  return throttled;
}
