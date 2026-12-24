/**
 * Options for configuring debounce behavior.
 */
export interface DebounceOptions {
  /**
   * Invoke on the leading edge of the timeout.
   * @default false
   */
  leading?: boolean

  /**
   * Invoke on the trailing edge of the timeout.
   * @default true
   */
  trailing?: boolean

  /**
   * Maximum time (ms) the function can be delayed before it is force-invoked.
   * Effectively turns the debounce into a throttle with a `wait`-ms cooldown.
   * @default undefined - no maximum wait
   */
  maxWait?: number

  /**
   * If provided, aborting the signal cancels any pending invocation and
   * permanently disables the debounced function. Subsequent calls become no-ops.
   * Useful for tying lifetime to a `fetch`/component scope.
   */
  signal?: AbortSignal
}

/**
 * Options for configuring throttle behavior.
 */
export interface ThrottleOptions {
  /**
   * Invoke on the leading edge of each throttle interval.
   * @default true
   */
  leading?: boolean

  /**
   * Invoke on the trailing edge of each throttle interval.
   * @default true
   */
  trailing?: boolean

  /**
   * Lengthens the interval between invocations to `maxWait` ms when it is
   * greater than `wait`. Smaller or non-finite values have no effect.
   * @default wait
   */
  maxWait?: number

  /**
   * Aborting the signal cancels pending invocations and disables the throttle.
   */
  signal?: AbortSignal
}

/**
 * Options for `debounceAsync`.
 */
export interface DebounceAsyncOptions {
  /**
   * If true, the previous in-flight promise is aborted via AbortSignal when a
   * new debounced call arrives. The wrapped async function receives the signal
   * as the last argument (when `passSignal` is true) or via `options.signal`.
   * @default true
   */
  abortInFlight?: boolean

  /**
   * If true, the wrapped function is called with an AbortSignal appended as
   * the last argument. Use this to cancel `fetch` requests.
   * @default false
   */
  passSignal?: boolean

  /**
   * Optional external AbortSignal - aborting it rejects all pending and
   * in-flight invocations.
   */
  signal?: AbortSignal

  /** Invoke on the leading edge. @default false */
  leading?: boolean

  /** Invoke on the trailing edge. @default true */
  trailing?: boolean
}

/**
 * A debounced function with lifecycle-management helpers.
 *
 * @template Args   - Tuple of argument types the wrapped function accepts.
 * @template Return - Return type of the wrapped function.
 *
 * The debounced call itself always returns `void` because the actual
 * invocation is deferred. Use `flush()` to obtain the return value.
 */
export interface DebouncedFunction<Args extends unknown[], Return = void> {
  /** Schedule (or reschedule) a deferred invocation with these arguments. */
  (...args: Args): void

  /** Cancel any pending invocation without executing it. */
  cancel(): void

  /**
   * Execute any pending invocation immediately and return the result,
   * or return the result of the last completed invocation if nothing is pending.
   */
  flush(): Return | undefined

  /** Returns `true` if an invocation is currently pending. */
  pending(): boolean
}

/**
 * A throttled function - identical API to {@link DebouncedFunction}.
 *
 * @template Args   - Tuple of argument types the wrapped function accepts.
 * @template Return - Return type of the wrapped function.
 */
export type ThrottledFunction<Args extends unknown[], Return = void> = DebouncedFunction<
  Args,
  Return
>

/**
 * An async-aware debounced function.
 *
 * Calling it returns a Promise that resolves with the result of the *next*
 * actual invocation (or rejects if cancelled / aborted).
 */
export interface DebouncedAsyncFunction<Args extends unknown[], Return> {
  (...args: Args): Promise<Return>
  /** Reject pending and in-flight calls. The function can be called again afterwards. */
  cancel(reason?: unknown): void
  flush(): Promise<Return | undefined>
  pending(): boolean
}

/**
 * Options unique to `debounceByKey`.
 */
export interface DebounceByKeyOptions extends DebounceOptions {
  /**
   * Maximum number of distinct keys to retain at once. When exceeded, the
   * least-recently-used key's pending invocation is flushed (trailing) or
   * cancelled and its entry evicted. Prevents unbounded growth on apps with
   * high-cardinality key spaces.
   * @default Infinity
   */
  maxKeys?: number
}

/**
 * A keyed debounce factory - one independent debounced function per key.
 */
export interface KeyedDebouncedFunction<Args extends unknown[], Return = void> {
  (key: string, ...args: Args): void
  cancel(key?: string): void
  flush(key?: string): Return | undefined
  pending(key?: string): boolean
  /** Number of currently active per-key debouncers. */
  size(): number
}
