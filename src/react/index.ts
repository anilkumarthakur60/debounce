import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { debounce, throttle, rafThrottle } from '../core/index';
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
 * latest version — no stale-closure issues, no lost pending invocations.
 *
 * Cleanup (`.cancel()`) is called automatically on unmount.
 */
export function useDebounce<Args extends unknown[], Return = void>(
  callback: (...args: Args) => Return,
  delay: number,
  options?: DebounceOptions
): DebouncedFunction<Args, Return> {
  const { leading = false, trailing = true, maxWait } = options ?? {};

  const callbackRef = useRef<(...args: Args) => Return>(callback);
  callbackRef.current = callback;

  const debounced = useMemo<DebouncedFunction<Args, Return>>(
    () =>
      debounce<Args, Return>((...args: Args): Return => callbackRef.current(...args), delay, {
        leading,
        trailing,
        maxWait,
      }),
    [delay, leading, trailing, maxWait]
  );

  useEffect(() => () => debounced.cancel(), [debounced]);

  return debounced;
}

/**
 * Alias for {@link useDebounce}. The community standard name from
 * `use-debounce` — provided so existing code can swap import sources.
 */
export const useDebouncedCallback = useDebounce;

/**
 * Throttle a callback inside a React component.
 */
export function useThrottle<Args extends unknown[], Return = void>(
  callback: (...args: Args) => Return,
  wait: number,
  options?: ThrottleOptions
): ThrottledFunction<Args, Return> {
  const { leading = true, trailing = true, maxWait } = options ?? {};

  const callbackRef = useRef<(...args: Args) => Return>(callback);
  callbackRef.current = callback;

  const throttled = useMemo<ThrottledFunction<Args, Return>>(
    () =>
      throttle<Args, Return>((...args: Args): Return => callbackRef.current(...args), wait, {
        leading,
        trailing,
        maxWait,
      }),
    [wait, leading, trailing, maxWait]
  );

  useEffect(() => () => throttled.cancel(), [throttled]);

  return throttled;
}

/**
 * Debounce a *value* (rather than a callback). Returns the input value held
 * unchanged for `delay` ms after the last update. The classic pattern for
 * search-as-you-type without an extra `useEffect` chain.
 *
 * @example
 * ```tsx
 * const [query, setQuery] = useState('');
 * const debouncedQuery = useDebouncedValue(query, 300);
 *
 * useEffect(() => {
 *   if (debouncedQuery) fetchResults(debouncedQuery);
 * }, [debouncedQuery]);
 * ```
 */
export function useDebouncedValue<T>(value: T, delay: number, options?: DebounceOptions): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);
  const setter = useDebounce(setDebouncedValue, delay, options);

  useEffect(() => {
    setter(value);
  }, [value, setter]);

  return debouncedValue;
}

/**
 * Like `useState`, but exposes both the live value and a debounced copy of it.
 * Returns `[value, setValue, debouncedValue]`.
 *
 * @example
 * ```tsx
 * const [query, setQuery, debouncedQuery] = useDebouncedState('', 300);
 * <input value={query} onChange={(e) => setQuery(e.target.value)} />
 * ```
 */
export function useDebouncedState<T>(
  initial: T,
  delay: number,
  options?: DebounceOptions
): readonly [T, (next: T) => void, T] {
  const [value, setValue] = useState<T>(initial);
  const debouncedValue = useDebouncedValue(value, delay, options);
  const set = useCallback((next: T) => setValue(next), []);
  return [value, set, debouncedValue] as const;
}

/**
 * Throttle a value at the animation-frame rate. Use for values that drive
 * frequent visual updates (drag handles, hover positions, scroll progress).
 *
 * @example
 * ```tsx
 * const cursorY = useRafThrottledValue(rawCursorY);
 * <div style={{ transform: `translateY(${cursorY}px)` }} />
 * ```
 */
export function useRafThrottledValue<T>(value: T): T {
  const [throttled, setThrottled] = useState<T>(value);

  const setter = useMemo(() => rafThrottle((next: T) => setThrottled(next)), []);

  useEffect(() => {
    setter(value);
  }, [value, setter]);

  useEffect(() => () => setter.cancel(), [setter]);

  return throttled;
}
