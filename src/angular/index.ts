import {
  DestroyRef,
  effect,
  inject,
  signal,
  type Signal,
  type WritableSignal,
} from '@angular/core';
import { debounce, throttle } from '../core/index';
import type {
  DebouncedFunction,
  DebounceOptions,
  ThrottledFunction,
  ThrottleOptions,
} from '../types/index';

/**
 * Try to register a destroy callback via Angular's `DestroyRef`. Outside an
 * injection context (e.g. a service constructor or component) the cleanup
 * is silently dropped — caller owns lifecycle.
 */
function tryOnDestroy(fn: () => void): void {
  try {
    inject(DestroyRef).onDestroy(fn);
  } catch {
    /* not in an injection context */
  }
}

/**
 * Debounce a callback, with cleanup wired to the surrounding component /
 * service via `DestroyRef`. Must be called from an injection context.
 *
 * @example
 * ```ts
 * @Component({ ... })
 * export class SearchBox {
 *   query = signal('');
 *   private search = useDebounce((q: string) => this.api.search(q), 300);
 *   constructor() {
 *     effect(() => this.search(this.query()));
 *   }
 * }
 * ```
 */
export function useDebounce<Args extends unknown[], Return = void>(
  callback: (...args: Args) => Return,
  delay: number,
  options?: DebounceOptions
): DebouncedFunction<Args, Return> {
  const d = debounce(callback, delay, options);
  tryOnDestroy(() => d.cancel());
  return d;
}

/**
 * Throttle a callback with `DestroyRef` cleanup.
 */
export function useThrottle<Args extends unknown[], Return = void>(
  callback: (...args: Args) => Return,
  wait: number,
  options?: ThrottleOptions
): ThrottledFunction<Args, Return> {
  const t = throttle(callback, wait, options);
  tryOnDestroy(() => t.cancel());
  return t;
}

/**
 * Returns a readonly `Signal` whose value mirrors `source` debounced by
 * `delay` ms. Must be called from an injection context (component
 * constructor or `inject()`-able location) so the underlying `effect` and
 * cleanup can be wired correctly.
 *
 * @example
 * ```ts
 * query = signal('');
 * debouncedQuery = debouncedSignal(this.query, 300);
 * // template: {{ debouncedQuery() }}
 * ```
 */
export function debouncedSignal<T>(
  source: Signal<T>,
  delay: number,
  options?: DebounceOptions
): Signal<T> {
  const out: WritableSignal<T> = signal<T>(source());
  const apply = debounce((next: T) => out.set(next), delay, options);

  effect(() => apply(source()));

  tryOnDestroy(() => apply.cancel());

  return out.asReadonly();
}

/**
 * Like `debouncedSignal` but throttle semantics.
 */
export function throttledSignal<T>(
  source: Signal<T>,
  wait: number,
  options?: ThrottleOptions
): Signal<T> {
  const out: WritableSignal<T> = signal<T>(source());
  const apply = throttle((next: T) => out.set(next), wait, options);

  effect(() => apply(source()));

  tryOnDestroy(() => apply.cancel());

  return out.asReadonly();
}
