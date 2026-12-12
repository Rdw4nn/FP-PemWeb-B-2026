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
