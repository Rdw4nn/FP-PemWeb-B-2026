import { useId } from 'react';
import { inputClassName, inputErrorRing, inputNormalRing } from '../../utils/styles';

/**
 * Input kecil untuk ambang stok kritis.
 * @param {{ value: string, onChange: (value: string) => void, invalid?: boolean }} props
 */
export default function ThresholdInput({ value, onChange, invalid = false }) {
  const id = useId();
  return (
    <div className="flex items-center gap-2">
      <label htmlFor={id} className="whitespace-nowrap text-xs font-medium text-slate-600">
        Ambang stok kritis
      </label>
      <input
        id={id}
        type="number"
        min="0"
        step="1"
        inputMode="numeric"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={invalid ? 'true' : undefined}
        title={invalid ? 'Masukkan bilangan bulat ≥ 0' : undefined}
        className={`${inputClassName} ${invalid ? inputErrorRing : inputNormalRing} w-20 py-1 text-right`}
      />
      <span className="text-xs text-slate-500">dosis</span>
    </div>
  );
}
