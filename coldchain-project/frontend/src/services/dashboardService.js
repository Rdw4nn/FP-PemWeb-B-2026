import { apiFetch } from './api';
import { buildQueryString } from '../utils/query';

/**
 * GET /api/dashboard/stats
 * @param {{ criticalThreshold?: number }} params
 * @param {AbortSignal} [signal]
 * @returns {Promise<object>} isi `data` dari respons (statistik dashboard)
 */
export async function getDashboardStats(params = {}, signal) {
  const res = await apiFetch(`/dashboard/stats${buildQueryString(params)}`, { signal });
  return res.data;
}
