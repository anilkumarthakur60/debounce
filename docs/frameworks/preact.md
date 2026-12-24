# Preact

`@anil-labs/debounce-preact` is a **`preact/hooks` port of the React adapter** with
an **identical API** - the same hook names, signatures and behavior, but built
against Preact so React never lands in your bundle. Use it in any Preact app, or in
`preact/compat` setups where you want to keep the runtime lean.

The package ships a `'use client'` banner, so it drops straight into server-rendered
Preact frameworks. Requires **Preact 10+**.

## Install

```bash
npm i @anil-labs/debounce-preact
```

> Requires `preact` **>=10** as a peer dependency.

## Quick start

`useDebouncedValue` returns a debounced copy of any value - query your API off it:

```tsx
import { useState } from 'preact/hooks'
import { useDebouncedValue } from '@anil-labs/debounce-preact'

export function Search() {
  const [q, setQ] = useState('')
  const debouncedQ = useDebouncedValue(q, 300)

  // `debouncedQ` only changes 300 ms after typing stops.
  // Fetch, filter or route off it - never off `q` directly.

  return (
    <input
      value={q}
      onInput={(e) => setQ((e.target as HTMLInputElement).value)}
      placeholder="Search…"
    />
  )
}
```

Need the raw and debounced value together? `useDebouncedState` gives you both plus a
setter in one tuple:

```tsx
import { useDebouncedState } from '@anil-labs/debounce-preact'

const [value, setValue, debounced] = useDebouncedState('', 300)
// `value` updates instantly for the input; `debounced` lags by 300 ms.
```

## Available APIs

| Export | Description |
| --- | --- |
| `useDebounce(fn, wait, options?)` | Stable [debounced](/guide/debounce) callback. |
| `useDebouncedCallback(fn, wait, options?)` | Alias of `useDebounce`. |
| `useThrottle(fn, wait, options?)` | Stable [throttled](/guide/throttle) callback. |
| `useRafThrottle(fn)` | Callback coalesced to one call per animation frame. |
| `useIdleDebounce(fn, timeout?)` | Callback deferred until the browser is [idle](/guide/idle-debounce). |
| `useDebounceByKey(fn, wait, options?)` | One [debounce timer per key](/guide/debounce-by-key). |
| `useDebouncedAsync(fn, wait, options?)` | [Async](/guide/debounce-async) debounce with `AbortSignal`. |
| `useDebouncedValue(value, delay, options?)` | A debounced copy of `value`. |
| `useDebouncedState(initial, delay, options?)` | `[value, setValue, debouncedValue]` tuple. |
| `useThrottledValue(value, wait, options?)` | A copy of `value` updated at most once every `wait` ms. |
| `useRafThrottledValue(value)` | A copy of `value` updated once per frame. |

The callback hooks return the core function, so `.cancel()`, `.flush()` and
`.pending()` are available - see the [API reference](/reference/api).

## Cleanup

Cleanup is **automatic**. Each hook cancels its pending timer on unmount via
`useEffect`, and the value hooks tear down their internal debouncer the same way -
no manual disposal required.

## Learn more

- [What is @anil-labs/debounce?](/guide/introduction) and [Getting Started](/guide/getting-started)
- Utilities in depth: [`debounce`](/guide/debounce), [`throttle`](/guide/throttle), [`debounceAsync`](/guide/debounce-async)
- Full [API & options reference](/reference/api)
