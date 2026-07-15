import { createSignal, onCleanup, onMount, For, Show, type JSX } from 'solid-js'
import {
  createDebounced,
  createThrottled,
  createRafThrottled,
  createIdleDebounced,
  createDebounceByKey,
  createDebouncedAsync,
  createDebouncedSignal,
} from '@anil-labs/debounce-solid'

type LogEntry = { k: string; text: string; color?: string }

const sleep = (ms: number, signal: AbortSignal): Promise<void> =>
  new Promise((resolve, reject) => {
    const t = setTimeout(resolve, ms)
    signal.addEventListener('abort', () => {
      clearTimeout(t)
      reject(new DOMException('aborted', 'AbortError'))
    })
  })

function Section(props: {
  id: string
  n: string
  title: string
  desc: JSX.Element
  use: JSX.Element
  children: JSX.Element
}): JSX.Element {
  return (
    <section class="section" id={props.id}>
      <div class="section-head">
        <h2>
          <span class="n">{props.n}</span> {props.title}
        </h2>
        <p class="desc">{props.desc}</p>
        <p class="use">{props.use}</p>
      </div>
      <div class="card">{props.children}</div>
    </section>
  )
}

function Stat(props: { n: number | string; label: string; tone?: string }): JSX.Element {
  return (
    <div class="stat">
      <div class={`stat-num ${props.tone ?? ''}`}>{props.n}</div>
      <div class="stat-label">{props.label}</div>
    </div>
  )
}

function LogView(props: { entries: LogEntry[] }): JSX.Element {
  return (
    <div class="log">
      <Show
        when={props.entries.length > 0}
        fallback={<div class="empty">Activity appears here…</div>}
      >
        <For each={props.entries}>
          {(e) => (
            <div class="log-row">
              <span class="k" style={e.color ? `color: ${e.color}` : ''}>
                {e.k}
              </span>{' '}
              {e.text}
            </div>
          )}
        </For>
      </Show>
    </div>
  )
}

function DebounceDemo(): JSX.Element {
  const [keys, setKeys] = createSignal(0)
  const [calls, setCalls] = createSignal(0)
  const [debouncedQ, setDebouncedQ] = createDebouncedSignal('', 400)
  const bump = createDebounced(() => setCalls((c) => c + 1), 400)
  return (
    <>
      <div class="field">
        <label for="d-input">Type here</label>
        <input
          id="d-input"
          type="text"
          placeholder="Search…"
          autocomplete="off"
          onInput={(e) => {
            setKeys((k) => k + 1)
            setDebouncedQ(e.currentTarget.value)
            bump()
          }}
        />
      </div>
      <div class="out">
        Debounced value: <strong class={debouncedQ() ? '' : 'muted'}>{debouncedQ() || '—'}</strong>
      </div>
      <div class="stats" style="margin-top: 16px">
        <Stat n={keys()} label="keystrokes" />
        <Stat n={calls()} label="debounced calls" tone="accent" />
      </div>
    </>
  )
}

function ThrottleDemo(): JSX.Element {
  const [clicks, setClicks] = createSignal(0)
  const [calls, setCalls] = createSignal(0)
  const onHammer = createThrottled(() => setCalls((c) => c + 1), 600)
  return (
    <>
      <div class="toolbar">
        <button
          class="btn primary"
          onClick={() => {
            setClicks((c) => c + 1)
            onHammer()
          }}
        >
          Click me as fast as you can
        </button>
      </div>
      <div class="stats">
        <Stat n={clicks()} label="clicks" />
        <Stat n={calls()} label="throttled calls" tone="accent" />
      </div>
    </>
  )
}

