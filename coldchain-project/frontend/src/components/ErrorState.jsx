import { AlertTriangle, RotateCw } from 'lucide-react';
import Button from './Button';

/**
 * Tampilan saat pemuatan data gagal, dengan tombol coba lagi.
 * @param {{ title?: string, message?: string, onRetry?: () => void }} props
 */
export default function ErrorState({ title = 'Gagal memuat data', message, onRetry }) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center justify-center rounded-xl border border-red-200 bg-red-50 px-6 py-10 text-center"
    >
      <div className="rounded-full bg-red-100 p-3">
        <AlertTriangle className="h-6 w-6 text-red-600" aria-hidden="true" />
      </div>
      <h3 className="mt-3 text-sm font-semibold text-red-900">{title}</h3>
      {message && <p className="mt-1 max-w-md text-sm text-red-700">{message}</p>}
      {onRetry && (
        <Button variant="secondary" className="mt-4" onClick={onRetry} icon={RotateCw}>
          Coba lagi
        </Button>
      )}
    </div>
  );
}
