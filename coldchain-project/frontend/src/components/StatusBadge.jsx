import { BATCH_QA_STATUS, SHIPMENT_STATUS } from '../utils/constants';

const MAPS = {
  shipment: SHIPMENT_STATUS,
  qa: BATCH_QA_STATUS,
};

/**
 * Badge status berwarna dengan label Bahasa Indonesia.
 * @param {{ status: string, type?: 'shipment'|'qa', className?: string }} props
 *   type "shipment" (default) untuk status pengiriman, "qa" untuk status QA batch.
 */
export default function StatusBadge({ status, type = 'shipment', className = '' }) {
  const config = MAPS[type]?.[status];
  const label = config?.label || status || '-';
  const colorClass = config?.className || 'bg-slate-100 text-slate-700 ring-slate-300';
  const dotClass = config?.dotClassName || 'bg-slate-400';

  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${colorClass} ${className}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${dotClass}`} aria-hidden="true" />
      {label}
    </span>
  );
}
