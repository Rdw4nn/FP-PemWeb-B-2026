import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import StatusBadge from '../StatusBadge';
import { formatDate, formatNumber } from '../../utils/format';
import { cardClassName } from '../../utils/styles';

const TH = 'px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500';
const TD = 'px-4 py-3 text-sm text-slate-700';

/**
 * Tabel daftar pengiriman.
 * @param {{ shipments: object[], dimmed?: boolean }} props
 */
export default function ShipmentTable({ shipments, dimmed = false }) {
  return (
    <div className={`${cardClassName} overflow-hidden transition-opacity ${dimmed ? 'opacity-60' : ''}`}>
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200">
          <thead className="bg-slate-50">
            <tr>
              <th scope="col" className={TH}>Kode</th>
              <th scope="col" className={TH}>Fasilitas kesehatan</th>
              <th scope="col" className={TH}>Status</th>
              <th scope="col" className={`${TH} text-right`}>Total dosis</th>
              <th scope="col" className={`${TH} text-right`}>Item</th>
              <th scope="col" className={TH}>Dibuat</th>
              <th scope="col" className={`${TH} text-right`}>
                <span className="sr-only">Aksi</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white">
            {shipments.map((s) => (
              <tr key={s.id} className="hover:bg-slate-50">
                <td className={`${TD} whitespace-nowrap`}>
                  <Link to={`/shipments/${s.id}`} className="font-mono font-semibold text-sky-700 hover:underline">
                    {s.shipmentCode}
                  </Link>
                </td>
                <td className={TD}>
                  <p className="font-medium text-slate-900">{s.facility?.name || '-'}</p>
                  <p className="text-xs text-slate-500">{s.facility?.city || ''}</p>
                </td>
                <td className={TD}>
                  <StatusBadge status={s.status} />
                </td>
                <td className={`${TD} whitespace-nowrap text-right tabular-nums`}>
                  {formatNumber(s.totalDoses)}
                </td>
                <td className={`${TD} text-right tabular-nums`}>{formatNumber(s._count?.items ?? s.items?.length)}</td>
                <td className={`${TD} whitespace-nowrap`}>{formatDate(s.createdAt, { withTime: true })}</td>
                <td className={`${TD} text-right`}>
                  <Link
                    to={`/shipments/${s.id}`}
                    className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-sky-700 ring-1 ring-inset ring-sky-200 hover:bg-sky-50"
                    aria-label={`Detail pengiriman ${s.shipmentCode}`}
                  >
                    Detail
                    <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
