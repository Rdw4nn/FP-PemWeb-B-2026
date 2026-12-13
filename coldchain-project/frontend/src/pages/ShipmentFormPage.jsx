// Dikerjakan oleh Orang 4 - ganti file ini
// ini milik ciko - awal
// Import hook, service, dan komponen yang mendukung form pengajuan pengiriman.
import { Link, useNavigate } from 'react-router-dom';
// ini milik ciko - akhir
import { ArrowLeft } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import { cardClassName } from '../utils/styles';
// ini milik ciko - awal
import { useCallback, useState } from 'react';
import { getFacilityOptions } from '../services/masterService';
import { getUsableBatchOptions } from '../services/shipmentService';
import { createShipment } from '../services/shipmentService';
import Button from '../components/Button';
import { useToast } from '../hooks/useToast';
import { useAsync } from '../hooks/useAsync';
import { getErrorMessage } from '../utils/format';
// ini milik ciko - akhir

export default function ShipmentFormPage() {
  // ini milik ciko - awal
  // Memuat opsi fasilitas dan batch layak pakai secara bersamaan dengan dukungan pembatalan request.
  const loadOptions = useCallback(async (signal) => {
    // Mengambil kedua sumber opsi sekaligus agar form siap lebih cepat.
    const [facilities, batches] = await Promise.all([
      getFacilityOptions(signal),
      getUsableBatchOptions({}, signal),
    ]);

    return { facilities, batches };
  }, []);

  const {
    data: options,
    error,
    loading,
    reload,
  } = useAsync(loadOptions);
  // ini milik ciko - akhir

  // ini milik ciko - awal
  // Menyimpan fasilitas yang dipilih dan isi setiap baris batch.
  const [facilityId, setFacilityId] = useState('');
  const [items, setItems] = useState([{ batchId: '', quantity: '1' }]);

  // Menambahkan baris batch baru dengan jumlah awal satu dosis.
  function addItemRow() {
    setItems((currentItems) => [...currentItems, { batchId: '', quantity: '1' }]);
  }

  // Mengubah satu field pada baris batch yang ditargetkan.
  function updateItemRow(index, field, value) {
    setItems((currentItems) =>
      currentItems.map((item, itemIndex) =>
        itemIndex === index ? { ...item, [field]: value } : item
      )
    );
  }

  // Menghapus baris batch berdasarkan indeksnya.
  function removeItemRow(index) {
    setItems((currentItems) => currentItems.filter((_, itemIndex) => itemIndex !== index));
  }
  // ini milik ciko - akhir

  // ini milik ciko - awal
  // Memvalidasi pilihan dan stok, membuat draft melalui API, lalu membuka halaman detailnya.
  const navigate = useNavigate();
  const toast = useToast();
  const [actorName, setActorName] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  async function handleSubmit(event) {
    event.preventDefault();
    // Menghapus pesan error lama sebelum validasi dan submit berikutnya.
    setSubmitError('');

    // Memastikan fasilitas tujuan sudah dipilih.
    if (!facilityId) {
      setSubmitError('Pilih fasilitas tujuan terlebih dahulu.');
      return;
    }

    // Memastikan semua baris mempunyai batch yang dipilih.
    if (items.some((item) => !item.batchId)) {
      setSubmitError('Pilih batch untuk setiap baris.');
      return;
    }

    const selectedBatchIds = items.map((item) => item.batchId);
    // Mencegah batch yang sama dimasukkan lebih dari satu kali.
    if (new Set(selectedBatchIds).size !== selectedBatchIds.length) {
      setSubmitError('Batch yang sama tidak boleh dipilih lebih dari satu kali.');
      return;
    }

    // Memeriksa jumlah dosis dan memastikan tiap baris tidak melebihi stok batch.
    for (const item of items) {
      const batch = options.batches.find((option) => String(option.id) === item.batchId);
      const quantity = Number(item.quantity);

      if (!Number.isInteger(quantity) || quantity < 1) {
        setSubmitError('Jumlah dosis harus berupa bilangan bulat minimal 1.');
        return;
      }

      if (!batch || quantity > batch.availableQty) {
        setSubmitError('Jumlah dosis melebihi stok batch yang tersedia.');
        return;
      }
    }

    // Mengirim draft ke backend, lalu membuka detail jika penyimpanan berhasil.
    setSubmitting(true);
    try {
      // Mengubah nilai input string menjadi angka sesuai kontrak API.
      const response = await createShipment({
        facilityId: Number(facilityId),
        actorName: actorName.trim() || undefined,
        notes: notes.trim() || undefined,
        items: items.map((item) => ({
          batchId: Number(item.batchId),
          quantity: Number(item.quantity),
        })),
      });

      // Memberi notifikasi keberhasilan dan berpindah ke halaman detail draft.
      toast.success('Draft pengiriman berhasil dibuat.');
      navigate(`/shipments/${response.data.id}`);
    } catch (requestError) {
      // Menampilkan pesan kegagalan dari backend pada form dan toast.
      const message = getErrorMessage(requestError);
      setSubmitError(message);
      toast.error(message);
    } finally {
      // Mengaktifkan kembali tombol setelah request selesai.
      setSubmitting(false);
    }
  }
  // ini milik ciko - akhir

  return (
    <>
      <PageHeader
        title="Buat Pengiriman Baru"
        description="Halaman placeholder untuk pembuatan pengiriman."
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
      {/* Menampilkan status pemuatan atau error, dan merender form setelah opsi berhasil dimuat. */}
      {loading ? (
        // Menandai bahwa opsi form sedang diambil dari API.
        <div className={`${cardClassName} p-6 text-sm text-slate-600`} role="status">
          Memuat fasilitas dan batch...
        </div>
      ) : error ? (
        // Menampilkan kegagalan pemuatan opsi dan menyediakan tombol untuk mencoba lagi.
        <div className={`${cardClassName} p-6`} role="alert">
          <p className="text-sm text-red-700">{getErrorMessage(error)}</p>
          <button
            type="button"
            onClick={reload}
            className="mt-3 rounded-lg bg-white px-3.5 py-2 text-sm font-medium text-slate-700 ring-1 ring-inset ring-slate-300 hover:bg-slate-50"
          >
            Coba lagi
          </button>
        </div>
      ) : options ? (
        // Menyajikan pilihan fasilitas, item batch, metadata, dan tombol simpan draft.
        <form onSubmit={handleSubmit} className={`${cardClassName} space-y-6 p-6`}>
          {/* Mengikat pilihan fasilitas tujuan ke state form. */}
          <div>
            <label htmlFor="facilityId" className="mb-1 block text-sm font-medium text-slate-700">
              Fasilitas tujuan <span className="text-red-600">*</span>
            </label>
            <select
              id="facilityId"
              value={facilityId}
              onChange={(event) => setFacilityId(event.target.value)}
              className="block w-full rounded-lg border-0 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm ring-1 ring-inset ring-slate-300 focus:ring-2 focus:ring-inset focus:ring-sky-500"
              required
            >
              <option value="">Pilih fasilitas</option>
              {options.facilities.map((facility) => (
                <option key={facility.id} value={facility.id}>
                  {facility.name} — {facility.city}
                </option>
              ))}
            </select>
          </div>

          {/* Menampilkan baris batch multi-item dan informasi rekomendasi FEFO. */}
          <section aria-labelledby="shipment-items-title">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 id="shipment-items-title" className="text-base font-semibold text-slate-900">
                  Batch vaksin
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Pilih satu atau lebih batch yang akan dikirim.
                </p>
              </div>
              <button
                type="button"
                onClick={addItemRow}
                className="rounded-lg bg-sky-50 px-3.5 py-2 text-sm font-medium text-sky-700 hover:bg-sky-100"
              >
                Tambah batch
              </button>
            </div>

            <div className="space-y-4">
              {/* Merender satu kartu input untuk setiap batch yang akan dikirim. */}
              {items.map((item, index) => (
                <div key={index} className="grid gap-3 rounded-lg border border-slate-200 p-4 sm:grid-cols-[1fr_160px_auto]">
                  <div>
                    <label htmlFor={`batch-${index}`} className="mb-1 block text-sm font-medium text-slate-700">
                      Batch {index + 1}
                    </label>
                    <select
                      id={`batch-${index}`}
                      value={item.batchId}
                      onChange={(event) => updateItemRow(index, 'batchId', event.target.value)}
                      className="block w-full rounded-lg border-0 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm ring-1 ring-inset ring-slate-300 focus:ring-2 focus:ring-inset focus:ring-sky-500"
                    >
                      <option value="">Pilih batch</option>
                      {options.batches.map((batch) => (
                        <option key={batch.id} value={batch.id}>
                          {batch.product.name} — {batch.batchNumber} — stok {batch.availableQty} — kedaluwarsa{' '}
                          {new Date(batch.expiryDate).toLocaleDateString('id-ID')}
                          {batch.isFefoPriority ? ' — FEFO disarankan' : ''}
                        </option>
                      ))}
                    </select>
                    {/* ini milik ciko - awal */}
                    {/* Mengingatkan pengguna bila batch yang dipilih bukan prioritas FEFO produk tersebut. */}
                    {options.batches.find((batch) => String(batch.id) === item.batchId)?.fefoRecommendedBatch && (
                      <p className="mt-2 rounded-md bg-amber-50 p-2 text-xs text-amber-800" role="status">
                        FEFO menyarankan batch{' '}
                        {
                          options.batches.find((batch) => String(batch.id) === item.batchId)
                            .fefoRecommendedBatch.batchNumber
                        } karena tanggal kedaluwarsanya lebih dekat.
                      </p>
                    )}
                    {/* ini milik ciko - akhir */}
                  </div>

                  <div>
                    {/* Menerima jumlah dosis yang diminta untuk batch ini. */}
                    <label htmlFor={`quantity-${index}`} className="mb-1 block text-sm font-medium text-slate-700">
                      Jumlah dosis
                    </label>
                    <input
                      id={`quantity-${index}`}
                      type="number"
                      min="1"
                      value={item.quantity}
                      onChange={(event) => updateItemRow(index, 'quantity', event.target.value)}
                      className="block w-full rounded-lg border-0 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm ring-1 ring-inset ring-slate-300 focus:ring-2 focus:ring-inset focus:ring-sky-500"
                    />
                  </div>

                  {/* Menghapus baris batch yang tidak diperlukan, dengan satu baris minimum. */}
                  <button
                    type="button"
                    onClick={() => removeItemRow(index)}
                    disabled={items.length === 1}
                    className="self-end rounded-lg px-3 py-2 text-sm font-medium text-red-700 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-40"
                    aria-label={`Hapus baris batch ${index + 1}`}
                  >
                    Hapus
                  </button>
                </div>
              ))}
            </div>
          </section>
          {/* ini milik ciko - awal */}
          {/* Mengumpulkan metadata opsional, error submit, dan tombol pembuatan draft. */}
          <div className="grid gap-4 border-t border-slate-200 pt-5 sm:grid-cols-2">
            {/* Menyimpan identitas petugas pembuat draft bila diisi. */}
            <div>
              <label htmlFor="actorName" className="mb-1 block text-sm font-medium text-slate-700">
                Nama petugas <span className="text-slate-400">(opsional)</span>
              </label>
              <input
                id="actorName"
                value={actorName}
                onChange={(event) => setActorName(event.target.value)}
                minLength={2}
                className="block w-full rounded-lg border-0 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm ring-1 ring-inset ring-slate-300 focus:ring-2 focus:ring-inset focus:ring-sky-500"
                placeholder="Contoh: Ciko"
              />
            </div>

            {/* Menyimpan catatan tambahan pada draft pengiriman. */}
            <div>
              <label htmlFor="notes" className="mb-1 block text-sm font-medium text-slate-700">
                Catatan <span className="text-slate-400">(opsional)</span>
              </label>
              <textarea
                id="notes"
                value={notes}
                onChange={(event) => setNotes(event.target.value)}
                rows={3}
                className="block w-full rounded-lg border-0 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm ring-1 ring-inset ring-slate-300 focus:ring-2 focus:ring-inset focus:ring-sky-500"
                placeholder="Catatan tambahan untuk pengiriman"
              />
            </div>
          </div>

          {/* Menampilkan validasi lokal atau pesan error dari backend. */}
          {submitError && (
            <div role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
              {submitError}
            </div>
          )}

          {/* Mengirim form dan menampilkan loading selama draft disimpan. */}
          <div className="flex justify-end border-t border-slate-200 pt-5">
            <Button type="submit" loading={submitting}>
              Buat draft pengiriman
            </Button>
          </div>
          {/* ini milik ciko - akhir */}
        </form>
      ) : null}
      {/* ini milik ciko - akhir */}
    </>
  );
}
