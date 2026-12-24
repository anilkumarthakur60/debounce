import { LitElement, html } from 'lit'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  DebounceAsyncController,
  DebounceByKeyController,
  DebounceController,
  IdleDebounceController,
  RafThrottleController,
  ThrottleController,
} from '../src/index'

const calls = vi.fn()

class ProbeElement extends LitElement {
  readonly debounced = new DebounceController(this, (v: string) => calls('debounce', v), 100)
  readonly throttled = new ThrottleController(this, (v: string) => calls('throttle', v), 100)
  readonly raf = new RafThrottleController(this, (v: string) => calls('raf', v))
  readonly idle = new IdleDebounceController(this, (v: string) => calls('idle', v), 100)
  readonly byKey = new DebounceByKeyController(this, (key: string, v: string) => calls(key, v), 100)
  readonly search = new DebounceAsyncController(this, async (q: string) => `result:${q}`, 100)

  override render() {
    return html`<p>probe</p>`
  }
}
customElements.define('probe-element', ProbeElement)

describe('lit controllers', () => {
  let el: ProbeElement

  beforeEach(() => {
    vi.useFakeTimers()
    calls.mockClear()
    el = document.createElement('probe-element') as ProbeElement
    document.body.append(el)
  })
  afterEach(() => {
    el.remove()
    vi.useRealTimers()
  })

  it('DebounceController defers the callback', () => {
    el.debounced.fn('a')
    el.debounced.fn('b')
    expect(calls).not.toHaveBeenCalled()
    vi.advanceTimersByTime(100)
    expect(calls.mock.calls).toEqual([['debounce', 'b']])
  })

  it('ThrottleController fires the leading edge', () => {
    el.throttled.fn('a')
    el.throttled.fn('b')
    expect(calls.mock.calls).toEqual([['throttle', 'a']])
  })

  it('DebounceByKeyController keeps keys independent', () => {
    el.byKey.fn('x', '1')
    el.byKey.fn('y', '2')
    vi.advanceTimersByTime(100)
    expect(calls.mock.calls).toEqual([
      ['x', '1'],
      ['y', '2'],
    ])
  })

  it('drops pending work when the element is removed', () => {
    el.debounced.fn('a')
    el.raf.fn('b')
    el.idle.fn('c')
    el.byKey.fn('x', 'd')
    el.remove()
    vi.advanceTimersByTime(1000)
    expect(calls).not.toHaveBeenCalled()
  })

  it('DebounceAsyncController keeps working after the element is re-attached', async () => {
    el.remove()
    document.body.append(el)

    const p = el.search.fn('a')
    p.catch(() => {})
    await vi.advanceTimersByTimeAsync(100)
    await expect(p).resolves.toBe('result:a')
  })
})
