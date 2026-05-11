import {
  useSignal,
  useTask$,
  useVisibleTask$,
  $,
  noSerialize,
  type NoSerialize,
  type Signal,
} from '@builder.io/qwik';
import {
  debounce,
  throttle,
  rafThrottle,
  idleDebounce,
  debounceAsync,
  debounceByKey,
} from '../core/index';
import type {
  DebouncedFunction,
  DebounceOptions,
  ThrottledFunction,
  ThrottleOptions,
  DebouncedAsyncFunction,
  DebounceAsyncOptions,
  DebounceByKeyOptions,
  KeyedDebouncedFunction,
} from '../types/index';

/**
 * Qwik adapter. Composables return a `Signal` holding the underlying
 * debounced/throttled function wrapped in `noSerialize` — calling it on the
 * client is identical to calling the raw helper. Cleanup is wired to
 * `useVisibleTask$` so the function is created lazily on the client (timers
 * never run during SSR).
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
export function useDebounce$<Args extends unknown[], Return = void>(
  callback: (...args: Args) => Return,
  delay: number,
  options?: DebounceOptions
): Signal<NoSerialize<DebouncedFunction<Args, Return>> | undefined> {
  const ref = useSignal<NoSerialize<DebouncedFunction<Args, Return>>>();

  useVisibleTask$(({ cleanup }) => {
    const d = debounce(callback, delay, options);
    ref.value = noSerialize(d);
    cleanup(() => d.cancel());
  });

  return ref;
}

export function useThrottle$<Args extends unknown[], Return = void>(
  callback: (...args: Args) => Return,
  wait: number,
  options?: ThrottleOptions
): Signal<NoSerialize<ThrottledFunction<Args, Return>> | undefined> {
  const ref = useSignal<NoSerialize<ThrottledFunction<Args, Return>>>();

  useVisibleTask$(({ cleanup }) => {
    const t = throttle(callback, wait, options);
    ref.value = noSerialize(t);
    cleanup(() => t.cancel());
  });

  return ref;
}

export function useRafThrottle$<Args extends unknown[], Return = void>(
  callback: (...args: Args) => Return
): Signal<NoSerialize<ThrottledFunction<Args, Return>> | undefined> {
  const ref = useSignal<NoSerialize<ThrottledFunction<Args, Return>>>();

  useVisibleTask$(({ cleanup }) => {
    const t = rafThrottle(callback);
    ref.value = noSerialize(t);
    cleanup(() => t.cancel());
  });

  return ref;
}

export function useIdleDebounce$<Args extends unknown[], Return = void>(
  callback: (...args: Args) => Return,
  timeout = 1000
): Signal<NoSerialize<DebouncedFunction<Args, Return>> | undefined> {
  const ref = useSignal<NoSerialize<DebouncedFunction<Args, Return>>>();

  useVisibleTask$(({ cleanup }) => {
    const d = idleDebounce(callback, timeout);
    ref.value = noSerialize(d);
    cleanup(() => d.cancel());
  });

  return ref;
}

export function useDebouncedAsync$<Args extends unknown[], Return>(
  callback: (...args: Args) => Promise<Return>,
  delay: number,
  options?: DebounceAsyncOptions
): Signal<NoSerialize<DebouncedAsyncFunction<Args, Return>> | undefined> {
  const ref = useSignal<NoSerialize<DebouncedAsyncFunction<Args, Return>>>();

  useVisibleTask$(({ cleanup }) => {
    const d = options?.passSignal
      ? debounceAsync<Args, Return>(
          callback as unknown as (...args: [...Args, AbortSignal]) => Promise<Return>,
          delay,
          { ...options, passSignal: true }
        )
      : debounceAsync<Args, Return>(callback, delay, {
          ...(options ?? {}),
          passSignal: false,
        });
    ref.value = noSerialize(d);
    cleanup(() => d.cancel());
  });

  return ref;
}

export function useDebounceByKey$<Args extends unknown[], Return = void>(
  callback: (key: string, ...args: Args) => Return,
  delay: number,
  options?: DebounceByKeyOptions
): Signal<NoSerialize<KeyedDebouncedFunction<Args, Return>> | undefined> {
  const ref = useSignal<NoSerialize<KeyedDebouncedFunction<Args, Return>>>();

  useVisibleTask$(({ cleanup }) => {
    const k = debounceByKey(callback, delay, options);
    ref.value = noSerialize(k);
    cleanup(() => k.cancel());
  });

  return ref;
}

/**
 * Returns a `Signal` whose value mirrors `source` debounced by `delay` ms.
 * The debounced value is reactive and safe to render — only the debouncer
 * itself is client-only.
 */
export function useDebouncedValue<T>(
  source: Signal<T>,
  delay: number,
  options?: DebounceOptions
): Signal<T> {
  const out = useSignal<T>(source.value);

  useTask$(({ track, cleanup }) => {
    const next = track(() => source.value);
    if (typeof window === 'undefined') {
      // SSR: mirror synchronously so initial markup is correct.
      out.value = next;
      return;
    }
    const apply = debounce(
      (v: T) => {
        out.value = v;
      },
      delay,
      options
    );
    apply(next);
    cleanup(() => apply.cancel());
  });

  return out;
}

// Silence unused-import warnings under strict TS configs — `$` is re-exported
// so consumers can grab it from one place when needed.
export { $ };
