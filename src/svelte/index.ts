import { writable, type Readable, type Writable } from 'svelte/store';
import { onDestroy } from 'svelte';
import { debounce, throttle, rafThrottle } from '../core/index';
import type {
  DebouncedFunction,
  DebounceOptions,
  ThrottledFunction,
  ThrottleOptions,
} from '../types/index';

/**
 * Try to register a destroy callback. `onDestroy` only works inside the
 * synchronous setup phase of a component — outside one (e.g. in a util
 * called late, or in tests) we silently fall back to no auto-cleanup; the
 * caller is expected to invoke `.cancel()` themselves.
 */
function tryOnDestroy(fn: () => void): void {
  try {
    onDestroy(fn);
  } catch {
    // Not in a component context — caller owns cleanup.
  }
}

/**
 * Debounce a callback inside a Svelte component.
 *
 * Cleanup is wired to `onDestroy` automatically when called during component
 * setup. Outside a component, call `.cancel()` yourself.
 *
 * @example
 * ```svelte
 * <script lang="ts">
 *   import { useDebounce } from '@debounce-kit/core/svelte';
 *   let query = $state('');
 *   const search = useDebounce((q: string) => fetchResults(q), 300);
 *   $effect(() => search(query));
 * </script>
 * ```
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

/**
 * Throttle a callback inside a Svelte component.
 */
export function useThrottle<Args extends unknown[], Return = void>(
  callback: (...args: Args) => Return,
  wait: number,
  options?: ThrottleOptions
): ThrottledFunction<Args, Return> {
  const throttled = throttle(callback, wait, options);
  tryOnDestroy(() => throttled.cancel());
  return throttled;
}

/**
 * A writable store whose subscribers see a debounced view of `.set()` /
 * `.update()` calls. Reading `.value` (via `$store`) returns the latest
 * debounced value; writes are coalesced.
 *
 * @example
 * ```svelte
 * <script lang="ts">
 *   import { debounced } from '@debounce-kit/core/svelte';
 *   const query = debounced('', 300);
 *   $: fetchResults($query);
 * </script>
 * <input on:input={(e) => query.set(e.currentTarget.value)} />
 * ```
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

/**
 * Throttled writable store — same shape as {@link debounced}.
 */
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
