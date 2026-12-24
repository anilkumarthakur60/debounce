# API & Options

Everything in this reference lives in **`@anil-labs/debounce-core`** - the
zero-dependency engine every framework binding is built on. Import exactly what you
need:

```ts
import {
  debounce,
  throttle,
  rafThrottle,
  idleDebounce,
  debounceByKey,
  debounceAsync,
} from '@anil-labs/debounce-core'
```

Every function is strictly typed: the argument tuple `Args` and the `Return` type of
your callback flow through to the value you get back - no `any`, no casts.

## Functions

### `debounce`

Defers `fn` until `wait` milliseconds have elapsed since the most recent call.

```ts
function debounce<Args extends unknown[], Return = void>(
  fn: (...args: Args) => Return,
  wait: number,
  options?: DebounceOptions,
): DebouncedFunction<Args, Return>
```

| Parameter | Type | Description |
| --- | --- | --- |
| `fn` | `(...args: Args) => Return` | The function to debounce. |
| `wait` | `number` | Idle time in milliseconds before `fn` runs. |
| `options` | [`DebounceOptions`](#debounceoptions) | Leading/trailing edge, `maxWait`, `signal`. |

**Returns** a [`DebouncedFunction`](#debouncedfunction-throttledfunction).

### `throttle`

Runs `fn` at most once per `wait` milliseconds, on the leading and/or trailing edge.

```ts
function throttle<Args extends unknown[], Return = void>(
  fn: (...args: Args) => Return,
  wait: number,
  options?: ThrottleOptions,
): ThrottledFunction<Args, Return>
```

| Parameter | Type | Description |
| --- | --- | --- |
| `fn` | `(...args: Args) => Return` | The function to throttle. |
| `wait` | `number` | Minimum interval in milliseconds between invocations. |
| `options` | [`ThrottleOptions`](#throttleoptions) | Leading/trailing edge, `maxWait`, `signal`. |

**Returns** a [`ThrottledFunction`](#debouncedfunction-throttledfunction).

### `rafThrottle`

Coalesces calls to **one invocation per animation frame** via
`requestAnimationFrame`. Ideal for DOM writes and scroll/pointer handlers. When
`requestAnimationFrame` is unavailable it falls back to `setTimeout` (~16 ms). Takes
no `wait` argument.

```ts
function rafThrottle<Args extends unknown[], Return = void>(
  fn: (...args: Args) => Return,
): ThrottledFunction<Args, Return>
```

| Parameter | Type | Description |
| --- | --- | --- |
| `fn` | `(...args: Args) => Return` | The function to run once per frame. |

**Returns** a [`ThrottledFunction`](#debouncedfunction-throttledfunction).

### `idleDebounce`

Defers `fn` until the browser is idle via `requestIdleCallback`, giving up after
`timeout` milliseconds at the latest. Falls back to `setTimeout` where
`requestIdleCallback` is unavailable.

```ts
function idleDebounce<Args extends unknown[], Return = void>(
  fn: (...args: Args) => Return,
  timeout?: number, // default 1000
): DebouncedFunction<Args, Return>
```

| Parameter | Type | Description |
| --- | --- | --- |
| `fn` | `(...args: Args) => Return` | The function to defer to idle time. |
| `timeout` | `number` | Latest deadline in milliseconds. Default `1000`. |

**Returns** a [`DebouncedFunction`](#debouncedfunction-throttledfunction).

### `debounceByKey`

Maintains **one independent debounce timer per string key**. The wrapped function
receives the `key` as its first argument. An LRU policy evicts the
least-recently-used key once `maxKeys` is exceeded.

```ts
function debounceByKey<Args extends unknown[], Return = void>(
  fn: (key: string, ...args: Args) => Return,
  wait: number,
  options?: DebounceByKeyOptions,
): KeyedDebouncedFunction<Args, Return>
```

| Parameter | Type | Description |
| --- | --- | --- |
| `fn` | `(key: string, ...args: Args) => Return` | The keyed function to debounce. |
| `wait` | `number` | Idle time in milliseconds per key. |
| `options` | [`DebounceByKeyOptions`](#debouncebykeyoptions) | Debounce options plus `maxKeys`. |

**Returns** a [`KeyedDebouncedFunction`](#keyeddebouncedfunction).

### `debounceAsync`

Debounces a promise-returning function. Calling it returns a `Promise` that settles
with the result of the next actual invocation. A newer call can abort the previous
in-flight one, and the wrapped function can receive an `AbortSignal`.

```ts
function debounceAsync<Args extends unknown[], Return>(
  fn: (...args: Args) => Promise<Return>,
  wait: number,
  options?: DebounceAsyncOptions,
): DebouncedAsyncFunction<Args, Return>

// With `passSignal: true`, `fn` receives an AbortSignal as its LAST argument.
// The debounced call's own arguments do NOT include it.
function debounceAsync<Args extends unknown[], Return>(
  fn: (...args: [...Args, AbortSignal]) => Promise<Return>,
  wait: number,
  options: DebounceAsyncOptions & { passSignal: true },
): DebouncedAsyncFunction<Args, Return>
```

| Parameter | Type | Description |
| --- | --- | --- |
| `fn` | `(...args) => Promise<Return>` | The async function to debounce. |
| `wait` | `number` | Idle time in milliseconds before `fn` runs. |
| `options` | [`DebounceAsyncOptions`](#debounceasyncoptions) | In-flight abort, `passSignal`, edges, `signal`. |

**Returns** a [`DebouncedAsyncFunction`](#debouncedasyncfunction).

## Options

### `DebounceOptions`

Accepted by `debounce` (and extended by `DebounceByKeyOptions`).

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `leading` | `boolean` | `false` | Invoke on the leading edge of the timeout. |
| `trailing` | `boolean` | `true` | Invoke on the trailing edge of the timeout. |
| `maxWait` | `number` | - | Maximum time `fn` may be delayed before it is force-invoked. Turns the debounce into a throttle with a `wait`-ms cooldown. |
| `signal` | `AbortSignal` | - | Aborting it cancels pending work and permanently disables the function. See [Cancellation](#cancellation-with-abortsignal). |

### `ThrottleOptions`

Accepted by `throttle`.

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `leading` | `boolean` | `true` | Invoke on the leading edge of each interval. |
| `trailing` | `boolean` | `true` | Invoke on the trailing edge of each interval. |
| `maxWait` | `number` | `wait` | Lengthens the interval between calls when greater than `wait`. Smaller or non-finite values have no effect. |
| `signal` | `AbortSignal` | - | Aborting it cancels pending invocations and disables the throttle. |

### `DebounceByKeyOptions`

Extends [`DebounceOptions`](#debounceoptions) with one extra field. Accepted by
`debounceByKey`.

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `maxKeys` | `number` | `Infinity` | Maximum number of distinct keys retained at once. When exceeded, the **least-recently-used** key is evicted (its pending call flushed or cancelled), preventing unbounded growth. |

Plus all of [`DebounceOptions`](#debounceoptions): `leading`, `trailing`, `maxWait`, `signal`.

### `DebounceAsyncOptions`

Accepted by `debounceAsync`.

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `abortInFlight` | `boolean` | `true` | When a newer call arrives, abort the previous in-flight call's `AbortSignal`. |
| `passSignal` | `boolean` | `false` | Append an `AbortSignal` as the **last** argument to `fn` - use it to cancel `fetch`. The debounced call's own args do not include it. |
| `signal` | `AbortSignal` | - | External signal - aborting it rejects all pending and in-flight invocations. |
| `leading` | `boolean` | `false` | Invoke on the leading edge. |
| `trailing` | `boolean` | `true` | Invoke on the trailing edge. |

## Returned functions

### `DebouncedFunction` / `ThrottledFunction`

`debounce`, `throttle`, `rafThrottle` and `idleDebounce` all return this shape
(`ThrottledFunction` is an alias of `DebouncedFunction`). **The plain call returns
`void`** because the real invocation is deferred - obtain the value with `flush()`.

```ts
interface DebouncedFunction<Args extends unknown[], Return = void> {
  (...args: Args): void
  cancel(): void
  flush(): Return | undefined
  pending(): boolean
}
```

| Member | Signature | Description |
| --- | --- | --- |
| call | `(...args: Args) => void` | Schedule (or reschedule) a deferred invocation. Returns `void`. |
| `cancel` | `() => void` | Cancel any pending invocation without running it. |
| `flush` | `() => Return \| undefined` | Run any pending invocation immediately and return its result, or the last completed result if nothing is pending. |
| `pending` | `() => boolean` | `true` while an invocation is scheduled. |

### `KeyedDebouncedFunction`

Returned by `debounceByKey`. The call and every helper take an **optional key** so
you can act on one key or all of them. The plain call returns `void`.

```ts
interface KeyedDebouncedFunction<Args extends unknown[], Return = void> {
  (key: string, ...args: Args): void
  cancel(key?: string): void
  flush(key?: string): Return | undefined
  pending(key?: string): boolean
  size(): number
}
```

| Member | Signature | Description |
| --- | --- | --- |
| call | `(key: string, ...args: Args) => void` | Schedule a deferred invocation for `key`. Returns `void`. |
| `cancel` | `(key?: string) => void` | Cancel the pending call for `key`; **omit `key` to cancel all**. |
| `flush` | `(key?: string) => Return \| undefined` | Run `key`'s pending call now and return its result; omit `key` to flush all. |
| `pending` | `(key?: string) => boolean` | Whether `key` (or, omitted, any key) has a pending call. |
| `size` | `() => number` | Number of currently active per-key timers. |

### `DebouncedAsyncFunction`

Returned by `debounceAsync`. **The call returns a `Promise`** that resolves with the
next actual invocation's result (or rejects if cancelled/aborted).

```ts
interface DebouncedAsyncFunction<Args extends unknown[], Return> {
  (...args: Args): Promise<Return>
  cancel(reason?: unknown): void
  flush(): Promise<Return | undefined>
  pending(): boolean
}
```

| Member | Signature | Description |
| --- | --- | --- |
| call | `(...args: Args) => Promise<Return>` | Schedule and return a `Promise` for the next invocation. |
| `cancel` | `(reason?: unknown) => void` | Reject pending/in-flight work, optionally with `reason`. |
| `flush` | `() => Promise<Return \| undefined>` | Run any pending call immediately and await its result. |
| `pending` | `() => boolean` | `true` while a call is scheduled or in flight. |

## Cancellation with AbortSignal

Every options object accepts a standard `signal?: AbortSignal`. Pass one and
**aborting it cancels pending work _and_ permanently disables the function** - every
later call becomes a no-op. This is the idiomatic way to tie a debounced function's
lifetime to a `fetch`, a component scope or any other resource.

```ts
const controller = new AbortController()

const save = debounce((draft: string) => persist(draft), 500, {
  signal: controller.signal,
})

save('hello')
controller.abort() // drops the pending call; save() is now inert
save('world') // no-op
```

For `debounceAsync`, `passSignal: true` additionally hands the wrapped function an
`AbortSignal` as its last argument, and `abortInFlight: true` (the default) aborts
that signal when a newer call supersedes the in-flight one - perfect for cancelling a
stale `fetch`:

```ts
const search = debounceAsync(
  (q: string, signal: AbortSignal) => fetch(`/api?q=${q}`, { signal }),
  300,
  { passSignal: true }, // abortInFlight defaults to true
)

await search('an') // aborted when the next call arrives…
await search('anil') // …this one wins
```

## Framework bindings

Each framework binding re-exposes these functions through idiomatic wrappers - React
and Preact hooks, Vue composables, Svelte stores, Solid primitives, Angular signals,
Qwik composables and Lit controllers - and adds automatic cleanup on unmount. See:

- [Angular](/frameworks/angular) - signals + `DestroyRef` cleanup
- [Preact](/frameworks/preact) - `preact/hooks` port of the React adapter
- [Qwik](/frameworks/qwik) - resumable-safe composables
- [Lit](/frameworks/lit) - reactive controllers

All of them share the semantics documented above.
