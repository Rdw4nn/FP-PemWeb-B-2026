import { useMemo, useState } from 'react';

/**
 * Pagination sederhana di sisi klien untuk data array (master data tanpa pagination server).
 * Halaman otomatis dibatasi bila jumlah data berkurang.
 * @template T
 * @param {T[]} items
 * @param {number} [pageSize=10]
 */
export function useClientPagination(items, pageSize = 10) {
  const [requestedPage, setPage] = useState(1);

  const total = items.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const page = Math.min(Math.max(1, requestedPage), totalPages);

  const pageItems = useMemo(
    () => items.slice((page - 1) * pageSize, page * pageSize),
    [items, page, pageSize]
  );

  return { page, setPage, totalPages, total, pageItems, pageSize };
}
