import { AlertCircle } from 'lucide-react';
import Modal from '../Modal';
import Button from '../Button';

/**
 * Modal berisi form tambah/ubah master data.
 * Form anak harus memiliki atribut id={formId} agar tombol Simpan (type="submit", form={formId}) bekerja.
 * @param {{ open: boolean, title: string, description?: string, formId: string, saving: boolean,
 *           errorMessage?: string, onClose: () => void, submitLabel?: string, children: React.ReactNode }} props
 */
export default function FormModal({
  open,
  title,
  description,
  formId,
  saving,
  errorMessage,
  onClose,
  submitLabel = 'Simpan',
  children,
}) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      description={description}
      closeDisabled={saving}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={saving}>
            Batal
          </Button>
          <Button type="submit" form={formId} loading={saving}>
            {saving ? 'Menyimpan...' : submitLabel}
          </Button>
        </>
      }
    >
      {errorMessage && (
        <div
          role="alert"
          className="mb-4 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <p>{errorMessage}</p>
        </div>
      )}
      {children}
    </Modal>
  );
}
