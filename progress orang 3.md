# Progress Orang 3 — Frontend Cold Chain MedTrack

Dokumentasi hasil pengerjaan bagian **Orang 3** pada frontend proyek **Cold Chain MedTrack** (`coldchain-project/frontend`).

---

## 1. Daftar File yang Dibuat, Diubah, dan Dihapus

### Diubah
- `coldchain-project/frontend/index.html` — mengubah `lang="id"` dan judul menjadi `Cold Chain MedTrack`.
- `coldchain-project/frontend/src/index.css` — mengganti gaya template Vite menjadi `@import "tailwindcss";`, gaya dasar light-mode, dan animasi toast.
- `coldchain-project/frontend/src/App.jsx` — mengatur `ToastProvider`, `BrowserRouter`, `Routes`, `AppLayout` (`Outlet`), seluruh route Orang 3, placeholder Orang 4, dan halaman 404.
- `coldchain-project/frontend/src/services/api.js` — memperbaiki bug penggabungan `headers` (`const { headers, ...restOptions } = options`) agar `Content-Type: application/json` tidak tertimpa oleh `options`, dengan mempertahankan nama ekspor dan signature `apiFetch(endpoint, options)`.

### Dihapus (Aset Template Vite Tidak Terpakai)
- `coldchain-project/frontend/src/App.css`
- `coldchain-project/frontend/src/assets/hero.png`
- `coldchain-project/frontend/src/assets/react.svg`
- `coldchain-project/frontend/src/assets/vite.svg`
- `coldchain-project/frontend/public/icons.svg`

### Dibuat

#### Services (`src/services/`)
- `dashboardService.js` — `getDashboardStats(params, signal)`
- `shipmentService.js` — `getShipments(params, signal)`
- `masterService.js` — `productService`, `batchService`, `facilityService`, `getFacilityOptions`, `getProductOptions`

#### Utils (`src/utils/`)
- `constants.js` — konstanta label & warna status pengiriman (`SHIPMENT_STATUS`), status QA batch (`BATCH_QA_STATUS`), tipe faskes (`FACILITY_TYPE`), opsi sorting/pagination, dan helper label
- `format.js` — `formatNumber`, `formatDate`, `formatClock`, `formatTempRange`, `toDateInputValue`, `isExpired`, `getErrorMessage`, `isAbortError`
- `query.js` — `buildQueryString` (tidak mengirim parameter kosong)
- `shipmentQuery.js` — `parseShipmentQuery` & `applyShipmentQueryChanges` untuk sinkronisasi filter ke URL
- `navigation.js` — daftar menu sidebar (`NAV_ITEMS`) & judul halaman aktif (`getNavTitle`)
- `styles.js` — kelas utilitas Tailwind bersama (`inputClassName`, `cardClassName`, dll.)

#### Context & Hooks (`src/context/`, `src/hooks/`)
- `src/context/toastContext.js` & `src/context/ToastProvider.jsx` — sistem notifikasi toast global (sukses/error/info, auto-dismiss, bisa ditutup manual)
- `src/hooks/useToast.js` — akses `ToastContext`
- `src/hooks/useDebounce.js` & `src/hooks/useDebouncedCallback.js` — debounce nilai dan callback (~400 ms)
- `src/hooks/useAsync.js` — fetch async dengan pembatalan `AbortController` (anti race condition)
- `src/hooks/usePolling.js` — smart polling 5 detik dengan `clearInterval`, flag `cancelled`, `AbortController`, pencegahan tick tumpang-tindih, dan pemulihan status online/offline tanpa kedip
- `src/hooks/useClientPagination.js` — pagination sisi klien untuk halaman master data
- `src/hooks/useCrudManager.js` — state modal tambah/ubah, submit, dan hapus dengan `ConfirmDialog` serta penanganan error validasi/409
- `src/hooks/useFormState.js` — pengelolaan state form dan penggabungan error validasi klien & server

