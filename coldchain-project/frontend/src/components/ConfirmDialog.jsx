import { AlertTriangle } from 'lucide-react';
import Modal from './Modal';
import Button from './Button';

/**
 * Dialog konfirmasi (pengganti window.confirm).
 * @param {{ open: boolean, title: string, message: React.ReactNode, confirmLabel?: string,
 *           cancelLabel?: string, variant?: 'danger'|'primary', loading?: boolean,
 *           onConfirm: () => void, onCancel: () => void }} props
 */
export default function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = 'Ya, lanjutkan',
  cancelLabel = 'Batal',
  variant = 'danger',
  loading = false,
  onConfirm,
  onCancel,
}) {
  return (
    <Modal
      open={open}
      onClose={onCancel}
      title={title}
      size="sm"
      closeDisabled={loading}
      footer={
        <>
          <Button variant="secondary" onClick={onCancel} disabled={loading}>
            {cancelLabel}
          </Button>
          <Button variant={variant} onClick={onConfirm} loading={loading}>
            {confirmLabel}
          </Button>
        </>
      }
    >
      <div className="flex gap-3">
        <div className={`h-fit rounded-full p-2 ${variant === 'danger' ? 'bg-red-100' : 'bg-sky-100'}`}>
          <AlertTriangle
            className={`h-5 w-5 ${variant === 'danger' ? 'text-red-600' : 'text-sky-600'}`}
            aria-hidden="true"
          />
        </div>
        <div className="text-sm text-slate-600">{message}</div>
      </div>
    </Modal>
  );
}
