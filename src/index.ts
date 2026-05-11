/**
 * @debounce-kit/core — main entry point
 *
 * Re-exports the framework-agnostic core. For framework-specific hooks import
 * the sub-path directly:
 *
 * ```typescript
 * import { useDebounce } from '@debounce-kit/core/react';
 * import { useDebounce } from '@debounce-kit/core/vue';
 * ```
 */
export {
  debounce,
  throttle,
  rafThrottle,
  idleDebounce,
  debounceByKey,
  debounceAsync,
} from './core/index';
export type {
  DebouncedFunction,
  DebounceOptions,
  ThrottledFunction,
  ThrottleOptions,
  DebouncedAsyncFunction,
  DebounceAsyncOptions,
  KeyedDebouncedFunction,
  DebounceByKeyOptions,
} from './types/index';
