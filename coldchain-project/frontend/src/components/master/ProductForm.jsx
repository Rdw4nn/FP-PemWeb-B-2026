import FormField from '../FormField';
import { useFormState } from '../../hooks/useFormState';

/** Validasi klien ringan: hanya mencegah angka kosong (backend mengubah "" menjadi 0). */
function validate(values) {
  const errors = {};
  if (values.minTemp === '' || Number.isNaN(Number(values.minTemp))) {
    errors.minTemp = ['Suhu minimum wajib diisi dengan angka'];
  }
  if (values.maxTemp === '' || Number.isNaN(Number(values.maxTemp))) {
    errors.maxTemp = ['Suhu maksimum wajib diisi dengan angka'];
  }
  return errors;
}

/**
 * Form produk vaksin.
 * @param {{ formId: string, initial?: object|null, serverErrors?: object, disabled?: boolean,
 *           onSubmit: (payload: object) => void }} props
 */
export default function ProductForm({ formId, initial, serverErrors, disabled = false, onSubmit }) {
  const { values, handleChange, handleSubmit, errors } = useFormState(
    {
      name: initial?.name ?? '',
      manufacturer: initial?.manufacturer ?? '',
      minTemp: initial?.minTemp !== undefined ? String(initial.minTemp) : '',
      maxTemp: initial?.maxTemp !== undefined ? String(initial.maxTemp) : '',
    },
    validate,
    serverErrors
  );

  const submit = handleSubmit((v) =>
    onSubmit({
      name: v.name.trim(),
      manufacturer: v.manufacturer.trim(),
      minTemp: Number(v.minTemp),
      maxTemp: Number(v.maxTemp),
    })
  );

  return (
    <form id={formId} onSubmit={submit} noValidate className="space-y-4">
      <fieldset disabled={disabled} className="space-y-4">
        <FormField
          label="Nama vaksin"
          name="name"
          required
          value={values.name}
          onChange={handleChange}
          error={errors.name}
          placeholder="mis. CoronaVac (Sinovac)"
          autoComplete="off"
        />
        <FormField
          label="Produsen"
          name="manufacturer"
          required
          value={values.manufacturer}
          onChange={handleChange}
          error={errors.manufacturer}
          placeholder="mis. Bio Farma"
          autoComplete="off"
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            label="Suhu minimum (°C)"
            name="minTemp"
            type="number"
            step="0.1"
            required
            value={values.minTemp}
            onChange={handleChange}
            error={errors.minTemp}
            placeholder="2"
          />
          <FormField
            label="Suhu maksimum (°C)"
            name="maxTemp"
            type="number"
            step="0.1"
            required
            value={values.maxTemp}
            onChange={handleChange}
            error={errors.maxTemp}
            placeholder="8"
            hint="Harus lebih besar dari suhu minimum."
          />
        </div>
      </fieldset>
    </form>
  );
}
