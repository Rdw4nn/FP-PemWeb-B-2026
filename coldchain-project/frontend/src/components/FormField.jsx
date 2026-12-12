import { useId } from 'react';
import { inputClassName, inputErrorRing, inputNormalRing } from '../utils/styles';

/** Normalisasi pesan error: string atau array string dari Zod fieldErrors. */
function toMessage(error) {
  if (!error) return null;
  if (Array.isArray(error)) return error.filter(Boolean).join(', ') || null;
  return String(error);
}

/**
 * Label + kontrol input + pesan error.
 * @param {{ label: string, name: string, as?: 'input'|'select'|'textarea', error?: string|string[],
 *           hint?: string, required?: boolean, children?: React.ReactNode, className?: string }
 *        & Record<string, any>} props
 *   `children` dipakai sebagai <option> ketika as="select". Props lain diteruskan ke elemen input.
 */
export default function FormField({
  label,
  name,
  as = 'input',
  error,
  hint,
  required = false,
  children,
  className = '',
  ...inputProps
}) {
  const id = useId();
  const message = toMessage(error);
  const describedBy = message ? `${id}-error` : hint ? `${id}-hint` : undefined;
  const Component = as;
  const controlProps = {
    id,
    name,
    'aria-invalid': message ? 'true' : undefined,
    'aria-describedby': describedBy,
    'aria-required': required || undefined,
    className: `${inputClassName} ${message ? inputErrorRing : inputNormalRing} ${
      as === 'textarea' ? 'min-h-24' : ''
    }`,
    ...inputProps,
  };

  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1 block text-sm font-medium text-slate-700">
        {label}
        {required && (
          <span className="ml-0.5 text-red-600" aria-hidden="true">
            *
          </span>
        )}
      </label>
      {as === 'select' ? <select {...controlProps}>{children}</select> : <Component {...controlProps} />}
      {message ? (
        <p id={`${id}-error`} className="mt-1 text-xs text-red-600">
          {message}
        </p>
      ) : (
        hint && (
          <p id={`${id}-hint`} className="mt-1 text-xs text-slate-500">
            {hint}
          </p>
        )
      )}
    </div>
  );
}
