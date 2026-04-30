import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { render, h } from 'preact';
import { useEffect, useState } from 'preact/hooks';
import {
  useDebounce,
  useDebouncedValue,
  useDebouncedState,
  useThrottle,
} from '../src/preact/index';

function mountAndCapture<T>(setup: () => T): { value: { current: T }; unmount: () => void } {
  const value = { current: undefined as unknown as T };
  const container = document.createElement('div');

  function Probe() {
    value.current = setup();
    return null;
  }

  render(h(Probe, {}), container);
  return {
    value,
    unmount: () => render(null, container),
  };
}

describe('preact adapter', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('useDebounce defers invocation', () => {
    const fn = vi.fn();
    const probe = mountAndCapture(() => useDebounce(fn, 100));
    probe.value.current('a');
    expect(fn).not.toHaveBeenCalled();
    vi.advanceTimersByTime(100);
    expect(fn).toHaveBeenCalledWith('a');
    probe.unmount();
  });

  it('useThrottle fires leading edge', () => {
    const fn = vi.fn();
    const probe = mountAndCapture(() => useThrottle(fn, 100));
    probe.value.current('a');
    expect(fn).toHaveBeenCalledWith('a');
    probe.unmount();
  });

  it('useDebouncedValue updates after delay', async () => {
    // Preact's render scheduler uses microtasks; tests with fake timers need
    // to yield between setState and assertion. Use real timers for this case.
    vi.useRealTimers();

    const container = document.createElement('div');
    let setExternal: ((v: string) => void) | undefined;
    let observed = '';

    function Probe() {
      const [v, setV] = useState('a');
      setExternal = setV;
      const debounced = useDebouncedValue(v, 50);
      useEffect(() => {
        observed = debounced;
      }, [debounced]);
      return null;
    }

    render(h(Probe, {}), container);
    await new Promise((r) => setTimeout(r, 10));
    expect(observed).toBe('a');

    setExternal!('b');
    await new Promise((r) => setTimeout(r, 100));
    expect(observed).toBe('b');
    render(null, container);
  });

  it('useDebouncedState exposes [value, setter, debouncedValue]', () => {
    const probe = mountAndCapture(() => useDebouncedState('', 100));
    expect(probe.value.current[0]).toBe('');
    expect(probe.value.current[2]).toBe('');
    probe.unmount();
  });
});
