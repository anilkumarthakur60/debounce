/**
 * Options for configuring debounce behavior.
 */
export interface DebounceOptions {
  /**
   * Invoke on the leading edge of the timeout.
   * @default false
   */
  leading?: boolean;

  /**
   * Invoke on the trailing edge of the timeout.
   * @default true
   */
  trailing?: boolean;

  /**
   * Maximum time (ms) the function can be delayed before it is force-invoked.
   * Effectively turns the debounce into a throttle with a `wait`-ms cooldown.
   * @default undefined — no maximum wait
   */
  maxWait?: number;
}

/**
 * Options for configuring throttle behavior.
 */
export interface ThrottleOptions {
  /**
   * Invoke on the leading edge of each throttle interval.
   * @default true
   */
  leading?: boolean;

  /**
   * Invoke on the trailing edge of each throttle interval.
   * @default true
   */
  trailing?: boolean;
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
  (...args: Args): void;

  /** Cancel any pending invocation without executing it. */
  cancel(): void;

  /**
   * Execute any pending invocation immediately and return the result,
   * or return the result of the last completed invocation if nothing is pending.
   */
  flush(): Return | undefined;

  /** Returns `true` if an invocation is currently pending. */
  pending(): boolean;
}

/**
 * A throttled function — identical API to {@link DebouncedFunction}.
 *
 * @template Args   - Tuple of argument types the wrapped function accepts.
 * @template Return - Return type of the wrapped function.
 */
export type ThrottledFunction<Args extends unknown[], Return = void> = DebouncedFunction<
  Args,
  Return
>;
