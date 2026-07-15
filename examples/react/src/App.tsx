import { useEffect, useRef, useState, type ReactNode } from 'react'
import {
  useDebounce,
  useDebouncedValue,
  useThrottle,
  useRafThrottle,
  useIdleDebounce,
  useDebounceByKey,
  useDebouncedAsync,
} from '@anil-labs/debounce-react'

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
  desc: ReactNode
  use: ReactNode
  children: ReactNode
}): ReactNode {
  return (
    <section className="section" id={props.id}>
      <div className="section-head">
        <h2>
          <span className="n">{props.n}</span> {props.title}
        </h2>
        <p className="desc">{props.desc}</p>
        <p className="use">{props.use}</p>
      </div>
      <div className="card">{props.children}</div>
    </section>
  )
}

function Stat({ n, label, tone }: { n: number | string; label: string; tone?: string }): ReactNode {
  return (
    <div className="stat">
      <div className={`stat-num ${tone ?? ''}`}>{n}</div>
      <div className="stat-label">{label}</div>
    </div>
  )
}

function LogView({ entries }: { entries: LogEntry[] }): ReactNode {
  return (
    <div className="log">
      {entries.length === 0 ? (
        <div className="empty">Activity appears here…</div>
      ) : (
        entries.map((e, i) => (
          <div className="log-row" key={i}>
            <span className="k" style={e.color ? { color: e.color } : undefined}>
              {e.k}
            </span>{' '}
            {e.text}
          </div>
        ))
      )}
    </div>
  )
}

function DebounceDemo(): ReactNode {
  const [q, setQ] = useState('')
  const [keys, setKeys] = useState(0)
  const [calls, setCalls] = useState(0)
  const debounced = useDebouncedValue(q, 400)
  const bump = useDebounce(() => setCalls((c) => c + 1), 400)
  return (
    <>
      <div className="field">
        <label htmlFor="d-input">Type here</label>
        <input
          id="d-input"
          type="text"
          placeholder="Search…"
          autoComplete="off"
          value={q}
          onChange={(e) => {
            setQ(e.target.value)
            setKeys((k) => k + 1)
            bump()
          }}
        />
      </div>
      <div className="out">
        Debounced value: <strong className={debounced ? '' : 'muted'}>{debounced || '—'}</strong>
      </div>
      <div className="stats" style={{ marginTop: 16 }}>
        <Stat n={keys} label="keystrokes" />
        <Stat n={calls} label="debounced calls" tone="accent" />
      </div>
    </>
  )
}

function ThrottleDemo(): ReactNode {
  const [clicks, setClicks] = useState(0)
  const [calls, setCalls] = useState(0)
  const onHammer = useThrottle(() => setCalls((c) => c + 1), 600)
  return (
    <>
      <div className="toolbar">
        <button
          className="btn primary"
          onClick={() => {
            setClicks((c) => c + 1)
            onHammer()
          }}
        >
          Click me as fast as you can
        </button>
      </div>
      <div className="stats">
        <Stat n={clicks} label="clicks" />
        <Stat n={calls} label="throttled calls" tone="accent" />
      </div>
    </>
  )
}

function RafDemo(): ReactNode {
  const [events, setEvents] = useState(0)
  const [frames, setFrames] = useState(0)
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null)
  const padRef = useRef<HTMLDivElement>(null)
  const move = useRafThrottle((x: number, y: number) => {
    setFrames((f) => f + 1)
    setPos({ x, y })
  })
  return (
    <>
      <div
        className="pad"
        ref={padRef}
        onPointerMove={(e) => {
          setEvents((n) => n + 1)
          const r = padRef.current?.getBoundingClientRect()
          if (r) move(e.clientX - r.left, e.clientY - r.top)
        }}
      >
        move your pointer here
        {pos && <span className="dot" style={{ left: pos.x, top: pos.y }} />}
      </div>
      <div className="out" style={{ marginTop: 14 }}>
        Position:{' '}
        <strong className={pos ? '' : 'muted'}>
          {pos ? `x ${Math.round(pos.x)}, y ${Math.round(pos.y)}` : '—'}
        </strong>
      </div>
      <div className="stats" style={{ marginTop: 14 }}>
        <Stat n={events} label="pointer events" />
        <Stat n={frames} label="frame updates" tone="live" />
      </div>
    </>
  )
}

