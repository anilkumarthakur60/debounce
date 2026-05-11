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

function tryOnScopeDispose(fn: () => void): void {
  if (getCurrentScope()) {
    onScopeDispose(fn);
  }
}

/**
 * Debounce a callback inside a Vue 3 component or effect scope.
 *
 * Keeps a shallow ref to the latest callback so the debounced wrapper always
 * invokes the current version. Cleanup is wired to the effect scope.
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

/** Throttle a callback inside a Vue 3 component or effect scope. */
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

/** Animation-frame throttled callback. */
export function useRafThrottle<Args extends unknown[], Return = void>(
  callback: (...args: Args) => Return
): ThrottledFunction<Args, Return> {
  const callbackRef = shallowRef(callback);
  callbackRef.value = callback;

  const throttled = rafThrottle((...args: Args): Return => callbackRef.value(...args));

  tryOnScopeDispose(() => throttled.cancel());

  return throttled;
}

/** Idle-callback debounce composable. */
export function useIdleDebounce<Args extends unknown[], Return = void>(
  callback: (...args: Args) => Return,
  timeout = 1000
): DebouncedFunction<Args, Return> {
  const callbackRef = shallowRef(callback);
  callbackRef.value = callback;

  const debounced = idleDebounce((...args: Args): Return => callbackRef.value(...args), timeout);

  tryOnScopeDispose(() => debounced.cancel());

  return debounced;
}

/**
 * Async-aware debounced callback. Returns a function whose calls produce
 * Promises resolving with the next invocation's result.
 */
export function useDebouncedAsync<Args extends unknown[], Return>(
  callback: (...args: [...Args, AbortSignal]) => Promise<Return>,
  delay: number,
  options: DebounceAsyncOptions & { passSignal: true }
): DebouncedAsyncFunction<Args, Return>;
export function useDebouncedAsync<Args extends unknown[], Return>(
  callback: (...args: Args) => Promise<Return>,
  delay: number,
  options?: DebounceAsyncOptions & { passSignal?: false }
): DebouncedAsyncFunction<Args, Return>;
export function useDebouncedAsync<Args extends unknown[], Return>(
  callback:
    | ((...args: Args) => Promise<Return>)
    | ((...args: [...Args, AbortSignal]) => Promise<Return>),
  delay: number,
  options?: DebounceAsyncOptions
): DebouncedAsyncFunction<Args, Return> {
  const callbackRef = shallowRef(callback);
  callbackRef.value = callback;

  let debounced: DebouncedAsyncFunction<Args, Return>;
  if (options?.passSignal) {
    debounced = debounceAsync<Args, Return>(
      (...args: [...Args, AbortSignal]) =>
        (callbackRef.value as (...a: [...Args, AbortSignal]) => Promise<Return>)(...args),
      delay,
      { ...options, passSignal: true }
    );
  } else {
    debounced = debounceAsync<Args, Return>(
      (...args: Args) => (callbackRef.value as (...a: Args) => Promise<Return>)(...args),
      delay,
      { ...(options ?? {}), passSignal: false }
    );
  }

  tryOnScopeDispose(() => debounced.cancel());

  return debounced;
}

/** Keyed debounce composable. */
export function useDebounceByKey<Args extends unknown[], Return = void>(
  callback: (key: string, ...args: Args) => Return,
  delay: number,
  options?: DebounceByKeyOptions
): KeyedDebouncedFunction<Args, Return> {
  const callbackRef = shallowRef(callback);
  callbackRef.value = callback;

  const keyed = debounceByKey<Args, Return>(
    (key: string, ...args: Args) => callbackRef.value(key, ...args),
    delay,
    options
  );

  tryOnScopeDispose(() => keyed.cancel());

  return keyed;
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
 * synchronously; only the user callback is delayed.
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
 * animation frame.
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

/** Returns a `ref` whose value mirrors `source` throttled by `wait` ms. */
export function refThrottled<T>(
  source: Ref<T>,
  wait: number,
  options?: ThrottleOptions
): Readonly<Ref<T>> {
  const throttledRef = ref(source.value) as Ref<T>;

  const update = useThrottle(
    (value: T) => {
      throttledRef.value = value;
    },
    wait,
    options
  );

  watch(source, (next) => update(next), { flush: 'sync' });

  return throttledRef;
}
