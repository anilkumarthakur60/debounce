import { onBeforeUnmount, shallowRef } from 'vue';
import { debounce, throttle } from '../core/index';
import type {
  DebouncedFunction,
  DebounceOptions,
  ThrottledFunction,
  ThrottleOptions,
} from '../types/index';

/**
 * Debounce a callback inside a Vue 3 component.
 *
 * The composable keeps a shallow ref to the latest callback so that the
 * debounced wrapper always invokes the current version even if the function
 * reference changes between renders (e.g. when it closes over reactive state).
 *
 * Cleanup (`.cancel()`) is called automatically via `onBeforeUnmount`.
 *
 * @template Args   - Tuple of argument types the callback accepts.
 * @template Return - Return type of the callback.
 *
 * @param callback - Function to debounce.
 * @param delay    - Debounce delay in milliseconds.
 * @param options  - Debounce options.
 *
 * @example
 * ```ts
 * // inside <script setup>
 * const search = useDebounce((query: string) => fetchResults(query), 400);
 * ```
 */
export function useDebounce<Args extends unknown[], Return = void>(
  callback: (...args: Args) => Return,
  delay: number,
  options?: DebounceOptions
): DebouncedFunction<Args, Return> {
  // shallowRef holds the latest callback without making it deeply reactive.
  const callbackRef = shallowRef(callback);
  callbackRef.value = callback;

  const debounced = debounce((...args: Args): Return => callbackRef.value(...args), delay, options);

  onBeforeUnmount(() => debounced.cancel());

  return debounced;
}

/**
 * Throttle a callback inside a Vue 3 component.
 *
 * Behaves like {@link useDebounce} but with throttle semantics.
 *
 * @template Args   - Tuple of argument types the callback accepts.
 * @template Return - Return type of the callback.
 *
 * @param callback - Function to throttle.
 * @param wait     - Throttle interval in milliseconds.
 * @param options  - Throttle options.
 *
 * @example
 * ```ts
 * // inside <script setup>
 * const onScroll = useThrottle(() => trackPosition(), 100);
 * ```
 */
export function useThrottle<Args extends unknown[], Return = void>(
  callback: (...args: Args) => Return,
  wait: number,
  options?: ThrottleOptions
): ThrottledFunction<Args, Return> {
  const callbackRef = shallowRef(callback);
  callbackRef.value = callback;

  const throttled = throttle((...args: Args): Return => callbackRef.value(...args), wait, options);

  onBeforeUnmount(() => throttled.cancel());

  return throttled;
}
