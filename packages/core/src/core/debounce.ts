import type { DebouncedFunction, DebounceOptions } from '../types/index'

/**
 * Creates a debounced function that delays invoking `func` until after `wait`
 * milliseconds have elapsed since the last time it was called.
 *
 * Supports leading-edge invocation, trailing-edge invocation, a `maxWait` cap
 * that forces invocation if calls keep coming, and an `AbortSignal` to wire
 * cleanup to an external lifetime.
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
 * save('world');  // resets timer - only 'world' is saved after 500 ms
 *
 * save.flush();   // force immediate invocation
 * save.cancel();  // drop pending invocation
 * ```
 */
export function debounce<Args extends unknown[], Return = void>(
  func: (...args: Args) => Return,
  wait: number,
  options?: DebounceOptions,
): DebouncedFunction<Args, Return> {
  return createDebounce(func, wait, options)
}

/**
 * Internal implementation behind {@link debounce}. `onSettled` runs whenever a
 * debounce window closes, whether or not it invoked `func`.
 */
export function createDebounce<Args extends unknown[], Return>(
  func: (...args: Args) => Return,
  wait: number,
  options?: DebounceOptions,
  onSettled?: () => void,
): DebouncedFunction<Args, Return> {
  const { leading = false, trailing = true, maxWait, signal } = options ?? {}
  const hasMaxWait = maxWait !== undefined && Number.isFinite(maxWait)
  const resolvedMaxWait = hasMaxWait ? Math.max(maxWait, wait) : 0

  let timeoutId: ReturnType<typeof setTimeout> | undefined
  let maxWaitTimeoutId: ReturnType<typeof setTimeout> | undefined
  let lastInvokeTime: number | undefined
  let lastCallTime: number | undefined
  let lastArgs: Args | undefined
  let callContext: unknown
  let result: Return | undefined
  let aborted = false

  function clearTimers(): void {
    if (timeoutId !== undefined) {
      clearTimeout(timeoutId)
      timeoutId = undefined
    }
    if (maxWaitTimeoutId !== undefined) {
      clearTimeout(maxWaitTimeoutId)
      maxWaitTimeoutId = undefined
    }
  }

  function invokeFunc(time: number): Return {
    const args = lastArgs as Args
    const context = callContext
    lastArgs = undefined
    callContext = undefined
    lastInvokeTime = time
    result = func.apply(context, args)
    return result
  }

  function shouldInvoke(time: number): boolean {
    if (lastCallTime === undefined) return true
    const timeSinceLastCall = time - lastCallTime
    const timeSinceLastInvoke = lastInvokeTime !== undefined ? time - lastInvokeTime : Infinity
    return (
      timeSinceLastCall >= wait ||
      timeSinceLastCall < 0 ||
      (hasMaxWait && timeSinceLastInvoke >= resolvedMaxWait)
    )
  }

  function trailingEdge(time: number): Return | undefined {
    // Clear BOTH timers - whichever didn't fire would otherwise leak.
    clearTimers()
    try {
      if (trailing && lastArgs !== undefined) {
        return invokeFunc(time)
      }
      lastArgs = undefined
      callContext = undefined
      return result
    } finally {
      onSettled?.()
    }
  }

  function timerExpired(): void {
    const time = Date.now()
    if (shouldInvoke(time)) {
      trailingEdge(time)
      return
    }
    const timeSinceLastCall = lastCallTime !== undefined ? time - lastCallTime : 0
    const timeSinceLastInvoke = lastInvokeTime !== undefined ? time - lastInvokeTime : 0
    const timeWaiting = wait - timeSinceLastCall
    const remaining = hasMaxWait
      ? Math.min(timeWaiting, resolvedMaxWait - timeSinceLastInvoke)
      : timeWaiting
    timeoutId = setTimeout(timerExpired, remaining)
  }

  function leadingEdge(time: number): void {
    lastInvokeTime = time
    timeoutId = setTimeout(timerExpired, wait)
    if (hasMaxWait) {
      maxWaitTimeoutId = setTimeout(timerExpired, resolvedMaxWait)
    }
    if (leading) {
      invokeFunc(time)
    }
  }

  const debounced = function (this: unknown, ...args: Args): void {
    if (aborted) return

    const time = Date.now()
    const isInvoking = shouldInvoke(time)

    lastArgs = args
    callContext = this
    lastCallTime = time

    if (isInvoking) {
      if (timeoutId === undefined) {
        leadingEdge(time)
        return
      }
      if (hasMaxWait) {
        clearTimers()
        timeoutId = setTimeout(timerExpired, wait)
        maxWaitTimeoutId = setTimeout(timerExpired, resolvedMaxWait)
        invokeFunc(time)
        return
      }
    }

    if (timeoutId !== undefined) clearTimeout(timeoutId)
    timeoutId = setTimeout(timerExpired, wait)
  }

  debounced.cancel = (): void => {
    clearTimers()
    lastCallTime = undefined
    lastArgs = undefined
    callContext = undefined
    lastInvokeTime = undefined
  }

  debounced.flush = (): Return | undefined => {
    if (timeoutId !== undefined || maxWaitTimeoutId !== undefined) {
      return trailingEdge(Date.now())
    }
    return result
  }

  debounced.pending = (): boolean => timeoutId !== undefined || maxWaitTimeoutId !== undefined

  if (signal) {
    if (signal.aborted) {
      aborted = true
    } else {
      signal.addEventListener(
        'abort',
        () => {
          aborted = true
          debounced.cancel()
        },
        { once: true },
      )
    }
  }

  return debounced
}
