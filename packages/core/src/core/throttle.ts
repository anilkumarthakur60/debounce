import type { ThrottledFunction, ThrottleOptions } from '../types/index'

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
  options?: ThrottleOptions,
): ThrottledFunction<Args, Return> {
  const { leading = true, trailing = true, maxWait, signal } = options ?? {}
  const interval =
    maxWait !== undefined && Number.isFinite(maxWait) ? Math.max(maxWait, wait) : wait

  let timeoutId: ReturnType<typeof setTimeout> | undefined
  // Start of the current interval: the last invocation, or the first call of a
  // burst when `leading` is false.
  let intervalStart: number | undefined
  let lastArgs: Args | undefined
  let callContext: unknown
  let result: Return | undefined
  let aborted = false

  function invokeFunc(time: number, args: Args, context: unknown): Return {
    lastArgs = undefined
    intervalStart = time
    result = func.apply(context, args)
    return result
  }

  function clearTimers(): void {
    if (timeoutId !== undefined) {
      clearTimeout(timeoutId)
      timeoutId = undefined
    }
  }

  const throttled = function (this: unknown, ...args: Args): void {
    if (aborted) return

    const time = Date.now()
    if (intervalStart === undefined || time - intervalStart >= interval) {
      if (leading) {
        clearTimers()
        invokeFunc(time, args, this)
        return
      }
      // A trailing timer that is due but hasn't fired yet still owns the
      // current interval; otherwise this call opens a new one.
      if (timeoutId === undefined) intervalStart = time
    }

    if (!trailing) return

    lastArgs = args
    callContext = this

    if (timeoutId === undefined) {
      const remaining = Math.max(0, interval - (time - (intervalStart as number)))
      timeoutId = setTimeout(() => {
        timeoutId = undefined
        if (lastArgs !== undefined) {
          invokeFunc(Date.now(), lastArgs, callContext)
        }
      }, remaining)
    }
  }

  throttled.cancel = (): void => {
    clearTimers()
    lastArgs = undefined
    callContext = undefined
    intervalStart = undefined
  }

  throttled.flush = (): Return | undefined => {
    if (lastArgs !== undefined) {
      invokeFunc(Date.now(), lastArgs, callContext)
    }
    throttled.cancel()
    return result
  }

  throttled.pending = (): boolean => timeoutId !== undefined

  if (signal) {
    if (signal.aborted) {
      aborted = true
    } else {
      signal.addEventListener(
        'abort',
        () => {
          aborted = true
          throttled.cancel()
        },
        { once: true },
      )
    }
  }

  return throttled
}
