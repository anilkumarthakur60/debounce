# rafThrottle

`rafThrottle` coalesces every call within a single frame into **one** invocation, scheduled with `requestAnimationFrame` so `fn` runs exactly once per paint (~60 fps). Unlike [`throttle`](/guide/throttle), it takes **no `wait`** argument - the browser's frame clock sets the rate. This is the right tool for work that writes to the DOM or drives animation: scroll effects, parallax, drag repositioning, and any handler that mutates layout. Aligning to the paint cycle avoids the dropped frames and jank a fixed-millisecond throttle can cause.

## Signature

```ts
function rafThrottle<Args extends unknown[], Return>(
  fn: (...args: Args) => Return,
): ThrottledFunction<Args, Return>
```

## Example

```ts
import { rafThrottle } from '@anil-labs/debounce-core'

const onScroll = rafThrottle(() => {
  const y = window.scrollY
  header.style.transform = `translateY(${Math.min(y, 80)}px)`
})

window.addEventListener('scroll', onScroll, { passive: true })
```

The pattern pairs especially well with **reading layout first, then writing**:
gather your reads, then let the single per-frame callback do the writes so the
browser batches them into one paint.

```ts
const onDrag = rafThrottle((x: number, y: number) => {
  box.style.transform = `translate(${x}px, ${y}px)`
})

window.addEventListener('pointermove', (e) => onDrag(e.clientX, e.clientY))
// Dozens of pointermove events per frame collapse to one style write.
```

::: warning Needs a DOM / rAF
`rafThrottle` targets the browser. Where `requestAnimationFrame` is unavailable -
server-side rendering, Node, tests - it falls back to `setTimeout(fn, ~16ms)`,
which keeps it working but no longer synced to a real paint. Run frame-critical
code on the client.
:::

## Options

`rafThrottle` takes **no options** and **no `wait`** argument - the animation
frame *is* the interval. If you need a specific millisecond rate, `leading` /
`trailing` control, or `maxWait`, use [`throttle`](/guide/throttle) instead.

## Lifecycle

Same helpers as every other utility:

- `.cancel()` - cancel the frame callback queued for the next paint.
- `.flush()` - run the pending call now and return its result.
- `.pending()` - `true` while a frame is queued.

```ts
onScroll.pending() // → true between a call and the next frame
onScroll.flush() // run now instead of waiting for the frame
onScroll.cancel() // e.g. on component unmount
```

For a time-based rate (rather than one-per-frame) with leading/trailing edges,
reach for [`throttle`](/guide/throttle); to react only *after* activity stops,
use [`debounce`](/guide/debounce).

## In your framework

Use the auto-cleaning bindings for [React](/frameworks/react),
[Vue](/frameworks/vue), [Svelte](/frameworks/svelte), [Solid](/frameworks/solid),
[Angular](/frameworks/angular), [Preact](/frameworks/preact),
[Qwik](/frameworks/qwik) and [Lit](/frameworks/lit) - or see the full
[API &amp; options reference](/reference/api).
