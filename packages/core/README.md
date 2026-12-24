# @anil-labs/debounce-core

**The zero-dependency engine behind [`@anil-labs/debounce`](https://github.com/anilkumarthakur60/debounce).** Strictly-typed `debounce` & `throttle` utilities with perfect inference - usable in any JavaScript environment.

[![npm](https://img.shields.io/npm/v/@anil-labs/debounce-core?color=8b7dff&label=npm)](https://www.npmjs.com/package/@anil-labs/debounce-core)

Using a framework? Prefer the binding - it adds automatic cleanup:
[React](https://www.npmjs.com/package/@anil-labs/debounce-react) ·
[Vue](https://www.npmjs.com/package/@anil-labs/debounce-vue) ·
[Svelte](https://www.npmjs.com/package/@anil-labs/debounce-svelte) ·
[Solid](https://www.npmjs.com/package/@anil-labs/debounce-solid) ·
[Angular](https://www.npmjs.com/package/@anil-labs/debounce-angular) ·
[Preact](https://www.npmjs.com/package/@anil-labs/debounce-preact) ·
[Qwik](https://www.npmjs.com/package/@anil-labs/debounce-qwik) ·
[Lit](https://www.npmjs.com/package/@anil-labs/debounce-lit)

## Install

```bash
npm i @anil-labs/debounce-core
```

Or via CDN (IIFE global `Debounce`):

```html
<script src="https://unpkg.com/@anil-labs/debounce-core"></script>
<script>
  const { debounce, throttle } = Debounce
</script>
```

## Utilities

```ts
import {
  debounce,
  throttle,
  rafThrottle,
  idleDebounce,
  debounceByKey,
  debounceAsync,
} from '@anil-labs/debounce-core'
```

| Function | Runs… |
| --- | --- |
| `debounce(fn, wait, options?)` | after calls stop for `wait` ms |
| `throttle(fn, wait, options?)` | at most once per `wait` ms |
| `rafThrottle(fn)` | once per animation frame |
| `idleDebounce(fn, timeout = 1000)` | when the browser is idle (`requestIdleCallback`) |
| `debounceByKey(fn, wait, options?)` | one independent timer per key |
| `debounceAsync(fn, wait, options)` | promise-returning, with `AbortSignal` |

## Example

```ts
import { debounce } from '@anil-labs/debounce-core'

const save = debounce((draft: string) => api.save(draft), 500, {
  leading: false,
  trailing: true,
  maxWait: 2000, // never wait longer than 2s
})

save('hello')
save.pending() // → true
save.flush() //   run now, return the result
save.cancel() //  drop the pending call
```

## Options

- **`DebounceOptions`** - `leading` (default `false`), `trailing` (default `true`), `maxWait`, `signal`.
- **`ThrottleOptions`** - `leading` (default `true`), `trailing` (default `true`), `maxWait`, `signal`.
- **`DebounceByKeyOptions`** - the above plus `maxKeys` (LRU eviction, default `Infinity`).
- **`DebounceAsyncOptions`** - `abortInFlight` (default `true`), `passSignal` (default `false`), `signal`, `leading`, `trailing`.

Pass an `AbortSignal` to tie a function's lifetime to a scope - aborting cancels pending work
and disables further calls.

## Lifecycle

Every returned function is callable **and** carries:

- `.cancel()` - drop the pending invocation.
- `.flush()` - run the pending invocation now and return its result.
- `.pending()` - is an invocation scheduled?

(`debounceByKey` takes an optional `key` on each and adds `.size()`; `debounceAsync`'s call
returns a `Promise`.)

## Documentation

Full guides and the complete API reference: **<https://anilkumarthakur60.github.io/debounce/>**

## License

MIT © Er. Anil Kumar Thakur
