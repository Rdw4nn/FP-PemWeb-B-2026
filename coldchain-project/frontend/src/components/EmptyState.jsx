import { Inbox } from 'lucide-react';

/**
 * Tampilan saat data kosong.
 * @param {{ title: string, description?: string, icon?: React.ElementType, action?: React.ReactNode, compact?: boolean }} props
 */
export default function EmptyState({ title, description, icon: Icon = Inbox, action, compact = false }) {
  return (
    <div
      className={`flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white text-center ${
        compact ? 'px-4 py-6' : 'px-6 py-12'
      }`}
    >
      <div className="rounded-full bg-slate-100 p-3">
        <Icon className="h-6 w-6 text-slate-500" aria-hidden="true" />
      </div>
      <h3 className="mt-3 text-sm font-semibold text-slate-900">{title}</h3>
      {description && <p className="mt-1 max-w-md text-sm text-slate-500">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
