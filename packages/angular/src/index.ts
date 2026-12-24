import {
  DestroyRef,
  effect,
  inject,
  signal,
  untracked,
  type Signal,
  type WritableSignal,
} from '@angular/core'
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

function tryOnDestroy(fn: () => void): void {
  try {
    inject(DestroyRef).onDestroy(fn)
  } catch {
    /* not in an injection context */
  }
}

/**
 * Call `apply` whenever `source` changes. A leading edge writes its output
 * signal synchronously, which Angular 16-18 reject inside an effect unless the
 * write is untracked.
 */
function onChange<T>(source: Signal<T>, apply: (value: T) => void): void {
  effect(() => {
    const next = source()
    untracked(() => apply(next))
  })
}

/** Debounce a callback with `DestroyRef` cleanup. */
export function useDebounce<Args extends unknown[], Return = void>(
  callback: (...args: Args) => Return,
  delay: number,
  options?: DebounceOptions,
): DebouncedFunction<Args, Return> {
  const d = debounce(callback, delay, options)
  tryOnDestroy(() => d.cancel())
  return d
}

/** Throttle a callback with `DestroyRef` cleanup. */
export function useThrottle<Args extends unknown[], Return = void>(
  callback: (...args: Args) => Return,
  wait: number,
  options?: ThrottleOptions,
): ThrottledFunction<Args, Return> {
  const t = throttle(callback, wait, options)
  tryOnDestroy(() => t.cancel())
  return t
}

/** Animation-frame throttled callback. */
export function useRafThrottle<Args extends unknown[], Return = void>(
  callback: (...args: Args) => Return,
): ThrottledFunction<Args, Return> {
  const t = rafThrottle(callback)
  tryOnDestroy(() => t.cancel())
  return t
}

/** Idle-callback debounce. */
export function useIdleDebounce<Args extends unknown[], Return = void>(
  callback: (...args: Args) => Return,
  timeout = 1000,
): DebouncedFunction<Args, Return> {
  const d = idleDebounce(callback, timeout)
  tryOnDestroy(() => d.cancel())
  return d
}

/** Async-aware debounced callback. */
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
  const d = options?.passSignal
    ? debounceAsync<Args, Return>(
        callback as (...args: [...Args, AbortSignal]) => Promise<Return>,
        delay,
        { ...options, passSignal: true },
      )
    : debounceAsync<Args, Return>(callback as (...args: Args) => Promise<Return>, delay, {
        ...(options ?? {}),
        passSignal: false,
      })
  tryOnDestroy(() => d.cancel())
  return d
}

/** Keyed debounce. */
export function useDebounceByKey<Args extends unknown[], Return = void>(
  callback: (key: string, ...args: Args) => Return,
  delay: number,
  options?: DebounceByKeyOptions,
): KeyedDebouncedFunction<Args, Return> {
  const k = debounceByKey(callback, delay, options)
  tryOnDestroy(() => k.cancel())
  return k
}

/**
 * Returns a readonly `Signal` whose value mirrors `source` debounced by
 * `delay` ms.
 */
export function debouncedSignal<T>(
  source: Signal<T>,
  delay: number,
  options?: DebounceOptions,
): Signal<T> {
  const out: WritableSignal<T> = signal<T>(source())
  const apply = debounce((next: T) => out.set(next), delay, options)

  onChange(source, apply)

  tryOnDestroy(() => apply.cancel())

  return out.asReadonly()
}

/** Like `debouncedSignal` but throttle semantics. */
export function throttledSignal<T>(
  source: Signal<T>,
  wait: number,
  options?: ThrottleOptions,
): Signal<T> {
  const out: WritableSignal<T> = signal<T>(source())
  const apply = throttle((next: T) => out.set(next), wait, options)

  onChange(source, apply)

  tryOnDestroy(() => apply.cancel())

  return out.asReadonly()
}

/** Returns a `Signal` that updates at most once per animation frame. */
export function rafThrottledSignal<T>(source: Signal<T>): Signal<T> {
  const out: WritableSignal<T> = signal<T>(source())
  const apply = rafThrottle((next: T) => out.set(next))

  onChange(source, apply)

  tryOnDestroy(() => apply.cancel())

  return out.asReadonly()
}
