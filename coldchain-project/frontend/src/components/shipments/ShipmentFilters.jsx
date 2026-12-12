import { ArrowDownWideNarrow, ArrowUpNarrowWide } from 'lucide-react';
import FormField from '../FormField';
import SearchInput from '../SearchInput';
import {
  PAGE_SIZE_OPTIONS,
  SHIPMENT_SORT_OPTIONS,
  SHIPMENT_STATUS,
  SHIPMENT_STATUS_ORDER,
  getFacilityTypeLabel,
} from '../../utils/constants';
import { cardClassName } from '../../utils/styles';

/**
 * Bar kontrol daftar pengiriman (pencarian, filter, sorting, jumlah per halaman).
 * Komponen ini "controlled": semua nilai & handler datang dari parent.
 */
export default function ShipmentFilters({
  searchInput,
  onSearchChange,
  query,
  onChange,
  facilities,
  facilitiesLoading,
}) {
  const toggleOrder = () => onChange({ sortOrder: query.sortOrder === 'asc' ? 'desc' : 'asc' });
  const OrderIcon = query.sortOrder === 'asc' ? ArrowUpNarrowWide : ArrowDownWideNarrow;

  return (
    <div className={`${cardClassName} mb-4 p-4`}>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-12">
        <SearchInput
          className="md:col-span-2 xl:col-span-4"
          label="Cari pengiriman"
          placeholder="Kode, catatan, nama/kota faskes..."
          value={searchInput}
          onChange={onSearchChange}
        />

        <FormField
          as="select"
          className="xl:col-span-2"
          label="Status"
          name="status"
          value={query.status}
          onChange={(e) => onChange({ status: e.target.value })}
        >
          <option value="">Semua status</option>
          {SHIPMENT_STATUS_ORDER.map((status) => (
            <option key={status} value={status}>
              {SHIPMENT_STATUS[status].label}
            </option>
          ))}
        </FormField>

        <FormField
          as="select"
          className="xl:col-span-3"
          label="Fasilitas kesehatan"
          name="facilityId"
          value={query.facilityId}
          onChange={(e) => onChange({ facilityId: e.target.value })}
          disabled={facilitiesLoading}
        >
          <option value="">{facilitiesLoading ? 'Memuat faskes...' : 'Semua faskes'}</option>
          {facilities.map((f) => (
            <option key={f.id} value={String(f.id)}>
              {f.name} ({getFacilityTypeLabel(f.type)}, {f.city})
            </option>
          ))}
        </FormField>

        <div className="flex items-end gap-2 xl:col-span-2">
          <FormField
            as="select"
            className="flex-1"
            label="Urutkan"
            name="sortBy"
            value={query.sortBy}
            onChange={(e) => onChange({ sortBy: e.target.value })}
          >
            {SHIPMENT_SORT_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </FormField>
          <button
            type="button"
            onClick={toggleOrder}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-slate-600 shadow-sm ring-1 ring-inset ring-slate-300 hover:bg-slate-50"
            aria-label={`Arah urutan: ${query.sortOrder === 'asc' ? 'menaik' : 'menurun'}. Klik untuk membalik.`}
            title={query.sortOrder === 'asc' ? 'Menaik (A-Z / terlama)' : 'Menurun (Z-A / terbaru)'}
          >
            <OrderIcon className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <FormField
          as="select"
          className="xl:col-span-1"
          label="Per halaman"
          name="limit"
          value={String(query.limit)}
          onChange={(e) => onChange({ limit: e.target.value })}
        >
          {PAGE_SIZE_OPTIONS.map((size) => (
            <option key={size} value={String(size)}>
              {size}
            </option>
          ))}
        </FormField>
      </div>
    </div>
  );
}
