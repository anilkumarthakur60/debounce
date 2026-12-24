# @anil-labs/debounce-qwik

**Qwik composables for [`@anil-labs/debounce`](https://github.com/anilkumarthakur60/debounce)** - resumable-safe debounce & throttle.

[![npm](https://img.shields.io/npm/v/@anil-labs/debounce-qwik?color=8b7dff&label=npm)](https://www.npmjs.com/package/@anil-labs/debounce-qwik)

## Install

```bash
npm i @anil-labs/debounce-qwik
```

## Quick start

```tsx
import { component$, useSignal } from '@builder.io/qwik'
import { useDebounce$ } from '@anil-labs/debounce-qwik'

export const Search = component$(() => {
  const query = useSignal('')
  const debounced = useDebounce$((q: string) => fetchResults(q), 300)

  return (
    <input
      onInput$={(_, el) => {
        query.value = el.value
        debounced.value?.(el.value)
      }}
    />
  )
})
```

## Composables

`useDebounce$`, `useThrottle$`, `useRafThrottle$`, `useIdleDebounce$`, `useDebouncedAsync$` and
`useDebounceByKey$` each return a `Signal` holding the debounced function (wrapped in
`noSerialize`), created lazily on the client so timers never run during SSR - call it as
`ref.value?.(…)`. `useDebouncedValue(source, delay, options?)` returns a reactive `Signal` that
trails `source` and is SSR-safe; `useThrottledValue(source, wait)` is its throttled counterpart.

Callbacks are loaded on demand, so `.flush()` returns a Promise of the result. The `signal` option
isn't available: an `AbortSignal` can't be serialized, and cleanup is automatic.

## Documentation

**<https://anilkumarthakur60.github.io/debounce/frameworks/qwik>**

## License

MIT © Er. Anil Kumar Thakur
