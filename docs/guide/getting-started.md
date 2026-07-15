# Getting Started

## Install

Install the binding for your framework — the zero-dependency core comes with it. For plain
JavaScript, install the core directly.

::: code-group

```bash [Vanilla]
npm i @anil-labs/debounce-core
```

```bash [React]
npm i @anil-labs/debounce-react
```

```bash [Vue]
npm i @anil-labs/debounce-vue
```

```bash [Svelte]
npm i @anil-labs/debounce-svelte
```

```bash [Solid]
npm i @anil-labs/debounce-solid
```

```bash [Angular]
npm i @anil-labs/debounce-angular
```

:::

> Also available: `@anil-labs/debounce-preact`, `@anil-labs/debounce-qwik` and
> `@anil-labs/debounce-lit`.

## Your first debounce

The core works anywhere. `debounce(fn, wait)` returns a new function that defers `fn` until
calls stop for `wait` milliseconds:

```ts
import { debounce } from '@anil-labs/debounce-core'

const search = debounce((query: string) => {
  fetch(`/api/search?q=${query}`)
}, 300)

input.addEventListener('input', (e) => {
  search((e.target as HTMLInputElement).value)
})
```

Type "hello" quickly and `fetch` runs **once**, 300 ms after the last keystroke — not five
times.

The returned function is fully typed and carries lifecycle helpers:

```ts
search('anil') // schedule
search.pending() // → true
search.flush() // run now instead of waiting
search.cancel() // drop the pending call
```

## In your framework

Every binding wraps the same core with automatic cleanup on unmount.

::: code-group

```tsx [React]
import { useDebouncedValue } from '@anil-labs/debounce-react'

function Search() {
  const [q, setQ] = useState('')
  const debounced = useDebouncedValue(q, 300)
  // `debounced` only changes 300 ms after typing stops
  return <input value={q} onChange={(e) => setQ(e.target.value)} />
}
```

```vue [Vue]
<script setup lang="ts">
import { ref } from 'vue'
import { refDebounced } from '@anil-labs/debounce-vue'

const q = ref('')
const debounced = refDebounced(q, 300)
</script>

<template>
  <input v-model="q" />
</template>
```

```svelte [Svelte]
<script lang="ts">
  import { debounced } from '@anil-labs/debounce-svelte'
  const q = debounced('', 300)
</script>

<input oninput={(e) => q.set(e.currentTarget.value)} />
<p>Searching: {$q}</p>
```

```tsx [Solid]
import { createDebouncedSignal } from '@anil-labs/debounce-solid'

function Search() {
  const [q, setQ] = createDebouncedSignal('', 300)
  return <input onInput={(e) => setQ(e.currentTarget.value)} />
}
```

:::

## What's next

- Learn each utility in depth — start with [`debounce`](/guide/debounce).
- See the idiomatic API for your [framework](/frameworks/react).
- Browse the full [API & options reference](/reference/api).
- Try everything in the [live demos](https://anil-labs-debounce.vercel.app).
