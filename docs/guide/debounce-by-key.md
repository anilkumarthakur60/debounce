# debounceByKey

`debounceByKey` gives every string **key** its own independent debounce timer, all managed by one wrapper. Debouncing `'email'` never resets the timer for `'phone'`. Where a single [`debounce`](/guide/debounce) shares one timer across all calls, this is what you want when many things debounce in parallel: a multi-row table editor, per-field autosave on a large form, or per-user / per-resource rate-limiting. The first argument of every call is the key; the rest are forwarded to `fn`.

## Signature

```ts
function debounceByKey<Args extends unknown[], Return>(
  fn: (key: string, ...args: Args) => Return,
  wait: number,
  options?: DebounceByKeyOptions,
): KeyedDebouncedFunction<Args, Return>
```

## Example

```ts
import { debounceByKey } from '@anil-labs/debounce-core'

const save = debounceByKey(
  (fieldId: string, value: string) => api.save(fieldId, value),
  500,
)

save('email', 'a')
save('email', 'ab') // resets only the 'email' timer
save('phone', '555') // independent timer - runs on its own schedule

save.size() // → 2 active per-key timers
```

Cap the number of live keys to avoid unbounded growth on high-cardinality data.
When the limit is exceeded, the **least-recently-used** key is evicted - its
pending call is flushed (when `trailing`) or cancelled:

```ts
const track = debounceByKey(
  (userId: string, event: string) => api.track(userId, event),
  1000,
  { maxKeys: 500, leading: true }, // also accepts every DebounceOptions field
)
```

::: tip One key, or all keys
Every lifecycle helper takes an **optional** key. Pass a key to target one
timer; omit it to affect them all.
:::

## Options

`DebounceByKeyOptions` extends [`DebounceOptions`](/guide/debounce#options)
(`leading`, `trailing`, `maxWait`, `signal`) and adds one field:

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `maxKeys` | `number` | `Infinity` | Maximum distinct keys retained at once. Exceeding it evicts the least-recently-used key, whose pending call is flushed or cancelled. |

## Lifecycle

- `.cancel(key?)` - drop one key's pending call, or all of them.
- `.flush(key?)` - run one key's pending call now (returns its result), or flush all.
- `.pending(key?)` - whether a given key (or any key) has work scheduled.
- `.size()` - number of currently active per-key timers.

```ts
save.flush('email') // save just this field now
save.pending('phone') // → true if 'phone' is still scheduled
save.cancel() // drop every pending save
save.size() // → 0
```

Need a plain single-timer debounce, or a Promise back from each call? See
[`debounce`](/guide/debounce) and [`debounceAsync`](/guide/debounce-async).

## In your framework

Use the auto-cleaning bindings for [React](/frameworks/react),
[Vue](/frameworks/vue), [Svelte](/frameworks/svelte), [Solid](/frameworks/solid),
[Angular](/frameworks/angular), [Preact](/frameworks/preact),
[Qwik](/frameworks/qwik) and [Lit](/frameworks/lit) - or see the full
[API &amp; options reference](/reference/api).
