<script lang="ts">
  import {
    useDebounce,
    useThrottle,
    useRafThrottle,
    useIdleDebounce,
    useDebounceByKey,
    useDebouncedAsync,
    debounced,
  } from '@anil-labs/debounce-svelte'

  type LogEntry = { k: string; text: string; color?: string }

  const sleep = (ms: number, signal: AbortSignal): Promise<void> =>
    new Promise((resolve, reject) => {
      const t = setTimeout(resolve, ms)
      signal.addEventListener('abort', () => {
        clearTimeout(t)
        reject(new DOMException('aborted', 'AbortError'))
      })
    })

  // 1 · debounce (the `debounced` store) + useDebounce
  let keys = $state(0)
  let calls = $state(0)
  const searchStore = debounced('', 400)
  const bump = useDebounce(() => calls++, 400)
  function onDebounceInput(e: Event): void {
    keys++
    searchStore.set((e.currentTarget as HTMLInputElement).value)
    bump()
  }

  // 2 · throttle
  let clicks = $state(0)
  let throttledCalls = $state(0)
  const onHammer = useThrottle(() => throttledCalls++, 600)
  function hammer(): void {
    clicks++
    onHammer()
  }

  // 3 · rafThrottle
  let events = $state(0)
  let frames = $state(0)
  let pos = $state<{ x: number; y: number } | null>(null)
  let padEl = $state<HTMLElement>()
  const move = useRafThrottle((x: number, y: number) => {
    frames++
    pos = { x, y }
  })
  function onMove(e: PointerEvent): void {
    events++
    const r = padEl?.getBoundingClientRect()
    if (r) move(e.clientX - r.left, e.clientY - r.top)
  }

  // 4 · idleDebounce
  let idleStatus = $state<'idle' | 'saving' | 'saved'>('idle')
  const idleSave = useIdleDebounce(() => (idleStatus = 'saved'), 1200)
  function onIdleInput(): void {
    idleStatus = 'saving'
    idleSave()
  }

  // 5 · debounceByKey
  const rows = ['a', 'b', 'c']
  let rowStatus = $state<Record<string, 'idle' | 'saving' | 'saved'>>({})
  let bkLog = $state<LogEntry[]>([])
  const saveKey = useDebounceByKey((key: string, value: string) => {
    rowStatus[key] = 'saved'
    bkLog = [{ k: `save ${key.toUpperCase()}`, text: `"${value}"` }, ...bkLog].slice(0, 20)
  }, 700)
  let bkSize = $state(0)
  function onRow(k: string, e: Event): void {
    rowStatus[k] = 'saving'
    saveKey(k, (e.currentTarget as HTMLInputElement).value)
  }
  const rowText = (k: string): string => {
    const s = rowStatus[k] ?? 'idle'
    return s === 'saved' ? 'saved ✓' : s === 'saving' ? 'saving…' : 'idle'
  }
  const rowColor = (k: string): string => {
    const s = rowStatus[k] ?? 'idle'
    return s === 'saved' ? 'var(--good)' : s === 'saving' ? 'var(--warn)' : 'inherit'
  }

  // 6 · debounceAsync
  let asyncResult = $state('—')
  let asyncLog = $state<LogEntry[]>([])
  let seq = 0
  const search = useDebouncedAsync(
    async (query: string, signal: AbortSignal): Promise<string> => {
      const id = ++seq
      asyncLog = [{ k: `→ request #${id}`, text: `"${query}"` }, ...asyncLog].slice(0, 20)
      await sleep(700, signal)
      return query ? `${query.length * 3} results for "${query}"` : 'type to search'
    },
    400,
    { passSignal: true, abortInFlight: true },
  )
  function onAsync(e: Event): void {
    const query = (e.currentTarget as HTMLInputElement).value
    search(query)
      .then((r) => {
        asyncResult = r
        asyncLog = [{ k: '✓ resolved', text: r, color: 'var(--good)' }, ...asyncLog].slice(0, 20)
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === 'AbortError') {
          asyncLog = [
            { k: '✕ cancelled', text: 'superseded by a newer query', color: 'var(--warn)' },
            ...asyncLog,
          ].slice(0, 20)
        }
      })
  }

  // 7 · cancel / flush / pending
  let committed = $state('—')
  let pending = $state(false)
  let ctlValue = $state('')
  const apply = useDebounce((v: string) => (committed = v || '—'), 1500)
  function onCtl(): void {
    apply(ctlValue)
  }
  function flush(): void {
    apply.flush()
  }
  function cancel(): void {
    apply.cancel()
    committed = '(cancelled)'
  }
  $effect(() => {
    const id = setInterval(() => {
      pending = apply.pending()
      bkSize = saveKey.size()
    }, 200)
    return () => clearInterval(id)
  })

  // 8 · options — leading / trailing / maxWait
  let optTrailing = $state(0)
  let optLeading = $state(0)
  let optBoth = $state(0)
  let optMaxwait = $state(0)
  const dTrailing = useDebounce(() => optTrailing++, 500)
  const dLeading = useDebounce(() => optLeading++, 500, { leading: true, trailing: false })
  const dBoth = useDebounce(() => optBoth++, 500, { leading: true, trailing: true })
  const dMaxwait = useDebounce(() => optMaxwait++, 500, { maxWait: 1000 })
  let optHold = 0
  function optTick(): void {
    dTrailing()
    dLeading()
    dBoth()
    dMaxwait()
  }
  function optStart(): void {
    optTick()
    optHold = window.setInterval(optTick, 60)
  }
  function optStop(): void {
    window.clearInterval(optHold)
  }
