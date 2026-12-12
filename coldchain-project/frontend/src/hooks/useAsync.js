import { useCallback, useEffect, useState } from 'react';
import { isAbortError } from '../utils/format';

/**
 * Menjalankan fungsi async (fetch) setiap kali `asyncFn` berubah, dengan perlindungan race condition.
 *
 * - `asyncFn(signal)` WAJIB distabilkan dengan useCallback; identitasnya menjadi "kunci" permintaan.
 * - Respons dari permintaan lama diabaikan (AbortController + pengecekan signal).
 * - `loading`    : true saat kunci permintaan berubah (mis. filter berubah) dan belum ada hasilnya.
 * - `refreshing` : true saat `reload()` dipanggil untuk kunci yang sama (data lama tetap ditampilkan).
 *
 * @template T
 * @param {(signal: AbortSignal) => Promise<T>} asyncFn
 * @returns {{ data: T|undefined, error: Error|null, loading: boolean, refreshing: boolean, reload: () => void }}
 */
export function useAsync(asyncFn) {
  const [reloadToken, setReloadToken] = useState(0);
  const [result, setResult] = useState({
    fn: null,
    token: -1,
    data: undefined,
    error: null,
  });

  useEffect(() => {
    const controller = new AbortController();

    asyncFn(controller.signal).then(
      (data) => {
        if (controller.signal.aborted) return;
        setResult({ fn: asyncFn, token: reloadToken, data, error: null });
      },
      (error) => {
        if (controller.signal.aborted || isAbortError(error)) return;
        setResult((prev) => ({ fn: asyncFn, token: reloadToken, data: prev.data, error }));
      }
    );

    return () => controller.abort();
  }, [asyncFn, reloadToken]);

  const reload = useCallback(() => setReloadToken((t) => t + 1), []);

  const loading = result.fn !== asyncFn;
  const refreshing = !loading && result.token !== reloadToken;

  return {
    data: result.data,
    error: loading ? null : result.error,
    loading,
    refreshing,
    reload,
  };
}
