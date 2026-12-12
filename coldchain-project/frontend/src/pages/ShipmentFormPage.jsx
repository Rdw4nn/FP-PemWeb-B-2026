// Dikerjakan oleh Orang 4 - ganti file ini
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import { cardClassName } from '../utils/styles';

export default function ShipmentFormPage() {
  return (
    <>
      <PageHeader
        title="Buat Pengiriman Baru"
        description="Halaman placeholder untuk pembuatan pengiriman."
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
        Halaman form pembuatan pengiriman akan dikerjakan oleh Orang 4.
      </div>
    </>
  );
}
