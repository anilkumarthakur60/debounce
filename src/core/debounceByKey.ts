import { debounce } from './debounce';
import type {
  DebouncedFunction,
  DebounceByKeyOptions,
  KeyedDebouncedFunction,
} from '../types/index';

/**
 * Creates a keyed-debounce factory: each unique key gets its own independent
 * debounced function. Useful for forms with many inputs, multi-row editors,
 * or per-user/per-resource throttling.
 *
 * Entries are automatically evicted from the internal map when their pending
 * invocation settles, so long-running apps don't leak. Pass `maxKeys` to cap
 * the live set explicitly.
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
  options?: DebounceByKeyOptions
): KeyedDebouncedFunction<Args, Return> {
  const { maxKeys = Infinity, ...debounceOpts } = options ?? {};
  // Map preserves insertion order, giving us LRU semantics for free when we
  // delete + re-insert on access.
  const map = new Map<string, DebouncedFunction<Args, Return>>();

  function touch(key: string, entry: DebouncedFunction<Args, Return>): void {
    map.delete(key);
    map.set(key, entry);
  }

  function evictIfNeeded(): void {
    while (map.size > maxKeys) {
      const oldestKey = map.keys().next().value;
      if (oldestKey === undefined) return;
      const oldest = map.get(oldestKey);
      map.delete(oldestKey);
      oldest?.flush();
    }
  }

  function getOrCreate(key: string): DebouncedFunction<Args, Return> {
    let entry = map.get(key);
    if (entry) {
      touch(key, entry);
      return entry;
    }
    // Wrap the user fn so the per-key entry self-evicts after each trailing
    // invocation completes — keeps the live map size proportional to *pending*
    // work, not lifetime cardinality.
    const wrapped = (...args: Args): Return => {
      const result = func(key, ...args);
      // Defer the delete to the end of the microtask so `pending()`/`flush()`
      // called synchronously inside the user fn still see a consistent map.
      Promise.resolve().then(() => {
        const current = map.get(key);
        if (current && !current.pending()) {
          map.delete(key);
        }
      });
      return result;
    };
    entry = debounce<Args, Return>(wrapped, wait, debounceOpts);
    map.set(key, entry);
    evictIfNeeded();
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
