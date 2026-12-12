import { useCallback, useEffect, useState } from 'react';
import { isAbortError } from '../utils/format';

/**
 * Smart polling: memanggil `asyncFn(signal)` segera, lalu setiap `intervalMs`.
 *
 * - Interval dibersihkan (clearInterval) dan request berjalan dibatalkan saat unmount
 *   atau saat `asyncFn` berubah.
 * - Tidak menumpuk request: tick dilewati bila request sebelumnya belum selesai,
 *   sehingga respons lama tidak bisa menimpa respons baru (tanpa race condition).
 * - Data terakhir yang berhasil TETAP disimpan ketika polling gagal (status offline).
 *
 * @template T
 * @param {(signal: AbortSignal) => Promise<T>} asyncFn distabilkan dengan useCallback
 * @param {number} intervalMs
 * @returns {{ data: T|undefined, error: Error|null, isInitialLoading: boolean,
 *             isOnline: boolean, lastSuccessAt: number|null, refresh: () => void }}
 */
export function usePolling(asyncFn, intervalMs) {
  const [refreshToken, setRefreshToken] = useState(0);
  const [state, setState] = useState({
    data: undefined,
    error: null,
    lastSuccessAt: null,
  });

  useEffect(() => {
    let cancelled = false;
    let controller = null;

    const tick = () => {
      // Lewati bila masih ada request yang berjalan.
      if (controller) return;

      const current = new AbortController();
      controller = current;

      asyncFn(current.signal)
        .then(
          (data) => {
            if (cancelled) return;
            setState({ data, error: null, lastSuccessAt: Date.now() });
          },
          (error) => {
            if (cancelled || isAbortError(error)) return;
            setState((prev) => ({ ...prev, error }));
          }
        )
        .finally(() => {
          if (controller === current) controller = null;
        });
    };

    tick();
    const intervalId = setInterval(tick, intervalMs);

    return () => {
      cancelled = true;
      clearInterval(intervalId);
      controller?.abort();
      controller = null;
    };
  }, [asyncFn, intervalMs, refreshToken]);

  const refresh = useCallback(() => setRefreshToken((t) => t + 1), []);

  return {
    data: state.data,
    error: state.error,
    isInitialLoading: state.data === undefined && state.error === null,
    isOnline: state.error === null,
    lastSuccessAt: state.lastSuccessAt,
    refresh,
  };
}
