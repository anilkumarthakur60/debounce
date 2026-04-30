import { createEffect, createSignal, onCleanup, type Accessor, type Setter } from 'solid-js';
import { debounce, throttle, rafThrottle } from '../core/index';
import type {
  DebouncedFunction,
  DebounceOptions,
  ThrottledFunction,
  ThrottleOptions,
} from '../types/index';

/**
 * Try to register a cleanup. Outside a reactive context (e.g. unit test) the
 * cleanup is silently dropped — the caller owns lifecycle.
 */
function tryOnCleanup(fn: () => void): void {
  try {
    onCleanup(fn);
  } catch {
    /* not in a reactive root */
  }
}

/**
 * Debounce a callback inside a Solid component or root. Cleanup wired via
 * `onCleanup`.
 *
 * @example
 * ```tsx
 * const search = createDebounced((q: string) => fetchResults(q), 300);
 * <input onInput={(e) => search(e.currentTarget.value)} />
 * ```
 */
export function createDebounced<Args extends unknown[], Return = void>(
  callback: (...args: Args) => Return,
  delay: number,
  options?: DebounceOptions
): DebouncedFunction<Args, Return> {
  const d = debounce(callback, delay, options);
  tryOnCleanup(() => d.cancel());
  return d;
}

/**
 * Throttle a callback inside a Solid component or root.
 */
export function createThrottled<Args extends unknown[], Return = void>(
  callback: (...args: Args) => Return,
  wait: number,
  options?: ThrottleOptions
): ThrottledFunction<Args, Return> {
  const t = throttle(callback, wait, options);
  tryOnCleanup(() => t.cancel());
  return t;
}

/**
 * Like `createSignal`, but writes are debounced. Returns
 * `[accessor, setter]` — accessor reads the debounced value, setter
 * schedules an update.
 *
 * @example
 * ```tsx
 * const [query, setQuery] = createDebouncedSignal('', 300);
 * createEffect(() => fetchResults(query()));
 * ```
 */
export function createDebouncedSignal<T>(
  initial: T,
  delay: number,
  options?: DebounceOptions
): [Accessor<T>, Setter<T>] {
  const [value, setValue] = createSignal<T>(initial);

  const apply = debounce((next: T) => setValue(() => next), delay, options);
  tryOnCleanup(() => apply.cancel());

  const setter = ((next: T | ((prev: T) => T)) => {
    const resolved = typeof next === 'function' ? (next as (prev: T) => T)(value()) : next;
    apply(resolved);
    return resolved;
  }) as Setter<T>;

  return [value, setter];
}

/**
 * Returns a readonly accessor whose value mirrors `source()` but updates at
 * most once per animation frame.
 */
export function createRafThrottledValue<T>(source: Accessor<T>): Accessor<T> {
  const [out, setOut] = createSignal<T>(source());
  const apply = rafThrottle((next: T) => setOut(() => next));

  createEffect(() => apply(source()));

  tryOnCleanup(() => apply.cancel());

  return out;
}
