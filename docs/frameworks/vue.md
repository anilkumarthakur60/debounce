# Vue 3

`@anil-labs/debounce-vue` brings the core utilities to Vue as composables and ref helpers. The `ref`-based helpers give you a debounced `Ref` you can drop straight into templates, while the callback composables debounce methods and event handlers. Everything cleans up automatically when its effect scope is disposed.

## Install

```bash
npm i @anil-labs/debounce-vue
```

Requires `vue ^3`.

## Quick start

`refDebounced` returns a read-only `Ref` that trails a source ref by the given delay:

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { refDebounced } from '@anil-labs/debounce-vue'

const q = ref('')
const debounced = refDebounced(q, 300)
// `debounced.value` updates 300 ms after `q` stops changing
</script>

<template>
  <input v-model="q" placeholder="Search…" />
  <p>Searching: {{ debounced }}</p>
</template>
```

### React to settled values with `watchDebounced`

When you want to *run* something after a value settles — rather than render it — reach for `watchDebounced`:

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { watchDebounced } from '@anil-labs/debounce-vue'

const q = ref('')
const results = ref<unknown[]>([])

watchDebounced(
  q,
  async (query) => {
    const res = await fetch(`/api/search?q=${query}`)
    results.value = await res.json()
  },
  300,
)
</script>
```

## Available APIs

| Export | Description |
| --- | --- |
| `refDebounced(source, delay, options?)` | Read-only `Ref` that trails `source` by `delay` ms. |
| `refThrottled(source, wait, options?)` | Read-only `Ref` throttled to once per `wait` ms. |
| `refRafThrottled(source)` | Read-only `Ref` updated at most once per animation frame. |
| `watchDebounced(source, callback, delay, options?)` | Debounced `watch` — runs `callback` after `source` settles. |
| `useDebounce(fn, wait, options?)` | Debounced callback with `.cancel/.flush/.pending`. |
| `useThrottle(fn, wait, options?)` | Throttled callback. |
| `useRafThrottle(fn)` | Callback throttled to one call per animation frame. |
| `useIdleDebounce(fn, timeout?)` | Run `fn` when the browser is idle. |
| `useDebouncedAsync(fn, wait, options)` | Debounced async callback; returns a `Promise`, supports `AbortSignal`. |
| `useDebounceByKey(fn, wait, options?)` | Independent debounce per key; adds `.size()`. |

## Cleanup

Cleanup is **automatic**. Each composable registers with `tryOnScopeDispose`, so pending work is cancelled when the component unmounts or its effect scope is stopped — no `onUnmounted` boilerplate required.

::: tip
Because teardown runs through `tryOnScopeDispose`, these helpers also work inside a standalone `effectScope()` — perfect for composables you compose yourself.
:::

## Learn more

- [`debounce`](/guide/debounce) — leading/trailing edges, `maxWait` and `AbortSignal`
- [`throttle`](/guide/throttle) — rate-limit a function to once per interval
- [`rafThrottle`](/guide/raf-throttle) — frame-aligned throttling for animations
- [`idleDebounce`](/guide/idle-debounce) — run work when the main thread is free
- [`debounceByKey`](/guide/debounce-by-key) — per-key debouncing
- [`debounceAsync`](/guide/debounce-async) — promise-aware debouncing with abort
- [API & options reference](/reference/api)
- [Live demos](https://anil-labs-debounce.vercel.app) · [Source on GitHub](https://github.com/anilkumarthakur60/debounce)
