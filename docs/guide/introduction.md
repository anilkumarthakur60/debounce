# What is @anil-labs/debounce?

`@anil-labs/debounce` is a small family of **strictly-typed, framework-agnostic** timing
utilities for taming rapid-fire events - keystrokes, scrolls, pointer moves, resizes and
network requests. A dependency-free core engine does the work; thin, idiomatic bindings
adapt it to whichever framework you use.

## The problem

Some events fire far more often than you can usefully respond to them. A search box that
queries your API on every keystroke sends a dozen requests for one word. A scroll handler
that lays out the page on every pixel janks. The fix is almost always the same shape:
**run less often** - after activity settles (_debounce_), at a fixed rate (_throttle_), or
in step with the browser (_animation frame_, _idle time_).

## Six utilities, one engine

| Utility | What it does |
| --- | --- |
| [`debounce`](/guide/debounce) | Run after calls stop for `wait` ms - the search-as-you-type pattern. |
| [`throttle`](/guide/throttle) | Run at most once per `wait` ms, leading and/or trailing edge. |
| [`rafThrottle`](/guide/raf-throttle) | Coalesce to one call per animation frame - ideal for DOM writes. |
| [`idleDebounce`](/guide/idle-debounce) | Defer until the browser is idle (`requestIdleCallback`). |
| [`debounceByKey`](/guide/debounce-by-key) | One independent debounce timer per key. |
| [`debounceAsync`](/guide/debounce-async) | Debounce a promise-returning function with `AbortSignal` cancellation. |

Every returned function also carries [`.cancel()`, `.flush()` and `.pending()`](/reference/api)
for full lifecycle control.

## One core, eight bindings

```
@anil-labs/debounce-core   ← the engine (zero dependencies, zero `any`)
        │
        ├── -react     hooks       (useDebounce, useDebouncedValue, …)
        ├── -vue       composables (useDebounce, refDebounced, …)
        ├── -svelte    stores      (debounced, throttled, useDebounce, …)
        ├── -solid     primitives  (createDebounced, createDebouncedSignal, …)
        ├── -angular   signals     (debouncedSignal, DestroyRef cleanup, …)
        ├── -preact    hooks       (preact/hooks port of the React adapter)
        ├── -qwik      composables (useDebounce$, resumable-safe)
        └── -lit       controllers (DebounceController, ThrottleController, …)
```

Use the core directly in plain JavaScript, or install a binding for hooks/composables/stores
that clean up automatically when your component unmounts.

## Design principles

- **Zero `any`.** Argument and return types flow through perfectly - your editor always
  knows what a debounced callback takes and returns.
- **Zero dependencies.** The core is a few kilobytes and pulls in nothing. It ships ESM, CJS
  and an IIFE global for CDN use.
- **`AbortSignal`-native.** Tie a debounced function's lifetime to a signal; `debounceAsync`
  aborts the in-flight request when a newer call supersedes it.
- **Lifecycle helpers everywhere.** `.cancel()`, `.flush()` and `.pending()` on every utility.
- **Tree-shakeable.** `sideEffects: false` - you ship only what you import.

Ready? Head to [Getting Started](/guide/getting-started).
