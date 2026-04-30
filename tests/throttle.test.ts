import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { throttle } from '../src/core/throttle';

describe('throttle', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('fires immediately on leading edge by default', () => {
    const fn = vi.fn();
    const t = throttle(fn, 100);

    t('a');
    expect(fn).toHaveBeenCalledTimes(1);
    expect(fn).toHaveBeenCalledWith('a');
  });

  it('limits invocations to once per wait window', () => {
    const fn = vi.fn();
    const t = throttle(fn, 100);

    t('a');
    t('b');
    t('c');
    expect(fn).toHaveBeenCalledTimes(1);
    expect(fn).toHaveBeenCalledWith('a');

    vi.advanceTimersByTime(100);
    expect(fn).toHaveBeenCalledTimes(2);
    expect(fn).toHaveBeenLastCalledWith('c');
  });

  it('fires only the trailing edge when leading=false', () => {
    const fn = vi.fn();
    const t = throttle(fn, 100, { leading: false });

    t('a');
    expect(fn).not.toHaveBeenCalled();
    vi.advanceTimersByTime(100);
    expect(fn).toHaveBeenCalledTimes(1);
    expect(fn).toHaveBeenCalledWith('a');
  });

  it('cancel() stops pending trailing invocation', () => {
    const fn = vi.fn();
    const t = throttle(fn, 100);

    t('a');
    t('b');
    t.cancel();
    vi.advanceTimersByTime(200);
    expect(fn).toHaveBeenCalledTimes(1); // only the leading
  });

  it('flush() runs the pending trailing immediately', () => {
    const fn = vi.fn((x: string) => x);
    const t = throttle(fn, 100);

    t('a');
    t('b');
    expect(t.flush()).toBe('b');
    expect(fn).toHaveBeenCalledTimes(2);
  });

  it('AbortSignal disables the throttle', () => {
    const fn = vi.fn();
    const ctrl = new AbortController();
    const t = throttle(fn, 100, { signal: ctrl.signal });

    ctrl.abort();
    t('a');
    vi.advanceTimersByTime(200);
    expect(fn).not.toHaveBeenCalled();
  });

  it('does not drift when constructed long before first call (regression)', () => {
    const fn = vi.fn();
    const t = throttle(fn, 100, { leading: false });

    // Simulate 10s passing before first call.
    vi.advanceTimersByTime(10_000);

    t('a');
    expect(fn).not.toHaveBeenCalled();
    vi.advanceTimersByTime(99);
    expect(fn).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(fn).toHaveBeenCalledTimes(1);
    expect(fn).toHaveBeenCalledWith('a');
  });
});
