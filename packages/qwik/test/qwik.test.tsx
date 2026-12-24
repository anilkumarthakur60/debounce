import { component$, useSignal } from '@builder.io/qwik'
import { createDOM } from '@builder.io/qwik/testing'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import * as adapter from '../src/index'
import {
  useDebounce$,
  useDebounceByKey$,
  useDebouncedAsync$,
  useDebouncedValue,
  useIdleDebounce$,
  useRafThrottle$,
  useThrottle$,
  useThrottledValue,
} from '../src/index'

const WAIT = 40
const calls = vi.fn()
const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

const Callbacks = component$((props: { prefix: string }) => {
  const debounced = useDebounce$((v: string) => calls(`${props.prefix}:${v}`), WAIT)
  const throttled = useThrottle$((v: string) => calls(v), WAIT)
  const raf = useRafThrottle$((v: string) => calls(v))
  const idle = useIdleDebounce$((v: string) => calls(v), WAIT)
  const byKey = useDebounceByKey$((key: string, v: string) => calls(key, v), WAIT)
  const search = useDebouncedAsync$(async (q: string) => `result:${q}`, WAIT)

  return (
    <div>
      <button
        id="debounce"
        onClick$={() => {
          debounced.value?.('a')
          debounced.value?.('b')
        }}
      />
      <button
        id="throttle"
        onClick$={() => {
          throttled.value?.('a')
          throttled.value?.('b')
          throttled.value?.('c')
        }}
      />
      <button id="raf" onClick$={() => raf.value?.('raf')} />
      <button id="idle" onClick$={() => idle.value?.('idle')} />
      <button
        id="by-key"
        onClick$={() => {
          byKey.value?.('x', '1')
          byKey.value?.('y', '2')
        }}
      />
      <button id="async" onClick$={async () => calls(await search.value?.('q'))} />
    </div>
  )
})

const Values = component$(() => {
  const source = useSignal(0)
  const debounced = useDebouncedValue(source, WAIT)
  const throttled = useThrottledValue(source, WAIT)
  return (
    <div>
      <button onClick$={() => source.value++} />
      <i>{source.value}</i>
      <b>{debounced.value}</b>
      <u>{throttled.value}</u>
    </div>
  )
})

describe('qwik adapter', () => {
  beforeEach(() => {
    calls.mockClear()
  })
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('exports a Qrl twin for every $ composable', () => {
    // Qwik's optimizer rewrites `useX$(fn)` in user code to `useXQrl(qrl)`.
    const names = Object.keys(adapter)
    const missing = names
      .filter((name) => name.startsWith('use') && name.endsWith('$'))
      .map((name) => name.replace(/\$$/, 'Qrl'))
      .filter((name) => !names.includes(name))
    expect(missing).toEqual([])
  })

  async function mount() {
    const dom = await createDOM()
    await dom.render(<Callbacks prefix="p" />)
    await vi.waitFor(async () => {
      await dom.userEvent('#raf', 'click')
      expect(calls).toHaveBeenCalled()
    })
    await sleep(WAIT)
    calls.mockClear()
    return dom
  }

  it('useDebounce$ runs the latest call once and can read captured props', async () => {
    const { userEvent } = await mount()
    await userEvent('#debounce', 'click')
    expect(calls).not.toHaveBeenCalled()
    await vi.waitFor(() => expect(calls.mock.calls).toEqual([['p:b']]))
  })

  it('useThrottle$ fires the leading and trailing edges', async () => {
    const { userEvent } = await mount()
    await userEvent('#throttle', 'click')
    await vi.waitFor(() => expect(calls.mock.calls).toEqual([['a'], ['c']]))
  })

  it('useIdleDebounce$ runs the callback', async () => {
    const { userEvent } = await mount()
    await userEvent('#idle', 'click')
    await vi.waitFor(() => expect(calls.mock.calls).toEqual([['idle']]))
  })

  it('useDebounceByKey$ keeps keys independent', async () => {
    const { userEvent } = await mount()
    await userEvent('#by-key', 'click')
    await vi.waitFor(() =>
      expect(calls.mock.calls).toEqual([
        ['x', '1'],
        ['y', '2'],
      ]),
    )
  })

  it('useDebouncedAsync$ resolves with the callback result', async () => {
    const { userEvent } = await mount()
    await userEvent('#async', 'click')
    await vi.waitFor(() => expect(calls.mock.calls).toEqual([['result:q']]))
  })

  it('useDebouncedValue and useThrottledValue settle on the latest value', async () => {
    // The adapter mirrors values synchronously when there is no `window` (SSR).
    vi.stubGlobal('window', {})
    const { render, screen, userEvent } = await createDOM()
    await render(<Values />)
    await sleep(WAIT * 2)

    await userEvent('button', 'click')
    await userEvent('button', 'click')
    await userEvent('button', 'click')
    expect(screen.querySelector('i')?.textContent).toBe('3')
    expect(screen.querySelector('b')?.textContent).toBe('0')

    await vi.waitFor(async () => {
      // The test platform only flushes renders in response to an event.
      await userEvent('i', 'click')
      expect(screen.querySelector('b')?.textContent).toBe('3')
      expect(screen.querySelector('u')?.textContent).toBe('3')
    })
  })
})
