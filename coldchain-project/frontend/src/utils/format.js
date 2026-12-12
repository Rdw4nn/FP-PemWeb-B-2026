const numberFormatter = new Intl.NumberFormat('id-ID');

/** Format angka dengan pemisah ribuan id-ID, contoh 12500 -> "12.500". */
export function formatNumber(value) {
  const num = Number(value);
  if (!Number.isFinite(num)) return '0';
  return numberFormatter.format(num);
}

/**
 * Format tanggal (contoh "12 Des 2026").
 * @param {string|Date} value
 * @param {{ dateOnly?: boolean, withTime?: boolean }} [options]
 *   dateOnly: nilai berupa tanggal murni (mis. expiryDate) -> pakai UTC agar tidak bergeser zona waktu.
 */
export function formatDate(value, { dateOnly = false, withTime = false } = {}) {
  if (!value) return '-';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '-';

  return date.toLocaleString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    ...(withTime ? { hour: '2-digit', minute: '2-digit', hour12: false } : {}),
    ...(dateOnly ? { timeZone: 'UTC' } : {}),
  });
}

/** Format jam "HH:MM:SS" (zona waktu lokal). */
export function formatClock(value) {
  if (!value) return '--:--:--';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '--:--:--';
  const pad = (n) => String(n).padStart(2, '0');
  return `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}

/** Format rentang suhu, contoh "2 °C s/d 8 °C". */
export function formatTempRange(minTemp, maxTemp) {
  const fmt = (t) => `${new Intl.NumberFormat('id-ID', { maximumFractionDigits: 1 }).format(Number(t))} °C`;
  return `${fmt(minTemp)} s/d ${fmt(maxTemp)}`;
}

/** Mengambil bagian "YYYY-MM-DD" dari ISO string untuk input type="date". */
export function toDateInputValue(value) {
  if (!value) return '';
  return String(value).slice(0, 10);
}

/** True bila tanggal kedaluwarsa sudah lewat (atau hari ini). */
export function isExpired(expiryDate) {
  if (!expiryDate) return false;
  return new Date(expiryDate).getTime() <= Date.now();
}

/**
 * Pesan error yang ramah pengguna.
 * Error tanpa status (gagal jaringan / server mati) diganti pesan Bahasa Indonesia.
 */
export function getErrorMessage(error, fallback = 'Terjadi kesalahan. Silakan coba lagi.') {
  if (!error) return fallback;
  if (!error.status) {
    return 'Tidak dapat terhubung ke server. Pastikan backend berjalan dan koneksi tersedia.';
  }
  return error.message || fallback;
}

/** True bila error berasal dari AbortController (request dibatalkan sengaja). */
export function isAbortError(error) {
  return error?.name === 'AbortError';
}
