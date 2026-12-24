# Solid

`@anil-labs/debounce-solid` provides the core utilities as Solid primitives. They follow Solid's signal conventions - accessors and setters - and register their teardown with `onCleanup`, so debounced work is cancelled automatically when the owning scope is disposed.

## Install

```bash
npm i @anil-labs/debounce-solid
```

Requires `solid-js ^1.7`.

## Quick start

`createDebouncedSignal` returns a `[accessor, setter]` pair where the **setter is debounced** - the accessor settles `delay` ms after the last write:

```tsx
import { createDebouncedSignal } from '@anil-labs/debounce-solid'

function Search() {
  const [q, setQ] = createDebouncedSignal('', 300)
  // q() settles 300 ms after the last setQ(...)

  return (
    <>
      <input onInput={(e) => setQ(e.currentTarget.value)} />
      <p>Searching: {q()}</p>
    </>
  )
}
```

### Debounce a value you already have

Already holding a signal? `createDebouncedValue` returns an accessor that trails an existing source:

```tsx
import { createSignal } from 'solid-js'
import { createDebouncedValue } from '@anil-labs/debounce-solid'

function Filter() {
  const [text, setText] = createSignal('')
  const debounced = createDebouncedValue(text, 300)
  // `debounced()` follows `text()` 300 ms later

  return <input value={text()} onInput={(e) => setText(e.currentTarget.value)} />
}
```

## Available APIs

| Export | Description |
| --- | --- |
| `createDebouncedSignal(initial, delay, options?)` | `[accessor, setter]` - the **setter** is debounced. |
| `createThrottledSignal(initial, wait, options?)` | `[accessor, setter]` - the setter is throttled. |
| `createDebouncedValue(source, delay, options?)` | Accessor that trails `source` by `delay` ms. |
| `createRafThrottledValue(source)` | Accessor updated at most once per animation frame. |
| `createDebounced(fn, wait, options?)` | Debounced callback with `.cancel/.flush/.pending`. |
| `createThrottled(fn, wait, options?)` | Throttled callback. |
| `createRafThrottled(fn)` | Callback throttled to one call per animation frame. |
| `createIdleDebounced(fn, timeout?)` | Run `fn` when the browser is idle. |
| `createDebouncedAsync(fn, wait, options)` | Debounced async callback; returns a `Promise`, supports `AbortSignal`. |
| `createDebounceByKey(fn, wait, options?)` | Independent debounce per key; adds `.size()`. |

## Cleanup

Cleanup is **automatic**. Each primitive registers with `onCleanup`, so pending calls are cancelled when the component or reactive owner is disposed - no manual teardown.

::: tip
Because teardown goes through `onCleanup`, these primitives also compose inside `createRoot` and custom owners, cancelling their work exactly when that owner is disposed.
:::

## Learn more

- [`debounce`](/guide/debounce) - leading/trailing edges, `maxWait` and `AbortSignal`
- [`throttle`](/guide/throttle) - rate-limit a function to once per interval
- [`rafThrottle`](/guide/raf-throttle) - frame-aligned throttling for animations
- [`idleDebounce`](/guide/idle-debounce) - run work when the main thread is free
- [`debounceByKey`](/guide/debounce-by-key) - per-key debouncing
- [`debounceAsync`](/guide/debounce-async) - promise-aware debouncing with abort
- [API & options reference](/reference/api)
- [Live demos](https://anil-labs-debounce.vercel.app) · [Source on GitHub](https://github.com/anilkumarthakur60/debounce)
