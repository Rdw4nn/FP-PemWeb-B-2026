import { useContext } from 'react';
import { ToastContext } from '../context/toastContext';

/**
 * Mengakses toast global.
 * @returns {{ showToast: Function, success: (msg: string, title?: string) => number,
 *             error: (msg: string, title?: string) => number, info: (msg: string, title?: string) => number,
 *             dismiss: (id: number) => void }}
 */
export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast harus dipakai di dalam <ToastProvider>');
  }
  return ctx;
}
