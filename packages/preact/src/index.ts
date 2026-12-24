import { useCallback, useEffect, useMemo, useRef, useState } from 'preact/hooks'
import {
  debounce,
  throttle,
  rafThrottle,
  idleDebounce,
  debounceAsync,
  debounceByKey,
} from '@anil-labs/debounce-core'
import type {
  DebouncedFunction,
  DebounceOptions,
  ThrottledFunction,
  ThrottleOptions,
  DebouncedAsyncFunction,
  DebounceAsyncOptions,
  DebounceByKeyOptions,
  KeyedDebouncedFunction,
} from '@anil-labs/debounce-core'

/**
 * Throttle a *value*: it follows the input but changes at most once every
 * `wait` ms, always settling on the latest input.
 *
 * @example
 * ```tsx
 * const throttledWidth = useThrottledValue(width, 200);
 * ```
 */
export function useThrottledValue<T>(value: T, wait: number, options?: ThrottleOptions): T {
  const [throttledValue, setThrottledValue] = useState<T>(value)
  const setter = useThrottle((next: T) => setThrottledValue(() => next), wait, options)

  useEffect(() => {
    setter(value)
  }, [value, setter])

  return throttledValue
}

/**
 * Preact adapter - a direct port of `@anil-labs/debounce-react` using
 * `preact/hooks`. Identical API; use this entry to keep `react` out of your
 * bundle.
 */

export function useDebounce<Args extends unknown[], Return = void>(
  callback: (...args: Args) => Return,
  delay: number,
  options?: DebounceOptions,
): DebouncedFunction<Args, Return> {
  const { leading = false, trailing = true, maxWait, signal } = options ?? {}

  const callbackRef = useRef<(...args: Args) => Return>(callback)
  callbackRef.current = callback

  const debounced = useMemo<DebouncedFunction<Args, Return>>(
    () =>
      debounce<Args, Return>((...args: Args): Return => callbackRef.current(...args), delay, {
        leading,
        trailing,
        maxWait,
        signal,
      }),
    [delay, leading, trailing, maxWait, signal],
  )

  useEffect(() => () => debounced.cancel(), [debounced])

  return debounced
}

export const useDebouncedCallback = useDebounce

export function useThrottle<Args extends unknown[], Return = void>(
  callback: (...args: Args) => Return,
  wait: number,
  options?: ThrottleOptions,
): ThrottledFunction<Args, Return> {
  const { leading = true, trailing = true, maxWait, signal } = options ?? {}

  const callbackRef = useRef<(...args: Args) => Return>(callback)
  callbackRef.current = callback

  const throttled = useMemo<ThrottledFunction<Args, Return>>(
    () =>
      throttle<Args, Return>((...args: Args): Return => callbackRef.current(...args), wait, {
        leading,
        trailing,
        maxWait,
        signal,
      }),
    [wait, leading, trailing, maxWait, signal],
  )

  useEffect(() => () => throttled.cancel(), [throttled])

  return throttled
}

export function useRafThrottle<Args extends unknown[], Return = void>(
  callback: (...args: Args) => Return,
): ThrottledFunction<Args, Return> {
  const callbackRef = useRef<(...args: Args) => Return>(callback)
  callbackRef.current = callback

  const throttled = useMemo<ThrottledFunction<Args, Return>>(
    () => rafThrottle<Args, Return>((...args: Args): Return => callbackRef.current(...args)),
    [],
  )

  useEffect(() => () => throttled.cancel(), [throttled])

  return throttled
}

export function useIdleDebounce<Args extends unknown[], Return = void>(
  callback: (...args: Args) => Return,
  timeout = 1000,
): DebouncedFunction<Args, Return> {
  const callbackRef = useRef<(...args: Args) => Return>(callback)
  callbackRef.current = callback

  const debounced = useMemo<DebouncedFunction<Args, Return>>(
    () =>
      idleDebounce<Args, Return>((...args: Args): Return => callbackRef.current(...args), timeout),
    [timeout],
  )

  useEffect(() => () => debounced.cancel(), [debounced])

  return debounced
}

