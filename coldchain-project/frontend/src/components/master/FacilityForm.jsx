import FormField from '../FormField';
import { useFormState } from '../../hooks/useFormState';
import { FACILITY_TYPE, FACILITY_TYPE_ORDER } from '../../utils/constants';

function validate(values) {
  const errors = {};
  if (!values.type) errors.type = ['Pilih tipe fasilitas kesehatan'];
  return errors;
}

/**
 * Form fasilitas kesehatan.
 * @param {{ formId: string, initial?: object|null, serverErrors?: object, disabled?: boolean,
 *           onSubmit: (payload: object) => void }} props
 */
export default function FacilityForm({ formId, initial, serverErrors, disabled = false, onSubmit }) {
  const { values, handleChange, handleSubmit, errors } = useFormState(
    {
      name: initial?.name ?? '',
      type: initial?.type ?? '',
      city: initial?.city ?? '',
      address: initial?.address ?? '',
    },
    validate,
    serverErrors
  );

  const submit = handleSubmit((v) =>
    onSubmit({
      name: v.name.trim(),
      type: v.type,
      city: v.city.trim(),
      address: v.address.trim(),
    })
  );

  return (
    <form id={formId} onSubmit={submit} noValidate>
      <fieldset disabled={disabled} className="space-y-4">
        <FormField
          label="Nama fasilitas"
          name="name"
          required
          value={values.name}
          onChange={handleChange}
          error={errors.name}
          placeholder="mis. RSUD Dr. Soetomo"
          autoComplete="off"
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            as="select"
            label="Tipe"
            name="type"
            required
            value={values.type}
            onChange={handleChange}
            error={errors.type}
          >
            <option value="">-- Pilih tipe --</option>
            {FACILITY_TYPE_ORDER.map((type) => (
              <option key={type} value={type}>
                {FACILITY_TYPE[type].label}
              </option>
            ))}
          </FormField>
          <FormField
            label="Kota"
            name="city"
            required
            value={values.city}
            onChange={handleChange}
            error={errors.city}
            placeholder="mis. Surabaya"
          />
        </div>
        <FormField
          as="textarea"
          label="Alamat lengkap"
          name="address"
          required
          value={values.address}
          onChange={handleChange}
          error={errors.address}
          placeholder="Nama jalan, nomor, kecamatan..."
          rows={3}
        />
      </fieldset>
    </form>
  );
}