function RafDemo(): JSX.Element {
  const [events, setEvents] = createSignal(0)
  const [frames, setFrames] = createSignal(0)
  const [pos, setPos] = createSignal<{ x: number; y: number } | null>(null)
  const move = createRafThrottled((x: number, y: number) => {
    setFrames((f) => f + 1)
    setPos({ x, y })
  })
  return (
    <>
      <div
        class="pad"
        onPointerMove={(e) => {
          setEvents((n) => n + 1)
          const r = e.currentTarget.getBoundingClientRect()
          move(e.clientX - r.left, e.clientY - r.top)
        }}
      >
        move your pointer here
        <Show when={pos()}>
          {(p) => <span class="dot" style={`left: ${p().x}px; top: ${p().y}px`} />}
        </Show>
      </div>
      <div class="out" style="margin-top: 14px">
        Position:{' '}
        <strong class={pos() ? '' : 'muted'}>
          <Show when={pos()} fallback="—">
            {(p) => `x ${Math.round(p().x)}, y ${Math.round(p().y)}`}
          </Show>
        </strong>
      </div>
      <div class="stats" style="margin-top: 14px">
        <Stat n={events()} label="pointer events" />
        <Stat n={frames()} label="frame updates" tone="live" />
      </div>
    </>
  )
}

function IdleDemo(): JSX.Element {
  const [status, setStatus] = createSignal<'idle' | 'saving' | 'saved'>('idle')
  const save = createIdleDebounced(() => setStatus('saved'), 1200)
  const cls = (): string =>
    status() === 'saved' ? 'pill saved' : status() === 'saving' ? 'pill saving' : 'pill'
  const label = (): string =>
    status() === 'saved' ? 'saved ✓ (idle)' : status() === 'saving' ? 'typing…' : 'idle'
  return (
    <>
      <div class="field">
        <label for="idle-input">Type — it saves once you pause</label>
        <input
          id="idle-input"
          type="text"
          placeholder="Draft…"
          autocomplete="off"
          onInput={() => {
            setStatus('saving')
            save()
          }}
        />
      </div>
      <div class="out">
        Status: <span class={cls()}>{label()}</span>
      </div>
    </>
  )
}

const ROWS = ['a', 'b', 'c']

function ByKeyDemo(): JSX.Element {
  const [status, setStatus] = createSignal<Record<string, 'idle' | 'saving' | 'saved'>>({})
  const [log, setLog] = createSignal<LogEntry[]>([])
  const save = createDebounceByKey((key: string, value: string) => {
    setStatus((s) => ({ ...s, [key]: 'saved' }))
    setLog((l) => [{ k: `save ${key.toUpperCase()}`, text: `"${value}"` }, ...l].slice(0, 20))
  }, 700)
  const [size, setSize] = createSignal(0)
  onMount(() => {
    const id = window.setInterval(() => setSize(save.size()), 200)
    onCleanup(() => window.clearInterval(id))
  })
  const text = (k: string): string => {
    const s = status()[k] ?? 'idle'
    return s === 'saved' ? 'saved ✓' : s === 'saving' ? 'saving…' : 'idle'
  }
  const color = (k: string): string => {
    const s = status()[k] ?? 'idle'
    return s === 'saved' ? 'var(--good)' : s === 'saving' ? 'var(--warn)' : 'inherit'
  }
  return (
    <>
      <div class="rows">
        <For each={ROWS}>
          {(k) => (
            <div class="row">
              <span class="row-label">Row {k.toUpperCase()}</span>
              <input
                class="inp"
                type="text"
                placeholder={`Edit row ${k.toUpperCase()}…`}
                autocomplete="off"
                onInput={(e) => {
                  setStatus((s) => ({ ...s, [k]: 'saving' }))
                  save(k, e.currentTarget.value)
                }}
              />
              <span class="status" style={`color: ${color(k)}`}>
                {text(k)}
              </span>
            </div>
          )}
        </For>
      </div>
      <div class="out" style="margin-top: 14px">
        Active per-key timers (<code>.size()</code>):{' '}
        <strong class={size() ? '' : 'muted'}>{size()}</strong>
      </div>
      <LogView entries={log()} />
    </>
  )
}

