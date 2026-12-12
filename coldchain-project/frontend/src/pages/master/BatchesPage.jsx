import { useCallback, useState } from 'react';
import { Plus } from 'lucide-react';
import PageHeader from '../../components/PageHeader';
import SearchInput from '../../components/SearchInput';
import FormField from '../../components/FormField';
import Button from '../../components/Button';
import StatusBadge from '../../components/StatusBadge';
import ConfirmDialog from '../../components/ConfirmDialog';
import MasterTable from '../../components/master/MasterTable';
import RowActions from '../../components/master/RowActions';
import FormModal from '../../components/master/FormModal';
import BatchForm from '../../components/master/BatchForm';
import { useAsync } from '../../hooks/useAsync';
import { useDebounce } from '../../hooks/useDebounce';
import { useCrudManager } from '../../hooks/useCrudManager';
import { batchService, getProductOptions } from '../../services/masterService';
import { BATCH_QA_STATUS, BATCH_QA_STATUS_ORDER, LOW_STOCK_THRESHOLD } from '../../utils/constants';
import { formatDate, formatNumber, isExpired } from '../../utils/format';
import { cardClassName } from '../../utils/styles';

const FORM_ID = 'batch-form';

function ExpiryCell({ batch }) {
  const expired = isExpired(batch.expiryDate);
  return (
    <div className="whitespace-nowrap">
      <span className={expired ? 'font-medium text-red-700' : ''}>{formatDate(batch.expiryDate, { dateOnly: true })}</span>
      {expired && (
        <span className="ml-2 rounded-md bg-red-100 px-1.5 py-0.5 text-[11px] font-semibold text-red-700">
          Lewat tanggal
        </span>
      )}
    </div>
  );
}

function StockCell({ batch }) {
  const low = batch.availableQty <= LOW_STOCK_THRESHOLD;
  return (
    <div className="whitespace-nowrap">
      <span className={`tabular-nums ${low ? 'font-semibold text-amber-700' : ''}`}>
        {formatNumber(batch.availableQty)}
      </span>
      {low && (
        <span className="ml-2 rounded-md bg-amber-100 px-1.5 py-0.5 text-[11px] font-semibold text-amber-800">
          Stok rendah
        </span>
      )}
    </div>
  );
}

export default function BatchesPage() {
  const [search, setSearch] = useState('');
  const [productId, setProductId] = useState('');
  const [qaStatus, setQaStatus] = useState('');
  const debouncedSearch = useDebounce(search.trim(), 400);

  const fetchBatches = useCallback(
    (signal) => batchService.list({ search: debouncedSearch, productId, qaStatus }, signal),
    [debouncedSearch, productId, qaStatus]
  );
  const { data, error, loading, refreshing, reload } = useAsync(fetchBatches);

  const productOptions = useAsync(getProductOptions);
  const products = productOptions.data || [];

  const crud = useCrudManager({ service: batchService, entityLabel: 'Batch', onChanged: reload });

  const hasFilters = Boolean(debouncedSearch || productId || qaStatus);
  const resetFilters = () => {
    setSearch('');
    setProductId('');
    setQaStatus('');
  };

  const columns = [
    {
      key: 'batchNumber',
      header: 'Nomor batch',
      className: 'whitespace-nowrap',
      render: (b) => <span className="font-mono font-semibold text-slate-900">{b.batchNumber}</span>,
    },
    { key: 'product', header: 'Produk', render: (b) => b.product?.name || '-' },
    { key: 'expiry', header: 'Kedaluwarsa', render: (b) => <ExpiryCell batch={b} /> },
    { key: 'stock', header: 'Stok (dosis)', render: (b) => <StockCell batch={b} /> },
    { key: 'qa', header: 'Status QA', render: (b) => <StatusBadge status={b.qaStatus} type="qa" /> },
    {
      key: 'usage',
      header: 'Dipakai',
      align: 'right',
      render: (b) => (
        <span className="tabular-nums" title="Jumlah item pengiriman yang memakai batch ini">
          {formatNumber(b._count?.shipmentItems ?? 0)}
        </span>
      ),
    },
    {
      key: 'actions',
      header: 'Aksi',
      align: 'right',
      render: (b) => (
        <RowActions
          label={`batch ${b.batchNumber}`}
          onEdit={() => crud.openEdit(b)}
          onDelete={() => crud.requestDelete(b)}
        />
      ),
    },
  ];

  const target = crud.deleteTarget;
  const linkedItems = target?._count?.shipmentItems ?? 0;

  return (
    <>
      <PageHeader
        title="Batch Vaksin"
        description={`Kelola batch fisik vaksin. Stok ≤ ${LOW_STOCK_THRESHOLD} dosis ditandai sebagai stok rendah.`}
        actions={
          <Button icon={Plus} onClick={crud.openCreate}>
            Tambah Batch
          </Button>
        }
      />

      <div className={`${cardClassName} mb-4 grid gap-4 p-4 md:grid-cols-3`}>
        <SearchInput
          label="Cari batch"
          placeholder="Nomor batch atau nama produk..."
          value={search}
          onChange={setSearch}
        />
        <FormField
          as="select"
          label="Produk"
          name="filterProductId"
          value={productId}
          onChange={(e) => setProductId(e.target.value)}
          disabled={productOptions.loading}
        >
          <option value="">{productOptions.loading ? 'Memuat produk...' : 'Semua produk'}</option>
          {products.map((p) => (
            <option key={p.id} value={String(p.id)}>
              {p.name}
            </option>
          ))}
        </FormField>
        <FormField
          as="select"
          label="Status QA"
          name="filterQaStatus"
          value={qaStatus}
          onChange={(e) => setQaStatus(e.target.value)}
        >
          <option value="">Semua status</option>
          {BATCH_QA_STATUS_ORDER.map((status) => (
            <option key={status} value={status}>
              {BATCH_QA_STATUS[status].label}
            </option>
          ))}
        </FormField>
      </div>

      <MasterTable
        columns={columns}
        items={data}
        loading={loading}
        refreshing={refreshing}
        error={error}
        onRetry={reload}
        hasFilters={hasFilters}
        onResetFilters={resetFilters}
        filterKey={`${debouncedSearch}|${productId}|${qaStatus}`}
        entityName="batch"
        onAdd={crud.openCreate}
        addLabel="Tambah Batch"
      />

      <FormModal
        open={crud.modal.open}
        title={crud.isEditing ? 'Ubah Batch' : 'Tambah Batch'}
        formId={FORM_ID}
        saving={crud.saving}
        errorMessage={crud.serverErrors.message}
        onClose={crud.closeModal}
      >
        <BatchForm
          key={crud.modal.item?.id ?? 'new'}
          formId={FORM_ID}
          initial={crud.modal.item}
          products={products}
          productsLoading={productOptions.loading}
          serverErrors={crud.serverErrors.fields}
          disabled={crud.saving}
          onSubmit={crud.submit}
        />
      </FormModal>

      <ConfirmDialog
        open={Boolean(target)}
        title="Hapus batch?"
        message={
          <>
            <p>
              Batch <strong className="font-mono text-slate-900">{target?.batchNumber}</strong> akan dihapus permanen.
            </p>
            {linkedItems > 0 && (
              <p className="mt-2 text-amber-700">
                Batch ini dipakai pada {formatNumber(linkedItems)} item pengiriman, sehingga penghapusan kemungkinan
                ditolak oleh sistem.
              </p>
            )}
          </>
        }
        confirmLabel="Hapus"
        loading={crud.deleting}
        onConfirm={crud.confirmDelete}
        onCancel={crud.cancelDelete}
      />
    </>
  );
}
