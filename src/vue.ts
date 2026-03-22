import { onBeforeUnmount } from 'vue';
import { debounce, DebouncedFunction } from './core';

export function useDebounce<Args extends unknown[]>(
    callback: (...args: Args) => void,
    delay: number
): DebouncedFunction<Args> {
    const debounced = debounce(callback, delay);

    onBeforeUnmount(() => {
        debounced.cancel();
    });

    return debounced;
}