function IdleDemo(): ReactNode {
  const [status, setStatus] = useState<'idle' | 'saving' | 'saved'>('idle')
  const save = useIdleDebounce(() => setStatus('saved'), 1200)
  const cls = status === 'saved' ? 'pill saved' : status === 'saving' ? 'pill saving' : 'pill'
  const label = status === 'saved' ? 'saved ✓ (idle)' : status === 'saving' ? 'typing…' : 'idle'
  return (
    <>
      <div className="field">
        <label htmlFor="idle-input">Type — it saves once you pause</label>
        <input
          id="idle-input"
          type="text"
          placeholder="Draft…"
          autoComplete="off"
          onChange={() => {
            setStatus('saving')
            save()
          }}
        />
      </div>
      <div className="out">
        Status: <span className={cls}>{label}</span>
      </div>
    </>
  )
}

const ROWS = ['a', 'b', 'c'] as const
type RowKey = (typeof ROWS)[number]

function ByKeyDemo(): ReactNode {
  const [status, setStatus] = useState<Record<string, 'idle' | 'saving' | 'saved'>>({})
  const [log, setLog] = useState<LogEntry[]>([])
  const save = useDebounceByKey((key: string, value: string) => {
    setStatus((s) => ({ ...s, [key]: 'saved' }))
    setLog((l) => [{ k: `save ${key.toUpperCase()}`, text: `"${value}"` }, ...l].slice(0, 20))
  }, 700)
  const [size, setSize] = useState(0)
  useEffect(() => {
    const id = window.setInterval(() => setSize(save.size()), 200)
    return () => window.clearInterval(id)
  }, [save])
  return (
    <>
      <div className="rows">
        {ROWS.map((k) => {
          const st = status[k] ?? 'idle'
          return (
            <div className="row" key={k}>
              <span className="row-label">Row {k.toUpperCase()}</span>
              <input
                className="inp"
                type="text"
                placeholder={`Edit row ${k.toUpperCase()}…`}
                autoComplete="off"
                onChange={(e) => {
                  setStatus((s) => ({ ...s, [k]: 'saving' }))
                  save(k as RowKey, e.target.value)
                }}
              />
              <span
                className="status"
                style={{
                  color:
                    st === 'saved' ? 'var(--good)' : st === 'saving' ? 'var(--warn)' : undefined,
                }}
              >
                {st === 'saved' ? 'saved ✓' : st === 'saving' ? 'saving…' : 'idle'}
              </span>
            </div>
          )
        })}
      </div>
      <div className="out" style={{ marginTop: 14 }}>
        Active per-key timers (<code>.size()</code>):{' '}
        <strong className={size ? '' : 'muted'}>{size}</strong>
      </div>
      <LogView entries={log} />
    </>
  )
}

