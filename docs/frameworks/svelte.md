# Svelte

`@anil-labs/debounce-svelte` exposes the core utilities as Svelte stores and helpers. A `debounced` store behaves like a normal writable store - set it as fast as you like - but its subscribed value only updates once activity settles. Read it reactively with the `$` prefix.

## Install

```bash
npm i @anil-labs/debounce-svelte
```

Works with `svelte ^4 || ^5`. The examples below use Svelte 5 syntax.

## Quick start

Create a `debounced` store, write to it on every keystroke, and read the settled value with `$q`:

```svelte
<script lang="ts">
  import { debounced } from '@anil-labs/debounce-svelte'

  const q = debounced('', 300)
</script>

<input oninput={(e) => q.set(e.currentTarget.value)} />
<p>Searching: {$q}</p>
```

`$q` changes 300 ms after the last keystroke, not on every one.

### The DebouncedStore surface

A `DebouncedStore<T>` is a writable store with extra lifecycle controls. Alongside `.set()`, `.update()` and `.subscribe()`, every store adds `.flush()`, `.cancel()` and `.pending()`:

```svelte
<script lang="ts">
  import { debounced } from '@anil-labs/debounce-svelte'

  const q = debounced('', 300)
</script>

<input oninput={(e) => q.set(e.currentTarget.value)} />
<button onclick={() => q.flush()}>Apply now</button>
<button onclick={() => q.cancel()} disabled={!$q}>Clear pending</button>
```

## Available APIs

| Export | Description |
| --- | --- |
| `debounced(initial, delay, options?)` | `DebouncedStore<T>` whose value trails writes by `delay` ms. |
| `throttled(initial, wait, options?)` | `DebouncedStore<T>` updated at most once per `wait` ms. |
| `rafThrottled(source, initial)` | Store updated at most once per animation frame. |
| `useDebounce(fn, wait, options?)` | Debounced callback with `.cancel/.flush/.pending`. |
| `useThrottle(fn, wait, options?)` | Throttled callback. |
| `useRafThrottle(fn)` | Callback throttled to one call per animation frame. |
| `useIdleDebounce(fn, timeout?)` | Run `fn` when the browser is idle. |
| `useDebouncedAsync(fn, wait, options)` | Debounced async callback; returns a `Promise`, supports `AbortSignal`. |
| `useDebounceByKey(fn, wait, options?)` | Independent debounce per key; adds `.size()`. |

## Cleanup

Cleanup is **automatic** - stores cancel pending work when their last subscriber goes away, and the callback composables clean up when the component is destroyed. No `onDestroy` wiring needed.

::: tip `$store` auto-subscription
Reading `$q` in markup or `<script>` auto-subscribes and re-renders on change - and auto-unsubscribes when the component unmounts. Call `q.set(...)` to write; read `$q` to observe.
:::

## Learn more

- [`debounce`](/guide/debounce) - leading/trailing edges, `maxWait` and `AbortSignal`
- [`throttle`](/guide/throttle) - rate-limit a function to once per interval
- [`rafThrottle`](/guide/raf-throttle) - frame-aligned throttling for animations
- [`idleDebounce`](/guide/idle-debounce) - run work when the main thread is free
- [`debounceByKey`](/guide/debounce-by-key) - per-key debouncing
- [`debounceAsync`](/guide/debounce-async) - promise-aware debouncing with abort
- [API & options reference](/reference/api)
- [Live demos](https://anil-labs-debounce.vercel.app) · [Source on GitHub](https://github.com/anilkumarthakur60/debounce)
