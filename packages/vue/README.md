# @anil-labs/debounce-vue

**Vue 3 composables for [`@anil-labs/debounce`](https://github.com/anilkumarthakur60/debounce)** — debounce & throttle with perfect type inference and automatic cleanup on scope dispose.

[![npm](https://img.shields.io/npm/v/@anil-labs/debounce-vue?color=8b7dff&label=npm)](https://www.npmjs.com/package/@anil-labs/debounce-vue)

## Install

```bash
npm i @anil-labs/debounce-vue
```

## Quick start

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { refDebounced } from '@anil-labs/debounce-vue'

const q = ref('')
const debounced = refDebounced(q, 300) // a ref that trails `q` by 300ms
</script>

<template>
  <input v-model="q" />
  <p>Searching: {{ debounced }}</p>
</template>
```

## Composables

| Composable | Description |
| --- | --- |
| `useDebounce(fn, delay, options?)` | Debounced callback, cleaned up on scope dispose. |
| `useThrottle(fn, wait, options?)` | Throttled callback. |
| `useRafThrottle(fn)` | Animation-frame throttled callback. |
| `useIdleDebounce(fn, timeout?)` | Runs when the browser is idle. |
| `useDebouncedAsync(fn, delay, options?)` | Debounced async callback with `AbortSignal`. |
| `useDebounceByKey(fn, delay, options?)` | One debounce timer per key. |
| `refDebounced(source, delay, options?)` | A `Ref` that trails `source`. |
| `watchDebounced(source, cb, delay, options?)` | A debounced watcher. |
| `refThrottled(source, wait, options?)` | A throttled `Ref`. |
| `refRafThrottled(source)` | A `Ref` updated once per frame. |

Every returned callback carries `.cancel()`, `.flush()` and `.pending()`.

## Documentation

**<https://anilkumarthakur60.github.io/debounce/frameworks/vue>**

## License

MIT © Er. Anil Kumar Thakur
