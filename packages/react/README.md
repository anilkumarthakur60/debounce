# @anil-labs/debounce-react

**React hooks for [`@anil-labs/debounce`](https://github.com/anilkumarthakur60/debounce)** - debounce & throttle with perfect type inference and automatic cleanup on unmount.

[![npm](https://img.shields.io/npm/v/@anil-labs/debounce-react?color=8b7dff&label=npm)](https://www.npmjs.com/package/@anil-labs/debounce-react)

## Install

```bash
npm i @anil-labs/debounce-react
```

## Quick start

```tsx
import { useState } from 'react'
import { useDebouncedValue } from '@anil-labs/debounce-react'

function Search() {
  const [q, setQ] = useState('')
  const debounced = useDebouncedValue(q, 300) // only changes 300ms after typing stops

  useEffect(() => {
    if (debounced) fetch(`/api/search?q=${debounced}`)
  }, [debounced])

  return <input value={q} onChange={(e) => setQ(e.target.value)} />
}
```

## Hooks

| Hook | Description |
| --- | --- |
| `useDebounce(fn, delay, options?)` | Stable debounced callback (`useDebouncedCallback` is an alias). |
| `useThrottle(fn, wait, options?)` | Stable throttled callback. |
| `useRafThrottle(fn)` | Callback throttled to one call per animation frame. |
| `useIdleDebounce(fn, timeout?)` | Callback that runs when the browser is idle. |
| `useDebouncedAsync(fn, delay, options?)` | Debounced promise-returning callback with `AbortSignal`. |
| `useDebounceByKey(fn, delay, options?)` | One debounce timer per key. |
| `useDebouncedValue(value, delay, options?)` | A value that trails `value` by `delay`. |
| `useDebouncedState(initial, delay, options?)` | `[value, setValue, debouncedValue]`. |
| `useThrottledValue(value, wait, options?)` | A value updated at most once every `wait` ms. |
| `useRafThrottledValue(value)` | A value updated at most once per frame. |

Every returned callback carries `.cancel()`, `.flush()` and `.pending()`. Cleanup runs
automatically on unmount.

::: tip
This package ships a `'use client'` directive, so it works in React Server Component setups
(Next.js App Router) without extra configuration.
:::

## Documentation

**<https://anilkumarthakur60.github.io/debounce/frameworks/react>**

## License

MIT © Er. Anil Kumar Thakur
