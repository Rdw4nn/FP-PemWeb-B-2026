const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

export async function apiFetch(endpoint, options = {}) {
  // Pisahkan headers agar tidak tertimpa oleh spread options (Content-Type tetap terkirim).
  const { headers, ...restOptions } = options;

  const response = await fetch(`${BASE_URL}${endpoint}`, {
    ...restOptions,
    headers: {
      'Content-Type': 'application/json',
      ...headers,
    },
  });

  const data = await response.json();

  if (!response.ok || data.success === false) {
    const error = new Error(data.message || 'Permintaan gagal diproses');
    error.status = response.status;
    error.details = data.errors || null;
    throw error;
  }

  return data;
}
