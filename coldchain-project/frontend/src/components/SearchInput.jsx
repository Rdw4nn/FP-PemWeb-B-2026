import { useId } from 'react';
import { Search, X } from 'lucide-react';
import { inputClassName, inputNormalRing } from '../utils/styles';

/**
 * Kolom pencarian dengan ikon dan tombol hapus.
 * @param {{ value: string, onChange: (value: string) => void, label?: string, placeholder?: string,
 *           className?: string }} props
 */
export default function SearchInput({ value, onChange, label = 'Cari', placeholder = 'Cari...', className = '' }) {
  const id = useId();

  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1 block text-sm font-medium text-slate-700">
        {label}
      </label>
      <div className="relative">
        <Search
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
          aria-hidden="true"
        />
        <input
          id={id}
          type="search"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className={`${inputClassName} ${inputNormalRing} pl-9 pr-9`}
          autoComplete="off"
        />
        {value && (
          <button
            type="button"
            onClick={() => onChange('')}
            className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            aria-label="Hapus pencarian"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </div>
    </div>
  );
}
