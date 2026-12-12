import { ChevronLeft, ChevronRight } from 'lucide-react';

/**
 * Membuat daftar nomor halaman dengan elipsis, contoh: [1, '...', 4, 5, 6, '...', 10].
 */
function getPageItems(page, totalPages) {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }
  const items = [1];
  const start = Math.max(2, page - 1);
  const end = Math.min(totalPages - 1, page + 1);
  if (start > 2) items.push('ellipsis-start');
  for (let p = start; p <= end; p += 1) items.push(p);
  if (end < totalPages - 1) items.push('ellipsis-end');
  items.push(totalPages);
  return items;
}

/**
 * Navigasi halaman.
 * @param {{ page: number, totalPages: number, onPageChange: (page: number) => void,
 *           hasPrevPage?: boolean, hasNextPage?: boolean, disabled?: boolean }} props
 */
export default function Pagination({ page, totalPages, onPageChange, hasPrevPage, hasNextPage, disabled = false }) {
  if (!totalPages || totalPages <= 1) return null;

  const canPrev = hasPrevPage ?? page > 1;
  const canNext = hasNextPage ?? page < totalPages;
  const baseBtn =
    'inline-flex h-9 min-w-9 items-center justify-center rounded-lg px-2 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-40';

  return (
    <nav className="flex items-center justify-center gap-1" aria-label="Navigasi halaman">
      <button
        type="button"
        className={`${baseBtn} text-slate-600 hover:bg-slate-100`}
        onClick={() => onPageChange(page - 1)}
        disabled={disabled || !canPrev}
        aria-label="Halaman sebelumnya"
      >
        <ChevronLeft className="h-4 w-4" aria-hidden="true" />
      </button>

      {getPageItems(page, totalPages).map((item) =>
        typeof item === 'string' ? (
          <span key={item} className="px-1 text-sm text-slate-400" aria-hidden="true">
            …
          </span>
        ) : (
          <button
            key={item}
            type="button"
            onClick={() => onPageChange(item)}
            disabled={disabled}
            aria-label={`Halaman ${item}`}
            aria-current={item === page ? 'page' : undefined}
            className={`${baseBtn} ${
              item === page ? 'bg-sky-600 text-white' : 'text-slate-700 hover:bg-slate-100'
            }`}
          >
            {item}
          </button>
        )
      )}

      <button
        type="button"
        className={`${baseBtn} text-slate-600 hover:bg-slate-100`}
        onClick={() => onPageChange(page + 1)}
        disabled={disabled || !canNext}
        aria-label="Halaman berikutnya"
      >
        <ChevronRight className="h-4 w-4" aria-hidden="true" />
      </button>
    </nav>
  );
}
