# @anil-labs/debounce-svelte

**Svelte stores for [`@anil-labs/debounce`](https://github.com/anilkumarthakur60/debounce)** — debounce & throttle with perfect type inference and automatic cleanup.

[![npm](https://img.shields.io/npm/v/@anil-labs/debounce-svelte?color=8b7dff&label=npm)](https://www.npmjs.com/package/@anil-labs/debounce-svelte)

## Install

```bash
npm i @anil-labs/debounce-svelte
```

## Quick start

```svelte
<script lang="ts">
  import { debounced } from '@anil-labs/debounce-svelte'

  const q = debounced('', 300) // a writable store whose value settles 300ms after .set()
</script>

<input oninput={(e) => q.set(e.currentTarget.value)} />
<p>Searching: {$q}</p>
```

## Stores & helpers

| Export | Description |
| --- | --- |
| `debounced(initial, delay, options?)` | A writable store whose value settles after `.set()` calls stop. |
| `throttled(initial, wait, options?)` | A writable store that updates at most once per `wait` ms. |
| `rafThrottled(source, initial)` | A store updated once per animation frame. |
| `useDebounce(fn, delay, options?)` | Debounced callback, cleaned up on destroy. |
| `useThrottle(fn, wait, options?)` | Throttled callback. |
| `useRafThrottle(fn)` | Animation-frame throttled callback. |
| `useIdleDebounce(fn, timeout?)` | Runs when the browser is idle. |
| `useDebouncedAsync(fn, delay, options?)` | Debounced async callback with `AbortSignal`. |
| `useDebounceByKey(fn, delay, options?)` | One debounce timer per key. |

A `DebouncedStore` is a normal writable store (`.set`, `.update`, `.subscribe`, `$store`) that
also exposes `.flush()`, `.cancel()` and `.pending()`.

## Documentation

**<https://anilkumarthakur60.github.io/debounce/frameworks/svelte>**

## License

MIT © Er. Anil Kumar Thakur
