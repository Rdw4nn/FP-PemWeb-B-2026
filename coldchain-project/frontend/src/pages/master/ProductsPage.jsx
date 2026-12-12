import { useCallback, useState } from 'react';
import { Plus } from 'lucide-react';
import PageHeader from '../../components/PageHeader';
import SearchInput from '../../components/SearchInput';
import Button from '../../components/Button';
import ConfirmDialog from '../../components/ConfirmDialog';
import MasterTable from '../../components/master/MasterTable';
import RowActions from '../../components/master/RowActions';
import FormModal from '../../components/master/FormModal';
import ProductForm from '../../components/master/ProductForm';
import { useAsync } from '../../hooks/useAsync';
import { useDebounce } from '../../hooks/useDebounce';
import { useCrudManager } from '../../hooks/useCrudManager';
import { productService } from '../../services/masterService';
import { formatNumber, formatTempRange } from '../../utils/format';
import { cardClassName } from '../../utils/styles';

const FORM_ID = 'product-form';

export default function ProductsPage() {
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search.trim(), 400);

  const fetchProducts = useCallback(
    (signal) => productService.list({ search: debouncedSearch }, signal),
    [debouncedSearch]
  );
  const { data, error, loading, refreshing, reload } = useAsync(fetchProducts);

  const crud = useCrudManager({ service: productService, entityLabel: 'Produk vaksin', onChanged: reload });

  const columns = [
    {
      key: 'name',
      header: 'Nama vaksin',
      render: (p) => <span className="font-medium text-slate-900">{p.name}</span>,
    },
    { key: 'manufacturer', header: 'Produsen', render: (p) => p.manufacturer },
    {
      key: 'temp',
      header: 'Suhu penyimpanan',
      className: 'whitespace-nowrap',
      render: (p) => (
        <span className="rounded-md bg-sky-50 px-2 py-0.5 text-xs font-medium text-sky-800">
          {formatTempRange(p.minTemp, p.maxTemp)}
        </span>
      ),
    },
    {
      key: 'batches',
      header: 'Jumlah batch',
      align: 'right',
      render: (p) => <span className="tabular-nums">{formatNumber(p._count?.batches ?? 0)}</span>,
    },
    {
      key: 'actions',
      header: 'Aksi',
      align: 'right',
      render: (p) => (
        <RowActions label={`vaksin ${p.name}`} onEdit={() => crud.openEdit(p)} onDelete={() => crud.requestDelete(p)} />
      ),
    },
  ];

  const target = crud.deleteTarget;
  const linkedBatches = target?._count?.batches ?? 0;

  return (
    <>
      <PageHeader
        title="Vaksin"
        description="Kelola master data produk vaksin dan rentang suhu penyimpanannya."
        actions={
          <Button icon={Plus} onClick={crud.openCreate}>
            Tambah Vaksin
          </Button>
        }
      />

      <div className={`${cardClassName} mb-4 p-4`}>
        <SearchInput
          className="max-w-md"
          label="Cari vaksin"
          placeholder="Nama vaksin atau produsen..."
          value={search}
          onChange={setSearch}
        />
      </div>

      <MasterTable
        columns={columns}
        items={data}
        loading={loading}
        refreshing={refreshing}
        error={error}
        onRetry={reload}
        hasFilters={Boolean(debouncedSearch)}
        onResetFilters={() => setSearch('')}
        filterKey={debouncedSearch}
        entityName="vaksin"
        onAdd={crud.openCreate}
        addLabel="Tambah Vaksin"
      />

      <FormModal
        open={crud.modal.open}
        title={crud.isEditing ? 'Ubah Vaksin' : 'Tambah Vaksin'}
        formId={FORM_ID}
        saving={crud.saving}
        errorMessage={crud.serverErrors.message}
        onClose={crud.closeModal}
      >
        <ProductForm
          key={crud.modal.item?.id ?? 'new'}
          formId={FORM_ID}
          initial={crud.modal.item}
          serverErrors={crud.serverErrors.fields}
          disabled={crud.saving}
          onSubmit={crud.submit}
        />
      </FormModal>

      <ConfirmDialog
        open={Boolean(target)}
        title="Hapus vaksin?"
        message={
          <>
            <p>
              Produk <strong className="text-slate-900">{target?.name}</strong> akan dihapus permanen.
            </p>
            {linkedBatches > 0 && (
              <p className="mt-2 text-amber-700">
                Produk ini masih memiliki {formatNumber(linkedBatches)} batch, sehingga penghapusan kemungkinan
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