function AsyncDemo(): JSX.Element {
  const [result, setResult] = createSignal('—')
  const [log, setLog] = createSignal<LogEntry[]>([])
  let seq = 0
  const search = createDebouncedAsync(
    async (q: string, signal: AbortSignal): Promise<string> => {
      const id = ++seq
      setLog((l) => [{ k: `→ request #${id}`, text: `"${q}"` }, ...l].slice(0, 20))
      await sleep(700, signal)
      return q ? `${q.length * 3} results for "${q}"` : 'type to search'
    },
    400,
    { passSignal: true, abortInFlight: true },
  )
  return (
    <>
      <div class="field">
        <label for="async-input">Live search (simulated 700 ms request)</label>
        <input
          id="async-input"
          type="search"
          placeholder="Type to search…"
          autocomplete="off"
          onInput={(e) => {
            void search(e.currentTarget.value)
              .then((r) => {
                setResult(r)
                setLog((l) =>
                  [{ k: '✓ resolved', text: r, color: 'var(--good)' }, ...l].slice(0, 20),
                )
              })
              .catch((err: unknown) => {
                if (err instanceof DOMException && err.name === 'AbortError') {
                  setLog((l) =>
                    [
                      {
                        k: '✕ cancelled',
                        text: 'superseded by a newer query',
                        color: 'var(--warn)',
                      },
                      ...l,
                    ].slice(0, 20),
                  )
                }
              })
          }}
        />
      </div>
      <div class="out">
        Result: <strong class={result() === '—' ? 'muted' : ''}>{result()}</strong>
      </div>
      <LogView entries={log()} />
    </>
  )
}

function ControlDemo(): JSX.Element {
  const [committed, setCommitted] = createSignal('—')
  const [pending, setPending] = createSignal(false)
  const apply = createDebounced((v: string) => setCommitted(v || '—'), 1500)
  onMount(() => {
    const id = window.setInterval(() => setPending(apply.pending()), 200)
    onCleanup(() => window.clearInterval(id))
  })
  return (
    <>
      <div class="field">
        <label for="ctl-input">Type, then flush or cancel before it settles</label>
        <input
          id="ctl-input"
          type="text"
          placeholder="Type something…"
          autocomplete="off"
          onInput={(e) => apply(e.currentTarget.value)}
        />
      </div>
      <div class="toolbar">
        <button class="btn" onClick={() => apply.flush()}>
          Flush now
        </button>
        <button
          class="btn"
          onClick={() => {
            apply.cancel()
            setCommitted('(cancelled)')
          }}
        >
          Cancel
        </button>
        <span class={pending() ? 'pill live' : 'pill'} style="align-self: center">
          {pending() ? 'pending…' : 'idle'}
        </span>
      </div>
      <div class="out">
        Committed value: <strong class={committed() === '—' ? 'muted' : ''}>{committed()}</strong>
      </div>
    </>
  )
}

function OptionsDemo(): JSX.Element {
  const [trailing, setTrailing] = createSignal(0)
  const [leading, setLeading] = createSignal(0)
  const [both, setBoth] = createSignal(0)
  const [maxwait, setMaxwait] = createSignal(0)
  // Same callback, same 500ms wait — only the options differ.
  const dTrailing = createDebounced(() => setTrailing((n) => n + 1), 500)
  const dLeading = createDebounced(() => setLeading((n) => n + 1), 500, {
    leading: true,
    trailing: false,
  })
  const dBoth = createDebounced(() => setBoth((n) => n + 1), 500, { leading: true, trailing: true })
  const dMaxwait = createDebounced(() => setMaxwait((n) => n + 1), 500, { maxWait: 1000 })
  let holdId = 0
  const tick = (): void => {
    dTrailing()
    dLeading()
    dBoth()
    dMaxwait()
  }
  const start = (): void => {
    tick()
    holdId = window.setInterval(tick, 60)
  }
  const stop = (): void => window.clearInterval(holdId)
  return (
    <>
      <div class="toolbar">
        <button class="btn primary" onPointerDown={start} onPointerUp={stop} onPointerLeave={stop}>
          🔨 Hold to fire continuously
        </button>
      </div>
      <div class="stats">
        <Stat n={trailing()} label="trailing (default)" />
        <Stat n={leading()} label="leading only" tone="accent" />
        <Stat n={both()} label="leading + trailing" tone="accent" />
        <Stat n={maxwait()} label="maxWait 1000ms" tone="live" />
      </div>
    </>
  )
}

