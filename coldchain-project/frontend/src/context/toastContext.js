import { createContext } from 'react';

/**
 * Context toast global. Nilai: { showToast, success, error, info, dismiss }.
 * Gunakan lewat hook `useToast()` dari src/hooks/useToast.js.
 */
export const ToastContext = createContext(null);
