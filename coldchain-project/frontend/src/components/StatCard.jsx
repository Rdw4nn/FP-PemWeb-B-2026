import { formatNumber } from '../utils/format';

const ACCENTS = {
  slate: 'bg-slate-100 text-slate-600',
  amber: 'bg-amber-100 text-amber-700',
  sky: 'bg-sky-100 text-sky-700',
  red: 'bg-red-100 text-red-700',
  emerald: 'bg-emerald-100 text-emerald-700',
  violet: 'bg-violet-100 text-violet-700',
  indigo: 'bg-indigo-100 text-indigo-700',
};

/**
 * Kartu statistik angka.
 * @param {{ label: string, value: number, icon?: React.ElementType, accent?: keyof ACCENTS,
 *           suffix?: string, hint?: string, highlight?: boolean }} props
 */
export default function StatCard({ label, value, icon: Icon, accent = 'slate', suffix, hint, highlight = false }) {
  return (
    <div
      className={`rounded-xl border bg-white p-4 shadow-sm ${
        highlight ? 'border-sky-300 ring-1 ring-sky-200' : 'border-slate-200'
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <p className="text-sm font-medium text-slate-500">{label}</p>
        {Icon && (
          <span className={`rounded-lg p-1.5 ${ACCENTS[accent] || ACCENTS.slate}`}>
            <Icon className="h-4 w-4" aria-hidden="true" />
          </span>
        )}
      </div>
      <p className="mt-2 text-2xl font-bold tabular-nums text-slate-900">
        {formatNumber(value)}
        {suffix && <span className="ml-1 text-sm font-medium text-slate-500">{suffix}</span>}
      </p>
      {hint && <p className="mt-1 text-xs text-slate-500">{hint}</p>}
    </div>
  );
}
