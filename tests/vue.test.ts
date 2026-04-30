import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { effectScope, ref, nextTick } from 'vue';
import { refDebounced, useDebounce, useThrottle } from '../src/vue/index';

describe('vue composables', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('useDebounce defers invocation', () => {
    const scope = effectScope();
    const fn = vi.fn();
    let debounced!: ReturnType<typeof useDebounce<[string]>>;

    scope.run(() => {
      debounced = useDebounce(fn, 100);
    });

    debounced('a');
    expect(fn).not.toHaveBeenCalled();
    vi.advanceTimersByTime(100);
    expect(fn).toHaveBeenCalledWith('a');

    scope.stop();
  });

  it('useThrottle fires leading edge', () => {
    const scope = effectScope();
    const fn = vi.fn();

    scope.run(() => {
      const throttled = useThrottle(fn, 100);
      throttled('a');
    });

    expect(fn).toHaveBeenCalledWith('a');
    scope.stop();
  });

  it('refDebounced mirrors source after delay', async () => {
    const scope = effectScope();
    const source = ref('initial');

    let debounced!: ReturnType<typeof refDebounced<string>>;
    scope.run(() => {
      debounced = refDebounced(source, 100);
    });

    expect(debounced.value).toBe('initial');
    source.value = 'updated';
    await nextTick();
    expect(debounced.value).toBe('initial');

    vi.advanceTimersByTime(100);
    expect(debounced.value).toBe('updated');

    scope.stop();
  });

  it('cleans up when scope is disposed', () => {
    const scope = effectScope();
    const fn = vi.fn();
    let debounced!: ReturnType<typeof useDebounce<[string]>>;

    scope.run(() => {
      debounced = useDebounce(fn, 100);
    });

    debounced('a');
    scope.stop();
    vi.advanceTimersByTime(200);
    expect(fn).not.toHaveBeenCalled();
  });
});
