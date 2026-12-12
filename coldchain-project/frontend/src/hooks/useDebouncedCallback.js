import { useCallback, useEffect, useRef } from 'react';

/**
 * Membungkus callback agar baru dipanggil setelah `delay` ms tanpa pemanggilan baru.
 * Timer dibersihkan otomatis saat komponen unmount.
 * @param {(...args: any[]) => void} callback
 * @param {number} [delay=400]
 * @returns {{ run: (...args: any[]) => void, cancel: () => void }}
 */
export function useDebouncedCallback(callback, delay = 400) {
  const timerRef = useRef(null);
  const callbackRef = useRef(callback);

  useEffect(() => {
    callbackRef.current = callback;
  }, [callback]);

  const cancel = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const run = useCallback(
    (...args) => {
      cancel();
      timerRef.current = setTimeout(() => {
        timerRef.current = null;
        callbackRef.current(...args);
      }, delay);
    },
    [cancel, delay]
  );

  useEffect(() => cancel, [cancel]);

  return { run, cancel };
}
