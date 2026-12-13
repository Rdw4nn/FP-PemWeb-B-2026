# Cold Chain MedTrack

**Aplikasi simulasi distribusi vaksin dan batch medis dengan pemantauan cold chain, pemeriksaan QA, karantina, dan audit trail.**

[![React](https://img.shields.io/badge/React-19-149eca?logo=react&logoColor=white)](https://react.dev/) [![Vite](https://img.shields.io/badge/Vite-8-646cff?logo=vite&logoColor=white)](https://vite.dev/) [![Express](https://img.shields.io/badge/Express-5-000000?logo=express&logoColor=white)](https://expressjs.com/) [![Prisma](https://img.shields.io/badge/Prisma-6-2D3748?logo=prisma&logoColor=white)](https://www.prisma.io/) [![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Database-4169e1?logo=postgresql&logoColor=white)](https://www.postgresql.org/) [![Zod](https://img.shields.io/badge/Zod-Validation-3e67b1)](https://zod.dev/)

<p align="center">
  <a href="Assets/dashboard-ringkasan-distribusi.png">
    <img src="Assets/dashboard.png" alt="Dashboard Cold Chain MedTrack menampilkan ringkasan distribusi dan status pengiriman" width="820">
  </a>
</p>
<p align="center"><em>Tampilan utama untuk memantau distribusi, stok kritis, dan status pengiriman.</em></p>

## Daftar Isi

- [Cold Chain MedTrack](#cold-chain-medtrack)
  - [Daftar Isi](#daftar-isi)
  - [Gambaran Umum](#gambaran-umum)
  - [Fitur](#fitur)
  - [Alur Kerja](#alur-kerja)
  - [Galeri Aplikasi](#galeri-aplikasi)
    - [Dashboard](#dashboard)
    - [Manajemen Pengiriman](#manajemen-pengiriman)
    - [Master Data](#master-data)
  - [Arsitektur](#arsitektur)
  - [Teknologi](#teknologi)
  - [Perancangan Database](#perancangan-database)
    - [ERD](#erd)
    - [Entitas dan relasi](#entitas-dan-relasi)
  - [Struktur Direktori](#struktur-direktori)
  - [Instalasi dan Menjalankan](#instalasi-dan-menjalankan)
    - [Persyaratan](#persyaratan)
    - [1. Siapkan Backend](#1-siapkan-backend)
    - [2. Siapkan Frontend](#2-siapkan-frontend)
  - [Environment Variables](#environment-variables)
  - [REST API](#rest-api)
    - [Health Check dan dashboard](#health-check-dan-dashboard)
    - [Data vaksin, batch, dan fasilitas](#data-vaksin-batch-dan-fasilitas)
    - [Opsi form](#opsi-form)
    - [Pengiriman dan QA](#pengiriman-dan-qa)
  - [Pengujian](#pengujian)
    - [Otomatis](#otomatis)
    - [Bukti pengujian manual](#bukti-pengujian-manual)
  - [Aturan Bisnis](#aturan-bisnis)
  - [Tim Pengembang](#tim-pengembang)

## Gambaran Umum

Distribusi vaksin perlu menjaga kondisi penyimpanan, ketertelusuran nomor batch, masa kedaluwarsa, jumlah stok, dan hasil pemeriksaan QA. Informasi tersebut saling terkait: keputusan atas satu pengiriman dapat memengaruhi stok dan kelayakan batch fisik.

Cold Chain MedTrack menyediakan simulasi alur pencatatan untuk membantu petugas mengelola data vaksin, batch, fasilitas, pengiriman, pemeriksaan suhu, dan riwayat perubahan status dari satu aplikasi. Cakupan proyek adalah demonstrasi akademik; aplikasi tidak menyediakan autentikasi atau kontrol akses berbasis akun.

## Fitur

| Modul | Fungsi |
| --- | --- |
| Dashboard | Menampilkan jumlah pengiriman per status, ringkasan dosis, jumlah data master, stok kritis, serta batch dan pengiriman karantina. Statistik diperbarui otomatis setiap 5 detik. |
| Master vaksin | Membuat, melihat, mencari, mengubah, dan menghapus produk berikut produsen dan rentang suhu. |
| Master batch | Mengelola batch, kedaluwarsa, stok, dan status QA; daftar dapat dicari dan difilter menurut produk/status QA. Penanda stok rendah memakai ambang 20 dosis. |
| Master fasilitas | Mengelola fasilitas, tipe, kota, dan alamat; daftar dapat dicari dan difilter. |
| Pengiriman | Membuat draft multi-batch, mengubah atau menghapus draft, mencari, memfilter, mengurutkan, dan melakukan pagination daftar. |
| FEFO | Mengurutkan opsi batch layak pakai menurut kedaluwarsa serta menandai batch yang direkomendasikan untuk produk yang sama. |
| QA dan karantina | Menjalankan transisi status, memeriksa rentang suhu/kelayakan/stok saat persetujuan, menyimpan suhu, dan mengarantina batch saat terjadi penyimpangan suhu. |
| Audit trail | Mencatat pembuatan dan transisi pengiriman, petugas, status, suhu inspeksi, catatan, dan waktu. |
| Penanganan kesalahan | Validasi Zod, pesan error API, penanganan constraint Prisma, empty state, serta aksi coba lagi ketika pemuatan gagal. |

## Alur Kerja

```mermaid
flowchart TB
    DRAFT["Draf<br/>DRAFT"] --> PENDING["Menunggu QA<br/>PENDING_QA"]
    PENDING -->|Lolos seluruh pemeriksaan| APPROVED["Disetujui<br/>APPROVED"]
    PENDING -->|Diputuskan untuk ditahan| QUARANTINED["Dikarantina<br/>QUARANTINED"]
    APPROVED -->|Diterima fasilitas| DELIVERED["Terkirim<br/>DELIVERED"]

    classDef draft fill:#f1f5f9,stroke:#64748b,color:#0f172a
    classDef pending fill:#fef3c7,stroke:#d97706,color:#78350f
    classDef approved fill:#dbeafe,stroke:#0284c7,color:#0c4a6e
    classDef quarantine fill:#fee2e2,stroke:#dc2626,color:#7f1d1d
    classDef delivered fill:#d1fae5,stroke:#059669,color:#064e3b
    class DRAFT draft
    class PENDING pending
    class APPROVED approved
    class QUARANTINED quarantine
    class DELIVERED delivered
```

- `DRAFT → PENDING_QA`: petugas mengajukan draft untuk diperiksa.
- `PENDING_QA → APPROVED`: QA mengisi suhu; seluruh batch harus berstatus `RELEASED`, belum kedaluwarsa, suhu memenuhi rentang semua produk, dan stok mencukupi. Stok lalu dikurangi secara atomik.
- `PENDING_QA → QUARANTINED`: QA menahan pengiriman. Jika suhu di luar batas produk, batch terkait yang berstatus rilis ikut dikarantina.
- `APPROVED → DELIVERED`: pengiriman yang disetujui ditandai terkirim.

`QUARANTINED` dan `DELIVERED` adalah status terminal. Tidak tersedia transisi keluar dari keduanya.

## Galeri Aplikasi

Pilih gambar untuk melihat resolusi penuh. Gambar ditata berpasangan agar alur dan tampilan antarmodul mudah dibandingkan.

### Dashboard

<p align="center">
  <a href="Assets/dashboard-ringkasan-distribusi.png"><img src="Assets/dashboard-ringkasan-distribusi.png" alt="Dashboard dengan ringkasan status pengiriman, dosis, master data, stok kritis, dan karantina" width="820"></a>
</p>
<p align="center"><strong>Ringkasan Distribusi</strong><br>Memantau status pengiriman, dosis, master data, stok kritis, serta batch dan pengiriman yang dikarantina.</p>

### Manajemen Pengiriman

Form pengiriman mendukung beberapa batch dan rekomendasi FEFO. Halaman detail menyediakan tindakan QA dan menampilkan audit trail.

<table>
  <tr>
    <td align="center" width="50%">
      <a href="Assets/pengiriman-01-peringatan-fefo.png"><img src="Assets/pengiriman-01-peringatan-fefo.png" alt="Form pengiriman dengan pilihan batch dan peringatan rekomendasi FEFO" width="440"></a><br>
      <strong>Peringatan FEFO</strong><br>
      <sub>Batch dengan kedaluwarsa lebih awal direkomendasikan untuk dipilih.</sub>
    </td>
    <td align="center" width="50%">
      <a href="Assets/pengiriman-02-qa-aman-audit-trail.png"><img src="Assets/pengiriman-02-qa-aman-audit-trail.png" alt="Pemeriksaan QA berhasil dengan catatan audit trail pengiriman" width="440"></a><br>
      <strong>QA Berhasil dan Audit Trail</strong><br>
      <sub>Hasil pemeriksaan dan perubahan status tercatat pada riwayat.</sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="50%">
      <a href="Assets/pengiriman-03-karantina-suhu-di-luar-batas.png"><img src="Assets/pengiriman-03-karantina-suhu-di-luar-batas.png" alt="Pengiriman dan batch dikarantina setelah suhu inspeksi melampaui batas" width="440"></a><br>
      <strong>Karantina akibat Suhu</strong><br>
      <sub>Penyimpangan suhu memicu karantina pada pengiriman dan batch terkait.</sub>
    </td>
    <td align="center" width="50%">
      <a href="Assets/error-01-pencarian-pengiriman-tanpa-hasil.png"><img src="Assets/error-01-pencarian-pengiriman-tanpa-hasil.png" alt="Tampilan daftar pengiriman saat pencarian tidak menemukan hasil" width="440"></a><br>
      <strong>Pencarian Tanpa Hasil</strong><br>
      <sub>Empty state memberi umpan balik saat tidak ada pengiriman yang cocok.</sub>
    </td>
  </tr>
</table>

### Master Data

Daftar dan formulir master data membantu mengelola produk vaksin, batch stok, dan fasilitas tujuan distribusi.

<table>
  <tr>
    <td align="center" width="50%">
      <a href="Assets/master-vaksin-daftar.png"><img src="Assets/master-vaksin-daftar.png" alt="Daftar vaksin yang menampilkan produsen dan rentang suhu penyimpanan" width="440"></a><br>
      <strong>Daftar Vaksin</strong><br>
      <sub>Melihat produk, produsen, rentang suhu, dan jumlah batch.</sub>
    </td>
    <td align="center" width="50%">
      <a href="Assets/master-vaksin-form-edit.png"><img src="Assets/master-vaksin-form-edit.png" alt="Form untuk mengubah data dan rentang suhu vaksin" width="440"></a><br>
      <strong>Form Edit Vaksin</strong><br>
      <sub>Memperbarui informasi produk dan batas suhu penyimpanannya.</sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="50%">
      <a href="Assets/master-batch-form-tambah.png"><img src="Assets/master-batch-form-tambah.png" alt="Form untuk menambahkan batch vaksin beserta stok dan tanggal kedaluwarsa" width="440"></a><br>
      <strong>Form Tambah Batch</strong><br>
      <sub>Mencatat produk, nomor batch, kedaluwarsa, stok, dan status QA.</sub>
    </td>
    <td align="center" width="50%">
      <a href="Assets/master-batch-berhasil-ditambahkan.png"><img src="Assets/master-batch-berhasil-ditambahkan.png" alt="Notifikasi berhasil dan daftar setelah batch vaksin ditambahkan" width="440"></a><br>
      <strong>Batch Berhasil Ditambahkan</strong><br>
      <sub>Menunjukkan konfirmasi dan data batch yang tersimpan.</sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="50%">
      <a href="Assets/master-fasilitas-daftar.png"><img src="Assets/master-fasilitas-daftar.png" alt="Daftar fasilitas kesehatan tujuan distribusi" width="440"></a><br>
      <strong>Daftar Fasilitas</strong><br>
      <sub>Menampilkan fasilitas yang dapat menjadi tujuan pengiriman.</sub>
    </td>
    <td align="center" width="50%">
      <a href="Assets/master-fasilitas-form-tambah.png"><img src="Assets/master-fasilitas-form-tambah.png" alt="Form untuk menambahkan fasilitas beserta tipe, kota, dan alamat" width="440"></a><br>
      <strong>Form Tambah Fasilitas</strong><br>
      <sub>Mencatat nama, tipe, kota, dan alamat fasilitas.</sub>
    </td>
  </tr>
</table>

## Arsitektur

```mermaid
flowchart TB
    B[Browser] --> F[React Frontend<br/>Vite]
    F -->|HTTP / JSON| A[Express REST API]
    A --> V[Validasi Zod]
    V --> O[Prisma ORM]
    O --> D[(PostgreSQL)]
```

React menangani halaman dan interaksi pengguna. Frontend memanggil REST API melalui HTTP/JSON. Express merutekan permintaan ke controller, Zod memvalidasi masukan, dan Prisma menjalankan query serta transaksi terhadap PostgreSQL. Respons sukses maupun error dipetakan ke tampilan web.

## Teknologi

| Kategori | Teknologi terverifikasi |
| --- | --- |
| Frontend | React 19, Vite 8, React Router 7, Tailwind CSS 4, Lucide React |
| Backend | Node.js, Express 5, CORS, dotenv |
| Database | PostgreSQL |
| ORM | Prisma 6 (`prisma`, `@prisma/client`) |
| Validasi | Zod 4 |
| Development tools | ESLint 10, Vite, Nodemon 3 |

## Perancangan Database

### ERD

<p align="center">
  <a href="Assets/ERD.png"><img src="Assets/ERD.png" alt="Diagram ERD yang memperlihatkan relasi produk vaksin, batch, fasilitas, pengiriman, item pengiriman, dan audit log" width="900"></a>
</p>
<p align="center"><em>Relasi utama menghubungkan produk dengan batch, fasilitas dengan pengiriman, serta pengiriman dengan item batch dan catatan audit.</em></p>

### Entitas dan relasi

| Entitas | Field penting | Relasi |
| --- | --- | --- |
| `VaccineProduct` | `name` (unik), `manufacturer`, `minTemp`, `maxTemp` | Satu produk memiliki banyak batch. |
| `VaccineBatch` | `productId`, `batchNumber` (unik), `expiryDate`, `availableQty`, `qaStatus`, `version` | Terhubung ke satu produk; dapat muncul di banyak item pengiriman. |
| `Facility` | `name`, `type`, `city`, `address` | Satu fasilitas dapat menerima banyak pengiriman. |
| `Shipment` | `shipmentCode` (unik), `facilityId`, `status`, `notes` | Terhubung ke satu fasilitas, banyak item, dan banyak audit log. |
| `ShipmentItem` | `shipmentId`, `batchId`, `quantity`, `inspectedTemp` | Menghubungkan pengiriman dan batch; pasangan `shipmentId`/`batchId` unik. |
| `AuditLog` | `shipmentId`, `actorName`, `action`, `fromStatus`, `toStatus`, `recordedTemp`, `notes` | Setiap catatan terkait dengan satu pengiriman. |

Enum database: `BatchQaStatus` (`RELEASED`, `QUARANTINED`, `EXPIRED`), `FacilityType` (`RUMAH_SAKIT`, `PUSKESMAS`, `KLINIK`), dan `ShipmentStatus` (`DRAFT`, `PENDING_QA`, `APPROVED`, `QUARANTINED`, `DELIVERED`).

## Struktur Direktori

```text
FP/
├── Assets/                         # ERD dan bukti screenshot
├── coldchain-project/
│   ├── backend/
│   │   ├── prisma/
│   │   │   ├── migrations/         # Migrasi awal PostgreSQL
│   │   │   ├── schema.prisma       # Model dan enum database
│   │   │   └── seed.js             # Data demonstrasi
│   │   ├── src/
│   │   │   ├── config/             # Prisma Client
│   │   │   ├── controllers/        # Logika request dan business logic
│   │   │   ├── middlewares/        # Validasi request
│   │   │   ├── routes/             # Endpoint REST
│   │   │   ├── utils/              # AppError
│   │   │   └── validators/         # Skema Zod
│   │   ├── tests/                  # Pengujian API dan koleksi HTTP
│   │   ├── .env_example
│   │   └── package.json
│   └── frontend/
│       ├── src/
│       │   ├── components/         # Komponen UI dan layout
│       │   ├── context/            # Konteks toast
│       │   ├── hooks/              # Hook data, polling, form, dan CRUD
│       │   ├── pages/              # Dashboard, pengiriman, master data
│       │   ├── services/           # Integrasi REST API
│       │   └── utils/              # Format, query, konstanta, gaya
│       ├── package.json
│       └── vite.config.js
├── progress orang 3.md             # Catatan progres frontend
└── README.md
```

## Instalasi dan Menjalankan

### Persyaratan

- Node.js dan npm yang mendukung versi Vite pada lockfile proyek.
- PostgreSQL lokal atau layanan PostgreSQL yang dapat diakses.

### 1. Siapkan Backend

```bash
cd coldchain-project/backend
npm install
```

Buat `.env` dari `.env_example` (Windows PowerShell):

```powershell
Copy-Item .env_example .env
```

Isi `DATABASE_URL` dengan connection string database milik sendiri. Terapkan migrasi dan hasilkan Prisma Client:

```bash
npx prisma migrate deploy
npx prisma generate
```

Seed opsional untuk data demonstrasi:

```bash
npx prisma db seed
```

> [!WARNING]
> `seed.js` menghapus data pada tabel aplikasi sebelum mengisi data demo. Jalankan hanya pada database lokal/uji yang boleh di-reset.

Jalankan server:

```bash
npm run dev
```

API memakai port `5000` secara default. Health check tersedia di `/api/health`.

### 2. Siapkan Frontend

Pada terminal terpisah:

```bash
cd coldchain-project/frontend
npm install
npm run dev
```

Buka URL yang dicetak Vite, biasanya `http://localhost:5173`.

## Environment Variables

| Variabel | Digunakan oleh | Fungsi | Contoh aman | Wajib? |
| --- | --- | --- | --- | --- |
| `PORT` | Backend | Port Express; default kode adalah `5000`. | `5000` | Tidak |
| `DATABASE_URL` | Backend/Prisma | Connection string PostgreSQL. | `postgresql://USER:PASSWORD@HOST:5432/DB?schema=public` | Ya |
| `VITE_API_BASE_URL` | Frontend | Alamat dasar API; default `http://localhost:5000/api`. | `http://localhost:5000/api` | Tidak |
| `API_BASE_URL` | Skrip pengujian backend | URL API untuk `tests/demo-tests.js`; default `http://localhost:5000/api`. | `http://localhost:5000/api` | Tidak |

Simpan rahasia database hanya di `.env` lokal; jangan commit kredensial.

## REST API

Semua rute utama memakai prefix `/api`. Respons sukses umumnya berbentuk `{ "success": true, "message": "...", "data": ... }`; daftar shipment juga memuat `pagination`. Error terpusat berbentuk `{ "success": false, "message": "...", "errors": ... }`.

### Health Check dan dashboard

| Method | Endpoint | Fungsi / parameter utama |
| --- | --- | --- |
| `GET` | `/` | Pesan selamat datang dan lokasi health check. |
| `GET` | `/api/health` | Memeriksa koneksi database dan jumlah batch. |
| `GET` | `/api/dashboard/stats` | Statistik dashboard; `criticalThreshold` opsional, default 20. |
| `GET` | `/api/dashboard/summary` | Alias untuk handler statistik yang sama. |

### Data vaksin, batch, dan fasilitas

| Method | Endpoint | Fungsi / parameter utama |
| --- | --- | --- |
| `GET` | `/api/products` | Daftar; query `search`. |
| `GET` | `/api/products/:id` | Detail produk. |
| `POST` | `/api/products` | Membuat produk; nama, produsen, suhu minimum/maksimum. |
| `PUT` | `/api/products/:id` | Mengubah produk. |
| `DELETE` | `/api/products/:id` | Menghapus produk jika relasi mengizinkan. |
| `GET` | `/api/batches` | Daftar; query `search`, `productId`, `qaStatus`. |
| `GET` | `/api/batches/:id` | Detail batch. |
| `POST` | `/api/batches` | Membuat batch. |
| `PUT` | `/api/batches/:id` | Mengubah batch. |
| `DELETE` | `/api/batches/:id` | Menghapus batch jika belum dipakai item pengiriman. |
| `GET` | `/api/facilities` | Daftar; query `search`, `type`, `city`. |
| `GET` | `/api/facilities/:id` | Detail fasilitas. |
| `POST` | `/api/facilities` | Membuat fasilitas. |
| `PUT` | `/api/facilities/:id` | Mengubah fasilitas. |
| `DELETE` | `/api/facilities/:id` | Menghapus fasilitas jika belum memiliki pengiriman. |

### Opsi form

| Method | Endpoint | Fungsi / parameter utama |
| --- | --- | --- |
| `GET` | `/api/options/batches` | Batch rilis, belum kedaluwarsa, stok positif; query opsional `productId`; urutan FEFO. |
| `GET` | `/api/options/facilities` | Opsi fasilitas tujuan. |
| `GET` | `/api/options/products` | Opsi produk dan rentang suhu. |

### Pengiriman dan QA

| Method | Endpoint | Fungsi / parameter utama |
| --- | --- | --- |
| `GET` | `/api/shipments` | Daftar; query `search`, `status`, `facilityId`, `sortBy`, `sortOrder`, `page`, `limit`. |
| `POST` | `/api/shipments` | Membuat draft dengan `facilityId` dan `items` berisi `batchId` serta `quantity`. |
| `GET` | `/api/shipments/:id` | Detail, item, audit log, dan status berikutnya yang diizinkan. |
| `PUT` | `/api/shipments/:id` | Mengubah draft saja. |
| `DELETE` | `/api/shipments/:id` | Menghapus draft saja. |
| `PATCH` | `/api/shipments/:id/transition` | Transisi status; body memuat `targetStatus`, `actorName`, opsional `recordedTemp`, `notes`. |

Error validasi/aturan bisnis umumnya `400`, data tidak ditemukan `404`, konflik constraint atau batch konkuren `409`, dan kesalahan server `500`. Validasi Zod berlaku pada rute yang memasang middleware `validate`; payload transisi divalidasi di controllernya.

Contoh permintaan transisi draft ke QA:

```http
PATCH /api/shipments/1/transition
Content-Type: application/json

{
  "targetStatus": "PENDING_QA",
  "actorName": "Petugas Gudang"
}
```

## Pengujian

### Otomatis

| Perintah | Cakupan |
| --- | --- |
| `npm test` atau `npm run test:demo` (backend) | Skrip `tests/demo-tests.js`: health/dashboard, opsi FEFO, validasi, query shipment, transisi ilegal, kompetisi stok, dan karantina akibat suhu. Backend harus sudah berjalan. Skrip membuat data demo tambahan di database dan tidak membersihkan seluruh data uji. |
| `npm run lint` (frontend) | ESLint pada frontend. |
| `npm run build` (frontend) | Build produksi Vite. |

Perintah di atas didokumentasikan dari `package.json`; hasil pengujian terbaru belum dijalankan dalam audit ini.

### Bukti pengujian manual

| ID | Skenario dan hasil yang diharapkan | Bukti |
| --- | --- | --- |
| S-01 | Memilih batch CoronaVac yang kedaluwarsanya lebih jauh menampilkan rekomendasi FEFO `SNV-2026-A01`. | [FEFO](Assets/pengiriman-01-peringatan-fefo.png) |
| S-02 | Suhu CoronaVac `3°C` memungkinkan persetujuan; audit trail mencatat persetujuan dan pengiriman. | [QA aman](Assets/pengiriman-02-qa-aman-audit-trail.png) |
| S-03 | Suhu `10°C` menyebabkan pengiriman dikarantina dan batch rilis terkait ikut dikarantina. | [Karantina](Assets/pengiriman-03-karantina-suhu-di-luar-batas.png) |
| E-01 | Pencarian `TIDAK-ADA-XYZ` menunjukkan total nol dan empty state. | [Pencarian kosong](Assets/error-01-pencarian-pengiriman-tanpa-hasil.png) |
| M-01 | Batch Polio `OPV-2026-01`, 250 dosis, berhasil ditambahkan. | [Batch](Assets/master-batch-berhasil-ditambahkan.png) |
| M-02 | Puskesmas ITS tampil pada daftar fasilitas setelah dibuat. | [Fasilitas](Assets/master-fasilitas-daftar.png) |

## Aturan Bisnis

- **FEFO:** opsi pengiriman hanya memuat batch `RELEASED`, belum kedaluwarsa, dan stok lebih dari nol. Batch diurutkan dari kedaluwarsa paling awal; frontend memberi peringatan jika pilihan bukan rekomendasi.
- **Stok:** jumlah item adalah bilangan bulat minimal satu. Persetujuan memeriksa stok lagi, lalu mengurangi stok di dalam transaksi dengan pemeriksaan `version` dan stok minimal yang diminta.
- **QA:** suhu wajib saat menyetujui. Nilai suhu harus berada dalam rentang aman setiap produk pada pengiriman; batch harus rilis dan belum kedaluwarsa.
- **Karantina:** transisi `PENDING_QA → QUARANTINED` mencatat suhu (jika ada). Bila di luar batas produk, batch terkait yang rilis ikut dikarantina.
- **Audit trail:** pembuatan dan transisi status disimpan sebagai audit log terkait shipment.
- **State machine:** hanya transisi yang ditentukan di atas yang diperbolehkan; status karantina dan terkirim bersifat terminal.

## Tim Pengembang

| No. | Nama | NRP |
| ---: | --- | ---: |
| 1 | Barra Ahza Fakhrullah | 5027251023 |
| 2 | Riezco Eka Bayu Witantra | 5027251057 |
| 3 | Muhammad Ridwan | 5027251113 |
| 4 | Muhamad Nasrulhaq | 5027251117 |
