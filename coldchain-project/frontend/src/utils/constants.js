/**
 * Konstanta bersama (dipakai juga oleh halaman Orang 4).
 * Setiap status punya label Bahasa Indonesia + kelas Tailwind untuk badge.
 */

export const SHIPMENT_STATUS = {
  DRAFT: {
    label: 'Draf',
    className: 'bg-slate-100 text-slate-700 ring-slate-300',
    dotClassName: 'bg-slate-500',
  },
  PENDING_QA: {
    label: 'Menunggu QA',
    className: 'bg-amber-50 text-amber-800 ring-amber-300',
    dotClassName: 'bg-amber-500',
  },
  APPROVED: {
    label: 'Disetujui',
    className: 'bg-sky-50 text-sky-800 ring-sky-300',
    dotClassName: 'bg-sky-500',
  },
  QUARANTINED: {
    label: 'Karantina',
    className: 'bg-red-50 text-red-700 ring-red-300',
    dotClassName: 'bg-red-500',
  },
  DELIVERED: {
    label: 'Terkirim',
    className: 'bg-emerald-50 text-emerald-800 ring-emerald-300',
    dotClassName: 'bg-emerald-500',
  },
};

/** Urutan status pengiriman sesuai alur bisnis. */
export const SHIPMENT_STATUS_ORDER = ['DRAFT', 'PENDING_QA', 'APPROVED', 'QUARANTINED', 'DELIVERED'];

export const BATCH_QA_STATUS = {
  RELEASED: {
    label: 'Rilis',
    className: 'bg-emerald-50 text-emerald-800 ring-emerald-300',
    dotClassName: 'bg-emerald-500',
  },
  QUARANTINED: {
    label: 'Karantina',
    className: 'bg-red-50 text-red-700 ring-red-300',
    dotClassName: 'bg-red-500',
  },
  EXPIRED: {
    label: 'Kedaluwarsa',
    className: 'bg-zinc-100 text-zinc-700 ring-zinc-300',
    dotClassName: 'bg-zinc-500',
  },
};

export const BATCH_QA_STATUS_ORDER = ['RELEASED', 'QUARANTINED', 'EXPIRED'];

export const FACILITY_TYPE = {
  RUMAH_SAKIT: { label: 'Rumah Sakit' },
  PUSKESMAS: { label: 'Puskesmas' },
  KLINIK: { label: 'Klinik' },
};

export const FACILITY_TYPE_ORDER = ['RUMAH_SAKIT', 'PUSKESMAS', 'KLINIK'];

/** Opsi sorting daftar pengiriman (nilai sesuai backend). */
export const SHIPMENT_SORT_OPTIONS = [
  { value: 'createdAt', label: 'Tanggal dibuat' },
  { value: 'updatedAt', label: 'Terakhir diperbarui' },
  { value: 'shipmentCode', label: 'Kode pengiriman' },
  { value: 'status', label: 'Status' },
];

export const SORT_ORDER_OPTIONS = [
  { value: 'desc', label: 'Menurun' },
  { value: 'asc', label: 'Menaik' },
];

export const PAGE_SIZE_OPTIONS = [5, 10, 20, 50];

export const DEFAULT_SHIPMENT_QUERY = {
  sortBy: 'createdAt',
  sortOrder: 'desc',
  page: 1,
  limit: 10,
};

/** Ambang default stok kritis (sama dengan default backend dashboard). */
export const DEFAULT_CRITICAL_THRESHOLD = 20;

/** Batas stok rendah untuk penanda di tabel batch. */
export const LOW_STOCK_THRESHOLD = 20;

/** Interval smart polling dashboard (ms). */
export const DASHBOARD_POLL_INTERVAL = 5000;

/** Mengambil label status pengiriman (fallback ke nilai mentah). */
export function getShipmentStatusLabel(status) {
  return SHIPMENT_STATUS[status]?.label || status || '-';
}

export function getBatchQaStatusLabel(status) {
  return BATCH_QA_STATUS[status]?.label || status || '-';
}

export function getFacilityTypeLabel(type) {
  return FACILITY_TYPE[type]?.label || type || '-';
}
