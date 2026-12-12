import { useCallback, useState } from 'react';
import { useToast } from './useToast';
import { getErrorMessage } from '../utils/format';

const EMPTY_ERRORS = { fields: {}, message: '' };

/**
 * State & aksi standar halaman master data: modal tambah/ubah, simpan, dan hapus dengan konfirmasi.
 * @param {{ service: { create: Function, update: Function, remove: Function },
 *           entityLabel: string, onChanged: () => void }} params
 */
export function useCrudManager({ service, entityLabel, onChanged }) {
  const toast = useToast();

  const [modal, setModal] = useState({ open: false, item: null });
  const [saving, setSaving] = useState(false);
  const [serverErrors, setServerErrors] = useState(EMPTY_ERRORS);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const openCreate = useCallback(() => {
    setServerErrors(EMPTY_ERRORS);
    setModal({ open: true, item: null });
  }, []);

  const openEdit = useCallback((item) => {
    setServerErrors(EMPTY_ERRORS);
    setModal({ open: true, item });
  }, []);

  const closeModal = useCallback(() => {
    if (saving) return;
    setModal({ open: false, item: null });
  }, [saving]);

  /** Simpan data. Error validasi Zod (error.details) ditampilkan per field. */
  const submit = useCallback(
    async (payload) => {
      setSaving(true);
      setServerErrors(EMPTY_ERRORS);
      try {
        const res = modal.item
          ? await service.update(modal.item.id, payload)
          : await service.create(payload);
        toast.success(res?.message || `${entityLabel} berhasil ${modal.item ? 'diperbarui' : 'ditambahkan'}`);
        setModal({ open: false, item: null });
        onChanged();
      } catch (error) {
        setServerErrors({
          fields: error.details && typeof error.details === 'object' ? error.details : {},
          message: getErrorMessage(error),
        });
      } finally {
        setSaving(false);
      }
    },
    [modal.item, service, toast, entityLabel, onChanged]
  );

  const requestDelete = useCallback((item) => setDeleteTarget(item), []);

  const cancelDelete = useCallback(() => {
    if (!deleting) setDeleteTarget(null);
  }, [deleting]);

  /** Hapus data. Penolakan API (mis. 409 data masih terhubung) ditampilkan lewat toast error. */
  const confirmDelete = useCallback(async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await service.remove(deleteTarget.id);
      toast.success(res?.message || `${entityLabel} berhasil dihapus`);
      onChanged();
    } catch (error) {
      toast.error(getErrorMessage(error), `Gagal menghapus ${entityLabel.toLowerCase()}`);
    } finally {
      setDeleting(false);
      setDeleteTarget(null);
    }
  }, [deleteTarget, service, toast, entityLabel, onChanged]);

  return {
    modal,
    isEditing: Boolean(modal.item),
    saving,
    serverErrors,
    openCreate,
    openEdit,
    closeModal,
    submit,
    deleteTarget,
    deleting,
    requestDelete,
    cancelDelete,
    confirmDelete,
  };
}
