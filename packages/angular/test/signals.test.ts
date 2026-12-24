import {
  createEnvironmentInjector,
  ErrorHandler,
  Injector,
  NgZone,
  runInInjectionContext,
  signal,
  ɵChangeDetectionScheduler as ChangeDetectionScheduler,
  ɵEffectScheduler as EffectScheduler,
  ɵINJECTOR_SCOPE as INJECTOR_SCOPE,
  ɵNoopNgZone as NoopNgZone,
  type EnvironmentInjector,
  type Signal,
} from '@angular/core'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { debouncedSignal, rafThrottledSignal, throttledSignal } from '../src/index'

describe('angular signals', () => {
  let injector: EnvironmentInjector & { destroyed?: boolean }
  const handleError = vi.fn()

  beforeEach(() => {
    vi.useFakeTimers()
    handleError.mockClear()
    injector = createEnvironmentInjector(
      [
        { provide: INJECTOR_SCOPE, useValue: 'root' },
        { provide: NgZone, useValue: new NoopNgZone() },
        { provide: ChangeDetectionScheduler, useValue: { notify() {}, runningTick: false } },
        { provide: ErrorHandler, useValue: { handleError } },
      ],
      Injector.NULL as EnvironmentInjector,
    )
  })
  afterEach(() => {
    if (!injector.destroyed) injector.destroy()
    vi.useRealTimers()
    expect(handleError).not.toHaveBeenCalled()
  })

  const inContext = <T>(create: () => Signal<T>) => runInInjectionContext(injector, create)
  const flushEffects = () => injector.get(EffectScheduler).flush()

  it('debouncedSignal trails its source', () => {
    const source = signal('a')
    const out = inContext(() => debouncedSignal(source, 100))
    flushEffects()

    source.set('b')
    flushEffects()
    expect(out()).toBe('a')
    vi.advanceTimersByTime(100)
    expect(out()).toBe('b')
  })

  it('debouncedSignal updates immediately with leading: true', () => {
    const source = signal('a')
    const out = inContext(() => debouncedSignal(source, 100, { leading: true }))
    flushEffects()
    vi.advanceTimersByTime(100)

    source.set('b')
    flushEffects()
    expect(out()).toBe('b')
  })

  it('throttledSignal fires the leading and trailing edges', () => {
    const source = signal(0)
    const out = inContext(() => throttledSignal(source, 100))
    flushEffects()
    vi.advanceTimersByTime(100)

    source.set(1)
    flushEffects()
    expect(out()).toBe(1)
    source.set(2)
    flushEffects()
    expect(out()).toBe(1)
    vi.advanceTimersByTime(100)
    expect(out()).toBe(2)
  })

  it('rafThrottledSignal updates on the next frame', () => {
    const source = signal(0)
    const out = inContext(() => rafThrottledSignal(source))
    flushEffects()

    source.set(1)
    flushEffects()
    expect(out()).toBe(0)
    vi.advanceTimersByTime(50)
    expect(out()).toBe(1)
  })

  it('drops pending updates when the injector is destroyed', () => {
    const source = signal('a')
    const out = inContext(() => debouncedSignal(source, 100))
    source.set('b')
    flushEffects()

    injector.destroy()
    vi.advanceTimersByTime(1000)
    expect(out()).toBe('a')
  })
})
