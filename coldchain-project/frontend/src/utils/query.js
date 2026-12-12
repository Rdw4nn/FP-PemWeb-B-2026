/**
 * Membuat query string dari objek parameter.
 * Nilai kosong (undefined, null, '') tidak dikirim ke server.
 * @param {Record<string, unknown>} params
 * @returns {string} contoh: "?search=abc&page=2" atau "" bila tidak ada parameter
 */
export function buildQueryString(params = {}) {
  const searchParams = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value === undefined || value === null || value === '') return;
    searchParams.set(key, String(value));
  });

  const query = searchParams.toString();
  return query ? `?${query}` : '';
}
