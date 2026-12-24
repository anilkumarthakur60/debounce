# @anil-labs/debounce-lit

**Lit reactive controllers for [`@anil-labs/debounce`](https://github.com/anilkumarthakur60/debounce)** - debounce & throttle that clean up on `hostDisconnected`.

[![npm](https://img.shields.io/npm/v/@anil-labs/debounce-lit?color=8b7dff&label=npm)](https://www.npmjs.com/package/@anil-labs/debounce-lit)

## Install

```bash
npm i @anil-labs/debounce-lit
```

## Quick start

```ts
import { LitElement, html } from 'lit'
import { customElement } from 'lit/decorators.js'
import { DebounceController } from '@anil-labs/debounce-lit'

@customElement('search-box')
class SearchBox extends LitElement {
  #search = new DebounceController(this, (q: string) => this.search(q), 300)

  render() {
    return html`
      <input @input=${(e: Event) => this.#search.fn((e.target as HTMLInputElement).value)} />
    `
  }

  private search(q: string) {
    /* … */
  }
}
```

## Controllers

`DebounceController`, `ThrottleController`, `RafThrottleController`, `IdleDebounceController`,
`DebounceAsyncController` and `DebounceByKeyController`.

Construct one with `new XController(host, callback, delay, options?)` (`RafThrottleController`
takes no delay; `IdleDebounceController` takes a `timeout`). Each exposes `.fn` - the
debounced/throttled function, complete with `.cancel()`, `.flush()` and `.pending()`. Cleanup
runs automatically when the host element disconnects.

## Documentation

**<https://anilkumarthakur60.github.io/debounce/frameworks/lit>**

## License

MIT © Er. Anil Kumar Thakur
