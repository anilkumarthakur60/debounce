import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { rafThrottle } from '../src/core/rafThrottle';

describe('rafThrottle', () => {
  beforeEach(() => {
    // Fake RAF in addition to setTimeout so the throttle is deterministic.
    vi.useFakeTimers({
      toFake: [
        'setTimeout',
        'clearTimeout',
        'requestAnimationFrame',
        'cancelAnimationFrame',
        'performance',
        'Date',
      ],
    });
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('coalesces multiple synchronous calls into one frame', () => {
    const fn = vi.fn();
    const t = rafThrottle(fn);

    t(1);
    t(2);
    t(3);
    expect(fn).not.toHaveBeenCalled();

    vi.advanceTimersByTime(20);
    expect(fn).toHaveBeenCalledTimes(1);
    expect(fn).toHaveBeenCalledWith(3);
  });

  it('flush() invokes pending immediately', () => {
    const fn = vi.fn();
    const t = rafThrottle(fn);

    t(42);
    expect(t.pending()).toBe(true);
    t.flush();
    expect(fn).toHaveBeenCalledWith(42);
    expect(t.pending()).toBe(false);
  });

  it('cancel() drops pending invocation', () => {
    const fn = vi.fn();
    const t = rafThrottle(fn);

    t(42);
    t.cancel();
    vi.advanceTimersByTime(20);
    expect(fn).not.toHaveBeenCalled();
  });
});
