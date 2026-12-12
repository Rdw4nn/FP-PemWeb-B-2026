import { Link } from 'react-router-dom';
import { ShieldAlert, ShieldCheck } from 'lucide-react';
import EmptyState from '../EmptyState';
import StatusBadge from '../StatusBadge';
import { formatDate, formatNumber } from '../../utils/format';
import { getFacilityTypeLabel, getShipmentStatusLabel } from '../../utils/constants';
import { cardClassName } from '../../utils/styles';

function SectionTitle({ children, count }) {
  return (
    <h3 className="mb-2 flex items-center justify-between text-xs font-semibold uppercase tracking-wide text-slate-500">
      {children}
      <span className="rounded-full bg-red-100 px-2 py-0.5 text-[11px] font-semibold text-red-700">
        {formatNumber(count)}
      </span>
    </h3>
  );
}

function LatestAuditLog({ log }) {
  if (!log) {
    return <p className="mt-2 text-xs italic text-slate-400">Belum ada catatan audit.</p>;
  }
  return (
    <div className="mt-2 rounded-md bg-white px-2.5 py-2 text-xs text-slate-600 ring-1 ring-red-100">
      <p>
        <span className="font-semibold text-slate-800">{log.actorName}</span> · {log.action}
        {log.fromStatus && (
          <>
            {' '}
            ({getShipmentStatusLabel(log.fromStatus)} → {getShipmentStatusLabel(log.toStatus)})
          </>
        )}
      </p>
      {log.recordedTemp !== null && log.recordedTemp !== undefined && (
        <p className="mt-0.5">Suhu tercatat: {log.recordedTemp} °C</p>
      )}
      {log.notes && <p className="mt-0.5 break-words">Catatan: {log.notes}</p>}
      <p className="mt-0.5 text-slate-400">{formatDate(log.createdAt, { withTime: true })}</p>
    </div>
  );
}

/**
 * Widget batch karantina & pengiriman karantina.
 * @param {{ batches: object[], shipments: object[] }} props
 */
export default function QuarantineWidget({ batches, shipments }) {
  const isEmpty = batches.length === 0 && shipments.length === 0;

  return (
    <section className={`${cardClassName} flex flex-col`} aria-labelledby="quarantine-title">
      <div className="flex items-center justify-between gap-2 border-b border-slate-200 px-4 py-3">
        <div className="flex items-center gap-2">
          <span className="rounded-lg bg-red-100 p-1.5 text-red-700">
            <ShieldAlert className="h-4 w-4" aria-hidden="true" />
          </span>
          <h2 id="quarantine-title" className="text-sm font-semibold text-slate-900">
            Karantina
          </h2>
        </div>
        <span className="rounded-full bg-red-100 px-2 py-0.5 text-xs font-semibold text-red-700">
          {formatNumber(batches.length + shipments.length)} item
        </span>
      </div>

      <div className="max-h-96 flex-1 space-y-4 overflow-y-auto p-4">
        {isEmpty ? (
          <EmptyState
            compact
            icon={ShieldCheck}
            title="Tidak ada karantina"
            description="Tidak ada batch maupun pengiriman yang sedang dikarantina."
          />
        ) : (
          <>
            <div>
              <SectionTitle count={batches.length}>Batch karantina</SectionTitle>
              {batches.length === 0 ? (
                <p className="text-xs text-slate-400">Tidak ada batch karantina.</p>
              ) : (
                <ul className="space-y-2">
                  {batches.map((batch) => (
                    <li
                      key={batch.id}
                      className="flex items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50/60 px-3 py-2"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-mono text-sm font-semibold text-slate-900">
                          {batch.batchNumber}
                        </p>
                        <p className="truncate text-xs text-slate-600">{batch.product?.name || '-'}</p>
                      </div>
                      <div className="shrink-0 text-right">
                        <StatusBadge status={batch.qaStatus} type="qa" />
                        <p className="mt-1 text-xs tabular-nums text-slate-500">
                          {formatNumber(batch.availableQty)} dosis
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div>
              <SectionTitle count={shipments.length}>Pengiriman karantina</SectionTitle>
              {shipments.length === 0 ? (
                <p className="text-xs text-slate-400">Tidak ada pengiriman karantina.</p>
              ) : (
                <ul className="space-y-2">
                  {shipments.map((shipment) => (
                    <li key={shipment.id} className="rounded-lg border border-red-200 bg-red-50/60 px-3 py-2">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <Link
                            to={`/shipments/${shipment.id}`}
                            className="font-mono text-sm font-semibold text-sky-700 hover:underline"
                          >
                            {shipment.shipmentCode}
                          </Link>
                          <p className="truncate text-xs text-slate-600">
                            {shipment.facility?.name || '-'}
                            {shipment.facility && (
                              <>
                                {' '}
                                · {getFacilityTypeLabel(shipment.facility.type)}, {shipment.facility.city}
                              </>
                            )}
                          </p>
                        </div>
                        <StatusBadge status={shipment.status} />
                      </div>
                      <LatestAuditLog log={shipment.auditLogs?.[0]} />
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
