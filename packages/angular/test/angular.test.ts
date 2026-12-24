import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useDebounce, useThrottle } from '../src/index'

/** Callback helpers outside an injection context; see signals.test.ts for the rest. */
describe('angular adapter (smoke)', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })
  afterEach(() => {
    vi.useRealTimers()
  })

  it('useDebounce works outside injection context (fallback path)', () => {
    const fn = vi.fn()
    const d = useDebounce(fn, 100)
    d('a')
    vi.advanceTimersByTime(100)
    expect(fn).toHaveBeenCalledWith('a')
  })

  it('useThrottle works outside injection context (fallback path)', () => {
    const fn = vi.fn()
    const t = useThrottle(fn, 100)
    t('a')
    expect(fn).toHaveBeenCalledWith('a')
  })

  it('exposes the documented API surface', async () => {
    const mod = await import('../src/index')
    expect(typeof mod.useDebounce).toBe('function')
    expect(typeof mod.useThrottle).toBe('function')
    expect(typeof mod.debouncedSignal).toBe('function')
    expect(typeof mod.throttledSignal).toBe('function')
  })
})
