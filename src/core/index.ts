/**
 * @module @debounce-kit/core
 *
 * Strictly typed, framework-agnostic debounce and throttle utilities.
 * Zero `any` types. Perfect TypeScript inference.
 */

export { debounce } from './debounce';
export { throttle } from './throttle';
export type {
  DebouncedFunction,
  DebounceOptions,
  ThrottledFunction,
  ThrottleOptions,
} from '../types/index';
