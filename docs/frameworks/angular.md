# Angular

`@anil-labs/debounce-angular` brings the debounce & throttle core to Angular as
**signals and cleanup-aware helpers**. The signal utilities - `debouncedSignal`,
`throttledSignal` and `rafThrottledSignal` - derive a read-only `Signal` from a
source signal, while the `use*` helpers wrap the core functions and register
teardown through `inject(DestroyRef)` when called in an injection context.

Built for **Angular 16+** (standalone components and signals). Calling a helper
outside an injection context is safe too - you simply own the returned `.cancel()`.

## Install

```bash
npm i @anil-labs/debounce-angular
```

> Requires `@angular/core` **>=16** as a peer dependency.

## Quick start

Derive a debounced signal from a source signal - the search-as-you-type pattern:

```ts
import { Component, signal } from '@angular/core'
import { debouncedSignal } from '@anil-labs/debounce-angular'

@Component({
  selector: 'app-search',
  standalone: true,
  template: `
    <input (input)="query.set($any($event.target).value)" placeholder="Search…" />
    <p>Searching for: {{ debounced() }}</p>
  `,
})
export class SearchComponent {
  readonly query = signal('')
  // Recomputes at most once per 300 ms after typing stops.
  readonly debounced = debouncedSignal(this.query, 300)
}
```

Prefer a callback? `useDebounce` wraps the core `debounce` and cleans up automatically:

```ts
import { Component } from '@angular/core'
import { useDebounce } from '@anil-labs/debounce-angular'

@Component({
  /* … */
})
export class EditorComponent {
  readonly save = useDebounce((draft: string) => this.persist(draft), 500)

  onInput(value: string): void {
    this.save(value) // schedule; also carries .cancel() / .flush() / .pending()
  }

  private persist(draft: string): void {
    /* … */
  }
}
```

## Available APIs

| Export | Kind | Description |
| --- | --- | --- |
| `debouncedSignal(source, delay, options?)` | Signal | Read-only `Signal<T>` mirroring `source`, [debounced](/guide/debounce). |
| `throttledSignal(source, wait, options?)` | Signal | Read-only `Signal<T>` mirroring `source`, [throttled](/guide/throttle). |
| `rafThrottledSignal(source)` | Signal | Read-only `Signal<T>` updated once per animation frame. |
| `useDebounce(fn, wait, options?)` | Helper | Wraps [`debounce`](/guide/debounce). |
| `useThrottle(fn, wait, options?)` | Helper | Wraps [`throttle`](/guide/throttle). |
| `useRafThrottle(fn)` | Helper | Wraps [`rafThrottle`](/guide/raf-throttle). |
| `useIdleDebounce(fn, timeout?)` | Helper | Wraps [`idleDebounce`](/guide/idle-debounce). |
| `useDebounceByKey(fn, wait, options?)` | Helper | Wraps [`debounceByKey`](/guide/debounce-by-key). |
| `useDebouncedAsync(fn, wait, options?)` | Helper | Wraps [`debounceAsync`](/guide/debounce-async). |

Every `use*` helper returns the same object the core does, so `.cancel()`,
`.flush()` and `.pending()` are available - see the [API reference](/reference/api).

## Cleanup

Cleanup is **automatic**. The signal helpers and every `use*` helper register
teardown via `inject(DestroyRef)`, so pending timers are cancelled when the host
component or directive is destroyed. There is nothing to unsubscribe by hand.

## Learn more

- [What is @anil-labs/debounce?](/guide/introduction) and [Getting Started](/guide/getting-started)
- Utilities in depth: [`debounce`](/guide/debounce), [`throttle`](/guide/throttle), [`debounceAsync`](/guide/debounce-async)
- Full [API & options reference](/reference/api)
- [Live demos](https://anil-labs-debounce.vercel.app)
