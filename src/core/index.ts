/**
 * @module @debounce-kit/core
 *
 * Strictly typed, framework-agnostic debounce and throttle utilities.
 * Zero `any` types. Perfect TypeScript inference.
 */

export { debounce } from './debounce';
export { throttle } from './throttle';
export { rafThrottle } from './rafThrottle';
export { idleDebounce } from './idleDebounce';
export { debounceByKey } from './debounceByKey';
export { debounceAsync } from './debounceAsync';
export type {
  DebouncedFunction,
  DebounceOptions,
  ThrottledFunction,
  ThrottleOptions,
  DebouncedAsyncFunction,
  DebounceAsyncOptions,
  KeyedDebouncedFunction,
  DebounceByKeyOptions,
} from '../types/index';
