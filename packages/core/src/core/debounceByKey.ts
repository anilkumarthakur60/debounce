import { createDebounce } from './debounce'
import type {
  DebouncedFunction,
  DebounceByKeyOptions,
  KeyedDebouncedFunction,
} from '../types/index'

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
  options?: DebounceByKeyOptions,
): KeyedDebouncedFunction<Args, Return> {
  const { maxKeys = Infinity, signal, ...debounceOpts } = options ?? {}
  let aborted = signal?.aborted ?? false
  // Map preserves insertion order, giving us LRU semantics for free when we
  // delete + re-insert on access.
  const map = new Map<string, DebouncedFunction<Args, Return>>()

  function touch(key: string, entry: DebouncedFunction<Args, Return>): void {
    map.delete(key)
    map.set(key, entry)
  }

  function evictIfNeeded(): void {
    while (map.size > maxKeys) {
      const oldestKey = map.keys().next().value
      if (oldestKey === undefined) return
      const oldest = map.get(oldestKey)
      map.delete(oldestKey)
      oldest?.flush()
    }
  }

  function getOrCreate(key: string): DebouncedFunction<Args, Return> {
    const entry = map.get(key)
    if (entry) {
      touch(key, entry)
      return entry
    }
    // Evict the entry once its window closes - keeps the live map size
    // proportional to *pending* work, not lifetime cardinality. An entry that
    // `func` re-scheduled is still pending and stays.
    const created = createDebounce<Args, Return>(
      (...args: Args): Return => func(key, ...args),
      wait,
      debounceOpts,
      () => {
        if (map.get(key) === created && !created.pending()) map.delete(key)
      },
    )
    map.set(key, created)
    evictIfNeeded()
    return created
  }

  const fn = function (key: string, ...args: Args): void {
    if (aborted) return
    getOrCreate(key)(...args)
  } as KeyedDebouncedFunction<Args, Return>

  fn.cancel = (key?: string): void => {
    if (key === undefined) {
      for (const d of map.values()) d.cancel()
      map.clear()
      return
    }
    map.get(key)?.cancel()
    map.delete(key)
  }

  fn.flush = (key?: string): Return | undefined => {
    if (key === undefined) {
      let last: Return | undefined
      for (const d of map.values()) last = d.flush() ?? last
      return last
    }
    return map.get(key)?.flush()
  }

  fn.pending = (key?: string): boolean => {
    if (key === undefined) {
      for (const d of map.values()) if (d.pending()) return true
      return false
    }
    return map.get(key)?.pending() ?? false
  }

  fn.size = (): number => map.size

  // One listener for the whole factory rather than one per key, so a long-lived
  // signal doesn't accumulate listeners.
  if (signal && !aborted) {
    signal.addEventListener(
      'abort',
      () => {
        aborted = true
        fn.cancel()
      },
      { once: true },
    )
  }

  return fn
}
