import {
  $,
  implicit$FirstArg,
  noSerialize,
  useSignal,
  useTask$,
  useVisibleTask$,
  type NoSerialize,
  type QRL,
  type Signal,
} from '@builder.io/qwik'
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
  DebounceOptions as CoreDebounceOptions,
  ThrottledFunction,
  ThrottleOptions as CoreThrottleOptions,
  DebouncedAsyncFunction,
  DebounceAsyncOptions as CoreDebounceAsyncOptions,
  DebounceByKeyOptions as CoreDebounceByKeyOptions,
  KeyedDebouncedFunction,
} from '@anil-labs/debounce-core'

/**
 * Qwik adapter. Each `$` composable returns a `Signal` holding the
 * debounced/throttled function wrapped in `noSerialize`. It is created lazily
 * on the client by `useVisibleTask$` (timers never run during SSR) and
 * cancelled when the component is destroyed.
 *
 * Callbacks are QRLs, so they load on demand and always run asynchronously:
 * `flush()` returns a Promise of the callback's result.
 *
 * Every `useX$` has a `useXQrl` twin, which is what Qwik's optimizer calls after
 * extracting the callback. Both must stay exported.
 */

// Options are serialized into the page so the client can resume, which an
// `AbortSignal` can't be. Cleanup is automatic, so none is needed.
export type DebounceOptions = Omit<CoreDebounceOptions, 'signal'>
export type ThrottleOptions = Omit<CoreThrottleOptions, 'signal'>
export type DebounceAsyncOptions = Omit<CoreDebounceAsyncOptions, 'signal'>
export type DebounceByKeyOptions = Omit<CoreDebounceByKeyOptions, 'signal'>

type ClientRef<T> = Signal<NoSerialize<T> | undefined>

/** @see {@link useDebounce$} */
export function useDebounceQrl<Args extends unknown[], Return = void>(
  callback: QRL<(...args: Args) => Return>,
  delay: number,
  options?: DebounceOptions,
): ClientRef<DebouncedFunction<Args, Promise<Awaited<Return>>>> {
  const ref = useSignal<NoSerialize<DebouncedFunction<Args, Promise<Awaited<Return>>>>>()

  useVisibleTask$(({ cleanup }) => {
    const d = debounce((...args: Args) => callback(...args), delay, options)
    ref.value = noSerialize(d)
    cleanup(() => d.cancel())
  })

  return ref
}

/**
 * Debounce a callback.
 *
 * @example
 * ```tsx
 * export const Search = component$(() => {
 *   const query = useSignal('');
 *   const debounced = useDebounce$((q: string) => fetchResults(q), 300);
 *   return (
 *     <input
 *       onInput$={(_, el) => {
 *         query.value = el.value;
 *         debounced.value?.(el.value);
 *       }}
 *     />
 *   );
 * });
 * ```
 */
export const useDebounce$: <Args extends unknown[], Return = void>(
  callback: (...args: Args) => Return,
  delay: number,
  options?: DebounceOptions,
) => ClientRef<DebouncedFunction<Args, Promise<Awaited<Return>>>> =
  implicit$FirstArg(useDebounceQrl)

/** @see {@link useThrottle$} */
export function useThrottleQrl<Args extends unknown[], Return = void>(
  callback: QRL<(...args: Args) => Return>,
  wait: number,
  options?: ThrottleOptions,
): ClientRef<ThrottledFunction<Args, Promise<Awaited<Return>>>> {
  const ref = useSignal<NoSerialize<ThrottledFunction<Args, Promise<Awaited<Return>>>>>()

  useVisibleTask$(({ cleanup }) => {
    const t = throttle((...args: Args) => callback(...args), wait, options)
    ref.value = noSerialize(t)
    cleanup(() => t.cancel())
  })

  return ref
}

/** Throttle a callback. */
export const useThrottle$: <Args extends unknown[], Return = void>(
  callback: (...args: Args) => Return,
  wait: number,
  options?: ThrottleOptions,
) => ClientRef<ThrottledFunction<Args, Promise<Awaited<Return>>>> =
  implicit$FirstArg(useThrottleQrl)

/** @see {@link useRafThrottle$} */
export function useRafThrottleQrl<Args extends unknown[], Return = void>(
  callback: QRL<(...args: Args) => Return>,
): ClientRef<ThrottledFunction<Args, Promise<Awaited<Return>>>> {
  const ref = useSignal<NoSerialize<ThrottledFunction<Args, Promise<Awaited<Return>>>>>()

  useVisibleTask$(({ cleanup }) => {
    const t = rafThrottle((...args: Args) => callback(...args))
    ref.value = noSerialize(t)
    cleanup(() => t.cancel())
  })

  return ref
}

/** Throttle a callback to once per animation frame. */
export const useRafThrottle$: <Args extends unknown[], Return = void>(
  callback: (...args: Args) => Return,
) => ClientRef<ThrottledFunction<Args, Promise<Awaited<Return>>>> =
  implicit$FirstArg(useRafThrottleQrl)

/** @see {@link useIdleDebounce$} */
export function useIdleDebounceQrl<Args extends unknown[], Return = void>(
  callback: QRL<(...args: Args) => Return>,
  timeout = 1000,
): ClientRef<DebouncedFunction<Args, Promise<Awaited<Return>>>> {
  const ref = useSignal<NoSerialize<DebouncedFunction<Args, Promise<Awaited<Return>>>>>()

  useVisibleTask$(({ cleanup }) => {
    const d = idleDebounce((...args: Args) => callback(...args), timeout)
    ref.value = noSerialize(d)
    cleanup(() => d.cancel())
  })

  return ref
}

