import { useCallback, useState } from 'react';

/**
 * State form sederhana + validasi sisi klien + penggabungan error dari server.
 *
 * - Error server (fieldErrors Zod) disembunyikan untuk field yang sudah diubah sejak submit terakhir.
 * - Error klien diutamakan di atas error server.
 *
 * @param {Record<string, string>} initialValues
 * @param {(values: Record<string, string>) => Record<string, string[]>} validate validasi klien ringan
 * @param {Record<string, string[]>} [serverErrors]
 */
export function useFormState(initialValues, validate, serverErrors = {}) {
  const [values, setValues] = useState(initialValues);
  const [clientErrors, setClientErrors] = useState({});
  const [editedFields, setEditedFields] = useState({});

  const handleChange = useCallback((event) => {
    const { name, value } = event.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    setEditedFields((prev) => (prev[name] ? prev : { ...prev, [name]: true }));
    setClientErrors((prev) => {
      if (!prev[name]) return prev;
      const next = { ...prev };
      delete next[name];
      return next;
    });
  }, []);

  const handleSubmit = (onValid) => (event) => {
    event.preventDefault();
    const errors = validate(values);
    setClientErrors(errors);
    setEditedFields({});
    if (Object.keys(errors).length === 0) onValid(values);
  };

  const errors = {};
  Object.entries(serverErrors || {}).forEach(([field, messages]) => {
    if (!editedFields[field]) errors[field] = messages;
  });
  Object.assign(errors, clientErrors);

  return { values, handleChange, handleSubmit, errors };
}
