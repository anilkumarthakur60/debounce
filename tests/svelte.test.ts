import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { get } from 'svelte/store';
import { debounced, throttled } from '../src/svelte/index';

describe('svelte adapter', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('debounced store coalesces rapid set() calls', () => {
    const store = debounced('', 100);
    store.set('a');
    store.set('b');
    store.set('c');

    expect(get(store)).toBe('');
    vi.advanceTimersByTime(100);
    expect(get(store)).toBe('c');
  });

  it('debounced store flush() applies immediately', () => {
    const store = debounced(0, 100);
    store.set(42);
    expect(get(store)).toBe(0);
    store.flush();
    expect(get(store)).toBe(42);
  });

  it('debounced store cancel() drops pending update', () => {
    const store = debounced(0, 100);
    store.set(42);
    store.cancel();
    vi.advanceTimersByTime(200);
    expect(get(store)).toBe(0);
  });

  it('throttled store fires leading edge by default', () => {
    const store = throttled(0, 100);
    store.set(1);
    expect(get(store)).toBe(1);
    store.set(2);
    expect(get(store)).toBe(1); // throttled

    vi.advanceTimersByTime(100);
    expect(get(store)).toBe(2);
  });

  it('update() applies a transform to the latest value', () => {
    const store = debounced(0, 100);
    store.set(10);
    store.update((n) => n + 5);
    vi.advanceTimersByTime(100);
    expect(get(store)).toBe(15);
  });
});
