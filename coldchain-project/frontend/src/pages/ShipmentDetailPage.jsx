// Dikerjakan oleh Orang 4 - ganti file ini
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import { cardClassName } from '../utils/styles';

export default function ShipmentDetailPage() {
  const { id } = useParams();

  return (
    <>
      <PageHeader
        title={`Detail Pengiriman #${id}`}
        description="Halaman placeholder untuk detail dan transisi status pengiriman."
        actions={
          <Link
            to="/shipments"
            className="inline-flex items-center gap-2 rounded-lg bg-white px-3.5 py-2 text-sm font-medium text-slate-700 shadow-sm ring-1 ring-inset ring-slate-300 hover:bg-slate-50"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Kembali ke Daftar
          </Link>
        }
      />
      <div className={`${cardClassName} p-6 text-sm text-slate-600`}>
        Detail untuk pengiriman ID <span className="font-mono font-semibold text-slate-900">{id}</span> akan
        dikerjakan oleh Orang 4.
      </div>
    </>
  );
}
