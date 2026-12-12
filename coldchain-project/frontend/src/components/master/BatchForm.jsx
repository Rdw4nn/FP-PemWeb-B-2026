import FormField from '../FormField';
import { useFormState } from '../../hooks/useFormState';
import { BATCH_QA_STATUS, BATCH_QA_STATUS_ORDER } from '../../utils/constants';
import { formatTempRange, toDateInputValue } from '../../utils/format';

/** Validasi klien ringan untuk field yang tidak bisa dijelaskan dengan baik oleh backend. */
function validate(values) {
  const errors = {};
  if (!values.productId) errors.productId = ['Pilih produk vaksin'];
  if (!values.expiryDate) errors.expiryDate = ['Tanggal kedaluwarsa wajib diisi'];
  if (values.availableQty === '' || Number.isNaN(Number(values.availableQty))) {
    errors.availableQty = ['Jumlah stok wajib diisi dengan angka'];
  }
  return errors;
}

/**
 * Form batch vaksin.
 * @param {{ formId: string, initial?: object|null, products: object[], productsLoading?: boolean,
 *           serverErrors?: object, disabled?: boolean, onSubmit: (payload: object) => void }} props
 */
export default function BatchForm({
  formId,
  initial,
  products,
  productsLoading = false,
  serverErrors,
  disabled = false,
  onSubmit,
}) {
  const { values, handleChange, handleSubmit, errors } = useFormState(
    {
      productId: initial?.productId ? String(initial.productId) : '',
      batchNumber: initial?.batchNumber ?? '',
      expiryDate: toDateInputValue(initial?.expiryDate),
      availableQty: initial?.availableQty !== undefined ? String(initial.availableQty) : '',
      qaStatus: initial?.qaStatus ?? 'RELEASED',
    },
    validate,
    serverErrors
  );

  const submit = handleSubmit((v) =>
    onSubmit({
      productId: Number(v.productId),
      batchNumber: v.batchNumber.trim(),
      expiryDate: v.expiryDate,
      availableQty: Number(v.availableQty),
      qaStatus: v.qaStatus,
    })
  );

  const selectedProduct = products.find((p) => String(p.id) === values.productId);

  return (
    <form id={formId} onSubmit={submit} noValidate>
      <fieldset disabled={disabled} className="space-y-4">
        <FormField
          as="select"
          label="Produk vaksin"
          name="productId"
          required
          value={values.productId}
          onChange={handleChange}
          error={errors.productId}
          disabled={productsLoading}
          hint={selectedProduct ? `Suhu penyimpanan: ${formatTempRange(selectedProduct.minTemp, selectedProduct.maxTemp)}` : undefined}
        >
          <option value="">{productsLoading ? 'Memuat produk...' : '-- Pilih produk --'}</option>
          {products.map((p) => (
            <option key={p.id} value={String(p.id)}>
              {p.name} — {p.manufacturer}
            </option>
          ))}
        </FormField>
        <FormField
          label="Nomor batch"
          name="batchNumber"
          required
          value={values.batchNumber}
          onChange={handleChange}
          error={errors.batchNumber}
          placeholder="mis. SNV-2026-A01"
          autoComplete="off"
          hint="Minimal 3 karakter dan harus unik."
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            label="Tanggal kedaluwarsa"
            name="expiryDate"
            type="date"
            required
            value={values.expiryDate}
            onChange={handleChange}
            error={errors.expiryDate}
          />
          <FormField
            label="Stok tersedia (dosis)"
            name="availableQty"
            type="number"
            min="0"
            step="1"
            required
            value={values.availableQty}
            onChange={handleChange}
            error={errors.availableQty}
            placeholder="0"
          />
        </div>
        <FormField
          as="select"
          label="Status QA"
          name="qaStatus"
          value={values.qaStatus}
          onChange={handleChange}
          error={errors.qaStatus}
        >
          {BATCH_QA_STATUS_ORDER.map((status) => (
            <option key={status} value={status}>
              {BATCH_QA_STATUS[status].label}
            </option>
          ))}
        </FormField>
      </fieldset>
    </form>
  );
}
