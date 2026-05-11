import { writable, type Readable, type Writable } from 'svelte/store';
import { onDestroy } from 'svelte';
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
 * Try to register a destroy callback. `onDestroy` only works inside the
 * synchronous setup phase of a component — outside one (e.g. in a util called
 * late, or inside a Svelte 5 `$effect`) we silently fall back to no auto
 * cleanup; the caller is expected to invoke `.cancel()` themselves.
 */
function tryOnDestroy(fn: () => void): void {
  try {
    onDestroy(fn);
  } catch {
    /* not in a component context — caller owns cleanup */
  }
}

/**
 * Debounce a callback inside a Svelte component. Works with Svelte 4 and 5.
 * Cleanup is wired to `onDestroy` automatically when called during component
 * setup. Inside a Svelte 5 `$effect`, return the `.cancel` reference from the
 * effect for teardown.
 */
export function useDebounce<Args extends unknown[], Return = void>(
  callback: (...args: Args) => Return,
  delay: number,
  options?: DebounceOptions
): DebouncedFunction<Args, Return> {
  const debounced = debounce(callback, delay, options);
  tryOnDestroy(() => debounced.cancel());
  return debounced;
}

export function useThrottle<Args extends unknown[], Return = void>(
  callback: (...args: Args) => Return,
  wait: number,
  options?: ThrottleOptions
): ThrottledFunction<Args, Return> {
  const throttled = throttle(callback, wait, options);
  tryOnDestroy(() => throttled.cancel());
  return throttled;
}

export function useRafThrottle<Args extends unknown[], Return = void>(
  callback: (...args: Args) => Return
): ThrottledFunction<Args, Return> {
  const throttled = rafThrottle(callback);
  tryOnDestroy(() => throttled.cancel());
  return throttled;
}

export function useIdleDebounce<Args extends unknown[], Return = void>(
  callback: (...args: Args) => Return,
  timeout = 1000
): DebouncedFunction<Args, Return> {
  const debounced = idleDebounce(callback, timeout);
  tryOnDestroy(() => debounced.cancel());
  return debounced;
}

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
  const debounced = options?.passSignal
    ? debounceAsync<Args, Return>(
        callback as (...args: [...Args, AbortSignal]) => Promise<Return>,
        delay,
        { ...options, passSignal: true }
      )
    : debounceAsync<Args, Return>(callback as (...args: Args) => Promise<Return>, delay, {
        ...(options ?? {}),
        passSignal: false,
      });
  tryOnDestroy(() => debounced.cancel());
  return debounced;
}

export function useDebounceByKey<Args extends unknown[], Return = void>(
  callback: (key: string, ...args: Args) => Return,
  delay: number,
  options?: DebounceByKeyOptions
): KeyedDebouncedFunction<Args, Return> {
  const keyed = debounceByKey(callback, delay, options);
  tryOnDestroy(() => keyed.cancel());
  return keyed;
}

/**
 * A writable store whose subscribers see a debounced view of `.set()` /
 * `.update()` calls.
 */
export interface DebouncedStore<T> extends Readable<T> {
  set(value: T): void;
  update(updater: (value: T) => T): void;
  /** Force any pending update to apply immediately. */
  flush(): void;
  /** Drop any pending update. */
  cancel(): void;
  /** Whether an update is currently scheduled. */
  pending(): boolean;
}

export function debounced<T>(
  initial: T,
  delay: number,
  options?: DebounceOptions
): DebouncedStore<T> {
  const store = writable<T>(initial);
  let latest = initial;

  const apply = debounce((value: T) => store.set(value), delay, options);

  function set(value: T): void {
    latest = value;
    apply(value);
  }

  function update(updater: (value: T) => T): void {
    set(updater(latest));
  }

  tryOnDestroy(() => apply.cancel());

  return {
    subscribe: store.subscribe,
    set,
    update,
    flush: () => {
      apply.flush();
    },
    cancel: () => apply.cancel(),
    pending: () => apply.pending(),
  };
}

export function throttled<T>(
  initial: T,
  wait: number,
  options?: ThrottleOptions
): DebouncedStore<T> {
  const store = writable<T>(initial);
  let latest = initial;

  const apply = throttle((value: T) => store.set(value), wait, options);

  function set(value: T): void {
    latest = value;
    apply(value);
  }

  function update(updater: (value: T) => T): void {
    set(updater(latest));
  }

  tryOnDestroy(() => apply.cancel());

  return {
    subscribe: store.subscribe,
    set,
    update,
    flush: () => {
      apply.flush();
    },
    cancel: () => apply.cancel(),
    pending: () => apply.pending(),
  };
}

/**
 * Returns a readonly store whose value mirrors `source` but updates at most
 * once per animation frame.
 */
export function rafThrottled<T>(source: Readable<T>, initial: T): Readable<T> {
  const out: Writable<T> = writable<T>(initial);
  const apply = rafThrottle((value: T) => out.set(value));

  const unsubscribe = source.subscribe((value) => apply(value));

  tryOnDestroy(() => {
    apply.cancel();
    unsubscribe();
  });

  return { subscribe: out.subscribe };
}
