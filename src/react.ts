import { useEffect, useMemo, useRef } from 'react';
import { debounce, DebouncedFunction } from './core';

export function useDebounce<Args extends unknown[]>(
    callback: (...args: Args) => void,
    delay: number
): DebouncedFunction<Args> {
    // Strongly type the ref to match the callback signature
    const callbackRef = useRef<(...args: Args) => void>(callback);

    useEffect(() => {
        callbackRef.current = callback;
    }, [callback]);

    const debounced = useMemo(
        () => debounce((...args: Args) => callbackRef.current(...args), delay),
        [delay]
    );

    useEffect(() => {
        return () => {
            debounced.cancel();
        };
    }, [debounced]);

    return debounced;
}