#### Komponen (`src/components/`)
- Umum: `Button.jsx`, `StatusBadge.jsx`, `Skeleton.jsx`, `EmptyState.jsx`, `ErrorState.jsx`, `Pagination.jsx`, `Modal.jsx`, `ConfirmDialog.jsx`, `FormField.jsx`, `LiveIndicator.jsx`, `SearchInput.jsx`, `PageHeader.jsx`, `StatCard.jsx`
- Layout (`src/components/layout/`): `AppLayout.jsx`, `Sidebar.jsx`, `Navbar.jsx`
- Dashboard (`src/components/dashboard/`): `CriticalStockWidget.jsx`, `QuarantineWidget.jsx`, `ThresholdInput.jsx`
- Pengiriman (`src/components/shipments/`): `ShipmentFilters.jsx`, `ShipmentTable.jsx`
- Master Data (`src/components/master/`): `MasterTable.jsx`, `RowActions.jsx`, `FormModal.jsx`, `ProductForm.jsx`, `BatchForm.jsx`, `FacilityForm.jsx`

#### Halaman (`src/pages/`)
- `DashboardPage.jsx` (`/`)
- `ShipmentListPage.jsx` (`/shipments`)
- `master/ProductsPage.jsx` (`/master/products`)
- `master/BatchesPage.jsx` (`/master/batches`)
- `master/FacilitiesPage.jsx` (`/master/facilities`)
- Placeholder Orang 4: `ShipmentFormPage.jsx` (`/shipments/new`), `ShipmentDetailPage.jsx` (`/shipments/:id`)
- `NotFoundPage.jsx` (`*`)

---

## 2. Hasil Verifikasi Install, Lint, dan Build

Seluruh perintah dijalankan di `coldchain-project/frontend` (memakai `npm.cmd` karena ExecutionPolicy PowerShell memblokir `npm.ps1`):

| Perintah | Hasil | Catatan |
| --- | --- | --- |
| `npm.cmd install` | Lolos (exit code `0`) | `added 161 packages`, `0 vulnerabilities` |
| `npm.cmd run lint` (`eslint .`) | Lolos (exit code `0`) | 0 error, 0 warning |
| `npm.cmd run build` (`vite build`) | Lolos (exit code `0`) | `dist/assets/index-jGGWCHgI.css` (33.17 kB), `dist/assets/index-C5tKi94x.js` (336.60 kB) |

Pengecekan tambahan:
- Folder `coldchain-project/backend/`, `frontend/.env`, `frontend/index.css`, dan `frontend/package.json` tidak diubah.
- Pengecekan statis keamanan: tidak ada penggunaan `dangerouslySetInnerHTML`, `innerHTML`, `alert()`/`confirm()`/`prompt()`, `localStorage`/`sessionStorage`, maupun `console.log`.

---

## 3. Status Pengujian Manual

### Sudah Diverifikasi (Statis & Build)
- Kontrak endpoint, parameter query, struktur respons, dan format error validasi Zod dicocokkan langsung terhadap kode controller & validator di `coldchain-project/backend/src/`.
- ESLint (`@eslint/js`, `eslint-plugin-react-hooks`, `eslint-plugin-react-refresh`) dan build produksi Vite lolos tanpa error maupun warning.

