/**
 * Options for configuring debounce behavior
 */
export interface DebounceOptions {
    /**
     * If true, invoke on the leading edge of the timeout
     * @default false
     */
    leading?: boolean;

    /**
     * If true, invoke on the trailing edge of the timeout
     * @default true
     */
    trailing?: boolean;

    /**
     * Maximum time the function can be delayed before forced invocation
     * @default undefined (no maximum wait)
     */
    maxWait?: number;
}

/**
 * A debounced function with lifecycle management
 */
export interface DebouncedFunction<Args extends unknown[]> {
    /**
     * Call the debounced function with arguments
     */
    (...args: Args): void;

    /**
     * Cancel any pending invocation
     */
    cancel: () => void;

    /**
     * Flush pending invocation immediately
     */
    flush: () => void;

    /**
     * Check if an invocation is pending
     */
    pending: () => boolean;
}

/**
 * Options for configuring throttle behavior
 */
export interface ThrottleOptions {
    /**
     * If true, invoke on the leading edge
     * @default true
     */
    leading?: boolean;

    /**
     * If true, invoke on the trailing edge
     * @default true
     */
    trailing?: boolean;
}

/**
 * A throttled function with lifecycle management
 */
export interface ThrottledFunction<Args extends unknown[]>
    extends DebouncedFunction<Args> { }
