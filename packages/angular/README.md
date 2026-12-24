# @anil-labs/debounce-angular

**Angular helpers for [`@anil-labs/debounce`](https://github.com/anilkumarthakur60/debounce)** - signal-based debounce & throttle with `DestroyRef` cleanup.

[![npm](https://img.shields.io/npm/v/@anil-labs/debounce-angular?color=8b7dff&label=npm)](https://www.npmjs.com/package/@anil-labs/debounce-angular)

Requires Angular 16+ (signals).

## Install

```bash
npm i @anil-labs/debounce-angular
```

## Quick start

```ts
import { Component, signal } from '@angular/core'
import { debouncedSignal } from '@anil-labs/debounce-angular'

@Component({
  selector: 'app-search',
  standalone: true,
  template: `
    <input (input)="query.set($any($event.target).value)" />
    <p>Searching: {{ debounced() }}</p>
  `,
})
export class SearchComponent {
  readonly query = signal('')
  readonly debounced = debouncedSignal(this.query, 300)
}
```

## API

| Export | Description |
| --- | --- |
| `debouncedSignal(source, delay, options?)` | A `Signal` that trails `source`. |
| `throttledSignal(source, wait, options?)` | A throttled `Signal`. |
| `rafThrottledSignal(source)` | A `Signal` updated once per animation frame. |
| `useDebounce(fn, delay, options?)` | Debounced callback with `DestroyRef` cleanup. |
| `useThrottle(fn, wait, options?)` | Throttled callback. |
| `useRafThrottle(fn)` | Animation-frame throttled callback. |
| `useIdleDebounce(fn, timeout?)` | Runs when the browser is idle. |
| `useDebouncedAsync(fn, delay, options?)` | Debounced async callback with `AbortSignal`. |
| `useDebounceByKey(fn, delay, options?)` | One debounce timer per key. |

Called inside an injection context, the `use*` helpers register cleanup via `inject(DestroyRef)`
automatically; they also work outside one (you own `.cancel()` then).

## Documentation

**<https://anilkumarthakur60.github.io/debounce/frameworks/angular>**

## License

MIT © Er. Anil Kumar Thakur
