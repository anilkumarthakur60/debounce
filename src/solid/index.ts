import { createEffect, createSignal, onCleanup, type Accessor, type Setter } from 'solid-js';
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

function tryOnCleanup(fn: () => void): void {
  try {
    onCleanup(fn);
  } catch {
    /* not in a reactive root */
  }
}

export function createDebounced<Args extends unknown[], Return = void>(
  callback: (...args: Args) => Return,
  delay: number,
  options?: DebounceOptions
): DebouncedFunction<Args, Return> {
  const d = debounce(callback, delay, options);
  tryOnCleanup(() => d.cancel());
  return d;
}

export function createThrottled<Args extends unknown[], Return = void>(
  callback: (...args: Args) => Return,
  wait: number,
  options?: ThrottleOptions
): ThrottledFunction<Args, Return> {
  const t = throttle(callback, wait, options);
  tryOnCleanup(() => t.cancel());
  return t;
}

export function createRafThrottled<Args extends unknown[], Return = void>(
  callback: (...args: Args) => Return
): ThrottledFunction<Args, Return> {
  const t = rafThrottle(callback);
  tryOnCleanup(() => t.cancel());
  return t;
}

export function createIdleDebounced<Args extends unknown[], Return = void>(
  callback: (...args: Args) => Return,
  timeout = 1000
): DebouncedFunction<Args, Return> {
  const d = idleDebounce(callback, timeout);
  tryOnCleanup(() => d.cancel());
  return d;
}

export function createDebouncedAsync<Args extends unknown[], Return>(
  callback: (...args: [...Args, AbortSignal]) => Promise<Return>,
  delay: number,
  options: DebounceAsyncOptions & { passSignal: true }
): DebouncedAsyncFunction<Args, Return>;
export function createDebouncedAsync<Args extends unknown[], Return>(
  callback: (...args: Args) => Promise<Return>,
  delay: number,
  options?: DebounceAsyncOptions & { passSignal?: false }
): DebouncedAsyncFunction<Args, Return>;
export function createDebouncedAsync<Args extends unknown[], Return>(
  callback:
    | ((...args: Args) => Promise<Return>)
    | ((...args: [...Args, AbortSignal]) => Promise<Return>),
  delay: number,
  options?: DebounceAsyncOptions
): DebouncedAsyncFunction<Args, Return> {
  const d = options?.passSignal
    ? debounceAsync<Args, Return>(
        callback as (...args: [...Args, AbortSignal]) => Promise<Return>,
        delay,
        { ...options, passSignal: true }
      )
    : debounceAsync<Args, Return>(callback as (...args: Args) => Promise<Return>, delay, {
        ...(options ?? {}),
        passSignal: false,
      });
  tryOnCleanup(() => d.cancel());
  return d;
}

export function createDebounceByKey<Args extends unknown[], Return = void>(
  callback: (key: string, ...args: Args) => Return,
  delay: number,
  options?: DebounceByKeyOptions
): KeyedDebouncedFunction<Args, Return> {
  const k = debounceByKey(callback, delay, options);
  tryOnCleanup(() => k.cancel());
  return k;
}

/**
 * Like `createSignal`, but writes are debounced. Returns
 * `[accessor, setter]` — accessor reads the debounced value, setter
 * schedules an update.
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
 * Like `createSignal`, but writes are throttled.
 */
export function createThrottledSignal<T>(
  initial: T,
  wait: number,
  options?: ThrottleOptions
): [Accessor<T>, Setter<T>] {
  const [value, setValue] = createSignal<T>(initial);

  const apply = throttle((next: T) => setValue(() => next), wait, options);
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

/** Returns a readonly accessor whose value mirrors `source()` debounced. */
export function createDebouncedValue<T>(
  source: Accessor<T>,
  delay: number,
  options?: DebounceOptions
): Accessor<T> {
  const [out, setOut] = createSignal<T>(source());
  const apply = debounce((next: T) => setOut(() => next), delay, options);

  createEffect(() => apply(source()));

  tryOnCleanup(() => apply.cancel());

  return out;
}
