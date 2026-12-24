import type { DebouncedAsyncFunction, DebounceAsyncOptions } from '../types/index'

const ABORTED = Symbol('debounceAsync.aborted')

type Resolver<T> = { resolve: (v: T) => void; reject: (e: unknown) => void }

/**
 * Async-aware debounce. Calling the wrapper returns a Promise that resolves
 * with the result of the *next* actual invocation. All calls within the same
 * debounce window share a single pending Promise - the result is fanned out
 * to every caller.
 *
 * Cancellation: if `abortInFlight` is true (default), starting a new debounce
 * cycle while a previous invocation is still running aborts that previous
 * invocation via AbortSignal. Set `passSignal: true` to receive the signal as
 * the last argument of `func` (typically passed to `fetch`).
 *
 * `cancel()` rejects pending and in-flight calls but leaves the function
 * usable; aborting `options.signal` disables it permanently.
 *
 * @example
 * ```typescript
 * const search = debounceAsync(
 *   async (query: string, signal: AbortSignal) => {
 *     const r = await fetch(`/api?q=${query}`, { signal });
 *     return r.json();
 *   },
 *   300,
 *   { passSignal: true }
 * );
 *
 * const results = await search('hello');  // resolves with the latest result
 * ```
 */
export function debounceAsync<Args extends unknown[], Return>(
  func: (...args: [...Args, AbortSignal]) => Promise<Return>,
  wait: number,
  options: DebounceAsyncOptions & { passSignal: true },
): DebouncedAsyncFunction<Args, Return>
export function debounceAsync<Args extends unknown[], Return>(
  func: (...args: Args) => Promise<Return>,
  wait: number,
  options?: DebounceAsyncOptions & { passSignal?: false },
): DebouncedAsyncFunction<Args, Return>
export function debounceAsync<Args extends unknown[], Return>(
  // Implementation signature broad enough to satisfy both overloads.
  func:
    ((...args: Args) => Promise<Return>) | ((...args: [...Args, AbortSignal]) => Promise<Return>),
  wait: number,
  options?: DebounceAsyncOptions,
): DebouncedAsyncFunction<Args, Return> {
  const fn = func as (...args: unknown[]) => Promise<Return>
  const {
    abortInFlight = true,
    passSignal = false,
    signal: externalSignal,
    leading = false,
    trailing = true,
  } = options ?? {}

  let timeoutId: ReturnType<typeof setTimeout> | undefined
  let lastArgs: Args | undefined
  let callContext: unknown

  // Callers waiting for the *next* invocation. When invocation actually
  // starts, the current array is captured by that invocation and reset here
  // so subsequent callers form a new group.
  let waitingResolvers: Array<Resolver<Return>> = []
  let waitingPromise: Promise<Return> | undefined

  let inFlightController: AbortController | undefined
  let disabled = false
  // With `trailing: false`, calls made inside a window share the result of the
  // leading invocation that opened it.
  let leadingPromise: Promise<Return> | undefined

  function settleGroup(
    group: Array<Resolver<Return>>,
    value: Return | typeof ABORTED,
    error?: unknown,
  ): void {
    if (value === ABORTED) {
      for (const r of group) r.reject(error)
    } else {
      for (const r of group) r.resolve(value)
    }
  }

  async function invoke(args: Args, ctx: unknown): Promise<void> {
    // Capture the resolvers waiting at the moment invocation starts. Future
    // callers form a new group and won't be affected by this invocation's
    // outcome (especially abort).
    const myResolvers = waitingResolvers
    waitingResolvers = []
    waitingPromise = undefined

    if (abortInFlight && inFlightController) {
      inFlightController.abort()
    }
    const controller = new AbortController()
    inFlightController = controller

    try {
      const callArgs = passSignal
        ? ([...args, controller.signal] as unknown[])
        : (args as unknown[])
      const value = await fn.apply(ctx, callArgs)
      if (controller.signal.aborted) {
        settleGroup(
          myResolvers,
          ABORTED,
          controller.signal.reason ?? new DOMException('Aborted', 'AbortError'),
        )
        return
      }
      settleGroup(myResolvers, value)
    } catch (err) {
      settleGroup(myResolvers, ABORTED, err)
    } finally {
      if (inFlightController === controller) {
        inFlightController = undefined
      }
    }
  }

  function joinWaiting(): Promise<Return> {
    if (waitingPromise) {
      // Add a resolver to the existing group; every member is settled together
      // via settleGroup, so the new resolver receives the same outcome as the
      // shared promise.
      return new Promise<Return>((resolve, reject) => {
        waitingResolvers.push({ resolve, reject })
      })
    }
    waitingPromise = new Promise<Return>((resolve, reject) => {
      waitingResolvers.push({ resolve, reject })
    })
    return waitingPromise
  }

  const debounced = function (this: unknown, ...args: Args): Promise<Return> {
    if (disabled) {
      return Promise.reject(new DOMException('Aborted', 'AbortError'))
    }
    if (!leading && !trailing) {
      return Promise.reject(new TypeError('debounceAsync: leading and trailing both disabled'))
    }

    const opensWindow = timeoutId === undefined
    if (timeoutId !== undefined) clearTimeout(timeoutId)
    timeoutId = setTimeout(() => {
      timeoutId = undefined
      leadingPromise = undefined
      if (lastArgs !== undefined) {
        const a = lastArgs
        const c = callContext
        lastArgs = undefined
        callContext = undefined
        // invoke catches its own errors; the .catch is defensive
        invoke(a, c).catch(() => {})
      }
    }, wait)

    if (leading && opensWindow) {
      const promise = joinWaiting()
      if (!trailing) leadingPromise = promise
      invoke(args, this).catch(() => {})
      return promise
    }
    if (leadingPromise) return leadingPromise

    lastArgs = args
    callContext = this
    return joinWaiting()
  } as DebouncedAsyncFunction<Args, Return>

  debounced.cancel = (reason?: unknown): void => {
    leadingPromise = undefined
    if (timeoutId !== undefined) {
      clearTimeout(timeoutId)
      timeoutId = undefined
    }
    if (inFlightController) {
      inFlightController.abort(reason)
      inFlightController = undefined
    }
    const group = waitingResolvers
    waitingResolvers = []
    waitingPromise = undefined
    settleGroup(group, ABORTED, reason ?? new DOMException('Aborted', 'AbortError'))
    lastArgs = undefined
    callContext = undefined
  }

  debounced.flush = (): Promise<Return | undefined> => {
    if (timeoutId === undefined) {
      return Promise.resolve(undefined)
    }
    clearTimeout(timeoutId)
    timeoutId = undefined
    leadingPromise = undefined
    if (lastArgs === undefined) return Promise.resolve(undefined)
    const promise = waitingPromise ?? joinWaiting()
    const a = lastArgs
    const c = callContext
    lastArgs = undefined
    invoke(a, c).catch(() => {})
    return promise
  }

  debounced.pending = (): boolean => timeoutId !== undefined || inFlightController !== undefined

  if (externalSignal) {
    if (externalSignal.aborted) {
      disabled = true
    } else {
      externalSignal.addEventListener(
        'abort',
        () => {
          disabled = true
          debounced.cancel(externalSignal.reason)
        },
        { once: true },
      )
    }
  }

  return debounced
}
