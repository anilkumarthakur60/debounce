import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  useDebounce,
  useDebouncedCallback,
  useDebouncedState,
  useDebouncedValue,
  useThrottle,
} from '../src/react/index';

describe('react hooks', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('useDebounce calls latest callback', () => {
    const seen: string[] = [];
    const { result, rerender } = renderHook(
      ({ msg }: { msg: string }) =>
        useDebounce((arg: string) => seen.push(`${msg}:${arg}`), 100),
      { initialProps: { msg: 'v1' } }
    );

    act(() => {
      result.current('a');
    });
    rerender({ msg: 'v2' });
    act(() => {
      vi.advanceTimersByTime(100);
    });
    expect(seen).toEqual(['v2:a']);
  });

  it('useDebouncedCallback is the same function as useDebounce', () => {
    expect(useDebouncedCallback).toBe(useDebounce);
  });

  it('useThrottle fires leading immediately', () => {
    const fn = vi.fn();
    const { result } = renderHook(() => useThrottle(fn, 100));

    act(() => {
      result.current('a');
    });
    expect(fn).toHaveBeenCalledWith('a');
  });

  it('useDebouncedValue updates after delay', () => {
    const { result, rerender } = renderHook(
      ({ value }: { value: string }) => useDebouncedValue(value, 100),
      { initialProps: { value: 'a' } }
    );

    expect(result.current).toBe('a');
    rerender({ value: 'b' });
    expect(result.current).toBe('a');
    act(() => {
      vi.advanceTimersByTime(100);
    });
    expect(result.current).toBe('b');
  });

  it('useDebouncedState exposes [value, setter, debouncedValue]', () => {
    const { result } = renderHook(() => useDebouncedState('', 100));

    expect(result.current[0]).toBe('');
    expect(result.current[2]).toBe('');

    act(() => {
      result.current[1]('hello');
    });
    expect(result.current[0]).toBe('hello');
    expect(result.current[2]).toBe('');

    act(() => {
      vi.advanceTimersByTime(100);
    });
    expect(result.current[2]).toBe('hello');
  });

  it('cleans up on unmount', () => {
    const fn = vi.fn();
    const { result, unmount } = renderHook(() => useDebounce(fn, 100));

    act(() => {
      result.current('a');
    });
    unmount();
    act(() => {
      vi.advanceTimersByTime(200);
    });
    expect(fn).not.toHaveBeenCalled();
  });
});
