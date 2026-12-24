# debounce

`debounce` delays invoking `fn` until `wait` milliseconds have passed with **no new calls**. It's the classic fix for events that fire faster than you can usefully respond to them: a burst of activity collapses into a single call once things settle. Reach for it whenever you only care about the *final* value after a pause - search-as-you-type, autosaving a draft, validating a field after the user stops typing, or recomputing layout once a window resize finishes.

## Signature

```ts
function debounce<Args extends unknown[], Return>(
  fn: (...args: Args) => Return,
  wait: number,
  options?: DebounceOptions,
): DebouncedFunction<Args, Return>
```

## Example

```ts
import { debounce } from '@anil-labs/debounce-core'

const search = debounce((query: string) => {
  fetch(`/api/search?q=${query}`)
}, 300)

input.addEventListener('input', (e) => {
  search((e.target as HTMLInputElement).value)
})
// Typing "hello" fires fetch once - 300 ms after the last keystroke, not five times.
```

Fire on the first call, again after the burst, and never let a continuous stream
starve the callback for more than two seconds:

```ts
const autosave = debounce((draft: string) => api.save(draft), 500, {
  leading: true, // save immediately on the first edit
  trailing: true, // and once more after typing stops
  maxWait: 2000, // but never wait longer than 2 s between saves
})
```

Tie the debounce to an `AbortSignal` so it stops when a component unmounts or a
request is cancelled. After abort, every later call becomes a no-op:

```ts
const controller = new AbortController()

const validate = debounce((value: string) => runValidation(value), 400, {
  signal: controller.signal,
})

controller.abort() // cancels the pending call and permanently disables `validate`
```

::: warning The call returns `void`
A debounced call *schedules* work - it does not return `fn`'s result. Read the
deferred result with [`.flush()`](#lifecycle), or use
[`debounceAsync`](/guide/debounce-async) when you need a Promise back.
:::

## Options

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `leading` | `boolean` | `false` | Invoke on the leading edge - fire immediately on the first call of a burst. |
| `trailing` | `boolean` | `true` | Invoke on the trailing edge - fire after `wait` ms of quiet. |
| `maxWait` | `number` | - | Force an invocation if calls keep coming for this many ms. Turns the debounce into a throttle with a `wait`-ms cooldown. |
| `signal` | `AbortSignal` | - | Aborting cancels the pending call and permanently disables the function. |

## Lifecycle

The returned function carries three helpers:

- `.cancel()` - drop the pending call without running it.
- `.flush()` - run the pending call now and return its result (or `undefined`).
- `.pending()` - `true` while a call is scheduled.

```ts
search('anil')
search.pending() // → true
search.flush() // run now instead of waiting
search.cancel() // drop it
```

Need one timer per row or field instead of one shared timer? See
[`debounceByKey`](/guide/debounce-by-key). Want to fire *during* a burst rather
than after it settles? Use [`throttle`](/guide/throttle).

## In your framework

Use the auto-cleaning bindings for [React](/frameworks/react),
[Vue](/frameworks/vue), [Svelte](/frameworks/svelte), [Solid](/frameworks/solid),
[Angular](/frameworks/angular), [Preact](/frameworks/preact),
[Qwik](/frameworks/qwik) and [Lit](/frameworks/lit) - or see the full
[API &amp; options reference](/reference/api).
