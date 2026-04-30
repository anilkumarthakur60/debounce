import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { idleDebounce } from '../src/core/idleDebounce';

describe('idleDebounce', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('coalesces calls and fires once after timeout', () => {
    const fn = vi.fn();
    const d = idleDebounce(fn, 50);

    d(1);
    d(2);
    d(3);
    expect(fn).not.toHaveBeenCalled();
    vi.advanceTimersByTime(60);
    expect(fn).toHaveBeenCalledTimes(1);
    expect(fn).toHaveBeenCalledWith(3);
  });

  it('cancel drops pending', () => {
    const fn = vi.fn();
    const d = idleDebounce(fn, 50);

    d(1);
    d.cancel();
    vi.advanceTimersByTime(100);
    expect(fn).not.toHaveBeenCalled();
  });
});
