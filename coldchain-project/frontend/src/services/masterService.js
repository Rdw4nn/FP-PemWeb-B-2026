import { apiFetch } from './api';
import { buildQueryString } from '../utils/query';

/**
 * Membuat kumpulan fungsi CRUD standar untuk satu resource master data.
 * Semua respons list berupa array biasa (tanpa pagination).
 * @param {string} basePath contoh: "/products"
 */
function createCrudService(basePath) {
  return {
    list: async (params = {}, signal) => {
      const res = await apiFetch(`${basePath}${buildQueryString(params)}`, { signal });
      return res.data || [];
    },
    getById: async (id, signal) => {
      const res = await apiFetch(`${basePath}/${id}`, { signal });
      return res.data;
    },
    create: async (payload) => {
      const res = await apiFetch(basePath, {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      return res;
    },
    update: async (id, payload) => {
      const res = await apiFetch(`${basePath}/${id}`, {
        method: 'PUT',
        body: JSON.stringify(payload),
      });
      return res;
    },
    remove: async (id) => {
      const res = await apiFetch(`${basePath}/${id}`, { method: 'DELETE' });
      return res;
    },
  };
}

export const productService = createCrudService('/products');
export const batchService = createCrudService('/batches');
export const facilityService = createCrudService('/facilities');

/** GET /api/options/facilities -> [{ id, name, type, city }] */
export async function getFacilityOptions(signal) {
  const res = await apiFetch('/options/facilities', { signal });
  return res.data || [];
}

/** GET /api/options/products -> [{ id, name, manufacturer, minTemp, maxTemp }] */
export async function getProductOptions(signal) {
  const res = await apiFetch('/options/products', { signal });
  return res.data || [];
}