/** Defer a callback until the browser is idle, or `timeout` ms have passed. */
export const useIdleDebounce$: <Args extends unknown[], Return = void>(
  callback: (...args: Args) => Return,
  timeout?: number,
) => ClientRef<DebouncedFunction<Args, Promise<Awaited<Return>>>> =
  implicit$FirstArg(useIdleDebounceQrl)

/** @see {@link useDebouncedAsync$} */
export function useDebouncedAsyncQrl<Args extends unknown[], Return>(
  callback: QRL<(...args: [...Args, AbortSignal]) => Promise<Return>>,
  delay: number,
  options: DebounceAsyncOptions & { passSignal: true },
): ClientRef<DebouncedAsyncFunction<Args, Return>>
export function useDebouncedAsyncQrl<Args extends unknown[], Return>(
  callback: QRL<(...args: Args) => Promise<Return>>,
  delay: number,
  options?: DebounceAsyncOptions & { passSignal?: false },
): ClientRef<DebouncedAsyncFunction<Args, Return>>
export function useDebouncedAsyncQrl<Args extends unknown[], Return>(
  callback: unknown,
  delay: number,
  options?: DebounceAsyncOptions,
): ClientRef<DebouncedAsyncFunction<Args, Return>> {
  const ref = useSignal<NoSerialize<DebouncedAsyncFunction<Args, Return>>>()

  useVisibleTask$(({ cleanup }) => {
    const run = callback as (...args: unknown[]) => Promise<Return>
    const d = options?.passSignal
      ? debounceAsync<Args, Return>((...args) => run(...args), delay, {
          ...options,
          passSignal: true,
        })
      : debounceAsync<Args, Return>((...args) => run(...args), delay, {
          ...options,
          passSignal: false,
        })
    ref.value = noSerialize(d)
    cleanup(() => d.cancel())
  })

  return ref
}

interface UseDebouncedAsync {
  <Args extends unknown[], Return>(
    callback: (...args: [...Args, AbortSignal]) => Promise<Return>,
    delay: number,
    options: DebounceAsyncOptions & { passSignal: true },
  ): ClientRef<DebouncedAsyncFunction<Args, Return>>
  <Args extends unknown[], Return>(
    callback: (...args: Args) => Promise<Return>,
    delay: number,
    options?: DebounceAsyncOptions & { passSignal?: false },
  ): ClientRef<DebouncedAsyncFunction<Args, Return>>
}

/**
 * Async-aware debounced callback. Set `passSignal: true` to receive an
 * `AbortSignal` as the last argument for `fetch` cancellation.
 */
export const useDebouncedAsync$ = implicit$FirstArg(useDebouncedAsyncQrl) as UseDebouncedAsync

/** @see {@link useDebounceByKey$} */
export function useDebounceByKeyQrl<Args extends unknown[], Return = void>(
  callback: QRL<(key: string, ...args: Args) => Return>,
  delay: number,
  options?: DebounceByKeyOptions,
): ClientRef<KeyedDebouncedFunction<Args, Promise<Awaited<Return>>>> {
  const ref = useSignal<NoSerialize<KeyedDebouncedFunction<Args, Promise<Awaited<Return>>>>>()

  useVisibleTask$(({ cleanup }) => {
    const k = debounceByKey((key: string, ...args: Args) => callback(key, ...args), delay, options)
    ref.value = noSerialize(k)
    cleanup(() => k.cancel())
  })

  return ref
}

/** Keyed debounce - one independent timer per `key`. */
export const useDebounceByKey$: <Args extends unknown[], Return = void>(
  callback: (key: string, ...args: Args) => Return,
  delay: number,
  options?: DebounceByKeyOptions,
) => ClientRef<KeyedDebouncedFunction<Args, Promise<Awaited<Return>>>> =
  implicit$FirstArg(useDebounceByKeyQrl)

/**
 * Returns a `Signal` whose value mirrors `source` debounced by `delay` ms.
 * The debounced value is reactive and safe to render - only the debouncer
 * itself is client-only.
 */
export function useDebouncedValue<T>(
  source: Signal<T>,
  delay: number,
  options?: DebounceOptions,
): Signal<T> {
  const out = useSignal<T>(source.value)

  useTask$(({ track, cleanup }) => {
    const next = track(() => source.value)
    if (typeof window === 'undefined') {
      // SSR: mirror synchronously so initial markup is correct.
      out.value = next
      return
    }
    const apply = debounce(
      (v: T) => {
        out.value = v
      },
      delay,
      options,
    )
    apply(next)
    cleanup(() => apply.cancel())
  })

  return out
}

/**
 * Returns a `Signal` that follows `source` but changes at most once every
 * `wait` ms, always settling on the latest value. Safe to render during SSR.
 */
export function useThrottledValue<T>(source: Signal<T>, wait: number): Signal<T> {
  const out = useSignal<T>(source.value)
  // Kept in a signal so the interval survives task re-runs and resuming.
  const lastUpdate = useSignal(0)

  useTask$(({ track, cleanup }) => {
    const next = track(() => source.value)
    if (typeof window === 'undefined') {
      out.value = next
      return
    }
    const update = () => {
      lastUpdate.value = Date.now()
      out.value = next
    }
    const remaining = lastUpdate.value + wait - Date.now()
    if (remaining <= 0) {
      update()
      return
    }
    const timer = setTimeout(update, remaining)
    cleanup(() => clearTimeout(timer))
  })

  return out
}

// Re-exported so consumers can grab it from one place when needed.
export { $ }
