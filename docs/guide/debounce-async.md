# debounceAsync

`debounceAsync` debounces a **promise-returning** function and hands you a Promise back. Each call returns a Promise that resolves with the result of the *next actual invocation* - so `await`-ing a debounced call gives you the latest data, and every caller from the same window shares that one result. It's built for async work driven by rapid input: typeahead and autocomplete, live search, and remote validation. With `passSignal` it wires an `AbortSignal` straight into `fetch`, and by default it aborts the previous in-flight request when a newer call supersedes it.

## Signature

```ts
function debounceAsync<Args extends unknown[], Return>(
  fn: (...args: Args) => Promise<Return>,
  wait: number,
  options: DebounceAsyncOptions,
): DebouncedAsyncFunction<Args, Return>
```

With `passSignal: true`, `fn` receives an `AbortSignal` as its **last** parameter.
The debounced call's own arguments do *not* include the signal.

## Example

```ts
import { debounceAsync } from '@anil-labs/debounce-core'

const search = debounceAsync(
  async (query: string, signal: AbortSignal) => {
    const res = await fetch(`/api/search?q=${query}`, { signal })
    return res.json()
  },
  300,
  { passSignal: true, abortInFlight: true },
)

input.addEventListener('input', async (e) => {
  const results = await search((e.target as HTMLInputElement).value)
  render(results) // only the latest query's results resolve here
})
```

- **`passSignal: true`** appends an `AbortSignal` to `fn`'s arguments - pass it
  to `fetch` so a cancelled request actually stops on the network.
- **`abortInFlight: true`** (the default) aborts the previous request the moment
  a newer keystroke starts a new cycle, so stale responses never land.

::: tip The Promise resolves with the *next* real invocation
Calling the wrapper doesn't run `fn` immediately - it schedules it. The Promise
you get back resolves once the debounced invocation actually runs, with that
result fanned out to every caller from the same window. Superseded or cancelled
calls reject.
:::

## Options

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `abortInFlight` | `boolean` | `true` | Abort the previous in-flight call (via its signal) when a newer call supersedes it. |
| `passSignal` | `boolean` | `false` | Append an `AbortSignal` as `fn`'s last argument - use it for `fetch`. |
| `signal` | `AbortSignal` | - | External signal; aborting it rejects all pending and in-flight calls. |
| `leading` | `boolean` | `false` | Invoke on the leading edge. With `trailing: false`, calls within the window share its result. |
| `trailing` | `boolean` | `true` | Invoke on the trailing edge. |

## Lifecycle

The async wrapper's helpers are Promise-aware:

- `.cancel(reason?)` - reject the pending/in-flight call with an optional reason. The
  function stays usable; abort the external `signal` to disable it for good.
- `.flush()` - run the pending call now; returns `Promise<Return | undefined>`.
- `.pending()` - `true` while a call is scheduled or in flight.

```ts
await search.flush() // resolve immediately instead of waiting
search.pending() // → true while scheduled or awaiting fetch
search.cancel() // reject the pending Promise
```

For synchronous callbacks use [`debounce`](/guide/debounce); for one independent
timer per key use [`debounceByKey`](/guide/debounce-by-key).

## In your framework

Use the auto-cleaning bindings for [React](/frameworks/react),
[Vue](/frameworks/vue), [Svelte](/frameworks/svelte), [Solid](/frameworks/solid),
[Angular](/frameworks/angular), [Preact](/frameworks/preact),
[Qwik](/frameworks/qwik) and [Lit](/frameworks/lit) - or see the full
[API &amp; options reference](/reference/api).
