# @anil-labs/debounce

**Strictly-typed, framework-agnostic `debounce` & `throttle` utilities - with idiomatic bindings for every major framework.**

[![npm](https://img.shields.io/npm/v/@anil-labs/debounce-core?color=8b7dff&label=npm)](https://www.npmjs.com/package/@anil-labs/debounce-core)
[![CI](https://github.com/anilkumarthakur60/debounce/actions/workflows/ci.yml/badge.svg)](https://github.com/anilkumarthakur60/debounce/actions/workflows/ci.yml)
[![license](https://img.shields.io/badge/license-MIT-blue.svg)](./LICENSE)
[![types](https://img.shields.io/badge/types-included-blue.svg)](#)

Zero `any`. Zero runtime dependencies. Perfect type inference for every argument and return
value. One tiny core engine, eight framework bindings.

- 🎯 **Zero `any`** - your editor always knows what a debounced callback takes and returns.
- 🧰 **Six utilities** - `debounce`, `throttle`, `rafThrottle`, `idleDebounce`, `debounceByKey`, `debounceAsync`.
- 🧩 **Eight bindings** - React, Vue, Svelte, Solid, Angular, Preact, Qwik, Lit - plus the raw core.
- 🪶 **Zero dependencies** - a few kB; ships ESM, CJS and an IIFE global for CDN.
- 🛑 **`AbortSignal`-native** - cancel pending work; `debounceAsync` aborts superseded requests.
- 🧪 **Tested & tree-shakeable** - thorough Vitest suite; `sideEffects: false`.

📖 **[Documentation](https://anilkumarthakur60.github.io/debounce/)** · 🚀 **[Live demos](https://anil-labs-debounce.vercel.app)**

## Install

Install the binding for your framework - the core comes with it. For plain JS, install the core.

```bash
npm i @anil-labs/debounce-react     # or -vue / -svelte / -solid / -angular / -preact / -qwik / -lit
npm i @anil-labs/debounce-core      # vanilla / Node / CDN
```

## Quick start

```ts
import { debounce } from '@anil-labs/debounce-core'

const search = debounce((query: string) => fetch(`/api/search?q=${query}`), 300)

input.addEventListener('input', (e) => search(e.target.value))

search.pending() // → boolean
search.flush() //   run the pending call now, return its result
search.cancel() //  drop the pending call
```

## The six utilities

| Utility | Signature | Runs… |
| --- | --- | --- |
| `debounce` | `debounce(fn, wait, options?)` | after calls stop for `wait` ms |
| `throttle` | `throttle(fn, wait, options?)` | at most once per `wait` ms |
| `rafThrottle` | `rafThrottle(fn)` | once per animation frame |
| `idleDebounce` | `idleDebounce(fn, timeout?)` | when the browser is idle |
| `debounceByKey` | `debounceByKey(fn, wait, options?)` | independently per key |
| `debounceAsync` | `debounceAsync(fn, wait, options)` | promise-returning, with `AbortSignal` |

Every returned function carries `.cancel()`, `.flush()` and `.pending()`. See the
[API reference](https://anilkumarthakur60.github.io/debounce/reference/api).

## Framework bindings

Each binding wraps the same core with automatic cleanup when the component/scope is destroyed.

| Framework | Package | Highlights |
| --- | --- | --- |
| **React** | `@anil-labs/debounce-react` | `useDebounce`, `useDebouncedValue`, `useDebouncedState` |
| **Vue 3** | `@anil-labs/debounce-vue` | `useDebounce`, `refDebounced`, `watchDebounced` |
| **Svelte** | `@anil-labs/debounce-svelte` | `debounced`/`throttled` stores, `useDebounce` |
| **Solid** | `@anil-labs/debounce-solid` | `createDebounced`, `createDebouncedSignal` |
| **Angular** | `@anil-labs/debounce-angular` | `debouncedSignal`, `throttledSignal`, `DestroyRef` cleanup |
| **Preact** | `@anil-labs/debounce-preact` | `preact/hooks` port of the React API |
| **Qwik** | `@anil-labs/debounce-qwik` | `useDebounce$`, resumable-safe |
| **Lit** | `@anil-labs/debounce-lit` | `DebounceController`, `ThrottleController` |

```tsx
// React
import { useDebouncedValue } from '@anil-labs/debounce-react'
const debounced = useDebouncedValue(query, 300)
```

```ts
// Svelte
import { debounced } from '@anil-labs/debounce-svelte'
const q = debounced('', 300) // $q is the debounced value
```

See the [framework guides](https://anilkumarthakur60.github.io/debounce/frameworks/react) for each.

## Cancellable async search

```ts
import { debounceAsync } from '@anil-labs/debounce-core'

const search = debounceAsync(
  async (q: string, signal: AbortSignal) => (await fetch(`/api?q=${q}`, { signal })).json(),
  300,
  { passSignal: true, abortInFlight: true }, // abort the in-flight request when a newer one starts
)

await search('anil') // resolves with the next real invocation's result
```

## Monorepo layout

```
packages/   core + react/vue/svelte/solid/angular/preact/qwik/lit
examples/   one Vite feature-gallery per binding (the deployed demos)
docs/       VitePress documentation site
```

Built with pnpm workspaces, tsup (ESM + CJS + `.d.ts`), Vitest, ESLint (type-aware, zero `any`),
Prettier and Changesets. See [CONTRIBUTING.md](./CONTRIBUTING.md).

## License

[MIT](./LICENSE) © Er. Anil Kumar Thakur
