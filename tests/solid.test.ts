import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createRoot } from 'solid-js';
import {
  createDebounced,
  createDebouncedSignal,
  createThrottled,
} from '../src/solid/index';

describe('solid adapter', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('createDebounced delays invocation', () => {
    createRoot((dispose) => {
      const fn = vi.fn();
      const d = createDebounced(fn, 100);

      d('a');
      expect(fn).not.toHaveBeenCalled();
      vi.advanceTimersByTime(100);
      expect(fn).toHaveBeenCalledWith('a');

      dispose();
    });
  });

  it('createThrottled fires leading', () => {
    createRoot((dispose) => {
      const fn = vi.fn();
      const t = createThrottled(fn, 100);
      t('a');
      expect(fn).toHaveBeenCalledWith('a');
      dispose();
    });
  });

  it('createDebouncedSignal updates accessor after delay', () => {
    createRoot((dispose) => {
      const [value, setValue] = createDebouncedSignal('', 100);
      expect(value()).toBe('');

      setValue('hello');
      expect(value()).toBe('');
      vi.advanceTimersByTime(100);
      expect(value()).toBe('hello');

      dispose();
    });
  });

  it('cleans up debouncer on root dispose', () => {
    const fn = vi.fn();
    const dispose = createRoot((d) => {
      const debounced = createDebounced(fn, 100);
      debounced('a');
      return d;
    });

    dispose();
    vi.advanceTimersByTime(200);
    expect(fn).not.toHaveBeenCalled();
  });
});
