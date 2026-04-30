import { debounce } from './debounce';
import type { DebouncedFunction, DebounceOptions, KeyedDebouncedFunction } from '../types/index';

/**
 * Creates a keyed-debounce factory: each unique key gets its own independent
 * debounced function. Useful for forms with many inputs, multi-row editors,
 * or per-user/per-resource throttling.
 *
 * @example
 * ```typescript
 * const saveField = debounceByKey(
 *   (fieldId: string, value: string) => api.save(fieldId, value),
 *   500
 * );
 *
 * saveField('email', 'a');
 * saveField('email', 'ab');     // debounces 'email'
 * saveField('phone', '555');    // independent timer for 'phone'
 *
 * saveField.cancel('email');    // cancel one
 * saveField.cancel();           // cancel all
 * ```
 */
export function debounceByKey<Args extends unknown[], Return = void>(
  func: (key: string, ...args: Args) => Return,
  wait: number,
  options?: DebounceOptions
): KeyedDebouncedFunction<Args, Return> {
  const map = new Map<string, DebouncedFunction<Args, Return>>();

  function getOrCreate(key: string): DebouncedFunction<Args, Return> {
    let entry = map.get(key);
    if (!entry) {
      entry = debounce<Args, Return>((...args: Args) => func(key, ...args), wait, options);
      map.set(key, entry);
    }
    return entry;
  }

  const fn = function (key: string, ...args: Args): void {
    getOrCreate(key)(...args);
  } as KeyedDebouncedFunction<Args, Return>;

  fn.cancel = (key?: string): void => {
    if (key === undefined) {
      for (const d of map.values()) d.cancel();
      map.clear();
      return;
    }
    map.get(key)?.cancel();
    map.delete(key);
  };

  fn.flush = (key?: string): Return | undefined => {
    if (key === undefined) {
      let last: Return | undefined;
      for (const d of map.values()) last = d.flush() ?? last;
      return last;
    }
    return map.get(key)?.flush();
  };

  fn.pending = (key?: string): boolean => {
    if (key === undefined) {
      for (const d of map.values()) if (d.pending()) return true;
      return false;
    }
    return map.get(key)?.pending() ?? false;
  };

  fn.size = (): number => map.size;

  return fn;
}