export function useDebouncedAsync<Args extends unknown[], Return>(
  callback: (...args: [...Args, AbortSignal]) => Promise<Return>,
  delay: number,
  options: DebounceAsyncOptions & { passSignal: true },
): DebouncedAsyncFunction<Args, Return>
export function useDebouncedAsync<Args extends unknown[], Return>(
  callback: (...args: Args) => Promise<Return>,
  delay: number,
  options?: DebounceAsyncOptions & { passSignal?: false },
): DebouncedAsyncFunction<Args, Return>
export function useDebouncedAsync<Args extends unknown[], Return>(
  callback:
    ((...args: Args) => Promise<Return>) | ((...args: [...Args, AbortSignal]) => Promise<Return>),
  delay: number,
  options?: DebounceAsyncOptions,
): DebouncedAsyncFunction<Args, Return> {
  const { leading, trailing, abortInFlight, passSignal, signal } = options ?? {}

  const callbackRef = useRef(callback)
  callbackRef.current = callback

  const debounced = useMemo<DebouncedAsyncFunction<Args, Return>>(() => {
    if (passSignal) {
      return debounceAsync<Args, Return>(
        (...args: [...Args, AbortSignal]) =>
          (callbackRef.current as (...a: [...Args, AbortSignal]) => Promise<Return>)(...args),
        delay,
        { leading, trailing, abortInFlight, passSignal: true, signal },
      )
    }
    return debounceAsync<Args, Return>(
      (...args: Args) => (callbackRef.current as (...a: Args) => Promise<Return>)(...args),
      delay,
      { leading, trailing, abortInFlight, passSignal: false, signal },
    )
  }, [delay, leading, trailing, abortInFlight, passSignal, signal])

  useEffect(() => () => debounced.cancel(), [debounced])

  return debounced
}

export function useDebounceByKey<Args extends unknown[], Return = void>(
  callback: (key: string, ...args: Args) => Return,
  delay: number,
  options?: DebounceByKeyOptions,
): KeyedDebouncedFunction<Args, Return> {
  const callbackRef = useRef(callback)
  callbackRef.current = callback

  const keyed = useMemo<KeyedDebouncedFunction<Args, Return>>(
    () =>
      debounceByKey<Args, Return>(
        (key: string, ...args: Args) => callbackRef.current(key, ...args),
        delay,
        options,
      ),
    // Spreading the primitive option fields keeps the memo stable across new
    // option objects with identical values; `options` itself is intentionally omitted.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [
      delay,
      options?.leading,
      options?.trailing,
      options?.maxWait,
      options?.maxKeys,
      options?.signal,
    ],
  )

  useEffect(() => () => keyed.cancel(), [keyed])

  return keyed
}

export function useDebouncedValue<T>(value: T, delay: number, options?: DebounceOptions): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value)
  const setter = useDebounce(setDebouncedValue, delay, options)

  useEffect(() => {
    setter(value)
  }, [value, setter])

  return debouncedValue
}

export function useDebouncedState<T>(
  initial: T,
  delay: number,
  options?: DebounceOptions,
): readonly [T, (next: T | ((prev: T) => T)) => void, T] {
  const [value, setValue] = useState<T>(initial)
  const debouncedValue = useDebouncedValue(value, delay, options)
  const set = useCallback(
    (next: T | ((prev: T) => T)) =>
      setValue((prev) => (typeof next === 'function' ? (next as (prev: T) => T)(prev) : next)),
    [],
  )
  return [value, set, debouncedValue] as const
}

export function useRafThrottledValue<T>(value: T): T {
  const [throttled, setThrottled] = useState<T>(value)

  const setter = useMemo(() => rafThrottle((next: T) => setThrottled(next)), [])

  useEffect(() => {
    setter(value)
  }, [value, setter])

  useEffect(() => () => setter.cancel(), [setter])

  return throttled
}
