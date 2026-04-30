import { useCallback, useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { debounce, throttle, rafThrottle } from '../core/index';
import type {
  DebouncedFunction,
  DebounceOptions,
  ThrottledFunction,
  ThrottleOptions,
} from '../types/index';

/**
 * Preact adapter — a direct port of `@debounce-kit/core/react` using
 * `preact/hooks`. Identical API; use this entry to keep `react` out of your
 * bundle.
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

export const useDebouncedCallback = useDebounce;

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

export function useDebouncedValue<T>(value: T, delay: number, options?: DebounceOptions): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);
  const setter = useDebounce(setDebouncedValue, delay, options);

  useEffect(() => {
    setter(value);
  }, [value, setter]);

  return debouncedValue;
}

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

export function useRafThrottledValue<T>(value: T): T {
  const [throttled, setThrottled] = useState<T>(value);

  const setter = useMemo(() => rafThrottle((next: T) => setThrottled(next)), []);

  useEffect(() => {
    setter(value);
  }, [value, setter]);

  useEffect(() => () => setter.cancel(), [setter]);

  return throttled;
}
