import {
  debounce,
  throttle,
  rafThrottle,
  idleDebounce,
  debounceByKey,
  debounceAsync,
  type DebounceOptions,
} from '@anil-labs/debounce-core'

const $ = <T extends Element = HTMLElement>(sel: string): T => document.querySelector(sel) as T
const val = (el: HTMLInputElement): string => el.value

// ── 1 · debounce - search-as-you-type ────────────────────────────────
{
  const input = $<HTMLInputElement>('#d-input')
  const out = $('#d-out')
  const keysEl = $('#d-keystrokes')
  const callsEl = $('#d-calls')
  let keys = 0
  let calls = 0
  const apply = debounce((v: string) => {
    calls++
    out.textContent = v || '-'
    out.classList.toggle('muted', !v)
    callsEl.textContent = String(calls)
  }, 400)
  input.addEventListener('input', () => {
    keys++
    keysEl.textContent = String(keys)
    apply(val(input))
  })
}

// ── 2 · throttle - leading-edge rate limiting ────────────────────────
{
  const btn = $('#t-hammer')
  const clicksEl = $('#t-clicks')
  const callsEl = $('#t-calls')
  let clicks = 0
  let calls = 0
  const onHammer = throttle(() => {
    calls++
    callsEl.textContent = String(calls)
  }, 600)
  btn.addEventListener('click', () => {
    clicks++
    clicksEl.textContent = String(clicks)
    onHammer()
  })
}

// ── 3 · rafThrottle - one update per animation frame ─────────────────
{
  const pad = $('#raf-pad')
  const dot = $('#raf-dot')
  const out = $('#raf-out')
  const eventsEl = $('#raf-events')
  const framesEl = $('#raf-frames')
  let moves = 0
  let frames = 0
  const move = rafThrottle((x: number, y: number) => {
    frames++
    dot.style.display = 'block'
    dot.style.left = `${x}px`
    dot.style.top = `${y}px`
    out.textContent = `x ${Math.round(x)}, y ${Math.round(y)}`
    out.classList.remove('muted')
    framesEl.textContent = String(frames)
  })
  pad.addEventListener('pointermove', (e: PointerEvent) => {
    moves++
    eventsEl.textContent = String(moves)
    const r = pad.getBoundingClientRect()
    move(e.clientX - r.left, e.clientY - r.top)
  })
}

// ── 4 · idleDebounce - background autosave ───────────────────────────
{
  const input = $<HTMLInputElement>('#idle-input')
  const status = $('#idle-status')
  const save = idleDebounce(() => {
    status.textContent = 'saved ✓ (idle)'
    status.className = 'pill saved'
  }, 1200)
  input.addEventListener('input', () => {
    status.textContent = 'typing…'
    status.className = 'pill saving'
    save()
  })
}

// ── 5 · debounceByKey - one timer per row ────────────────────────────
{
  const log = $('#bk-log')
  let logged = false
  const push = (msg: string): void => {
    if (!logged) {
      log.innerHTML = ''
      logged = true
    }
    const row = document.createElement('div')
    row.className = 'log-row'
    row.innerHTML = msg
    log.prepend(row)
  }
  const setStatus = (key: string, text: string, color: string): void => {
    const el = $(`#bk-${key}-s`)
    el.textContent = text
    el.style.color = color
  }
  const save = debounceByKey((key: string, value: string) => {
    setStatus(key, 'saved ✓', 'var(--good)')
    push(`<span class="k">save ${key.toUpperCase()}</span> "${value}"`)
  }, 700)
  ;(['a', 'b', 'c'] as const).forEach((k) => {
    const inp = $<HTMLInputElement>(`#bk-${k}`)
    inp.addEventListener('input', () => {
      setStatus(k, 'saving…', 'var(--warn)')
      save(k, val(inp))
    })
  })
  // `.size()` reports how many keys still have a pending timer - entries
  // self-evict once they fire, so this rises as you type and falls as rows save.
  const sizeEl = $('#bk-size')
  window.setInterval(() => {
    const n = save.size()
    sizeEl.textContent = String(n)
    sizeEl.classList.toggle('muted', n === 0)
  }, 200)
}

// ── 6 · debounceAsync - cancellable live search ──────────────────────
{
  const input = $<HTMLInputElement>('#async-input')
  const out = $('#async-out')
  const log = $('#async-log')
  let logged = false
  let seq = 0
  const push = (msg: string): void => {
    if (!logged) {
      log.innerHTML = ''
      logged = true
    }
    const row = document.createElement('div')
    row.className = 'log-row'
    row.innerHTML = msg
    log.prepend(row)
  }
  const sleep = (ms: number, signal: AbortSignal): Promise<void> =>
    new Promise((resolve, reject) => {
      const t = setTimeout(resolve, ms)
      signal.addEventListener('abort', () => {
        clearTimeout(t)
        reject(new DOMException('aborted', 'AbortError'))
      })
    })
  const search = debounceAsync(
    async (q: string, signal: AbortSignal): Promise<string> => {
      const id = ++seq
      push(`<span class="k">→ request #${id}</span> "${q}"`)
      await sleep(700, signal)
      return q ? `${q.length * 3} results for "${q}"` : 'type to search'
    },
    400,
    { passSignal: true, abortInFlight: true },
  )
  input.addEventListener('input', () => {
    void search(val(input))
      .then((r) => {
        out.textContent = r
        out.classList.remove('muted')
        push(`<span class="k" style="color:var(--good)">✓ resolved</span> ${r}`)
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === 'AbortError') {
          push(
            '<span class="k" style="color:var(--warn)">✕ cancelled</span> superseded by a newer query',
          )
        }
      })
  })
}

// ── 7 · cancel / flush / pending ─────────────────────────────────────
{
  const input = $<HTMLInputElement>('#ctl-input')
  const out = $('#ctl-out')
  const pending = $('#ctl-pending')
  const apply = debounce((v: string) => {
    out.textContent = v || '-'
    out.classList.toggle('muted', !v)
  }, 1500)
  const tick = (): void => {
    const isPending = apply.pending()
    pending.textContent = isPending ? 'pending…' : 'idle'
    pending.className = isPending ? 'pill live' : 'pill'
  }
  input.addEventListener('input', () => {
    apply(val(input))
    tick()
  })
  $('#ctl-flush').addEventListener('click', () => {
    apply.flush()
    tick()
  })
  $('#ctl-cancel').addEventListener('click', () => {
    apply.cancel()
    out.textContent = '(cancelled)'
    tick()
  })
  window.setInterval(tick, 200)
}

// ── 8 · options - leading / trailing / maxWait ───────────────────────
{
  const make = (id: string, options: DebounceOptions): (() => void) => {
    const el = $(`#opt-${id}`)
    let n = 0
    return debounce(
      () => {
        n++
        el.textContent = String(n)
      },
      500,
      options,
    )
  }
  // Same fn, same 500ms wait - only the options differ.
  const variants = [
    make('trailing', {}), // fires once, after the burst ends (default)
    make('leading', { leading: true, trailing: false }), // fires once, at the start
    make('both', { leading: true, trailing: true }), // fires at the start AND the end
    make('maxwait', { maxWait: 1000 }), // forced to fire at least every 1s during a burst
  ]
  const tick = (): void => variants.forEach((f) => f())
  const btn = $('#opt-hammer')
  let holdId = 0
  const start = (): void => {
    tick()
    holdId = window.setInterval(tick, 60)
  }
  const stop = (): void => window.clearInterval(holdId)
  btn.addEventListener('pointerdown', start)
  btn.addEventListener('pointerup', stop)
  btn.addEventListener('pointerleave', stop)
}
