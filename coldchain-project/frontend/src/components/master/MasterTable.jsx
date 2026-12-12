import { useState } from 'react';
import { Plus, SearchX } from 'lucide-react';
import EmptyState from '../EmptyState';
import ErrorState from '../ErrorState';
import Pagination from '../Pagination';
import Button from '../Button';
import { SkeletonTable } from '../Skeleton';
import { useClientPagination } from '../../hooks/useClientPagination';
import { formatNumber, getErrorMessage } from '../../utils/format';
import { cardClassName } from '../../utils/styles';

const CLIENT_PAGE_SIZE = 10;

/**
 * Tabel master data lengkap dengan state loading / error / kosong dan pagination sisi klien.
 *
 * @param {{
 *   columns: { key: string, header: string, render: (row: object) => React.ReactNode,
 *              align?: 'left'|'right', className?: string }[],
 *   items: object[] | undefined,
 *   loading: boolean, refreshing?: boolean, error: Error|null, onRetry: () => void,
 *   hasFilters: boolean, onResetFilters: () => void,
 *   filterKey: string, entityName: string, onAdd: () => void, addLabel: string,
 * }} props
 *   filterKey: string yang berubah tiap filter berubah, agar halaman kembali ke 1.
 */
export default function MasterTable({
  columns,
  items,
  loading,
  refreshing = false,
  error,
  onRetry,
  hasFilters,
  onResetFilters,
  filterKey,
  entityName,
  onAdd,
  addLabel,
}) {
  const list = items || [];
  const { page, setPage, totalPages, total, pageItems } = useClientPagination(list, CLIENT_PAGE_SIZE);

  // Kembali ke halaman 1 bila filter berubah (pola "adjust state saat render", tanpa effect).
  const [prevFilterKey, setPrevFilterKey] = useState(filterKey);
  if (filterKey !== prevFilterKey) {
    setPrevFilterKey(filterKey);
    setPage(1);
  }

  if (loading) return <SkeletonTable rows={6} columns={Math.min(columns.length, 6)} />;

  if (error) {
    return <ErrorState title={`Gagal memuat data ${entityName}`} message={getErrorMessage(error)} onRetry={onRetry} />;
  }

  if (list.length === 0) {
    return hasFilters ? (
      <EmptyState
        icon={SearchX}
        title="Tidak ada hasil untuk filter ini"
        description="Coba ubah kata kunci pencarian atau filter yang dipilih."
        action={
          <Button variant="secondary" onClick={onResetFilters}>
            Reset filter
          </Button>
        }
      />
    ) : (
      <EmptyState
        title={`Belum ada data ${entityName}`}
        description={`Tambahkan data ${entityName} pertama Anda.`}
        action={
          <Button icon={Plus} onClick={onAdd}>
            {addLabel}
          </Button>
        }
      />
    );
  }

  return (
    <>
      <div className={`${cardClassName} overflow-hidden transition-opacity ${refreshing ? 'opacity-60' : ''}`}>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200">
            <thead className="bg-slate-50">
              <tr>
                {columns.map((col) => (
                  <th
                    key={col.key}
                    scope="col"
                    className={`px-4 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500 ${
                      col.align === 'right' ? 'text-right' : 'text-left'
                    }`}
                  >
                    {col.header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {pageItems.map((row) => (
                <tr key={row.id} className="hover:bg-slate-50">
                  {columns.map((col) => (
                    <td
                      key={col.key}
                      className={`px-4 py-3 text-sm text-slate-700 ${col.align === 'right' ? 'text-right' : ''} ${
                        col.className || ''
                      }`}
                    >
                      {col.render(row)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <div className="mt-4 flex flex-col items-center justify-between gap-3 sm:flex-row">
        <p className="text-sm text-slate-500">
          Total <span className="font-semibold text-slate-900">{formatNumber(total)}</span> data {entityName}
        </p>
        <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
      </div>
    </>
  );
}
