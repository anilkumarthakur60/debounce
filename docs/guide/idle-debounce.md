# idleDebounce

`idleDebounce` defers `fn` until the browser is **idle** — scheduled via `requestIdleCallback` so it runs in the gaps between rendering and input handling, or after `timeout` ms at the latest, whichever comes first. Use it for work that matters but isn't urgent and shouldn't compete with the user: flushing analytics, prefetching the next route, warming a cache, or a low-priority autosave. The `timeout` is a *deadline*, not a delay — idle work still runs promptly, but never later than the cap.

## Signature

```ts
function idleDebounce<Args extends unknown[], Return>(
  fn: (...args: Args) => Return,
  timeout?: number, // default 1000
): DebouncedFunction<Args, Return>
```

## Example

```ts
import { idleDebounce } from '@anil-labs/debounce-core'

const flushAnalytics = idleDebounce(() => {
  navigator.sendBeacon('/analytics', JSON.stringify(queue))
}, 2000)

// Call it freely as events accumulate; it runs when the main thread is free,
// or 2 s later at the latest.
document.addEventListener('click', flushAnalytics)
```

Prefetch a route the user is likely to visit, without stealing time from an
interaction that's still in progress:

```ts
const prefetch = idleDebounce((href: string) => {
  const link = document.createElement('link')
  link.rel = 'prefetch'
  link.href = href
  document.head.appendChild(link)
}, 3000)

card.addEventListener('mouseenter', () => prefetch(card.dataset.href!))
```

::: tip Idle time, with a guaranteed deadline
`requestIdleCallback` can wait indefinitely on a busy page. The `timeout`
(default `1000` ms) guarantees the work eventually runs. Where
`requestIdleCallback` is unavailable (Safari, Node) `idleDebounce` transparently
falls back to `setTimeout`.
:::

## Options

`idleDebounce` takes a single optional `timeout` argument — **no options object**.

| Argument | Type | Default | Description |
| --- | --- | --- | --- |
| `timeout` | `number` | `1000` | Maximum delay (ms) before `fn` is forced to run, even if the browser never reports idle. |

For time-based deferral with `leading` / `trailing` / `maxWait` / `signal`
control, use [`debounce`](/guide/debounce) instead.

## Lifecycle

- `.cancel()` — cancel the queued idle callback.
- `.flush()` — run the pending call now and return its result.
- `.pending()` — `true` while an idle callback is queued.

```ts
flushAnalytics.pending() // → true while queued
flushAnalytics.flush() // e.g. force a send on `beforeunload`
flushAnalytics.cancel() // drop the queued work
```

## In your framework

Use the auto-cleaning bindings for [React](/frameworks/react),
[Vue](/frameworks/vue), [Svelte](/frameworks/svelte), [Solid](/frameworks/solid),
[Angular](/frameworks/angular), [Preact](/frameworks/preact),
[Qwik](/frameworks/qwik) and [Lit](/frameworks/lit) — or see the full
[API &amp; options reference](/reference/api).
