# @anil-labs/debounce-preact

**Preact hooks for [`@anil-labs/debounce`](https://github.com/anilkumarthakur60/debounce)** - a `preact/hooks` port of the React adapter with an identical API. Keep `react` out of your Preact bundle.

[![npm](https://img.shields.io/npm/v/@anil-labs/debounce-preact?color=8b7dff&label=npm)](https://www.npmjs.com/package/@anil-labs/debounce-preact)

## Install

```bash
npm i @anil-labs/debounce-preact
```

## Quick start

```tsx
import { useState } from 'preact/hooks'
import { useDebouncedValue } from '@anil-labs/debounce-preact'

function Search() {
  const [q, setQ] = useState('')
  const debounced = useDebouncedValue(q, 300) // trails `q` by 300ms
  return <input value={q} onInput={(e) => setQ(e.currentTarget.value)} />
}
```

## Hooks

Identical to [`@anil-labs/debounce-react`](https://www.npmjs.com/package/@anil-labs/debounce-react):
`useDebounce` (and `useDebouncedCallback`), `useThrottle`, `useRafThrottle`, `useIdleDebounce`,
`useDebouncedAsync`, `useDebounceByKey`, `useDebouncedValue`, `useDebouncedState`,
`useThrottledValue` and `useRafThrottledValue`.

Every returned callback carries `.cancel()`, `.flush()` and `.pending()`; cleanup runs on unmount.

## Documentation

**<https://anilkumarthakur60.github.io/debounce/frameworks/preact>**

## License

MIT © Er. Anil Kumar Thakur
