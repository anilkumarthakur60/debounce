# @anil-labs/debounce-solid

**SolidJS primitives for [`@anil-labs/debounce`](https://github.com/anilkumarthakur60/debounce)** — debounce & throttle with perfect type inference and automatic cleanup.

[![npm](https://img.shields.io/npm/v/@anil-labs/debounce-solid?color=8b7dff&label=npm)](https://www.npmjs.com/package/@anil-labs/debounce-solid)

## Install

```bash
npm i @anil-labs/debounce-solid
```

## Quick start

```tsx
import { createDebouncedSignal } from '@anil-labs/debounce-solid'

function Search() {
  const [q, setQ] = createDebouncedSignal('', 300)
  // q() settles 300ms after the last setQ()
  return <input onInput={(e) => setQ(e.currentTarget.value)} />
}
```

## Primitives

| Primitive | Description |
| --- | --- |
| `createDebounced(fn, delay, options?)` | Debounced callback, cleaned up on scope dispose. |
| `createThrottled(fn, wait, options?)` | Throttled callback. |
| `createRafThrottled(fn)` | Animation-frame throttled callback. |
| `createIdleDebounced(fn, timeout?)` | Runs when the browser is idle. |
| `createDebouncedAsync(fn, delay, options?)` | Debounced async callback with `AbortSignal`. |
| `createDebounceByKey(fn, delay, options?)` | One debounce timer per key. |
| `createDebouncedSignal(initial, delay, options?)` | `[accessor, setter]` — the setter is debounced. |
| `createThrottledSignal(initial, wait, options?)` | `[accessor, setter]` — the setter is throttled. |
| `createDebouncedValue(source, delay, options?)` | An accessor that trails `source`. |
| `createRafThrottledValue(source)` | An accessor updated once per frame. |

Every returned callback carries `.cancel()`, `.flush()` and `.pending()`.

## Documentation

**<https://anilkumarthakur60.github.io/debounce/frameworks/solid>**

## License

MIT © Er. Anil Kumar Thakur
