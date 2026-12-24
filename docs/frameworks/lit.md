# Lit

`@anil-labs/debounce-lit` exposes the debounce & throttle core as **Lit reactive
controllers**. Construct a controller with your host element, and it registers
itself and tears down automatically on `hostDisconnected`. Each controller exposes
`.fn` - the debounced/throttled function, complete with `.cancel()`, `.flush()` and
`.pending()`.

Works with **Lit 2 and 3**.

## Install

```bash
npm i @anil-labs/debounce-lit
```

> Requires `lit` **>=2** as a peer dependency.

## Quick start

```ts
import { LitElement, html } from 'lit'
import { customElement } from 'lit/decorators.js'
import { DebounceController } from '@anil-labs/debounce-lit'

@customElement('search-box')
export class SearchBox extends LitElement {
  #search = new DebounceController(this, (q: string) => this.search(q), 300)

  render() {
    return html`
      <input
        @input=${(e: Event) => this.#search.fn((e.target as HTMLInputElement).value)}
        placeholder="Search…"
      />
    `
  }

  private search(q: string): void {
    /* … */
  }
}
```

The controller passes `this` as the host, so cleanup is wired up for you. Call the
debounced function through `.fn`, and reach for its lifecycle helpers when you need
them:

```ts
this.#search.fn.pending() // → true while a call is scheduled
this.#search.fn.flush() // run the pending call now
this.#search.fn.cancel() // drop the pending call
```

## Available APIs

| Controller | Constructor | `.fn` |
| --- | --- | --- |
| `DebounceController` | `(host, fn, delay, options?)` | [debounced](/guide/debounce) function |
| `ThrottleController` | `(host, fn, wait, options?)` | [throttled](/guide/throttle) function |
| `RafThrottleController` | `(host, fn)` | one call per animation frame |
| `IdleDebounceController` | `(host, fn, timeout?)` | [idle-deferred](/guide/idle-debounce) function |
| `DebounceByKeyController` | `(host, fn, delay, options?)` | [keyed](/guide/debounce-by-key) debouncer |
| `DebounceAsyncController` | `(host, fn, delay, options?)` | [async](/guide/debounce-async) debouncer |

`RafThrottleController` takes **no** delay; `IdleDebounceController` takes a
`timeout` instead of a delay. Every `.fn` carries `.cancel()`, `.flush()` and
`.pending()` - see the [API reference](/reference/api).

## Cleanup

Cleanup is **automatic**. Each controller implements `hostDisconnected()`, which
calls `.cancel()` on its underlying function when the host element leaves the DOM.
Re-connecting the element keeps working - you never dispose a controller by hand.

## Learn more

- [What is @anil-labs/debounce?](/guide/introduction) and [Getting Started](/guide/getting-started)
- Utilities in depth: [`debounce`](/guide/debounce), [`throttle`](/guide/throttle), [`debounceAsync`](/guide/debounce-async)
- Full [API & options reference](/reference/api)
- [Live demos](https://anil-labs-debounce.vercel.app)