### Belum Diverifikasi (Runtime / Browser)
Backend tidak dijalankan pada sesi ini karena `coldchain-project/backend/node_modules` belum terpasang (sesuai aturan untuk tidak mengubah apa pun di folder `backend`), port `5000` tidak aktif, dan lingkungan CLI tidak memiliki browser interaktif. Bagian berikut perlu diuji manual saat backend aktif di `http://localhost:5000`:
1. **Dashboard (`/`):** pemuatan awal, smart polling otomatis setiap 5 detik tanpa kedip/skeleton ulang, transisi indikator `Live`/`Offline` saat backend dimatikan lalu dinyalakan kembali, serta perubahan ambang stok kritis (`criticalThreshold`).
2. **Daftar Pengiriman (`/shipments`):** pencarian debounce ~400 ms, filter status & faskes, sorting (`sortBy` & `sortOrder`), reset halaman ke 1 saat filter berubah, sinkronisasi URL query string saat refresh/navigasi, dan pagination server-side.
3. **Master Data (`/master/products`, `/master/batches`, `/master/facilities`):** pencarian & filter server-side, tambah/ubah/hapus data, tampilan error validasi per field dari `error.details`, serta toast error `409` saat duplikasi atau penghapusan data yang masih terhubung.
4. **Responsivitas:** buka/tutup drawer sidebar pada layar kecil.

---

## 4. Keputusan Desain & Catatan

- **Pemisahan file helper non-komponen** (`toastContext.js`, `styles.js`, `navigation.js`, `shipmentQuery.js`) dilakukan agar aturan ESLint `react-refresh/only-export-components` tetap lolos bersih.
- **Validasi klien ringan + validasi utama di backend:** pada form master data (`ProductForm`, `BatchForm`, `FacilityForm`), validasi sisi klien hanya mencegah field angka/select/tanggal yang kosong (karena `z.coerce.number()` di backend mengonversi string kosong `""` menjadi `0`). Validasi bisnis lainnya (panjang karakter, `minTemp < maxTemp`, unik) tetap ditangani backend dan ditampilkan per field dari `error.details` serta pesan umum `error.message`.
- **Pagination sisi klien untuk Master Data:** karena endpoint master mengembalikan array biasa tanpa pagination server, `MasterTable` dilengkapi `useClientPagination` (10 baris per halaman) sesuai opsi pada spesifikasi.
- **Anti race condition & anti-kedip:** `useAsync` memakai `AbortController` untuk mengabaikan respons lama saat mengetik cepat atau mengubah filter; `usePolling` menggabungkan `clearInterval`, flag `cancelled`, `AbortController`, dan pencegahan request tumpang-tindih agar refresh latar belakang tidak memunculkan skeleton lagi dan data terakhir tetap tampil bila koneksi terputus.

---

## 5. Hal yang Perlu Diketahui Orang 4

- **File placeholder yang harus diganti:**
  - `coldchain-project/frontend/src/pages/ShipmentFormPage.jsx` (route `/shipments/new`)
  - `coldchain-project/frontend/src/pages/ShipmentDetailPage.jsx` (route `/shipments/:id`, sudah memakai `useParams()`)
  - Kedua route sudah terdaftar di `coldchain-project/frontend/src/App.jsx`.
- **Service bersama:**
  - Tambahkan fungsi API pengiriman baru (`createShipment`, `getShipmentById`, transisi status, dsb.) di `src/services/shipmentService.js` menggunakan `apiFetch` dari `src/services/api.js`.
  - Opsi dropdown faskes & produk tersedia di `src/services/masterService.js` (`getFacilityOptions`, `getProductOptions`).
- **Konstanta & helper siap pakai:**
  - `src/utils/constants.js`: `SHIPMENT_STATUS`, `SHIPMENT_STATUS_ORDER`, `BATCH_QA_STATUS`, `FACILITY_TYPE`, `getShipmentStatusLabel`, `getBatchQaStatusLabel`, `getFacilityTypeLabel`.
  - `src/utils/format.js`: `formatNumber`, `formatDate`, `formatTempRange`, `isExpired`, `getErrorMessage`.
- **Komponen & hook siap pakai:**
  - Komponen: `StatusBadge`, `PageHeader`, `Button`, `FormField`, `Modal`, `ConfirmDialog`, `Skeleton`, `SkeletonTable`, `EmptyState`, `ErrorState`.
  - Hook: `useAsync` dan `useToast` (`toast.success()`, `toast.error()`, `toast.info()`).
