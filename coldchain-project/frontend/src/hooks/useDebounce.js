import { useEffect, useState } from 'react';

/**
 * Mengembalikan nilai yang baru diperbarui setelah `delay` ms tanpa perubahan.
 * @template T
 * @param {T} value
 * @param {number} [delay=400]
 * @returns {T}
 */
export function useDebounce(value, delay = 400) {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debounced;
}
