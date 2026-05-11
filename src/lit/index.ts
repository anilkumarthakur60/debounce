import type { ReactiveController, ReactiveControllerHost } from 'lit';
import {
  debounce,
  throttle,
  rafThrottle,
  idleDebounce,
  debounceAsync,
  debounceByKey,
} from '../core/index';
import type {
  DebouncedFunction,
  DebounceOptions,
  ThrottledFunction,
  ThrottleOptions,
  DebouncedAsyncFunction,
  DebounceAsyncOptions,
  DebounceByKeyOptions,
  KeyedDebouncedFunction,
} from '../types/index';

/**
 * Lit `ReactiveController` that owns a debounced function. Cleanup runs on
 * `hostDisconnected` so the timer doesn't outlive its element.
 *
 * @example
 * ```ts
 * class SearchBox extends LitElement {
 *   private debouncedSearch = new DebounceController(this,
 *     (q: string) => this.search(q),
 *     300
 *   );
 *   render() {
 *     return html`<input @input=${(e: Event) =>
 *       this.debouncedSearch.fn((e.target as HTMLInputElement).value)} />`;
 *   }
 * }
 * ```
 */
export class DebounceController<
  Args extends unknown[],
  Return = void,
> implements ReactiveController {
  readonly fn: DebouncedFunction<Args, Return>;
  constructor(
    host: ReactiveControllerHost,
    callback: (...args: Args) => Return,
    delay: number,
    options?: DebounceOptions
  ) {
    this.fn = debounce(callback, delay, options);
    host.addController(this);
  }
  hostDisconnected(): void {
    this.fn.cancel();
  }
}

export class ThrottleController<
  Args extends unknown[],
  Return = void,
> implements ReactiveController {
  readonly fn: ThrottledFunction<Args, Return>;
  constructor(
    host: ReactiveControllerHost,
    callback: (...args: Args) => Return,
    wait: number,
    options?: ThrottleOptions
  ) {
    this.fn = throttle(callback, wait, options);
    host.addController(this);
  }
  hostDisconnected(): void {
    this.fn.cancel();
  }
}

export class RafThrottleController<
  Args extends unknown[],
  Return = void,
> implements ReactiveController {
  readonly fn: ThrottledFunction<Args, Return>;
  constructor(host: ReactiveControllerHost, callback: (...args: Args) => Return) {
    this.fn = rafThrottle(callback);
    host.addController(this);
  }
  hostDisconnected(): void {
    this.fn.cancel();
  }
}

export class IdleDebounceController<
  Args extends unknown[],
  Return = void,
> implements ReactiveController {
  readonly fn: DebouncedFunction<Args, Return>;
  constructor(host: ReactiveControllerHost, callback: (...args: Args) => Return, timeout = 1000) {
    this.fn = idleDebounce(callback, timeout);
    host.addController(this);
  }
  hostDisconnected(): void {
    this.fn.cancel();
  }
}

export class DebounceAsyncController<Args extends unknown[], Return> implements ReactiveController {
  readonly fn: DebouncedAsyncFunction<Args, Return>;
  constructor(
    host: ReactiveControllerHost,
    callback:
      | ((...args: Args) => Promise<Return>)
      | ((...args: [...Args, AbortSignal]) => Promise<Return>),
    delay: number,
    options?: DebounceAsyncOptions
  ) {
    this.fn = options?.passSignal
      ? debounceAsync<Args, Return>(
          callback as (...args: [...Args, AbortSignal]) => Promise<Return>,
          delay,
          { ...options, passSignal: true }
        )
      : debounceAsync<Args, Return>(callback as (...args: Args) => Promise<Return>, delay, {
          ...(options ?? {}),
          passSignal: false,
        });
    host.addController(this);
  }
  hostDisconnected(): void {
    this.fn.cancel();
  }
}

export class DebounceByKeyController<
  Args extends unknown[],
  Return = void,
> implements ReactiveController {
  readonly fn: KeyedDebouncedFunction<Args, Return>;
  constructor(
    host: ReactiveControllerHost,
    callback: (key: string, ...args: Args) => Return,
    delay: number,
    options?: DebounceByKeyOptions
  ) {
    this.fn = debounceByKey(callback, delay, options);
    host.addController(this);
  }
  hostDisconnected(): void {
    this.fn.cancel();
  }
}
