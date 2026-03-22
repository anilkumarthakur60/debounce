import { useEffect, useMemo, useRef } from 'react';
import { debounce, throttle } from '../core/index';
import type {
  DebouncedFunction,
  DebounceOptions,
  ThrottledFunction,
  ThrottleOptions,
} from '../types/index';

/**
 * Debounce a callback inside a React component.
 *
 * The returned function is stable across re-renders as long as `delay` and the
 * individual option flags do not change. The callback ref is updated
 * synchronously on every render so the debounced wrapper always calls the
 * latest version — no stale-closure issues and no lost pending invocations.
 *
 * Cleanup (`.cancel()`) is called automatically on unmount.
 *
 * @template Args   - Tuple of argument types the callback accepts.
 * @template Return - Return type of the callback.
 *
 * @param callback - Function to debounce. May be recreated on every render.
 * @param delay    - Debounce delay in milliseconds.
 * @param options  - Debounce options. Pass stable primitives; object identity
 *                   is intentionally ignored to prevent infinite re-renders.
 *
 * @example
 * ```tsx
 * function SearchBox() {
 *   const search = useDebounce((query: string) => fetchResults(query), 400);
 *   return <input onChange={(e) => search(e.target.value)} />;
 * }
 * ```
 */
export function useDebounce<Args extends unknown[], Return = void>(
  callback: (...args: Args) => Return,
  delay: number,
  options?: DebounceOptions
): DebouncedFunction<Args, Return> {
  // Destructure to primitive deps — avoids re-creating the debounced function
  // when the caller passes a new options object literal on every render.
  const { leading = false, trailing = true, maxWait } = options ?? {};

  // Keep a ref so the debounced wrapper always calls the latest callback.
  // Updated synchronously (not inside useEffect) so it is current before any
  // scheduled invocation fires, without needing callback in the memo deps.
  const callbackRef = useRef<(...args: Args) => Return>(callback);
  callbackRef.current = callback;

  const debounced = useMemo<DebouncedFunction<Args, Return>>(
    () =>
      debounce<Args, Return>((...args: Args): Return => callbackRef.current(...args), delay, {
        leading,
        trailing,
        maxWait,
      }),
    // `callback` is intentionally omitted — the ref keeps it current.
    [delay, leading, trailing, maxWait]
  );

  useEffect(() => () => debounced.cancel(), [debounced]);

  return debounced;
}

/**
 * Throttle a callback inside a React component.
 *
 * Behaves like {@link useDebounce} but uses throttle semantics: the function
 * is guaranteed to execute at least once per `wait` ms while being called.
 *
 * @template Args   - Tuple of argument types the callback accepts.
 * @template Return - Return type of the callback.
 *
 * @param callback - Function to throttle.
 * @param wait     - Throttle interval in milliseconds.
 * @param options  - Throttle options.
 *
 * @example
 * ```tsx
 * function ScrollTracker() {
 *   const onScroll = useThrottle(() => trackPosition(), 100);
 *   return <div onScroll={onScroll} style={{ overflow: 'auto' }} />;
 * }
 * ```
 */
export function useThrottle<Args extends unknown[], Return = void>(
  callback: (...args: Args) => Return,
  wait: number,
  options?: ThrottleOptions
): ThrottledFunction<Args, Return> {
  const { leading = true, trailing = true } = options ?? {};

  const callbackRef = useRef<(...args: Args) => Return>(callback);
  callbackRef.current = callback;

  const throttled = useMemo<ThrottledFunction<Args, Return>>(
    () =>
      throttle<Args, Return>((...args: Args): Return => callbackRef.current(...args), wait, {
        leading,
        trailing,
      }),
    // `callback` is intentionally omitted — the ref keeps it current.
    [wait, leading, trailing]
  );

  useEffect(() => () => throttled.cancel(), [throttled]);

  return throttled;
}
