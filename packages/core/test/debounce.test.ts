import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { debounce } from '../src/core/debounce'

describe('debounce', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })
  afterEach(() => {
    vi.useRealTimers()
  })

  it('delays trailing-edge invocation', () => {
    const fn = vi.fn()
    const d = debounce(fn, 100)

    d('a')
    expect(fn).not.toHaveBeenCalled()
    vi.advanceTimersByTime(99)
    expect(fn).not.toHaveBeenCalled()
    vi.advanceTimersByTime(1)
    expect(fn).toHaveBeenCalledTimes(1)
    expect(fn).toHaveBeenCalledWith('a')
  })

  it('uses only the latest arguments when called repeatedly', () => {
    const fn = vi.fn()
    const d = debounce(fn, 100)

    d('a')
    vi.advanceTimersByTime(50)
    d('b')
    vi.advanceTimersByTime(50)
    d('c')
    vi.advanceTimersByTime(100)

    expect(fn).toHaveBeenCalledTimes(1)
    expect(fn).toHaveBeenCalledWith('c')
  })

  it('fires on the leading edge when leading=true', () => {
    const fn = vi.fn()
    const d = debounce(fn, 100, { leading: true, trailing: false })

    d('a')
    expect(fn).toHaveBeenCalledTimes(1)
    expect(fn).toHaveBeenCalledWith('a')

    d('b')
    vi.advanceTimersByTime(100)
    expect(fn).toHaveBeenCalledTimes(1) // trailing disabled
  })

  it('fires on both leading and trailing when both are true', () => {
    const fn = vi.fn()
    const d = debounce(fn, 100, { leading: true, trailing: true })

    d('a')
    expect(fn).toHaveBeenCalledTimes(1)
    d('b')
    vi.advanceTimersByTime(100)
    expect(fn).toHaveBeenCalledTimes(2)
    expect(fn).toHaveBeenLastCalledWith('b')
  })

  it('respects maxWait by force-firing on continuous calls', () => {
    const fn = vi.fn()
    const d = debounce(fn, 100, { maxWait: 250 })

    d('a')
    vi.advanceTimersByTime(80)
    d('b')
    vi.advanceTimersByTime(80)
    d('c')
    vi.advanceTimersByTime(80)
    // 240ms elapsed, still under maxWait
    expect(fn).toHaveBeenCalledTimes(0)
    d('d')
    // Total ~240ms; the maxWait timer should fire by now or imminently.
    vi.advanceTimersByTime(50)
    expect(fn).toHaveBeenCalled()
  })

  it('cancel() prevents pending invocation', () => {
    const fn = vi.fn()
    const d = debounce(fn, 100)

    d('a')
    expect(d.pending()).toBe(true)
    d.cancel()
    expect(d.pending()).toBe(false)
    vi.advanceTimersByTime(200)
    expect(fn).not.toHaveBeenCalled()
  })

  it('flush() invokes pending immediately and returns the result', () => {
    const fn = vi.fn((x: number) => x * 2)
    const d = debounce(fn, 100)

    d(5)
    expect(d.flush()).toBe(10)
    expect(fn).toHaveBeenCalledTimes(1)
    expect(d.pending()).toBe(false)
  })

  it('pending() reflects active timers', () => {
    const fn = vi.fn()
    const d = debounce(fn, 100)

    expect(d.pending()).toBe(false)
    d('a')
    expect(d.pending()).toBe(true)
    vi.advanceTimersByTime(100)
    expect(d.pending()).toBe(false)
  })

  it('does not leak a maxWait timer (regression for double-fire)', () => {
    const fn = vi.fn()
    const d = debounce(fn, 100, { maxWait: 200 })

    // Hammer the debounced function so maxWait fires while wait timer still
    // has another tick. Previously the wait timer would orphan and could
    // trigger a second invocation.
    for (let i = 0; i < 5; i++) {
      d(i)
      vi.advanceTimersByTime(50)
    }
    vi.advanceTimersByTime(1000)

    // maxWait fire + final trailing fire = at most 2 calls; never more.
    expect(fn.mock.calls.length).toBeLessThanOrEqual(2)
  })

  it('AbortSignal cancels pending and disables future calls', () => {
    const fn = vi.fn()
    const ctrl = new AbortController()
    const d = debounce(fn, 100, { signal: ctrl.signal })

    d('a')
    ctrl.abort()
    vi.advanceTimersByTime(200)
    expect(fn).not.toHaveBeenCalled()

    d('b')
    vi.advanceTimersByTime(200)
    expect(fn).not.toHaveBeenCalled()
  })

  it('preserves `this` context', () => {
    const obj = {
      value: 42,
      handler: debounce(function (this: { value: number }) {
        seen = this.value
      }, 50),
    }
    let seen = 0

    obj.handler()
    vi.advanceTimersByTime(50)
    expect(seen).toBe(42)
  })

  it('does not schedule a maxWait timer for maxWait: Infinity', () => {
    const d = debounce(vi.fn(), 100, { maxWait: Infinity })

    d('a')
    expect(vi.getTimerCount()).toBe(1)
  })
})
