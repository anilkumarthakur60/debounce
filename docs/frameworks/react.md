# React

`@anil-labs/debounce-react` wraps the core utilities in idiomatic hooks with automatic cleanup. The returned callbacks are **stable across renders** yet always invoke the latest closure, so you can drop them into effects and dependency arrays without stale-value bugs. Every hook cancels its pending work when the component unmounts.

## Install

```bash
npm i @anil-labs/debounce-react
```

Requires `react >= 16.8` (hooks). The package ships a `'use client'` banner, so it works out of the box in React Server Component setups such as the Next.js App Router.

## Quick start

Debounce a reactive value with `useDebouncedValue`, then run a cancel-aware async search with `useDebouncedAsync`:

```tsx
import { useState } from 'react'
import { useDebouncedValue, useDebouncedAsync } from '@anil-labs/debounce-react'

function Search() {
  const [query, setQuery] = useState('')
  const debounced = useDebouncedValue(query, 300) // reactive debounced value

  const search = useDebouncedAsync(
    async (q: string, signal: AbortSignal) => (await fetch(`/api?q=${q}`, { signal })).json(),
    300,
    { passSignal: true },
  )

  return (
    <>
      <input
        value={query}
        onChange={(e) => {
          setQuery(e.target.value)
          search(e.target.value)
        }}
      />
      <small>Searching for: {debounced}</small>
    </>
  )
}
```

`debounced` re-renders 300 ms after typing stops; `search` debounces the fetch and aborts the in-flight request whenever a newer call supersedes it (`passSignal: true` appends the `AbortSignal` as the last argument).

### Debounced state in one hook

`useDebouncedState` bundles the raw value, its setter and the debounced value together:

```tsx
import { useDebouncedState } from '@anil-labs/debounce-react'

function Filter() {
  const [value, setValue, debouncedValue] = useDebouncedState('', 300)
  // `value` updates instantly (great for the input);
  // `debouncedValue` settles 300 ms later (great for effects).
  return <input value={value} onChange={(e) => setValue(e.target.value)} />
}
```

## Available APIs

| Export | Description |
| --- | --- |
| `useDebounce(fn, wait, options?)` | Stable debounced callback with `.cancel/.flush/.pending`. |
| `useDebouncedCallback(fn, wait, options?)` | Alias of `useDebounce`. |
| `useThrottle(fn, wait, options?)` | Stable throttled callback. |
| `useRafThrottle(fn)` | Callback throttled to one call per animation frame. |
| `useIdleDebounce(fn, timeout?)` | Run `fn` when the browser is idle. |
| `useDebouncedAsync(fn, wait, options)` | Debounced async callback; returns a `Promise`, can pass an `AbortSignal`. |
| `useDebounceByKey(fn, wait, options?)` | Independent debounce per key; adds `.size()`. |
| `useDebouncedValue(value, delay, options?)` | Reactive value that trails `value` by `delay` ms. |
| `useDebouncedState(initial, delay, options?)` | `readonly [value, setValue, debouncedValue]`. |
| `useThrottledValue(value, wait, options?)` | Reactive value that changes at most once every `wait` ms. |
| `useRafThrottledValue(value)` | Reactive value updated at most once per frame. |

## Cleanup

Cleanup is **automatic**. Each hook calls `.cancel()` on unmount to drop any queued work and clear its timer - you never wire up an effect for it yourself.

::: tip Next.js App Router
The package includes a `'use client'` directive, so importing these hooks from a Server Component won't break the build. Call them inside client components as usual.
:::

## Learn more

- [`debounce`](/guide/debounce) - leading/trailing edges, `maxWait` and `AbortSignal`
- [`throttle`](/guide/throttle) - rate-limit a function to once per interval
- [`rafThrottle`](/guide/raf-throttle) - frame-aligned throttling for animations
- [`idleDebounce`](/guide/idle-debounce) - run work when the main thread is free
- [`debounceByKey`](/guide/debounce-by-key) - per-key debouncing
- [`debounceAsync`](/guide/debounce-async) - promise-aware debouncing with abort
- [API & options reference](/reference/api)
- [Source on GitHub](https://github.com/anilkumarthakur60/debounce)
