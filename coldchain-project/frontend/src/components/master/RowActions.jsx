import { Pencil, Trash2 } from 'lucide-react';

/**
 * Tombol aksi baris tabel (Ubah / Hapus).
 * @param {{ label: string, onEdit: () => void, onDelete: () => void }} props
 *   label: nama data untuk aria-label, mis. "batch SNV-2026-A01".
 */
export default function RowActions({ label, onEdit, onDelete }) {
  return (
    <div className="flex justify-end gap-1">
      <button
        type="button"
        onClick={onEdit}
        className="inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-semibold text-sky-700 hover:bg-sky-50"
        aria-label={`Ubah ${label}`}
      >
        <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
        <span className="hidden sm:inline">Ubah</span>
      </button>
      <button
        type="button"
        onClick={onDelete}
        className="inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50"
        aria-label={`Hapus ${label}`}
      >
        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
        <span className="hidden sm:inline">Hapus</span>
      </button>
    </div>
  );
}
