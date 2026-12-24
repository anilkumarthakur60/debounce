# throttle

`throttle` runs `fn` at most once per `wait` milliseconds, no matter how often you call it. Where [`debounce`](/guide/debounce) waits for a burst to **end**, throttle fires **during** the burst at a steady cadence - so the UI keeps updating while the user is still active. Reach for it on high-frequency streams where you want regular progress rather than only the final value: `scroll` and `mousemove` handlers, drag position updates, or rate-limiting saves to an API.

## Signature

```ts
function throttle<Args extends unknown[], Return>(
  fn: (...args: Args) => Return,
  wait: number,
  options?: ThrottleOptions,
): ThrottledFunction<Args, Return>
```

## Example

```ts
import { throttle } from '@anil-labs/debounce-core'

const onScroll = throttle(() => {
  updateScrollProgress(window.scrollY)
}, 100)

window.addEventListener('scroll', onScroll, { passive: true })
// updateScrollProgress runs at most 10×/second while scrolling.
```

By default throttle fires on both the **leading** edge (immediately) and the
**trailing** edge (once more at the end), so you get an instant first response
and a correct final value:

```ts
const save = throttle((doc: Doc) => api.save(doc), 1000, {
  leading: true, // save the first change right away (default)
  trailing: true, // and the last change after the interval (default)
})
```

### debounce vs. throttle

Call the wrapper continuously for one second with `wait: 200`:

| Utility | Fires |
| --- | --- |
| [`debounce`](/guide/debounce) | **once**, 200 ms after you stop |
| `throttle` | **every 200 ms** while you keep calling |

Use debounce to react to the *final* value; use throttle to *keep up* at a fixed rate.

## Options

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `leading` | `boolean` | `true` | Fire on the leading edge of each interval. |
| `trailing` | `boolean` | `true` | Fire on the trailing edge of each interval. |
| `maxWait` | `number` | `wait` | Cap that forces a call when calls stream continuously. Defaults to `wait` (standard throttle); set to `Infinity` to disable. |
| `signal` | `AbortSignal` | - | Aborting cancels pending work and disables the throttle. |

::: tip leading defaults to `true`
Unlike [`debounce`](/guide/debounce) - where `leading` is `false` - throttle
fires on the leading edge by default. Setting both `leading: false` and
`trailing: false` disables the function entirely.
:::

## Lifecycle

A throttled function has the same helpers as a debounced one:

- `.cancel()` - drop any trailing call still scheduled.
- `.flush()` - run the pending trailing call now and return its result.
- `.pending()` - `true` while a trailing call is scheduled.

```ts
onScroll.pending() // → true between intervals
onScroll.flush() // run the trailing call now
onScroll.cancel() // e.g. on component unmount
```

For frame-perfect DOM updates during scroll or drag, prefer
[`rafThrottle`](/guide/raf-throttle), which aligns to the browser's paint cycle
instead of a fixed millisecond interval.

## In your framework

Use the auto-cleaning bindings for [React](/frameworks/react),
[Vue](/frameworks/vue), [Svelte](/frameworks/svelte), [Solid](/frameworks/solid),
[Angular](/frameworks/angular), [Preact](/frameworks/preact),
[Qwik](/frameworks/qwik) and [Lit](/frameworks/lit) - or see the full
[API &amp; options reference](/reference/api).
