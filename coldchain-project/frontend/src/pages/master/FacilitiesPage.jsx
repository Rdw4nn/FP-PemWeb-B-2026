import { useCallback, useState } from 'react';
import { Plus } from 'lucide-react';
import PageHeader from '../../components/PageHeader';
import SearchInput from '../../components/SearchInput';
import FormField from '../../components/FormField';
import Button from '../../components/Button';
import ConfirmDialog from '../../components/ConfirmDialog';
import MasterTable from '../../components/master/MasterTable';
import RowActions from '../../components/master/RowActions';
import FormModal from '../../components/master/FormModal';
import FacilityForm from '../../components/master/FacilityForm';
import { useAsync } from '../../hooks/useAsync';
import { useDebounce } from '../../hooks/useDebounce';
import { useCrudManager } from '../../hooks/useCrudManager';
import { facilityService } from '../../services/masterService';
import { FACILITY_TYPE, FACILITY_TYPE_ORDER, getFacilityTypeLabel } from '../../utils/constants';
import { formatNumber } from '../../utils/format';
import { cardClassName } from '../../utils/styles';

const FORM_ID = 'facility-form';

export default function FacilitiesPage() {
  const [search, setSearch] = useState('');
  const [type, setType] = useState('');
  const debouncedSearch = useDebounce(search.trim(), 400);

  const fetchFacilities = useCallback(
    (signal) => facilityService.list({ search: debouncedSearch, type }, signal),
    [debouncedSearch, type]
  );
  const { data, error, loading, refreshing, reload } = useAsync(fetchFacilities);

  const crud = useCrudManager({ service: facilityService, entityLabel: 'Fasilitas kesehatan', onChanged: reload });

  const hasFilters = Boolean(debouncedSearch || type);
  const resetFilters = () => {
    setSearch('');
    setType('');
  };

  const columns = [
    {
      key: 'name',
      header: 'Nama fasilitas',
      render: (f) => <span className="font-medium text-slate-900">{f.name}</span>,
    },
    {
      key: 'type',
      header: 'Tipe',
      className: 'whitespace-nowrap',
      render: (f) => (
        <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700">
          {getFacilityTypeLabel(f.type)}
        </span>
      ),
    },
    { key: 'city', header: 'Kota', render: (f) => f.city },
    {
      key: 'address',
      header: 'Alamat',
      render: (f) => <span className="line-clamp-2 max-w-xs text-slate-600">{f.address}</span>,
    },
    {
      key: 'shipments',
      header: 'Pengiriman',
      align: 'right',
      render: (f) => <span className="tabular-nums">{formatNumber(f._count?.shipments ?? 0)}</span>,
    },
    {
      key: 'actions',
      header: 'Aksi',
      align: 'right',
      render: (f) => (
        <RowActions label={`faskes ${f.name}`} onEdit={() => crud.openEdit(f)} onDelete={() => crud.requestDelete(f)} />
      ),
    },
  ];

  const target = crud.deleteTarget;
  const linkedShipments = target?._count?.shipments ?? 0;

  return (
    <>
      <PageHeader
        title="Fasilitas Kesehatan"
        description="Kelola rumah sakit, puskesmas, dan klinik tujuan distribusi."
        actions={
          <Button icon={Plus} onClick={crud.openCreate}>
            Tambah Faskes
          </Button>
        }
      />

      <div className={`${cardClassName} mb-4 grid gap-4 p-4 md:grid-cols-3`}>
        <SearchInput
          className="md:col-span-2"
          label="Cari fasilitas"
          placeholder="Nama, kota, atau alamat..."
          value={search}
          onChange={setSearch}
        />
        <FormField as="select" label="Tipe" name="filterType" value={type} onChange={(e) => setType(e.target.value)}>
          <option value="">Semua tipe</option>
          {FACILITY_TYPE_ORDER.map((t) => (
            <option key={t} value={t}>
              {FACILITY_TYPE[t].label}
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
        filterKey={`${debouncedSearch}|${type}`}
        entityName="fasilitas kesehatan"
        onAdd={crud.openCreate}
        addLabel="Tambah Faskes"
      />

      <FormModal
        open={crud.modal.open}
        title={crud.isEditing ? 'Ubah Fasilitas Kesehatan' : 'Tambah Fasilitas Kesehatan'}
        formId={FORM_ID}
        saving={crud.saving}
        errorMessage={crud.serverErrors.message}
        onClose={crud.closeModal}
      >
        <FacilityForm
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
        title="Hapus fasilitas kesehatan?"
        message={
          <>
            <p>
              <strong className="text-slate-900">{target?.name}</strong> akan dihapus permanen.
            </p>
            {linkedShipments > 0 && (
              <p className="mt-2 text-amber-700">
                Fasilitas ini memiliki {formatNumber(linkedShipments)} pengiriman, sehingga penghapusan kemungkinan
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
