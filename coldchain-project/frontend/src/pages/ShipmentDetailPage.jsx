// Dikerjakan oleh Orang 4 - ganti file ini
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import { cardClassName } from '../utils/styles';
// ini milik ciko - awal
// Import hook, layanan, dan komponen untuk memuat detail serta mengelola transisi QA.
import { useCallback, useState } from 'react';
import StatusBadge from '../components/StatusBadge';
import ErrorState from '../components/ErrorState';
import { useAsync } from '../hooks/useAsync';
import { getShipmentById, transitionShipment } from '../services/shipmentService';
import Button from '../components/Button';
import { useToast } from '../hooks/useToast';
import { formatDate, formatNumber, getErrorMessage } from '../utils/format';
// ini milik ciko - akhir

export default function ShipmentDetailPage() {
  const { id } = useParams();

  // ini milik ciko - awal
  // Mengambil detail pengiriman berdasarkan ID URL dan menyediakan pemuatan ulang data.
  const fetchShipment = useCallback((signal) => getShipmentById(id, signal), [id]);
  const {
    data: shipment,
    error,
    loading,
    reload,
  } = useAsync(fetchShipment);
  // ini milik ciko - akhir

  // ini milik ciko - awal
  // Menyiapkan input petugas, suhu, catatan, validasi respons API, dan pengiriman transisi status.
  const toast = useToast();
  const [actorName, setActorName] = useState('');
  const [recordedTemp, setRecordedTemp] = useState('');
  const [transitionNotes, setTransitionNotes] = useState('');
  const [transitionError, setTransitionError] = useState('');
  const [transitioning, setTransitioning] = useState(false);

  async function handleTransition(targetStatus) {
    // Menghapus pesan validasi atau error dari percobaan transisi sebelumnya.
    setTransitionError('');

    // Memastikan nama petugas memenuhi validasi backend.
    if (actorName.trim().length < 2) {
      setTransitionError('Nama petugas wajib diisi minimal 2 karakter.');
      return;
    }

    // Persetujuan QA harus disertai suhu inspeksi.
    if (targetStatus === 'APPROVED' && recordedTemp.trim() === '') {
      setTransitionError('Suhu inspeksi QA wajib diisi saat menyetujui pengiriman.');
      return;
    }

    // Mengirim transisi dengan data QA, lalu memuat ulang status dan audit trail.
    setTransitioning(true);
    try {
      // Menyusun payload sesuai field yang diterima endpoint transisi.
      const result = await transitionShipment(id, {
        targetStatus,
        actorName: actorName.trim(),
        recordedTemp: recordedTemp.trim() === '' ? undefined : Number(recordedTemp),
        notes: transitionNotes.trim() || undefined,
      });

      // Memberi tahu hasil sukses dan mengambil detail terbaru dari backend.
      toast.success(result.message || 'Status pengiriman berhasil diperbarui.');
      reload();
    } catch (requestError) {
      // Menggabungkan detail error validasi per field jika backend mengirimkannya.
      const details = requestError.details;
      const detailMessage =
        details && typeof details === 'object'
          ? Object.values(details).flat().filter(Boolean).join(' ')
          : '';

      // Menampilkan pesan utama API beserta rincian validasi yang tersedia.
      setTransitionError(
        [getErrorMessage(requestError), detailMessage].filter(Boolean).join(' ')
      );
    } finally {
      // Menghentikan indikator loading setelah request selesai.
      setTransitioning(false);
    }
  }
  // ini milik ciko - akhir

  return (
    <>
      <PageHeader
        title={`Detail Pengiriman #${id}`}
        description="Ringkasan pengiriman, batch vaksin, dan proses QA."
        actions={
          <Link
            to="/shipments"
            className="inline-flex items-center gap-2 rounded-lg bg-white px-3.5 py-2 text-sm font-medium text-slate-700 shadow-sm ring-1 ring-inset ring-slate-300 hover:bg-slate-50"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Kembali ke Daftar
          </Link>
        }
      />
      {/* ini milik ciko - awal */}
      {/* Mengatur tampilan loading/error dan konten detail setelah data berhasil dimuat. */}
      {loading ? (
        // Memberi tanda ketika detail pengiriman sedang dimuat.
        <div className={`${cardClassName} p-6 text-sm text-slate-600`} role="status">
          Memuat detail pengiriman...
        </div>
      ) : error ? (
        // Menampilkan error pemuatan dengan opsi untuk mencoba lagi.
        <ErrorState message={getErrorMessage(error)} onRetry={reload} />
      ) : shipment ? (
        // Menyusun seluruh informasi detail menjadi kartu-kartu terpisah.
        <div className="space-y-6">
          {/* Merangkum kode, status, fasilitas, waktu pembuatan, dosis, dan catatan pengiriman. */}
          <section className={`${cardClassName} p-6`}>
            {/* Menampilkan kode pengiriman dan badge status terkini. */}
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="text-sm text-slate-500">Kode pengiriman</p>
                <h2 className="mt-1 text-lg font-semibold text-slate-900">{shipment.shipmentCode}</h2>
              </div>
              <StatusBadge status={shipment.status} />
            </div>

            {/* Menampilkan metadata utama dan ringkasan jumlah dosis. */}
            <dl className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <dt className="text-sm text-slate-500">Fasilitas tujuan</dt>
                <dd className="mt-1 font-medium text-slate-900">{shipment.facility.name}</dd>
                <dd className="text-sm text-slate-600">{shipment.facility.city}</dd>
              </div>
              <div>
                <dt className="text-sm text-slate-500">Tanggal dibuat</dt>
                <dd className="mt-1 font-medium text-slate-900">
                  {formatDate(shipment.createdAt, { withTime: true })}
                </dd>
              </div>
              <div>
                <dt className="text-sm text-slate-500">Total dosis</dt>
                <dd className="mt-1 font-medium text-slate-900">{formatNumber(shipment.totalDoses)}</dd>
              </div>
              <div>
                <dt className="text-sm text-slate-500">Catatan</dt>
                <dd className="mt-1 font-medium text-slate-900">{shipment.notes || '-'}</dd>
              </div>
            </dl>
          </section>

          {/* Menampilkan produk, batch, tanggal kedaluwarsa, dan jumlah dosis tiap item. */}
          <section className={`${cardClassName} p-6`}>
            <h2 className="text-base font-semibold text-slate-900">Batch dalam pengiriman</h2>
            <div className="mt-4 overflow-x-auto">
              {/* Merender rincian produk dan batch dalam tabel responsif. */}
              <table className="min-w-full divide-y divide-slate-200 text-sm">
                <thead className="bg-slate-50 text-left text-slate-600">
                  <tr>
                    <th className="px-3 py-2 font-medium">Produk</th>
                    <th className="px-3 py-2 font-medium">Nomor batch</th>
                    <th className="px-3 py-2 font-medium">Kedaluwarsa</th>
                    <th className="px-3 py-2 text-right font-medium">Jumlah dosis</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {shipment.items.map((item) => (
                    <tr key={item.id}>
                      <td className="px-3 py-3 text-slate-900">{item.batch.product.name}</td>
                      <td className="px-3 py-3 font-mono text-slate-700">{item.batch.batchNumber}</td>
                      <td className="px-3 py-3 text-slate-700">
                        {formatDate(item.batch.expiryDate, { dateOnly: true })}
                      </td>
                      <td className="px-3 py-3 text-right text-slate-900">{formatNumber(item.quantity)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
          {/* ini milik ciko - awal */}
          {/* Menampilkan AuditLog secara kronologis dengan pelaku, perubahan status, suhu, dan catatan. */}
          <section className={`${cardClassName} p-6`}>
            <h2 className="text-base font-semibold text-slate-900">Riwayat aktivitas</h2>
            <p className="mt-1 text-sm text-slate-500">
              Catatan perubahan status dan pemeriksaan pengiriman.
            </p>

            {shipment.auditLogs?.length ? (
              <ol className="mt-6 space-y-6 border-l border-slate-200 pl-5">
                {/* Menampilkan setiap catatan audit sesuai urutan kronologis dari API. */}
                {shipment.auditLogs.map((log) => (
                  <li key={log.id} className="relative">
                    {/* Menandai titik waktu untuk satu aktivitas pada garis timeline. */}
                    <span
                      className="absolute -left-[1.6rem] top-1 h-3 w-3 rounded-full border-2 border-white bg-sky-500 ring-1 ring-slate-200"
                      aria-hidden="true"
                    />

                    <time className="text-xs text-slate-500">
                      {formatDate(log.createdAt, { withTime: true })}
                    </time>

                    <div className="mt-1 flex flex-wrap items-center gap-2">
                      {/* Menampilkan petugas dan perpindahan status yang dicatat. */}
                      <span className="text-sm font-semibold text-slate-900">{log.actorName}</span>
                      {log.fromStatus && (
                        <>
                          <StatusBadge status={log.fromStatus} />
                          <span aria-hidden="true" className="text-slate-400">→</span>
                        </>
                      )}
                      <StatusBadge status={log.toStatus} />
                    </div>

                    {/* Menampilkan nama aksi teknis yang dicatat oleh backend. */}
                    <p className="mt-1 text-xs text-slate-500">
                      {log.action.replaceAll('_', ' ')}
                    </p>

                    {/* Menampilkan suhu hanya jika aktivitas mencatat hasil inspeksi. */}
                    {log.recordedTemp !== null && log.recordedTemp !== undefined && (
                      <p className="mt-2 text-sm text-slate-700">
                        Suhu tercatat: {log.recordedTemp}°C
                      </p>
                    )}

                    {/* Menampilkan catatan petugas jika tersedia. */}
                    {log.notes && (
                      <p className="mt-1 whitespace-pre-wrap text-sm text-slate-600">
                        {log.notes}
                      </p>
                    )}
                  </li>
                ))}
              </ol>
            ) : (
              <p className="mt-5 text-sm text-slate-500">Belum ada riwayat aktivitas.</p>
            )}
          </section>
          {/* ini milik ciko - akhir */}
          {/* ini milik ciko - awal */}
          {/* Menampilkan field dan tombol transisi yang diizinkan untuk status saat ini. */}
          {shipment.allowedNextStatuses?.length > 0 && (
            <section className={`${cardClassName} space-y-5 p-6`}>
              {/* Menjelaskan fungsi panel aksi dan keterkaitannya dengan status saat ini. */}
              <div>
                <h2 className="text-base font-semibold text-slate-900">Aksi pengiriman</h2>
                <p className="mt-1 text-sm text-slate-500">
                  Aksi yang tersedia mengikuti status pengiriman saat ini.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                {/* Meminta nama petugas yang melakukan transisi status. */}
                <div>
                  <label htmlFor="transition-actor" className="mb-1 block text-sm font-medium text-slate-700">
                    Nama petugas <span className="text-red-600">*</span>
                  </label>
                  <input
                    id="transition-actor"
                    value={actorName}
                    onChange={(event) => setActorName(event.target.value)}
                    minLength={2}
                    className="block w-full rounded-lg border-0 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm ring-1 ring-inset ring-slate-300 focus:ring-2 focus:ring-inset focus:ring-sky-500"
                    placeholder="Minimal 2 karakter"
                  />
                </div>

                {/* Meminta suhu inspeksi hanya pada tahap pemeriksaan QA. */}
                {shipment.status === 'PENDING_QA' && (
                  <div>
                    <label htmlFor="inspection-temperature" className="mb-1 block text-sm font-medium text-slate-700">
                      Suhu inspeksi QA (°C)
                    </label>
                    <input
                      id="inspection-temperature"
                      type="number"
                      step="0.1"
                      value={recordedTemp}
                      onChange={(event) => setRecordedTemp(event.target.value)}
                      className="block w-full rounded-lg border-0 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm ring-1 ring-inset ring-slate-300 focus:ring-2 focus:ring-inset focus:ring-sky-500"
                      placeholder="Contoh: 5"
                    />
                  </div>
                )}

                {/* Menyimpan catatan yang akan ditambahkan ke AuditLog transisi. */}
                <div className="sm:col-span-2">
                  <label htmlFor="transition-notes" className="mb-1 block text-sm font-medium text-slate-700">
                    Catatan QA / transisi
                  </label>
                  <textarea
                    id="transition-notes"
                    rows={3}
                    value={transitionNotes}
                    onChange={(event) => setTransitionNotes(event.target.value)}
                    className="block w-full rounded-lg border-0 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm ring-1 ring-inset ring-slate-300 focus:ring-2 focus:ring-inset focus:ring-sky-500"
                    placeholder="Catatan opsional"
                  />
                </div>
              </div>

              {/* Menampilkan pesan validasi lokal atau error dari endpoint transisi. */}
              {transitionError && (
                <div role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
                  {transitionError}
                </div>
              )}

              {/* Menampilkan hanya tombol untuk status lanjutan yang diizinkan backend. */}
              <div className="flex flex-wrap justify-end gap-3 border-t border-slate-200 pt-5">
                {shipment.allowedNextStatuses.includes('PENDING_QA') && (
                  <Button loading={transitioning} onClick={() => handleTransition('PENDING_QA')}>
                    Ajukan ke QA
                  </Button>
                )}

                {shipment.allowedNextStatuses.includes('APPROVED') && (
                  <Button loading={transitioning} onClick={() => handleTransition('APPROVED')}>
                    Setujui pengiriman
                  </Button>
                )}

                {shipment.allowedNextStatuses.includes('QUARANTINED') && (
                  <Button
                    variant="danger"
                    loading={transitioning}
                    onClick={() => handleTransition('QUARANTINED')}
                  >
                    Karantina
                  </Button>
                )}

                {shipment.allowedNextStatuses.includes('DELIVERED') && (
                  <Button loading={transitioning} onClick={() => handleTransition('DELIVERED')}>
                    Tandai terkirim
                  </Button>
                )}
              </div>
            </section>
          )}
          {/* ini milik ciko - akhir */}
        </div>
      ) : null}
      {/* ini milik ciko - akhir */}
    </>
  );
}
