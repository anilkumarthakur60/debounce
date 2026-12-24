import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { render, h } from 'preact'
import { act } from 'preact/test-utils'
import { useEffect, useState } from 'preact/hooks'
import {
  useDebounce,
  useDebouncedValue,
  useDebouncedState,
  useThrottle,
  useThrottledValue,
} from '../src/index'

function mountAndCapture<T>(setup: () => T): { value: { current: T }; unmount: () => void } {
  const value = { current: undefined as unknown as T }
  const container = document.createElement('div')

  function Probe() {
    value.current = setup()
    return null
  }

  render(h(Probe, {}), container)
  return {
    value,
    unmount: () => render(null, container),
  }
}

describe('preact adapter', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })
  afterEach(() => {
    vi.useRealTimers()
  })

  it('useDebounce defers invocation', () => {
    const fn = vi.fn()
    const probe = mountAndCapture(() => useDebounce(fn, 100))
    probe.value.current('a')
    expect(fn).not.toHaveBeenCalled()
    vi.advanceTimersByTime(100)
    expect(fn).toHaveBeenCalledWith('a')
    probe.unmount()
  })

  it('useThrottle fires leading edge', () => {
    const fn = vi.fn()
    const probe = mountAndCapture(() => useThrottle(fn, 100))
    probe.value.current('a')
    expect(fn).toHaveBeenCalledWith('a')
    probe.unmount()
  })

  it('useDebouncedValue updates after delay', () => {
    const container = document.createElement('div')
    let setExternal: ((v: string) => void) | undefined
    let observed = ''

    function Probe() {
      const [v, setV] = useState('a')
      setExternal = setV
      const debounced = useDebouncedValue(v, 50)
      useEffect(() => {
        observed = debounced
      }, [debounced])
      return null
    }

    // `act` flushes Preact's effect queue and pending re-renders synchronously,
    // so the debounced value can be asserted deterministically under fake timers.
    act(() => {
      render(h(Probe, {}), container)
    })
    expect(observed).toBe('a')

    act(() => {
      setExternal!('b')
    })
    act(() => {
      vi.advanceTimersByTime(50)
    })
    expect(observed).toBe('b')
    render(null, container)
  })

  it('useDebouncedState exposes [value, setter, debouncedValue]', () => {
    const probe = mountAndCapture(() => useDebouncedState('', 100))
    expect(probe.value.current[0]).toBe('')
    expect(probe.value.current[2]).toBe('')
    probe.unmount()
  })

  it('useThrottledValue updates at most once per window', async () => {
    let value = -1
    let set: (n: number) => void = () => {}
    const container = document.createElement('div')
    function Probe() {
      const [raw, setRaw] = useState(0)
      set = setRaw
      value = useThrottledValue(raw, 100)
      return null
    }
    await act(() => render(h(Probe, {}), container))
    await act(() => void vi.advanceTimersByTime(100))

    await act(() => set(1))
    expect(value).toBe(1)
    await act(() => set(2))
    await act(() => set(3))
    expect(value).toBe(1)
    await act(() => void vi.advanceTimersByTime(100))
    expect(value).toBe(3)
    render(null, container)
  })
})
