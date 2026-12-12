import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CheckCircle2, Info, X, XCircle } from 'lucide-react';
import { ToastContext } from './toastContext';

const DEFAULT_DURATION = 4000;

const VARIANTS = {
  success: {
    icon: CheckCircle2,
    className: 'border-emerald-200 bg-white',
    iconClassName: 'text-emerald-600',
    title: 'Berhasil',
  },
  error: {
    icon: XCircle,
    className: 'border-red-200 bg-white',
    iconClassName: 'text-red-600',
    title: 'Gagal',
  },
  info: {
    icon: Info,
    className: 'border-sky-200 bg-white',
    iconClassName: 'text-sky-600',
    title: 'Info',
  },
};

function ToastItem({ toast, onDismiss }) {
  const variant = VARIANTS[toast.type] || VARIANTS.info;
  const Icon = variant.icon;

  return (
    <div
      role={toast.type === 'error' ? 'alert' : 'status'}
      className={`toast-enter pointer-events-auto flex w-full items-start gap-3 rounded-lg border p-4 shadow-lg ${variant.className}`}
    >
      <Icon className={`mt-0.5 h-5 w-5 shrink-0 ${variant.iconClassName}`} aria-hidden="true" />
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-slate-900">{toast.title || variant.title}</p>
        <p className="mt-0.5 break-words text-sm text-slate-600">{toast.message}</p>
      </div>
      <button
        type="button"
        onClick={() => onDismiss(toast.id)}
        className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
        aria-label="Tutup notifikasi"
      >
        <X className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  );
}

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const timersRef = useRef(new Map());
  const idRef = useRef(0);

  const dismiss = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
    const timer = timersRef.current.get(id);
    if (timer) {
      clearTimeout(timer);
      timersRef.current.delete(id);
    }
  }, []);

  const showToast = useCallback(
    ({ type = 'info', message, title, duration = DEFAULT_DURATION }) => {
      idRef.current += 1;
      const id = idRef.current;
      // Batasi maksimal 5 toast sekaligus.
      setToasts((prev) => [...prev.slice(-4), { id, type, message, title }]);
      if (duration > 0) {
        timersRef.current.set(
          id,
          setTimeout(() => dismiss(id), duration)
        );
      }
      return id;
    },
    [dismiss]
  );

  // Bersihkan semua timer saat provider unmount.
  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      timers.forEach((timer) => clearTimeout(timer));
      timers.clear();
    };
  }, []);

  const value = useMemo(
    () => ({
      showToast,
      dismiss,
      success: (message, title) => showToast({ type: 'success', message, title }),
      error: (message, title) => showToast({ type: 'error', message, title, duration: 6000 }),
      info: (message, title) => showToast({ type: 'info', message, title }),
    }),
    [showToast, dismiss]
  );

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        aria-live="polite"
        className="pointer-events-none fixed inset-x-0 top-4 z-[60] flex flex-col items-center gap-2 px-4 sm:inset-x-auto sm:right-4 sm:w-96 sm:items-end"
      >
        {toasts.map((toast) => (
          <ToastItem key={toast.id} toast={toast} onDismiss={dismiss} />
        ))}
      </div>
    </ToastContext.Provider>
  );
}
