import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { debounceByKey } from '../src/core/debounceByKey'

describe('debounceByKey', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })
  afterEach(() => {
    vi.useRealTimers()
  })

  it('keeps independent timers per key', () => {
    const fn = vi.fn()
    const d = debounceByKey<[string]>(fn, 100)

    d('email', 'a@x')
    vi.advanceTimersByTime(50)
    d('phone', '555')
    vi.advanceTimersByTime(50)
    // 100ms since email's call → email fires; phone has 50ms left
    expect(fn).toHaveBeenCalledTimes(1)
    expect(fn).toHaveBeenCalledWith('email', 'a@x')

    vi.advanceTimersByTime(50)
    expect(fn).toHaveBeenCalledTimes(2)
    expect(fn).toHaveBeenLastCalledWith('phone', '555')
  })

  it('cancel(key) cancels just one debouncer', () => {
    const fn = vi.fn()
    const d = debounceByKey<[string]>(fn, 100)

    d('a', '1')
    d('b', '2')
    d.cancel('a')
    vi.advanceTimersByTime(100)
    expect(fn).toHaveBeenCalledTimes(1)
    expect(fn).toHaveBeenCalledWith('b', '2')
  })

  it('cancel() cancels all', () => {
    const fn = vi.fn()
    const d = debounceByKey<[string]>(fn, 100)

    d('a', '1')
    d('b', '2')
    d.cancel()
    vi.advanceTimersByTime(100)
    expect(fn).not.toHaveBeenCalled()
    expect(d.size()).toBe(0)
  })

  it('pending(key) and pending() report correctly', () => {
    const fn = vi.fn()
    const d = debounceByKey<[string]>(fn, 100)

    expect(d.pending()).toBe(false)
    d('a', '1')
    expect(d.pending('a')).toBe(true)
    expect(d.pending('b')).toBe(false)
    expect(d.pending()).toBe(true)
  })

  it('evicts settled keys when only the leading edge fires', () => {
    const k = debounceByKey(vi.fn(), 100, { leading: true, trailing: false })

    k('a')
    k('b')
    expect(k.size()).toBe(2)
    vi.advanceTimersByTime(100)
    expect(k.size()).toBe(0)
  })

  it('registers a single abort listener however many keys are used', () => {
    const ctrl = new AbortController()
    const listen = vi.spyOn(ctrl.signal, 'addEventListener')
    const fn = vi.fn()
    const k = debounceByKey(fn, 100, { signal: ctrl.signal })

    k('a')
    k('b')
    k('c')
    expect(listen).toHaveBeenCalledTimes(1)

    ctrl.abort()
    k('d')
    vi.advanceTimersByTime(100)
    expect(fn).not.toHaveBeenCalled()
    expect(k.size()).toBe(0)
  })

  it('flushes the least-recently-used key when maxKeys is exceeded', () => {
    const fn = vi.fn()
    const k = debounceByKey(fn, 100, { maxKeys: 2 })

    k('a')
    k('b')
    k('a')
    k('c')
    expect(fn.mock.calls).toEqual([['b']])
    expect(k.size()).toBe(2)
  })

  it('flush() runs every pending key', () => {
    const fn = vi.fn()
    const k = debounceByKey(fn, 100)

    k('a', 1)
    k('b', 2)
    k.flush()
    expect(fn.mock.calls).toEqual([
      ['a', 1],
      ['b', 2],
    ])
    expect(k.pending()).toBe(false)
  })
})
