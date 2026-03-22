# @debounce-kit/core

A strictly typed, framework-agnostic debounce and throttle library for TypeScript/JavaScript. Features zero `any` types, perfect type inference, and framework-specific hooks for React and Vue 3.

[![npm version](https://img.shields.io/npm/v/@debounce-kit/core)](https://www.npmjs.com/package/@debounce-kit/core)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0+-blue)](https://www.typescriptlang.org/)

## Features

✨ **Zero `any` types** — Uses generic tuple types for perfect type inference  
⚡ **Debounce** — Delay function execution until activity stops  
🚀 **Throttle** — Limit function execution frequency  
⚛️ **React Hooks** — `useDebounce` and `useThrottle` with automatic cleanup  
🖖 **Vue 3 Composables** — `useDebounce` and `useThrottle` for Vue  
📦 **Tree-shakeable** — Import only what you need  
🎯 **Full TypeScript Support** — Strict mode, perfect inference, `.d.ts` declarations  
🛠️ **Rich API** — cancel(), flush(), pending() methods  
⚙️ **Configurable** — Options for leading/trailing edge invocation and maxWait

## Installation

```bash
npm install @debounce-kit/core

# For React support
npm install @debounce-kit/core react

# For Vue 3 support
npm install @debounce-kit/core vue
```

## Quick Start

### Vanilla JavaScript/TypeScript

```typescript
import { debounce, throttle } from "@debounce-kit/core";

// Debounce - delay until activity stops
const handleSearch = debounce((query: string) => {
  console.log("Searching:", query);
}, 300);

// Throttle - limit execution frequency
const handleScroll = throttle(() => {
  console.log("Scroll event");
}, 100);

handleSearch("typescript"); // Executes after 300ms
handleScroll(); // Executes immediately, then throttled
```

### React

```typescript
import { useDebounce, useThrottle } from '@debounce-kit/core/react';

export function SearchComponent() {
  const handleSearch = useDebounce((query: string) => {
    fetchResults(query);
  }, 500);

  return (
    <input
      onChange={(e) => handleSearch(e.target.value)}
      placeholder="Search..."
    />
  );
}

export function ScrollComponent() {
  const handleScroll = useThrottle(() => {
    console.log('Scrolling at', window.scrollY);
  }, 100);

  return <div onScroll={handleScroll}>Content</div>;
}
```

### Vue 3

```typescript
import { useDebounce, useThrottle } from "@debounce-kit/core/vue";

export default {
  setup() {
    const handleSearch = useDebounce((query: string) => {
      fetchResults(query);
    }, 500);

    const handleScroll = useThrottle(() => {
      console.log("Scrolling at", window.scrollY);
    }, 100);

    return { handleSearch, handleScroll };
  },
};
```

## API Reference

### `debounce<Args>(func, wait, options?)`

Creates a debounced function that delays invocation until `wait` ms after the last call.

**Parameters:**

- `func` — Function to debounce `(...args: Args) => void`
- `wait` — Delay in milliseconds `number`
- `options` — Configuration object (optional)
  - `leading` — Invoke on leading edge (default: `false`)
  - `trailing` — Invoke on trailing edge (default: `true`)
  - `maxWait` — Maximum wait time before forced invocation

**Returns:** `DebouncedFunction<Args>`

- `(...args: Args) => void` — Call the debounced function
- `.cancel()` — Cancel pending invocation
- `.flush()` — Invoke immediately
- `.pending()` — Check if invocation is pending

```typescript
// Example with options
const handleResize = debounce(
  (width: number, height: number) => {
    console.log("Resized to", width, "x", height);
  },
  300,
  { leading: false, trailing: true, maxWait: 1000 },
);

handleResize(1920, 1080);
handleResize.pending(); // true
handleResize.flush(); // invokes immediately
handleResize.cancel(); // cancels pending
```

### `throttle<Args>(func, wait, options?)`

Limits function invocation to at most once per `wait` ms.

**Parameters:**

- `func` — Function to throttle `(...args: Args) => void`
- `wait` — Wait interval in milliseconds `number`
- `options` — Configuration object (optional)
  - `leading` — Invoke on leading edge (default: `true`)
  - `trailing` — Invoke on trailing edge (default: `true`)

**Returns:** `ThrottledFunction<Args>` (same interface as `DebouncedFunction`)

```typescript
// Example with scroll event
const handleScroll = throttle(
  () => {
    console.log("Scroll position:", window.scrollY);
  },
  100,
  { leading: true, trailing: false },
);

window.addEventListener("scroll", handleScroll);
handleScroll.cancel(); // cleanup
```

### React Hooks

#### `useDebounce<Args>(callback, delay, options?)`

React hook version with automatic cleanup.

```typescript
const handleSearch = useDebounce((query: string, page: number) => {
  // types are perfectly inferred
  fetchResults(query, page);
}, 500);

// Types are inferred here too
handleSearch("react", 1);
```

#### `useThrottle<Args>(callback, wait, options?)`

React hook for throttling with automatic cleanup.

```typescript
const handleScroll = useThrottle((event: Event) => {
  updateScrollInfo(event);
}, 100);

return <div onScroll={handleScroll}>Content</div>;
```

### Vue 3 Composables

#### `useDebounce<Args>(callback, delay, options?)`

Vue 3 composable for debouncing with automatic cleanup.

```typescript
const handleSearch = useDebounce((query: string) => {
  searchAPI.search(query);
}, 500);
```

#### `useThrottle<Args>(callback, wait, options?)`

Vue 3 composable for throttling with automatic cleanup.

```typescript
const handleScroll = useThrottle(() => {
  updateScrollPosition();
}, 100);
```

## Type Safety

All functions are fully typed with perfect argument inference:

```typescript
import { debounce } from "@debounce-kit/core";

// Types are inferred from callback signature
const fn = debounce((a: string, b: number, c: boolean) => {
  // ...
}, 300);

// ✅ Correct - types match
fn("hello", 42, true);

// ❌ Error - TypeScript catches it
fn("hello", "wrong", true); // Type error
```

## Use Cases

**Search Input** — Debounce API calls as user types  
**Window Resize** — Debounce layout recalculations  
**Scroll Events** — Throttle scroll listeners  
**API Calls** — Rate limit with maxWait  
**Mouse/Touch** — Throttle drag/move events

## Project Structure

```
@debounce-kit/core/
├── src/
│   ├── types/              # Shared type definitions
│   ├── core/               # Core functions (debounce, throttle)
│   └── integrations/       # Framework adapters (react, vue)
├── dist/                   # Compiled output
├── vite.config.ts
├── tsconfig.json
└── package.json
```

## Performance

- **Core library**: ~400 bytes gzipped
- **React integration**: ~18 KB gzipped
- **Vue integration**: ~22 KB gzipped

## Development

```bash
npm install
npm run typecheck
npm run build
npm run dev        # Watch mode
```

## License

MIT