function AsyncDemo(): ReactNode {
  const [result, setResult] = useState('—')
  const [log, setLog] = useState<LogEntry[]>([])
  const seq = useRef(0)
  const search = useDebouncedAsync(
    async (q: string, signal: AbortSignal): Promise<string> => {
      const id = ++seq.current
      setLog((l) => [{ k: `→ request #${id}`, text: `"${q}"` }, ...l].slice(0, 20))
      await sleep(700, signal)
      return q ? `${q.length * 3} results for "${q}"` : 'type to search'
    },
    400,
    { passSignal: true, abortInFlight: true },
  )
  return (
    <>
      <div className="field">
        <label htmlFor="async-input">Live search (simulated 700 ms request)</label>
        <input
          id="async-input"
          type="search"
          placeholder="Type to search…"
          autoComplete="off"
          onChange={(e) => {
            void search(e.target.value)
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
      <div className="out">
        Result: <strong className={result === '—' ? 'muted' : ''}>{result}</strong>
      </div>
      <LogView entries={log} />
    </>
  )
}

function ControlDemo(): ReactNode {
  const [committed, setCommitted] = useState('—')
  const [pending, setPending] = useState(false)
  const apply = useDebounce((v: string) => setCommitted(v || '—'), 1500)
  useEffect(() => {
    const id = window.setInterval(() => setPending(apply.pending()), 200)
    return () => window.clearInterval(id)
  }, [apply])
  return (
    <>
      <div className="field">
        <label htmlFor="ctl-input">Type, then flush or cancel before it settles</label>
        <input
          id="ctl-input"
          type="text"
          placeholder="Type something…"
          autoComplete="off"
          onChange={(e) => apply(e.target.value)}
        />
      </div>
      <div className="toolbar">
        <button className="btn" onClick={() => apply.flush()}>
          Flush now
        </button>
        <button
          className="btn"
          onClick={() => {
            apply.cancel()
            setCommitted('(cancelled)')
          }}
        >
          Cancel
        </button>
        <span className={pending ? 'pill live' : 'pill'} style={{ alignSelf: 'center' }}>
          {pending ? 'pending…' : 'idle'}
        </span>
      </div>
      <div className="out">
        Committed value: <strong className={committed === '—' ? 'muted' : ''}>{committed}</strong>
      </div>
    </>
  )
}

function OptionsDemo(): ReactNode {
  const [counts, setCounts] = useState({ trailing: 0, leading: 0, both: 0, maxwait: 0 })
  const bump = (k: keyof typeof counts): void => setCounts((c) => ({ ...c, [k]: c[k] + 1 }))
  // Same callback, same 500ms wait — only the options differ.
  const trailing = useDebounce(() => bump('trailing'), 500)
  const leading = useDebounce(() => bump('leading'), 500, { leading: true, trailing: false })
  const both = useDebounce(() => bump('both'), 500, { leading: true, trailing: true })
  const maxwait = useDebounce(() => bump('maxwait'), 500, { maxWait: 1000 })
  const holdRef = useRef<number | undefined>(undefined)
  const tick = (): void => {
    trailing()
    leading()
    both()
    maxwait()
  }
  const start = (): void => {
    tick()
    holdRef.current = window.setInterval(tick, 60)
  }
  const stop = (): void => window.clearInterval(holdRef.current)
  return (
    <>
      <div className="toolbar">
        <button
          className="btn primary"
          onPointerDown={start}
          onPointerUp={stop}
          onPointerLeave={stop}
        >
          🔨 Hold to fire continuously
        </button>
      </div>
      <div className="stats">
        <Stat n={counts.trailing} label="trailing (default)" />
        <Stat n={counts.leading} label="leading only" tone="accent" />
        <Stat n={counts.both} label="leading + trailing" tone="accent" />
        <Stat n={counts.maxwait} label="maxWait 1000ms" tone="live" />
      </div>
    </>
  )
}

export default function App(): ReactNode {
  return (
    <main>
      <div className="hero">
        <span className="badge">React · hooks</span>
        <h1>@anil-labs/debounce</h1>
        <p className="tag">
          Every utility, one page. Each card is a self-contained, interactive example — find the one
          that matches your use case.
        </p>
        <nav className="toc">
          <a href="#debounce">useDebounce</a>
          <a href="#throttle">useThrottle</a>
          <a href="#raf">useRafThrottle</a>
          <a href="#idle">useIdleDebounce</a>
          <a href="#bykey">useDebounceByKey</a>
          <a href="#async">useDebouncedAsync</a>
          <a href="#control">cancel / flush</a>
          <a href="#options">options</a>
        </nav>
      </div>

      <Section
        id="debounce"
        n="01"
        title="useDebounce / useDebouncedValue"
        desc={
          <>
            <code>useDebouncedValue(q, 400)</code> gives you a value that only updates after typing
            stops; <code>useDebounce</code> does the same for a callback.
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
        title="useThrottle"
        desc={
          <>
            <code>useThrottle(fn, 600)</code> runs at most once every 600 ms — fires immediately,
            then rate-limits the rest.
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
        title="useRafThrottle"
        desc={
          <>
            <code>useRafThrottle(fn)</code> coalesces calls to one per animation frame. Move your
            pointer over the pad.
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
        title="useIdleDebounce"
        desc={
          <>
            <code>useIdleDebounce(fn, 1200)</code> defers work until the browser is idle, or after a
            1200 ms cap.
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
        title="useDebounceByKey"
        desc={
          <>
            <code>useDebounceByKey(fn, 700)</code> keeps an independent timer per key — editing one
            row never resets another's.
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
        title="useDebouncedAsync"
        desc={
          <>
            <code>{'useDebouncedAsync(fn, 400, { passSignal: true, abortInFlight: true })'}</code>{' '}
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
            Every hook returns a function carrying <code>.cancel()</code>, <code>.flush()</code> and{' '}
            <code>.pending()</code>. The delay here is a long 1500 ms.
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
            The same <code>useDebounce(fn, 500, …)</code> behaves very differently per options —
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
