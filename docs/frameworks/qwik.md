# Qwik

`@anil-labs/debounce-qwik` provides **resumable-safe** debounce & throttle
composables for Qwik. Because timers can't be serialized, each `use*$` composable
returns a `Signal` holding a `NoSerialize` function that is created **lazily on the
client** inside `useVisibleTask$` - so no timer ever runs during SSR. You call it
through the signal: `ref.value?.(...args)`.

Note the `$` suffix on the composable names - it marks them for the Qwik optimizer.
Requires **Qwik 1.5+**.

## Install

```bash
npm i @anil-labs/debounce-qwik
```

> Requires `@builder.io/qwik` **>=1.5** as a peer dependency.

## Quick start

```tsx
import { component$, useSignal } from '@builder.io/qwik'
import { useDebounce$ } from '@anil-labs/debounce-qwik'

export const Search = component$(() => {
  const q = useSignal('')
  const debounced = useDebounce$((v: string) => doSearch(v), 300)

  return (
    <input
      value={q.value}
      onInput$={(_, el) => {
        q.value = el.value
        debounced.value?.(el.value) // no-op until the visible task wires it up
      }}
    />
  )
})
```

Rendering a debounced value? `useDebouncedValue` takes a source `Signal` and returns
a debounced `Signal` that is **SSR-safe** - it mirrors the source synchronously on
the server, then debounces on the client:

```tsx
import { component$, useSignal } from '@builder.io/qwik'
import { useDebouncedValue } from '@anil-labs/debounce-qwik'

export const Preview = component$(() => {
  const text = useSignal('')
  const debounced = useDebouncedValue(text, 300)
  return <p>{debounced.value}</p>
})
```

## Available APIs

| Export | Returns | Description |
| --- | --- | --- |
| `useDebounce$(fn, delay, options?)` | `Signal<NoSerialize<Fn> \| undefined>` | Client-only [debounced](/guide/debounce) function. |
| `useThrottle$(fn, wait, options?)` | `Signal<NoSerialize<Fn> \| undefined>` | Client-only [throttled](/guide/throttle) function. |
| `useRafThrottle$(fn)` | `Signal<NoSerialize<Fn> \| undefined>` | One call per animation frame. |
| `useIdleDebounce$(fn, timeout?)` | `Signal<NoSerialize<Fn> \| undefined>` | Deferred until the browser is [idle](/guide/idle-debounce). |
| `useDebounceByKey$(fn, delay, options?)` | `Signal<NoSerialize<Fn> \| undefined>` | One [debounce timer per key](/guide/debounce-by-key). |
| `useDebouncedAsync$(fn, delay, options?)` | `Signal<NoSerialize<Fn> \| undefined>` | [Async](/guide/debounce-async) debounce with `AbortSignal`. |
| `useDebouncedValue(source, delay, options?)` | `Signal<T>` | SSR-safe debounced mirror of a source signal. |
| `useThrottledValue(source, wait)` | `Signal<T>` | SSR-safe mirror that changes at most once every `wait` ms. |
| `$` | - | Re-exported Qwik optimizer marker, for convenience. |

The wrapped function inside each `use*$` signal is the core function, so once it is
resolved on the client you can call `ref.value?.cancel()`, `.flush()` and
`.pending()` - see the [API reference](/reference/api).

Qwik loads callbacks on demand, so they always run asynchronously and `.flush()` returns
a Promise of the result. The `signal` option isn't available here: an `AbortSignal`
can't be serialized into the page, and pending work is cancelled automatically.

## Cleanup

Cleanup is **automatic**. Each composable's `useVisibleTask$` / `useTask$` registers
a `cleanup()` that cancels the underlying timer when the component tears down, so
nothing leaks across navigations.

## Learn more

- [What is @anil-labs/debounce?](/guide/introduction) and [Getting Started](/guide/getting-started)
- Utilities in depth: [`debounce`](/guide/debounce), [`throttle`](/guide/throttle), [`debounceAsync`](/guide/debounce-async)
- Full [API & options reference](/reference/api)
