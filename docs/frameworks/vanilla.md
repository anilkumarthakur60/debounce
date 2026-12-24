# Vanilla / CDN

The zero-dependency core, `@anil-labs/debounce-core`, runs anywhere JavaScript does - no framework required. Use it as an ES module in a bundler, or drop in the IIFE global straight from a CDN. Every utility returns a fully-typed function that carries `.cancel()`, `.flush()` and `.pending()`, so you stay in full control of pending work.

## Install

```bash
npm i @anil-labs/debounce-core
```

## Quick start

Wrap any function with `debounce(fn, wait)`. The result defers `fn` until calls stop for `wait` milliseconds:

```ts
import { debounce } from '@anil-labs/debounce-core'

const search = debounce((query: string) => {
  fetch(`/api/search?q=${query}`)
}, 300)

input.addEventListener('input', (e) => {
  search((e.target as HTMLInputElement).value)
})
```

Type quickly and `fetch` fires **once**, 300 ms after the last keystroke - not on every character.

### From a CDN

No build step? Load the IIFE bundle and read the utilities off the global `Debounce` object:

```html
<script src="https://unpkg.com/@anil-labs/debounce-core"></script>
<script>
  const { debounce, throttle } = Debounce

  const onScroll = throttle(() => console.log(window.scrollY), 100)
  window.addEventListener('scroll', onScroll)
</script>
```

jsDelivr works identically - use `https://cdn.jsdelivr.net/npm/@anil-labs/debounce-core` as the `src`.

## Available APIs

All six utilities are named exports of the core package.

| Export | Description |
| --- | --- |
| `debounce(fn, wait, options?)` | Defer `fn` until calls stop for `wait` ms. Supports `leading`, `trailing`, `maxWait` and `signal`. |
| `throttle(fn, wait, options?)` | Run `fn` at most once per `wait` ms. Leading edge fires by default. |
| `rafThrottle(fn)` | Throttle `fn` to a single call per animation frame - ideal for scroll and resize. |
| `idleDebounce(fn, timeout = 1000)` | Run `fn` when the browser is idle (`requestIdleCallback`), or after `timeout` ms. |
| `debounceByKey(fn, wait, options?)` | Maintain an independent debounce per key; adds `.size()` for the live-key count. |
| `debounceAsync(fn, wait, options)` | Debounce an async `fn`; each call returns a `Promise` and superseded calls can abort. |

## Lifecycle helpers

Every returned function is fully typed and shares the same control surface:

```ts
search('anil') // schedule a call
search.pending() // → true while a call is queued
search.flush() // run the pending call immediately
search.cancel() // drop the pending call
```

`debounceByKey` additionally exposes `.size()`, and `debounceAsync`'s wrapped call resolves a `Promise` you can `await`.

## Cleanup

There is no component lifecycle here, so **cleanup is yours to manage**. Call `.cancel()` when a debounced function is no longer needed - for example when tearing down a widget or removing its event listener - to drop any queued call and clear its timer:

```ts
input.removeEventListener('input', onInput)
search.cancel()
```

Passing an `AbortSignal` via `options.signal` cancels the pending call automatically when the signal aborts, which is handy for tying cleanup to an existing controller.

## Learn more

- [`debounce`](/guide/debounce) - leading/trailing edges, `maxWait` and `AbortSignal`
- [`throttle`](/guide/throttle) - rate-limit a function to once per interval
- [`rafThrottle`](/guide/raf-throttle) - frame-aligned throttling for animations
- [`idleDebounce`](/guide/idle-debounce) - run work when the main thread is free
- [`debounceByKey`](/guide/debounce-by-key) - per-key debouncing
- [`debounceAsync`](/guide/debounce-async) - promise-aware debouncing with abort
- [API & options reference](/reference/api)
- [Live demos](https://anil-labs-debounce.vercel.app) · [Source on GitHub](https://github.com/anilkumarthakur60/debounce)