export default function App(): JSX.Element {
  return (
    <main>
      <div class="hero">
        <span class="badge">Solid · primitives</span>
        <h1>@anil-labs/debounce</h1>
        <p class="tag">
          Every utility, one page. Each card is a self-contained, interactive example — find the one
          that matches your use case.
        </p>
        <nav class="toc">
          <a href="#debounce">createDebouncedSignal</a>
          <a href="#throttle">createThrottled</a>
          <a href="#raf">createRafThrottled</a>
          <a href="#idle">createIdleDebounced</a>
          <a href="#bykey">createDebounceByKey</a>
          <a href="#async">createDebouncedAsync</a>
          <a href="#control">cancel / flush</a>
          <a href="#options">options</a>
        </nav>
      </div>

      <Section
        id="debounce"
        n="01"
        title="createDebouncedSignal"
        desc={
          <>
            <code>createDebouncedSignal('', 400)</code> returns a signal whose value settles after
            updates stop; <code>createDebounced</code> does the same for a callback.
          </>
        }
        use={
          <>
            <b>Use it for</b> search boxes, autosave, validation, resize handlers.
          </>
        }
      >
        <DebounceDemo />
      </Section>

      <Section
        id="throttle"
        n="02"
        title="createThrottled"
        desc={
          <>
            <code>createThrottled(fn, 600)</code> runs at most once every 600 ms — fires
            immediately, then rate-limits the rest.
          </>
        }
        use={
          <>
            <b>Use it for</b> scroll/mousemove handlers, buttons, rate-limited saves.
          </>
        }
      >
        <ThrottleDemo />
      </Section>

      <Section
        id="raf"
        n="03"
        title="createRafThrottled"
        desc={
          <>
            <code>createRafThrottled(fn)</code> coalesces calls to one per animation frame. Move
            your pointer over the pad.
          </>
        }
        use={
          <>
            <b>Use it for</b> drag, parallax, canvas painting, scroll-linked effects.
          </>
        }
      >
        <RafDemo />
      </Section>

      <Section
        id="idle"
        n="04"
        title="createIdleDebounced"
        desc={
          <>
            <code>createIdleDebounced(fn, 1200)</code> defers work until the browser is idle, or
            after a 1200 ms cap.
          </>
        }
        use={
          <>
            <b>Use it for</b> analytics, prefetching, autosave, cache warming.
          </>
        }
      >
        <IdleDemo />
      </Section>

      <Section
        id="bykey"
        n="05"
        title="createDebounceByKey"
        desc={
          <>
            <code>createDebounceByKey(fn, 700)</code> keeps an independent timer per key — editing
            one row never resets another's.
          </>
        }
        use={
          <>
            <b>Use it for</b> multi-row editors, per-field autosave, per-user actions.
          </>
        }
      >
        <ByKeyDemo />
      </Section>

      <Section
        id="async"
        n="06"
        title="createDebouncedAsync"
        desc={
          <>
            <code>
              {'createDebouncedAsync(fn, 400, { passSignal: true, abortInFlight: true })'}
            </code>{' '}
            debounces <em>and</em> aborts the in-flight request when a newer one starts.
          </>
        }
        use={
          <>
            <b>Use it for</b> typeahead / autocomplete, live search, remote validation.
          </>
        }
      >
        <AsyncDemo />
      </Section>

      <Section
        id="control"
        n="07"
        title="cancel / flush / pending"
        desc={
          <>
            Every primitive returns a function carrying <code>.cancel()</code>,{' '}
            <code>.flush()</code> and <code>.pending()</code>. The delay here is a long 1500 ms.
          </>
        }
        use={
          <>
            <b>Use it for</b> "save now" buttons, cleanup on unmount, form submit.
          </>
        }
      >
        <ControlDemo />
      </Section>

      <Section
        id="options"
        n="08"
        title="leading / trailing / maxWait"
        desc={
          <>
            The same <code>createDebounced(fn, 500, …)</code> behaves very differently per options —
            hold the button and watch each variant fire.
          </>
        }
        use={
          <>
            <b>Use it for</b> reacting instantly (<code>leading</code>), only after a pause (
            <code>trailing</code>), or at least every N ms (<code>maxWait</code>).
          </>
        }
      >
        <OptionsDemo />
      </Section>

      <footer>
        Every card runs the same zero-dependency <code>@anil-labs/debounce-core</code> engine.{' '}
        <a href="https://github.com/anilkumarthakur60/debounce">View source on GitHub</a>
      </footer>
    </main>
  )
}
