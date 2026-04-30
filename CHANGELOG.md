# Changelog

All notable changes to `@debounce-kit/core` will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.1.0]

### Added

- **Framework adapters for Svelte, SolidJS, Angular, and Preact** — in
  addition to the existing React and Vue 3 entries.
  - `@debounce-kit/core/svelte` — `useDebounce` / `useThrottle`,
    `debounced` / `throttled` writable stores, `rafThrottled`.
    Cleanup wired to `onDestroy`.
  - `@debounce-kit/core/solid` — `createDebounced` /
    `createThrottled`, `createDebouncedSignal`,
    `createRafThrottledValue`. Cleanup wired to `onCleanup`.
  - `@debounce-kit/core/angular` — `useDebounce` / `useThrottle`,
    `debouncedSignal` / `throttledSignal`. Cleanup wired to
    `DestroyRef`.
  - `@debounce-kit/core/preact` — full mirror of the React adapter
    using `preact/hooks`.
- **`rafThrottle(fn)`** — `requestAnimationFrame`-based throttle. Aligns
  invocation to the browser's paint cycle; ideal for `scroll`, `resize`,
  `mousemove`, and pointer handlers.
- **`debounceAsync(fn, wait, options)`** — async-aware debounce. Returns a
  Promise that resolves with the latest invocation's result. Supports
  `AbortSignal` propagation via `passSignal: true` and aborts in-flight
  invocations on new debounce cycles.
- **`idleDebounce(fn, timeout)`** — defers invocation until the browser is
  idle (`requestIdleCallback` with `setTimeout` fallback).
- **`debounceByKey(fn, wait)`** — keyed-debounce factory. Each unique key
  gets an independent debounced function — useful for forms with many
  inputs or per-resource throttling.
- **`AbortSignal` option** on `debounce` and `throttle` — pass
  `{ signal }` to wire cancellation to an external lifetime.
- **`maxWait` option** on `throttle`.
- **React hooks**:
  - `useDebouncedValue(value, delay)` — debounce a state value.
  - `useDebouncedState(initial, delay)` — like `useState` but with both
    live and debounced copies.
  - `useDebouncedCallback` — alias for `useDebounce`.
  - `useRafThrottledValue(value)` — RAF-throttled value updates.
- **Vue composables**:
  - `refDebounced(source, delay)` — debounce a `ref`.
  - `watchDebounced(source, cb, delay)` — debounced `watch`.
  - `refRafThrottled(source)` — RAF-throttled ref.
- **CommonJS dual build** — package now ships ESM + CJS with proper
  `exports` map. Works with Jest, older Node, and CJS-only bundlers.
- **Test suite** with `vitest` (42 tests, all green).

### Fixed

- **Timer leak in `debounce` with `maxWait`** — when the maxWait timer
  fired the trailing edge, the regular wait timer was orphaned and could
  fire later, causing a duplicate invocation. Both timers are now cleared
  whenever either fires.
- **Throttle init drift** — `throttle` previously captured `Date.now()` at
  construction time, so a throttled function created long before its first
  call could fire immediately instead of waiting `wait` ms.
- Removed an unnecessary type cast in `debounce`.

### Changed

- `package.json` `engines.node` set to `>=16`.
- `DebouncedFunction.flush()` now correctly clears both timers before
  invoking.

## [1.0.0]

Initial release.
