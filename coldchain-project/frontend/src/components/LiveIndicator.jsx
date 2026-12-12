import { formatClock } from '../utils/format';

/**
 * Indikator status polling realtime.
 * @param {{ status: 'live'|'offline'|'connecting', updatedAt?: string|number|null }} props
 */
export default function LiveIndicator({ status, updatedAt }) {
  const isLive = status === 'live';
  const isOffline = status === 'offline';

  const dotColor = isLive ? 'bg-emerald-500' : isOffline ? 'bg-red-500' : 'bg-slate-400';
  const pingColor = isLive ? 'bg-emerald-400' : 'bg-red-400';
  const label = isLive ? 'Live' : isOffline ? 'Offline' : 'Menghubungkan';
  const containerColor = isLive
    ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
    : isOffline
      ? 'border-red-200 bg-red-50 text-red-800'
      : 'border-slate-200 bg-slate-50 text-slate-600';

  return (
    <div
      className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium ${containerColor}`}
      role="status"
      aria-live="polite"
    >
      <span className="relative flex h-2.5 w-2.5">
        {(isLive || isOffline) && (
          <span
            className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-75 ${pingColor}`}
            aria-hidden="true"
          />
        )}
        <span className={`relative inline-flex h-2.5 w-2.5 rounded-full ${dotColor}`} aria-hidden="true" />
      </span>
      <span className="font-semibold">{label}</span>
      {updatedAt && (
        <span className="font-normal tabular-nums opacity-80">
          · {isOffline ? 'Data terakhir' : 'Diperbarui'} {formatClock(updatedAt)}
        </span>
      )}
    </div>
  );
}