</script>

<main>
  <div class="hero">
    <span class="badge">Svelte · stores &amp; helpers</span>
    <h1>@anil-labs/debounce</h1>
    <p class="tag">
      Every utility, one page. Each card is a self-contained, interactive example — find the one
      that matches your use case.
    </p>
    <nav class="toc">
      <a href="#debounce">debounced</a>
      <a href="#throttle">useThrottle</a>
      <a href="#raf">useRafThrottle</a>
      <a href="#idle">useIdleDebounce</a>
      <a href="#bykey">useDebounceByKey</a>
      <a href="#async">useDebouncedAsync</a>
      <a href="#control">cancel / flush</a>
      <a href="#options">options</a>
    </nav>
  </div>

  <section class="section" id="debounce">
    <div class="section-head">
      <h2><span class="n">01</span> debounced store</h2>
      <p class="desc">
        <code>debounced('', 400)</code> is a writable store whose value only settles after
        <code>.set()</code> calls stop; <code>useDebounce</code> does the same for a callback.
      </p>
      <p class="use"><b>Use it for</b> search boxes, autosave, validation, resize handlers.</p>
    </div>
    <div class="card">
      <div class="field">
        <label for="d-input">Type here</label>
        <input
          id="d-input"
          type="text"
          placeholder="Search…"
          autocomplete="off"
          oninput={onDebounceInput}
        />
      </div>
      <div class="out">
        Debounced value:
        <strong class={$searchStore ? '' : 'muted'}>{$searchStore || '—'}</strong>
      </div>
      <div class="stats" style="margin-top: 16px">
        <div class="stat">
          <div class="stat-num">{keys}</div>
          <div class="stat-label">keystrokes</div>
        </div>
        <div class="stat">
          <div class="stat-num accent">{calls}</div>
          <div class="stat-label">debounced calls</div>
        </div>
      </div>
    </div>
  </section>

  <section class="section" id="throttle">
    <div class="section-head">
      <h2><span class="n">02</span> useThrottle</h2>
      <p class="desc">
        <code>useThrottle(fn, 600)</code> runs at most once every 600&nbsp;ms — fires immediately, then
        rate-limits the rest.
      </p>
      <p class="use"><b>Use it for</b> scroll/mousemove handlers, buttons, rate-limited saves.</p>
    </div>
    <div class="card">
      <div class="toolbar">
        <button class="btn primary" onclick={hammer}>Click me as fast as you can</button>
      </div>
      <div class="stats">
        <div class="stat">
          <div class="stat-num">{clicks}</div>
          <div class="stat-label">clicks</div>
        </div>
        <div class="stat">
          <div class="stat-num accent">{throttledCalls}</div>
          <div class="stat-label">throttled calls</div>
        </div>
      </div>
    </div>
  </section>

  <section class="section" id="raf">
    <div class="section-head">
      <h2><span class="n">03</span> useRafThrottle</h2>
      <p class="desc">
        <code>useRafThrottle(fn)</code> coalesces calls to one per animation frame. Move your pointer
        over the pad.
      </p>
      <p class="use"><b>Use it for</b> drag, parallax, canvas painting, scroll-linked effects.</p>
    </div>
    <div class="card">
      <div class="pad" bind:this={padEl} onpointermove={onMove}>
        move your pointer here
        {#if pos}
          <span class="dot" style="left: {pos.x}px; top: {pos.y}px"></span>
        {/if}
      </div>
      <div class="out" style="margin-top: 14px">
        Position:
        <strong class={pos ? '' : 'muted'}
          >{pos ? `x ${Math.round(pos.x)}, y ${Math.round(pos.y)}` : '—'}</strong
        >
      </div>
      <div class="stats" style="margin-top: 14px">
        <div class="stat">
          <div class="stat-num">{events}</div>
          <div class="stat-label">pointer events</div>
        </div>
        <div class="stat">
          <div class="stat-num live">{frames}</div>
          <div class="stat-label">frame updates</div>
        </div>
      </div>
    </div>
  </section>

  <section class="section" id="idle">
    <div class="section-head">
      <h2><span class="n">04</span> useIdleDebounce</h2>
      <p class="desc">
        <code>useIdleDebounce(fn, 1200)</code> defers work until the browser is idle, or after a 1200&nbsp;ms
        cap.
      </p>
      <p class="use"><b>Use it for</b> analytics, prefetching, autosave, cache warming.</p>
    </div>
    <div class="card">
      <div class="field">
        <label for="idle-input">Type — it saves once you pause</label>
        <input
          id="idle-input"
          type="text"
          placeholder="Draft…"
          autocomplete="off"
          oninput={onIdleInput}
        />
      </div>
      <div class="out">
        Status:
        <span
          class="pill {idleStatus === 'saved' ? 'saved' : idleStatus === 'saving' ? 'saving' : ''}"
        >
          {idleStatus === 'saved' ? 'saved ✓ (idle)' : idleStatus === 'saving' ? 'typing…' : 'idle'}
        </span>
      </div>
    </div>
  </section>

  <section class="section" id="bykey">
    <div class="section-head">
      <h2><span class="n">05</span> useDebounceByKey</h2>
      <p class="desc">
        <code>useDebounceByKey(fn, 700)</code> keeps an independent timer per key — editing one row never
        resets another's.
      </p>
      <p class="use"><b>Use it for</b> multi-row editors, per-field autosave, per-user actions.</p>
    </div>
    <div class="card">
      <div class="rows">
        {#each rows as k (k)}
          <div class="row">
            <span class="row-label">Row {k.toUpperCase()}</span>
            <input
              class="inp"
              type="text"
              placeholder={`Edit row ${k.toUpperCase()}…`}
              autocomplete="off"
              oninput={(e) => onRow(k, e)}
            />
            <span class="status" style="color: {rowColor(k)}">{rowText(k)}</span>
          </div>
        {/each}
      </div>
      <div class="out" style="margin-top: 14px">
        Active per-key timers (<code>.size()</code>):
        <strong class={bkSize === 0 ? 'muted' : ''}>{bkSize}</strong>
      </div>
      <div class="log">
        {#if bkLog.length === 0}
          <div class="empty">Saved rows will appear here…</div>
        {:else}
          {#each bkLog as e, i (i)}
            <div class="log-row"><span class="k">{e.k}</span> {e.text}</div>
          {/each}
        {/if}
      </div>
    </div>
  </section>

  <section class="section" id="async">
    <div class="section-head">
      <h2><span class="n">06</span> useDebouncedAsync</h2>
      <p class="desc">
        <code
          >useDebouncedAsync(fn, 400, &lbrace; passSignal: true, abortInFlight: true &rbrace;)</code
        >
        debounces <em>and</em> aborts the in-flight request when a newer one starts.
      </p>
      <p class="use"><b>Use it for</b> typeahead / autocomplete, live search, remote validation.</p>
    </div>
    <div class="card">
      <div class="field">
        <label for="async-input">Live search (simulated 700&nbsp;ms request)</label>
        <input
          id="async-input"
          type="search"
          placeholder="Type to search…"
          autocomplete="off"
          oninput={onAsync}
        />
      </div>
      <div class="out">
        Result: <strong class={asyncResult === '—' ? 'muted' : ''}>{asyncResult}</strong>
      </div>
      <div class="log">
        {#if asyncLog.length === 0}
          <div class="empty">Request lifecycle appears here…</div>
        {:else}
          {#each asyncLog as e, i (i)}
            <div class="log-row">
              <span class="k" style="color: {e.color ?? ''}">{e.k}</span>
              {e.text}
            </div>
          {/each}
        {/if}
      </div>
    </div>
  </section>

  <section class="section" id="control">
    <div class="section-head">
      <h2><span class="n">07</span> cancel / flush / pending</h2>
      <p class="desc">
        Every helper returns a function carrying <code>.cancel()</code>, <code>.flush()</code> and
        <code>.pending()</code>. The delay here is a long 1500&nbsp;ms.
      </p>
      <p class="use"><b>Use it for</b> "save now" buttons, cleanup on unmount, form submit.</p>
    </div>
    <div class="card">
      <div class="field">
        <label for="ctl-input">Type, then flush or cancel before it settles</label>
        <input
          id="ctl-input"
          type="text"
          placeholder="Type something…"
          autocomplete="off"
          bind:value={ctlValue}
          oninput={onCtl}
        />
      </div>
      <div class="toolbar">
        <button class="btn" onclick={flush}>Flush now</button>
        <button class="btn" onclick={cancel}>Cancel</button>
        <span class="pill {pending ? 'live' : ''}" style="align-self: center"
          >{pending ? 'pending…' : 'idle'}</span
        >
      </div>
      <div class="out">
        Committed value: <strong class={committed === '—' ? 'muted' : ''}>{committed}</strong>
      </div>
    </div>
  </section>

  <section class="section" id="options">
    <div class="section-head">
      <h2><span class="n">08</span> leading / trailing / maxWait</h2>
      <p class="desc">
        The same <code>useDebounce(fn, 500, …)</code> behaves very differently per options — hold the
        button and watch each variant fire.
      </p>
      <p class="use">
        <b>Use it for</b> reacting instantly (<code>leading</code>), only after a pause (<code
          >trailing</code
        >), or at least every N&nbsp;ms (<code>maxWait</code>).
      </p>
    </div>
    <div class="card">
      <div class="toolbar">
        <button
          class="btn primary"
          onpointerdown={optStart}
          onpointerup={optStop}
          onpointerleave={optStop}
        >
          🔨 Hold to fire continuously
        </button>
      </div>
      <div class="stats">
        <div class="stat">
          <div class="stat-num">{optTrailing}</div>
          <div class="stat-label">trailing (default)</div>
        </div>
        <div class="stat">
          <div class="stat-num accent">{optLeading}</div>
          <div class="stat-label">leading only</div>
        </div>
        <div class="stat">
          <div class="stat-num accent">{optBoth}</div>
          <div class="stat-label">leading + trailing</div>
        </div>
        <div class="stat">
          <div class="stat-num live">{optMaxwait}</div>
          <div class="stat-label">maxWait 1000ms</div>
        </div>
      </div>
    </div>
  </section>

  <footer>
    Every card runs the same zero-dependency <code>@anil-labs/debounce-core</code> engine.
    <a href="https://github.com/anilkumarthakur60/debounce">View source on GitHub</a>
  </footer>
</main>
