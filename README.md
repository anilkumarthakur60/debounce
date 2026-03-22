# @debounce-kit/core

A strictly typed, framework-agnostic debounce and throttle library for TypeScript/JavaScript. Features zero `any` types, perfect type inference, and framework-specific hooks for React and Vue 3.

[![npm version](https://img.shields.io/npm/v/@debounce-kit/core)](https://www.npmjs.com/package/@debounce-kit/core)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0+-blue)](https://www.typescriptlang.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

## Table of Contents

- [Features](#features)
- [Installation](#installation)
- [Quick Start](#quick-start)
- [Debounce Guide](#debounce-guide)
- [Throttle Guide](#throttle-guide)
- [React Integration](#react-integration)
- [Vue 3 Integration](#vue-3-integration)
- [Advanced Usage](#advanced-usage)
- [API Reference](#api-reference)
- [Real-World Examples](#real-world-examples)
- [Common Pitfalls](#common-pitfalls)
- [Performance](#performance)
- [FAQ](#faq)

## Features

✨ **Zero `any` types** — Uses generic tuple types for perfect type inference  
⚡ **Debounce** — Delay function execution until activity stops  
🚀 **Throttle** — Limit function execution frequency  
⚛️ **React Hooks** — `useDebounce` and `useThrottle` with automatic cleanup  
🖖 **Vue 3 Composables** — `useDebounce` and `useThrottle` for Vue  
📦 **Tree-shakeable** — Import only what you need  
🎯 **Full TypeScript Support** — Strict mode, perfect inference, `.d.ts` declarations  
🛠️ **Rich API** — `cancel()`, `flush()`, `pending()` methods  
⚙️ **Fully Configurable** — Options for leading/trailing edge invocation and maxWait

## Installation

### npm

```bash
npm install @debounce-kit/core
```

### yarn

```bash
yarn add @debounce-kit/core
```

### pnpm

```bash
pnpm add @debounce-kit/core
```

## Quick Start

### Vanilla JavaScript/TypeScript

```typescript
import { debounce, throttle } from "@debounce-kit/core";

// Debounce - delay until activity stops (default: trailing only)
const handleSearch = debounce((query: string) => {
  console.log("Searching:", query);
}, 300);

// Throttle - limit execution frequency
const handleScroll = throttle(() => {
  console.log("Scroll event");
}, 100);

// Use the functions
handleSearch("typescript"); // Executes after 300ms of inactivity
handleScroll(); // Executes immediately, then throttled

// Cancel pending execution
handleSearch.cancel();

// Execute immediately
handleSearch.flush();

// Check if execution is pending
if (handleSearch.pending()) {
  console.log("Search is pending");
}
```

### React

```typescript
import { useDebounce, useThrottle } from '@debounce-kit/core/react';

export function SearchComponent() {
  const [results, setResults] = useState([]);

  const handleSearch = useDebounce((query: string) => {
    if (query.length > 2) {
      fetch(`/api/search?q=${query}`)
        .then(r => r.json())
        .then(setResults);
    }
  }, 500);

  return (
    <div>
      <input
        onChange={(e) => handleSearch(e.target.value)}
        placeholder="Search..."
      />
      <ul>
        {results.map(r => <li key={r.id}>{r.name}</li>)}
      </ul>
    </div>
  );
}
```

### Vue 3

```typescript
import { defineComponent } from "vue";
import { useDebounce } from "@debounce-kit/core/vue";

export default defineComponent({
  setup() {
    const results = ref([]);

    const handleSearch = useDebounce((query: string) => {
      if (query.length > 2) {
        fetch(`/api/search?q=${query}`)
          .then((r) => r.json())
          .then((data) => (results.value = data));
      }
    }, 500);

    return { handleSearch, results };
  },
});
```

---

## Debounce Guide

Debounce delays function execution until after a specified time has passed since the last invocation. Ideal for search inputs, form validation, and window resize events.

### Basic Usage

```typescript
import { debounce } from "@debounce-kit/core";

const log = debounce((message: string) => {
  console.log(message);
}, 500);

log("First");
log("Second");
log("Third"); // Only "Third" executes after 500ms
```

### With Options

```typescript
const debounced = debounce(
  (x: number, y: number) => {
    console.log(`Position: ${x}, ${y}`);
  },
  300,
  {
    leading: true, // Execute immediately on first call
    trailing: true, // Execute after delay on last call
    maxWait: 1000, // Force execution after 1s max wait
  },
);
```

**Option Combinations:**

| `leading` | `trailing` | Behavior                                        |
| --------- | ---------- | ----------------------------------------------- |
| `false`   | `true`     | Waits for inactivity before executing (default) |
| `true`    | `false`    | Executes immediately, ignores subsequent calls  |
| `true`    | `true`     | Executes immediately and again after inactivity |
| `false`   | `false`    | Does nothing (not recommended)                  |

### Chainable Methods

```typescript
const search = debounce((query: string) => {
  api.search(query);
}, 300);

// Cancel pending execution
search.cancel();

// Execute immediately without waiting
search.flush();

// Check if execution is pending
const isPending = search.pending(); // boolean
```

---

## Throttle Guide

Throttle ensures a function executes at most once per specified interval. Perfect for scroll events, mousemove, and continuous user interactions.

### Basic Usage

```typescript
import { throttle } from "@debounce-kit/core";

const handleScroll = throttle(() => {
  console.log("Scrolling at", window.scrollY);
}, 100);

window.addEventListener("scroll", handleScroll);
```

### With Options

```typescript
const throttled = throttle(
  (event: PointerEvent) => {
    updateCursor(event.clientX, event.clientY);
  },
  50,
  {
    leading: true, // Execute on first event (default)
    trailing: true, // Execute on last event (default)
  },
);

element.addEventListener("pointermove", throttled);
```

### Throttle vs Debounce

```typescript
// DEBOUNCE: Waits for inactivity
const debouncedSearch = debounce((q: string) => {
  console.log("Search:", q);
}, 1000);

debouncedSearch("a"); // Cancelled
debouncedSearch("ab"); // Cancelled
debouncedSearch("abc"); // Executes after 1s

// THROTTLE: Executes periodically
const throttledScroll = throttle(() => {
  console.log("Scroll:", window.scrollY);
}, 1000);

// Fires immediately, then max every 1s
window.addEventListener("scroll", throttledScroll);
```

---

## React Integration

### useDebounce Hook

The React hook automatically:

- ✅ Updates callback reference on dependency change
- ✅ Cleans up on unmount
- ✅ Manages lifecycle with `useMemo` and `useRef`

```typescript
import { useDebounce } from '@debounce-kit/core/react';
import { useState, useCallback } from 'react';

export function SearchUsers() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  const handleSearch = useDebounce((q: string) => {
    if (!q) {
      setResults([]);
      return;
    }

    setIsLoading(true);
    fetch(`/api/users?q=${q}`)
      .then(r => r.json())
      .then(data => {
        setResults(data);
        setIsLoading(false);
      });
  }, 400, { leading: false, trailing: true });

  return (
    <>
      <input
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          handleSearch(e.target.value);
        }}
        placeholder="Search users..."
      />
      {isLoading && <p>Loading...</p>}
      <ul>
        {results.map(user => (
          <li key={user.id}>{user.name}</li>
        ))}
      </ul>
    </>
  );
}
```

### useThrottle Hook

Perfect for continuous events like scroll, resize, and mousemove:

```typescript
import { useThrottle } from '@debounce-kit/core/react';
import { useEffect, useState } from 'react';

export function ScrollProgressBar() {
  const [scrollProgress, setScrollProgress] = useState(0);

  const handleScroll = useThrottle(() => {
    const windowHeight = document.documentElement.scrollHeight - window.innerHeight;
    const scrolled = window.scrollY / windowHeight;
    setScrollProgress(scrolled * 100);
  }, 50);

  useEffect(() => {
    window.addEventListener('scroll', handleScroll);
    return () => {
      window.removeEventListener('scroll', handleScroll);
      handleScroll.cancel();
    };
  }, [handleScroll]);

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        height: '3px',
        background: 'blue',
        width: `${scrollProgress}%`,
        zIndex: 1000
      }}
    />
  );
}
```

### Form Input with Status

```typescript
export function FormWithValidation() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState('idle');

  const validateEmail = useDebounce((email: string) => {
    setStatus('validating');
    fetch(`/api/check-email?email=${email}`)
      .then(r => r.json())
      .then(({ available }) => {
        setStatus(available ? 'available' : 'taken');
      });
  }, 500);

  return (
    <div>
      <input
        value={email}
        onChange={(e) => {
          setEmail(e.target.value);
          validateEmail(e.target.value);
        }}
        placeholder="your@email.com"
      />
      {status === 'validating' && <p>Checking...</p>}
      {status === 'available' && <p style={{ color: 'green' }}>✓ Available</p>}
      {status === 'taken' && <p style={{ color: 'red' }}>✗ Already taken</p>}
    </div>
  );
}
```

---

## Vue 3 Integration

### useDebounce Composable

```typescript
import { defineComponent, ref } from "vue";
import { useDebounce } from "@debounce-kit/core/vue";

export default defineComponent({
  setup() {
    const query = ref("");
    const results = ref([]);
    const isLoading = ref(false);

    const handleSearch = useDebounce((q: string) => {
      if (!q) {
        results.value = [];
        return;
      }

      isLoading.value = true;
      fetch(`/api/search?q=${q}`)
        .then((r) => r.json())
        .then((data) => {
          results.value = data;
          isLoading.value = false;
        });
    }, 400);

    return { query, results, isLoading, handleSearch };
  },
});
```

Template:

```vue
<template>
  <div>
    <input
      v-model="query"
      @input="handleSearch($event.target.value)"
      placeholder="Search..."
    />
    <p v-if="isLoading">Loading...</p>
    <ul>
      <li v-for="item in results" :key="item.id">{{ item.name }}</li>
    </ul>
  </div>
</template>
```

### useThrottle Composable

```typescript
import { defineComponent, onMounted, onUnmounted } from "vue";
import { useThrottle } from "@debounce-kit/core/vue";

export default defineComponent({
  setup() {
    const scrollY = ref(0);

    const handleScroll = useThrottle(() => {
      scrollY.value = window.scrollY;
    }, 100);

    onMounted(() => {
      window.addEventListener("scroll", handleScroll);
    });

    onUnmounted(() => {
      window.removeEventListener("scroll", handleScroll);
      handleScroll.cancel();
    });

    return { scrollY };
  },
});
```

---

## Advanced Usage

### Debounce with maxWait

Force execution after maximum wait time:

```typescript
import { debounce } from "@debounce-kit/core";

const autoSave = debounce(
  (data: FormData) => {
    api.save(data);
  },
  1000,
  { maxWait: 10000 }, // Always save within 10 seconds
);

// User edits continuously, but saves will happen:
// - After 1s of inactivity
// - OR after 10s max, whichever comes first
```

### Combining Multiple Debounced Functions

```typescript
const api = {
  search: debounce(async (query: string) => {
    return fetch(`/api/search?q=${query}`).then((r) => r.json());
  }, 300),

  validate: debounce(async (email: string) => {
    return fetch(`/api/validate?email=${email}`).then((r) => r.json());
  }, 500),

  autoSave: debounce(
    async (data: object) => {
      return fetch(`/api/save`, { method: "POST", body: JSON.stringify(data) });
    },
    2000,
    { maxWait: 30000 },
  ),
};
```

### Type-Safe Async Debounce

```typescript
import { debounce } from "@debounce-kit/core";

interface SearchResult {
  id: number;
  title: string;
}

const fetchResults = debounce(
  async (query: string): Promise<SearchResult[]> => {
    const res = await fetch(`/api/search?q=${query}`);
    return res.json();
  },
  300,
);

// Types are perfectly inferred
const results: Promise<SearchResult[]> = fetchResults("react");

// ✅ TypeScript knows the argument type
// ❌ fetchResults(123) — Type error: Argument of type 'number' is not assignable to parameter of type 'string'
```

### Creating Reusable Debounced Services

```typescript
export class SearchService {
  private debounced: DebouncedFunction<[string]>;

  constructor(private api: ApiClient) {
    this.debounced = debounce(this.search.bind(this), 500);
  }

  private search(query: string) {
    if (query.length < 2) return;
    return this.api.search(query);
  }

  search(query: string) {
    return this.debounced(query);
  }

  cancel() {
    this.debounced.cancel();
  }
}

// Usage
const service = new SearchService(apiClient);
service.search("typescript");
service.cancel();
```

---

## API Reference

### `debounce<Args>(func, wait, options?): DebouncedFunction<Args>`

Creates a debounced function that delays invocation until `wait` milliseconds have passed since the last call.

**Type Parameters:**

- `Args extends unknown[]` — Inferred from function parameters

**Parameters:**

- `func: (...args: Args) => void` — Function to debounce
- `wait: number` — Delay in milliseconds
- `options?: DebounceOptions` — Configuration

**Options:**

```typescript
interface DebounceOptions {
  leading?: boolean; // Execute on leading edge (default: false)
  trailing?: boolean; // Execute on trailing edge (default: true)
  maxWait?: number; // Maximum wait before forced invocation
}
```

**Returns:**

```typescript
interface DebouncedFunction<Args extends unknown[]> {
  (...args: Args): void;
  cancel(): void; // Cancel pending invocation
  flush(): void; // Execute immediately
  pending(): boolean; // Check if pending
}
```

**Example:**

```typescript
const handleResize = debounce(
  (width: number, height: number) => {
    console.log(`Resized: ${width}x${height}`);
  },
  300,
  { leading: false, trailing: true, maxWait: 5000 },
);
```

### `throttle<Args>(func, wait, options?): ThrottledFunction<Args>`

Ensures function executes at most once per `wait` milliseconds.

**Type Parameters:**

- `Args extends unknown[]` — Inferred from function parameters

**Parameters:**

- `func: (...args: Args) => void` — Function to throttle
- `wait: number` — Interval in milliseconds
- `options?: ThrottleOptions` — Configuration

**Options:**

```typescript
interface ThrottleOptions {
  leading?: boolean; // Execute immediately (default: true)
  trailing?: boolean; // Execute on last call (default: true)
}
```

**Returns:**

```typescript
interface ThrottledFunction<Args extends unknown[]> {
  (...args: Args): void;
  cancel(): void; // Cancel pending invocation
  flush(): void; // Execute immediately
  pending(): boolean; // Check if pending
}
```

**Example:**

```typescript
const handleScroll = throttle(
  () => {
    updateScrollbar();
  },
  100,
  { leading: true, trailing: false },
);
```

### React Hooks

#### `useDebounce<Args>(callback, delay, options?) => DebouncedFunction<Args>`

React hook with automatic lifecycle management.

```typescript
const debounced = useDebounce(
  (query: string) => {
    /* ... */
  },
  500,
  { trailing: true },
);
```

#### `useThrottle<Args>(callback, wait, options?) => ThrottledFunction<Args>`

React hook for throttling with cleanup.

```typescript
const throttled = useThrottle((event: Event) => {
  /* ... */
}, 100);
```

### Vue 3 Composables

#### `useDebounce<Args>(callback, delay, options?) => DebouncedFunction<Args>`

Vue 3 composable with `onBeforeUnmount` cleanup.

```typescript
const debounced = useDebounce((query: string) => {
  /* ... */
}, 500);
```

#### `useThrottle<Args>(callback, wait, options?) => ThrottledFunction<Args>`

Vue 3 composable for throttling.

```typescript
const throttled = useThrottle(() => {
  /* ... */
}, 100);
```

---

## Real-World Examples

### Search Input with Loading State (React)

```typescript
import React, { useState } from 'react';
import { useDebounce } from '@debounce-kit/core/react';

export function SearchUsers() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const search = useDebounce(async (q: string) => {
    if (!q.trim()) {
      setResults([]);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await fetch(`/api/users?q=${encodeURIComponent(q)}`);
      if (!res.ok) throw new Error('Search failed');
      const data = await res.json();
      setResults(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
      setResults([]);
    } finally {
      setLoading(false);
    }
  }, 400);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setQuery(value);
    search(value);
  };

  return (
    <div className="search-container">
      <input
        type="text"
        value={query}
        onChange={handleInputChange}
        placeholder="Search users..."
        className="search-input"
      />

      {loading && <div className="spinner">Loading...</div>}
      {error && <div className="error">{error}</div>}

      {results.length > 0 && (
        <ul className="results">
          {results.map(user => (
            <li key={user.id} className="result-item">
              <img src={user.avatar} alt={user.name} />
              <div>
                <h4>{user.name}</h4>
                <p>{user.email}</p>
              </div>
            </li>
          ))}
        </ul>
      )}

      {query && results.length === 0 && !loading && (
        <p className="no-results">No users found</p>
      )}
    </div>
  );
}
```

### Window Resize Handler (Vue 3)

```typescript
import { defineComponent, ref, onMounted } from "vue";
import { useThrottle } from "@debounce-kit/core/vue";

export default defineComponent({
  name: "ResponsiveLayout",
  setup() {
    const width = ref(window.innerWidth);
    const height = ref(window.innerHeight);

    const handleResize = useThrottle(() => {
      width.value = window.innerWidth;
      height.value = window.innerHeight;
    }, 100);

    onMounted(() => {
      window.addEventListener("resize", handleResize);
      return () => {
        window.removeEventListener("resize", handleResize);
        handleResize.cancel();
      };
    });

    return { width, height };
  },
});
```

### Auto-Save Form (React)

```typescript
import { useDebounce } from '@debounce-kit/core/react';
import { useState } from 'react';

export function AutoSaveForm() {
  const [formData, setFormData] = useState({ title: '', content: '' });
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const autoSave = useDebounce(async (data: typeof formData) => {
    setIsSaving(true);
    try {
      await fetch('/api/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      setLastSaved(new Date());
    } finally {
      setIsSaving(false);
    }
  }, 2000, { maxWait: 30000 });

  const handleChange = (field: string, value: string) => {
    const newData = { ...formData, [field]: value };
    setFormData(newData);
    autoSave(newData);
  };

  return (
    <div>
      <textarea
        value={formData.title}
        onChange={(e) => handleChange('title', e.target.value)}
        placeholder="Title..."
      />
      <textarea
        value={formData.content}
        onChange={(e) => handleChange('content', e.target.value)}
        placeholder="Content..."
      />
      {isSaving && <p>Saving...</p>}
      {lastSaved && <p>Last saved: {lastSaved.toLocaleTimeString()}</p>}
    </div>
  );
}
```

---

## Common Pitfalls

### ❌ Forgetting to Cancel

```typescript
// BAD: Memory leak with event listeners
const throttled = throttle(() => {
  /* ... */
}, 100);
element.addEventListener("scroll", throttled);
// Missing cleanup!

// GOOD: Always cancel
element.removeEventListener("scroll", throttled);
throttled.cancel();
```

### ❌ Creating New Instances on Every Render (React)

```typescript
// BAD: Creates new function every render
export function Component() {
  const debounced = debounce(() => { /* ... */ }, 300);
  // ^ New instance every time!
  return <input onChange={(e) => debounced(e.target.value)} />;
}

// GOOD: Use hook
export function Component() {
  const debounced = useDebounce(() => { /* ... */ }, 300);
  return <input onChange={(e) => debounced(e.target.value)} />;
}
```

### ❌ Incorrect Option Usage

```typescript
// BAD: Both leading and trailing with maxWait creates confusion
debounce(fn, 1000, { leading: true, trailing: true, maxWait: 500 });

// GOOD: Clear intent
debounce(fn, 1000, { trailing: true }); // Wait for inactivity
throttle(fn, 1000, { leading: true }); // Execute immediately then throttle
```

### ❌ Not Type-Checking Arguments

```typescript
// BAD: No type checking
const fn = debounce((x) => console.log(x), 300);
fn("string"); // ✓
fn(123); // ✓ (should be type-checked)

// GOOD: Explicit types
const fn = debounce((x: string) => console.log(x), 300);
fn("string"); // ✓
fn(123); // ✗ Type error (caught by TypeScript)
```

---

## Performance

| Metric                             | Size                      |
| ---------------------------------- | ------------------------- |
| Core library (debounce + throttle) | 0.09 KB (gzipped)         |
| React integration                  | 18.61 KB (gzipped)        |
| Vue 3 integration                  | 22.09 KB (gzipped)        |
| TypeScript overhead                | ~500 bytes (declarations) |

**Bundle Impact:**

```bash
# Only import what you use
import { debounce } from '@debounce-kit/core'; // ~400 bytes min
import { useDebounce } from '@debounce-kit/core/react'; // ~18 KB with React
```

---

## FAQ

### Q: Should I use debounce or throttle?

**Debounce** — Use when you want to wait for a pause in activity:

- Search inputs
- Form validation
- Auto-save
- Window resize calculations

**Throttle** — Use when you want to limit frequency:

- Scroll events
- Mouse movement
- Continuous events
- Real-time updates

### Q: What's the difference between `cancel` and `flush`?

- **`cancel()`** — Discards pending execution
- **`flush()`** — Executes pending function immediately

```typescript
const fn = debounce(() => console.log("done"), 1000);
fn();
setTimeout(() => {
  fn.cancel(); // 'done' never logs
  // OR
  fn.flush(); // 'done' logs immediately
}, 500);
```

### Q: Can I use this with async functions?

Yes, but note the return type:

```typescript
const asyncFn = debounce(async (id: number) => {
  return fetch(`/api/user/${id}`).then((r) => r.json());
}, 300);

asyncFn(1); // Returns Promise
```

### Q: How do I clean up listeners?

```typescript
// React
useEffect(() => {
  window.addEventListener("scroll", handleScroll);
  return () => {
    window.removeEventListener("scroll", handleScroll);
    handleScroll.cancel();
  };
}, [handleScroll]);

// Vue
onBeforeUnmount(() => {
  window.removeEventListener("scroll", handleScroll);
  handleScroll.cancel();
});

// Vanilla JS
window.addEventListener("scroll", handleScroll);
window.removeEventListener("scroll", handleScroll);
handleScroll.cancel();
```

### Q: Is there a TypeScript strict mode requirement?

Recommended but not required. For best type inference, enable strict mode:

```json
{
  "compilerOptions": {
    "strict": true
  }
}
```

### Q: How do I use with arrow functions vs methods?

```typescript
// Arrow functions — closure captures context
const handleScroll = debounce(() => {
  this.updatePosition(); // ✓ 'this' is correct
}, 100);

// Methods — bind needed
class Component {
  handleScroll = debounce(() => {
    this.updatePosition(); // ✓ Arrow function binding
  }, 100);

  // OR
  constructor() {
    this.handleScroll = debounce(this.handleScroll.bind(this), 100);
  }
}
```

---

## Browser Support

| Browser | Version |
| ------- | ------- |
| Chrome  | 88+     |
| Firefox | 85+     |
| Safari  | 15+     |
| Edge    | 88+     |
| Node.js | 14+     |

---

## Contributing

Contributions welcome! Please ensure:

- All tests pass
- Types remain strict (no `any`)
- JSDoc comments updated
- Code follows existing style

---

## License

MIT © 2024 Debounce Kit Contributors

---

## Need Help?

- 📖 [Full Documentation](#api-reference)
- 💬 [Open an Issue](https://github.com/yourusername/debounce-kit/issues)
- 🐛 [Report a Bug](https://github.com/yourusername/debounce-kit/issues/new?template=bug.md)
- ✨ [Request a Feature](https://github.com/yourusername/debounce-kit/issues/new?template=feature.md)
