import {
  DEFAULT_SHIPMENT_QUERY,
  SHIPMENT_SORT_OPTIONS,
  SHIPMENT_STATUS_ORDER,
} from './constants';

const SORT_BY_VALUES = SHIPMENT_SORT_OPTIONS.map((o) => o.value);

function toPositiveInt(value, fallback, max = Number.MAX_SAFE_INTEGER) {
  const num = Number(value);
  return Number.isInteger(num) && num >= 1 && num <= max ? num : fallback;
}

/**
 * Membaca & memvalidasi query daftar pengiriman dari URLSearchParams.
 * Nilai tidak valid diganti default agar tidak memicu error 400 dari backend.
 * @param {URLSearchParams} searchParams
 */
export function parseShipmentQuery(searchParams) {
  const status = searchParams.get('status') || '';
  const sortBy = searchParams.get('sortBy') || '';
  const sortOrder = searchParams.get('sortOrder') || '';
  const facilityId = searchParams.get('facilityId') || '';

  return {
    search: searchParams.get('search') || '',
    status: SHIPMENT_STATUS_ORDER.includes(status) ? status : '',
    facilityId: /^\d+$/.test(facilityId) ? facilityId : '',
    sortBy: SORT_BY_VALUES.includes(sortBy) ? sortBy : DEFAULT_SHIPMENT_QUERY.sortBy,
    sortOrder: sortOrder === 'asc' || sortOrder === 'desc' ? sortOrder : DEFAULT_SHIPMENT_QUERY.sortOrder,
    page: toPositiveInt(searchParams.get('page'), DEFAULT_SHIPMENT_QUERY.page),
    limit: toPositiveInt(searchParams.get('limit'), DEFAULT_SHIPMENT_QUERY.limit, 100),
  };
}

/**
 * Menerapkan perubahan ke URLSearchParams. Nilai kosong / sama dengan default dihapus
 * supaya URL tetap bersih.
 * @param {URLSearchParams} current
 * @param {Record<string, string|number|null|undefined>} changes
 * @returns {URLSearchParams}
 */
export function applyShipmentQueryChanges(current, changes) {
  const next = new URLSearchParams(current);
  Object.entries(changes).forEach(([key, value]) => {
    const isDefault = DEFAULT_SHIPMENT_QUERY[key] !== undefined && String(DEFAULT_SHIPMENT_QUERY[key]) === String(value);
    if (value === undefined || value === null || value === '' || isDefault) {
      next.delete(key);
    } else {
      next.set(key, String(value));
    }
  });
  return next;
}
