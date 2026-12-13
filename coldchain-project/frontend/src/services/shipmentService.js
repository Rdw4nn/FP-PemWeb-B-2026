import { apiFetch } from './api';
import { buildQueryString } from '../utils/query';

/**
 * GET /api/shipments
 * @param {{ search?: string, status?: string, facilityId?: string|number, sortBy?: string,
 *           sortOrder?: 'asc'|'desc', page?: number, limit?: number }} params
 * @param {AbortSignal} [signal]
 * @returns {Promise<{ items: object[], pagination: object }>}
 */
export async function getShipments(params = {}, signal) {
  const res = await apiFetch(`/shipments${buildQueryString(params)}`, { signal });
  return {
    items: res.data || [],
    pagination: res.pagination || null,
  };
}

// Catatan untuk Orang 4: fungsi create/detail/transisi pengiriman silakan ditambahkan di file ini.

// ini milik ciko - awal
// Kumpulan request API untuk opsi batch FEFO dan operasi draft serta transisi pengiriman.
/** Mengambil batch layak pakai; API mengurutkan opsi berdasarkan FEFO. */
export async function getUsableBatchOptions(params = {}, signal) {
  const res = await apiFetch(`/options/batches${buildQueryString(params)}`, { signal });
  return res.data || [];
}

/** Membuat draft pengiriman baru. */
export async function createShipment(payload) {
  return apiFetch('/shipments', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

/** Mengambil detail pengiriman beserta item dan audit log. */
export async function getShipmentById(id, signal) {
  const res = await apiFetch(`/shipments/${id}`, { signal });
  return res.data;
}

/** Memperbarui draft pengiriman yang masih berstatus DRAFT. */
export async function updateShipment(id, payload) {
  return apiFetch(`/shipments/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

/** Mengirim permintaan perubahan status sesuai aturan state machine backend. */
export async function transitionShipment(id, payload) {
  return apiFetch(`/shipments/${id}/transition`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}
// ini milik ciko - akhir
