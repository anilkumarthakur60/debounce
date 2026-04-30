import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useDebounce, useThrottle } from '../src/angular/index';

/**
 * Smoke tests for the Angular adapter that don't require a full TestBed +
 * platform-browser-dynamic setup. The signal-based helpers (debouncedSignal /
 * throttledSignal) require an injection context with `effect` enabled, which
 * is best validated inside a real Angular app integration test — here we only
 * verify the cleanup-fallback path and the public API surface.
 */
describe('angular adapter (smoke)', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('useDebounce works outside injection context (fallback path)', () => {
    const fn = vi.fn();
    const d = useDebounce(fn, 100);
    d('a');
    vi.advanceTimersByTime(100);
    expect(fn).toHaveBeenCalledWith('a');
  });

  it('useThrottle works outside injection context (fallback path)', () => {
    const fn = vi.fn();
    const t = useThrottle(fn, 100);
    t('a');
    expect(fn).toHaveBeenCalledWith('a');
  });

  it('exposes the documented API surface', async () => {
    const mod = await import('../src/angular/index');
    expect(typeof mod.useDebounce).toBe('function');
    expect(typeof mod.useThrottle).toBe('function');
    expect(typeof mod.debouncedSignal).toBe('function');
    expect(typeof mod.throttledSignal).toBe('function');
  });
});
