import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { debounceAsync } from '../src/core/debounceAsync'

describe('debounceAsync', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })
  afterEach(() => {
    vi.useRealTimers()
  })

  it('all calls in a window resolve with the same final result', async () => {
    const fn = vi.fn(async (q: string) => `result:${q}`)
    const d = debounceAsync(fn, 100)

    const p1 = d('a')
    const p2 = d('b')
    const p3 = d('c')

    await vi.advanceTimersByTimeAsync(100)

    expect(await Promise.all([p1, p2, p3])).toEqual(['result:c', 'result:c', 'result:c'])
    expect(fn).toHaveBeenCalledTimes(1)
    expect(fn).toHaveBeenCalledWith('c')
  })

  it('aborts the in-flight invocation when a new debounce cycle begins', async () => {
    const seen: string[] = []
    const fn = vi.fn(async (q: string, signal: AbortSignal) => {
      seen.push(q)
      await new Promise((r) => setTimeout(r, 50))
      if (signal.aborted) throw new DOMException('Aborted', 'AbortError')
      return q
    })
    const d = debounceAsync(fn, 30, { passSignal: true })

    const p1 = d('first')
    // Attach the assertion early so a handler is registered before p1 rejects.
    const p1Assertion = expect(p1).rejects.toBeDefined()

    await vi.advanceTimersByTimeAsync(30) // p1 starts
    expect(seen).toEqual(['first'])

    const p2 = d('second')
    await vi.advanceTimersByTimeAsync(30) // p2 starts, p1 should have aborted
    await vi.advanceTimersByTimeAsync(50) // p2 completes

    await p1Assertion
    await expect(p2).resolves.toBe('second')
  })

  it('cancel() rejects all pending callers', async () => {
    const fn = vi.fn(async (q: string) => q)
    const d = debounceAsync(fn, 100)

    const p = d('x')
    d.cancel(new Error('user-cancel'))
    await expect(p).rejects.toThrow('user-cancel')
  })

  it('external signal cancels everything', async () => {
    const ctrl = new AbortController()
    const fn = vi.fn(async (q: string) => q)
    const d = debounceAsync(fn, 100, { signal: ctrl.signal })

    const p = d('x')
    ctrl.abort()
    await expect(p).rejects.toBeDefined()
  })

  it('flush() forces immediate invocation and resolves', async () => {
    const fn = vi.fn(async (q: string) => `r:${q}`)
    const d = debounceAsync(fn, 100)

    const p = d('hello')
    const flushed = d.flush()
    await vi.advanceTimersByTimeAsync(0)

    expect(await p).toBe('r:hello')
    expect(await flushed).toBe('r:hello')
  })

  it('stays usable after cancel()', async () => {
    const d = debounceAsync(async (q: string) => q, 100)

    const dropped = expect(d('a')).rejects.toBeDefined()
    d.cancel()
    await dropped

    const p = d('b')
    p.catch(() => {})
    await vi.advanceTimersByTimeAsync(100)
    await expect(p).resolves.toBe('b')
  })

  it('stays disabled after the external signal aborts', async () => {
    const ctrl = new AbortController()
    const fn = vi.fn(async (q: string) => q)
    const d = debounceAsync(fn, 100, { signal: ctrl.signal })

    ctrl.abort()
    await expect(d('a')).rejects.toMatchObject({ name: 'AbortError' })
    await vi.advanceTimersByTimeAsync(200)
    expect(fn).not.toHaveBeenCalled()
  })

  it('runs a single call once when leading and trailing are both enabled', async () => {
    const fn = vi.fn(async (q: string) => {
      await new Promise((r) => setTimeout(r, 300))
      return q
    })
    const d = debounceAsync(fn, 100, { leading: true })

    const p = d('a')
    p.catch(() => {})
    await vi.advanceTimersByTimeAsync(500)

    expect(fn).toHaveBeenCalledTimes(1)
    await expect(p).resolves.toBe('a')
  })

  it('runs the trailing edge when calls follow the leading one', async () => {
    const fn = vi.fn(async (q: string) => q)
    const d = debounceAsync(fn, 100, { leading: true })

    const p1 = d('a')
    const p2 = d('b')
    await vi.advanceTimersByTimeAsync(100)

    expect(await Promise.all([p1, p2])).toEqual(['a', 'b'])
    expect(fn).toHaveBeenCalledTimes(2)
  })

  it('shares the leading result within a window when trailing is disabled', async () => {
    const fn = vi.fn(async (q: string) => q)
    const d = debounceAsync(fn, 100, { leading: true, trailing: false })

    const results = await Promise.all([d('a'), d('b'), d('c')])
    expect(results).toEqual(['a', 'a', 'a'])
    expect(fn).toHaveBeenCalledTimes(1)

    await vi.advanceTimersByTimeAsync(100)
    await expect(d('d')).resolves.toBe('d')
  })
})
