import { AlertTriangle, PackageCheck } from 'lucide-react';
import EmptyState from '../EmptyState';
import { formatDate, formatNumber } from '../../utils/format';
import { cardClassName } from '../../utils/styles';

/**
 * Widget daftar batch dengan stok <= ambang kritis.
 * @param {{ batches: object[], threshold: number }} props
 */
export default function CriticalStockWidget({ batches, threshold }) {
  return (
    <section className={`${cardClassName} flex flex-col`} aria-labelledby="critical-stock-title">
      <div className="flex items-center justify-between gap-2 border-b border-slate-200 px-4 py-3">
        <div className="flex items-center gap-2">
          <span className="rounded-lg bg-amber-100 p-1.5 text-amber-700">
            <AlertTriangle className="h-4 w-4" aria-hidden="true" />
          </span>
          <h2 id="critical-stock-title" className="text-sm font-semibold text-slate-900">
            Peringatan Stok Kritis
          </h2>
        </div>
        <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-800">
          {formatNumber(batches.length)} batch
        </span>
      </div>

      <div className="max-h-96 flex-1 overflow-y-auto p-4">
        {batches.length === 0 ? (
          <EmptyState
            compact
            icon={PackageCheck}
            title="Stok aman"
            description={`Tidak ada batch rilis dengan stok ≤ ${formatNumber(threshold)} dosis.`}
          />
        ) : (
          <ul className="space-y-2">
            {batches.map((batch) => (
              <li
                key={batch.id}
                className="flex items-center justify-between gap-3 rounded-lg border border-amber-200 bg-amber-50/60 px-3 py-2"
              >
                <div className="min-w-0">
                  <p className="truncate font-mono text-sm font-semibold text-slate-900">{batch.batchNumber}</p>
                  <p className="truncate text-xs text-slate-600">{batch.product?.name || '-'}</p>
                  <p className="text-xs text-slate-500">
                    Kedaluwarsa: {formatDate(batch.expiryDate, { dateOnly: true })}
                  </p>
                </div>
                <div className="shrink-0 text-right">
                  <p
                    className={`text-lg font-bold tabular-nums ${
                      batch.availableQty === 0 ? 'text-red-600' : 'text-amber-700'
                    }`}
                  >
                    {formatNumber(batch.availableQty)}
                  </p>
                  <p className="text-xs text-slate-500">dosis tersisa</p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
