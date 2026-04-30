import {
  getCurrentScope,
  onScopeDispose,
  ref,
  shallowRef,
  watch,
  type Ref,
  type WatchOptions,
  type WatchSource,
  type WatchStopHandle,
} from 'vue';
import { debounce, throttle, rafThrottle } from '../core/index';
import type {
  DebouncedFunction,
  DebounceOptions,
  ThrottledFunction,
  ThrottleOptions,
} from '../types/index';

/**
 * Register a cleanup callback to fire when the current effect scope or
 * component unmounts. Safe to call outside a component (no-op).
 */
function tryOnScopeDispose(fn: () => void): void {
  if (getCurrentScope()) {
    onScopeDispose(fn);
  }
}

/**
 * Debounce a callback inside a Vue 3 component or effect scope.
 *
 * The composable keeps a shallow ref to the latest callback so that the
 * debounced wrapper always invokes the current version even if the function
 * reference changes between renders.
 *
 * Cleanup (`.cancel()`) is wired to the current effect scope.
 */
export function useDebounce<Args extends unknown[], Return = void>(
  callback: (...args: Args) => Return,
  delay: number,
  options?: DebounceOptions
): DebouncedFunction<Args, Return> {
  const callbackRef = shallowRef(callback);
  callbackRef.value = callback;

  const debounced = debounce((...args: Args): Return => callbackRef.value(...args), delay, options);

  tryOnScopeDispose(() => debounced.cancel());

  return debounced;
}

/**
 * Throttle a callback inside a Vue 3 component or effect scope.
 */
export function useThrottle<Args extends unknown[], Return = void>(
  callback: (...args: Args) => Return,
  wait: number,
  options?: ThrottleOptions
): ThrottledFunction<Args, Return> {
  const callbackRef = shallowRef(callback);
  callbackRef.value = callback;

  const throttled = throttle((...args: Args): Return => callbackRef.value(...args), wait, options);

  tryOnScopeDispose(() => throttled.cancel());

  return throttled;
}

/**
 * Returns a `ref` whose value mirrors `source` debounced by `delay` ms.
 *
 * @example
 * ```ts
 * const query = ref('');
 * const debouncedQuery = refDebounced(query, 300);
 * watch(debouncedQuery, fetchResults);
 * ```
 */
export function refDebounced<T>(
  source: Ref<T>,
  delay: number,
  options?: DebounceOptions
): Readonly<Ref<T>> {
  const debouncedRef = ref(source.value) as Ref<T>;

  const update = useDebounce(
    (value: T) => {
      debouncedRef.value = value;
    },
    delay,
    options
  );

  watch(source, (next) => update(next), { flush: 'sync' });

  return debouncedRef;
}

/**
 * Like `watch`, but the callback is debounced. The watcher itself fires
 * synchronously; only the user callback is delayed. Returns the same
 * `WatchStopHandle` as `watch`, plus the underlying debounced function.
 *
 * @example
 * ```ts
 * const stop = watchDebounced(query, fetchResults, 300);
 * ```
 */
export function watchDebounced<T>(
  source: WatchSource<T>,
  callback: (value: T, oldValue: T | undefined) => void,
  delay: number,
  options?: DebounceOptions & WatchOptions
): WatchStopHandle {
  const { leading, trailing, maxWait, signal, ...watchOpts } = options ?? {};
  const debouncedCb = useDebounce(callback, delay, { leading, trailing, maxWait, signal });
  return watch(source, (value, oldValue) => debouncedCb(value, oldValue), watchOpts);
}

/**
 * Returns a `ref` whose value mirrors `source` throttled to one update per
 * animation frame. Use for values driving frequent visual updates.
 */
export function refRafThrottled<T>(source: Ref<T>): Readonly<Ref<T>> {
  const throttledRef = ref(source.value) as Ref<T>;

  const update = rafThrottle((value: T) => {
    throttledRef.value = value;
  });

  watch(source, (next) => update(next), { flush: 'sync' });

  tryOnScopeDispose(() => update.cancel());

  return throttledRef;
}
