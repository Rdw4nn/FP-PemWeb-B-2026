import { useCallback, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Plus, SearchX, Truck } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import Pagination from '../components/Pagination';
import EmptyState from '../components/EmptyState';
import ErrorState from '../components/ErrorState';
import Button from '../components/Button';
import { SkeletonTable } from '../components/Skeleton';
import ShipmentFilters from '../components/shipments/ShipmentFilters';
import ShipmentTable from '../components/shipments/ShipmentTable';
import { useAsync } from '../hooks/useAsync';
import { useDebouncedCallback } from '../hooks/useDebouncedCallback';
import { getShipments } from '../services/shipmentService';
import { getFacilityOptions } from '../services/masterService';
import { applyShipmentQueryChanges, parseShipmentQuery } from '../utils/shipmentQuery';
import { formatNumber, getErrorMessage } from '../utils/format';

const linkButtonClass =
  'inline-flex items-center justify-center gap-2 rounded-lg bg-sky-600 px-3.5 py-2 text-sm font-medium text-white shadow-sm hover:bg-sky-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600';

export default function ShipmentListPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const query = useMemo(() => parseShipmentQuery(searchParams), [searchParams]);

  // Input pencarian lokal (langsung responsif), ditulis ke URL setelah debounce.
  const [searchInput, setSearchInput] = useState(query.search);
  const [syncedSearch, setSyncedSearch] = useState(query.search);
  if (query.search !== syncedSearch) {
    // URL berubah dari luar (back/forward, reset) -> samakan isi input.
    setSyncedSearch(query.search);
    setSearchInput(query.search);
  }

  const updateQuery = useCallback(
    (changes, { resetPage = true, replace = false } = {}) => {
      setSearchParams(
        (prev) => applyShipmentQueryChanges(prev, resetPage ? { ...changes, page: null } : changes),
        { replace }
      );
    },
    [setSearchParams]
  );

  const debouncedSearch = useDebouncedCallback((value) => {
    // Tidak di-trim agar spasi yang sedang diketik tidak hilang; backend sudah melakukan trim.
    updateQuery({ search: value.trim() === '' ? null : value }, { replace: true });
  }, 400);

  const handleSearchChange = (value) => {
    setSearchInput(value);
    debouncedSearch.run(value);
  };

  const hasActiveFilters = Boolean(query.search || query.status || query.facilityId);

  const resetFilters = () => {
    debouncedSearch.cancel();
    setSearchInput('');
    updateQuery({ search: null, status: null, facilityId: null });
  };

  // Data pengiriman: identitas fungsi berubah setiap query berubah -> fetch ulang.
  // useAsync membatalkan request lama (AbortController) sehingga respons kedaluwarsa diabaikan.
  const fetchShipments = useCallback((signal) => getShipments(query, signal), [query]);
  const { data, error, loading, refreshing, reload } = useAsync(fetchShipments);

  const facilitiesState = useAsync(getFacilityOptions);
  const facilities = facilitiesState.data || [];

  const items = data?.items || [];
  const pagination = data?.pagination;

  const renderContent = () => {
    if (loading) return <SkeletonTable rows={Math.min(query.limit, 8)} columns={6} />;
    if (error) {
      return <ErrorState title="Gagal memuat daftar pengiriman" message={getErrorMessage(error)} onRetry={reload} />;
    }
    if (items.length === 0) {
      if (pagination && pagination.total > 0 && query.page > 1) {
        return (
          <EmptyState
            icon={SearchX}
            title="Halaman tidak ditemukan"
            description={`Halaman ${query.page} melebihi jumlah halaman yang tersedia.`}
            action={
              <Button variant="secondary" onClick={() => updateQuery({ page: null }, { resetPage: false })}>
                Ke halaman 1
              </Button>
            }
          />
        );
      }
      if (hasActiveFilters) {
        return (
          <EmptyState
            icon={SearchX}
            title="Tidak ada hasil untuk filter ini"
            description="Coba ubah kata kunci pencarian atau filter yang dipilih."
            action={
              <Button variant="secondary" onClick={resetFilters}>
                Reset filter
              </Button>
            }
          />
        );
      }
      return (
        <EmptyState
          icon={Truck}
          title="Belum ada data pengiriman"
          description="Pengiriman yang dibuat akan tampil di sini."
          action={
            <Link to="/shipments/new" className={linkButtonClass}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              Buat Pengiriman
            </Link>
          }
        />
      );
    }

    return (
      <>
        <ShipmentTable shipments={items} dimmed={refreshing} />
        {pagination && (
          <div className="mt-4 flex flex-col items-center justify-between gap-3 sm:flex-row">
            <p className="text-sm text-slate-500">
              Halaman {formatNumber(pagination.page)} dari {formatNumber(Math.max(pagination.totalPages, 1))}
            </p>
            <Pagination
              page={pagination.page}
              totalPages={pagination.totalPages}
              hasPrevPage={pagination.hasPrevPage}
              hasNextPage={pagination.hasNextPage}
              onPageChange={(page) => updateQuery({ page }, { resetPage: false })}
            />
          </div>
        )}
      </>
    );
  };

  return (
    <>
      <PageHeader
        title="Daftar Pengiriman"
        description="Pantau seluruh pengiriman vaksin ke fasilitas kesehatan."
        actions={
          <Link to="/shipments/new" className={linkButtonClass}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            Buat Pengiriman
          </Link>
        }
      />

      <ShipmentFilters
        searchInput={searchInput}
        onSearchChange={handleSearchChange}
        query={query}
        onChange={(changes) => updateQuery(changes)}
        facilities={facilities}
        facilitiesLoading={facilitiesState.loading}
      />

      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-sm text-slate-600">
        <p aria-live="polite">
          {loading ? (
            'Memuat data...'
          ) : pagination ? (
            <>
              Total <span className="font-semibold text-slate-900">{formatNumber(pagination.total)}</span> pengiriman
              {hasActiveFilters && ' sesuai filter'}
            </>
          ) : null}
        </p>
        {hasActiveFilters && (
          <button type="button" onClick={resetFilters} className="text-sm font-medium text-sky-700 hover:underline">
            Reset filter
          </button>
        )}
      </div>

      {renderContent()}
    </>
  );
}
