import { useLocation } from 'react-router-dom';
import { Menu } from 'lucide-react';
import { getNavTitle } from '../../utils/navigation';

/**
 * Navbar atas: tombol menu (mobile) + judul halaman aktif.
 * @param {{ onMenuClick: () => void, sidebarOpen: boolean }} props
 */
export default function Navbar({ onMenuClick, sidebarOpen }) {
  const { pathname } = useLocation();

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-slate-200 bg-white/90 px-4 backdrop-blur sm:px-6">
      <button
        type="button"
        onClick={onMenuClick}
        className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
        aria-label="Buka menu navigasi"
        aria-controls="app-sidebar"
        aria-expanded={sidebarOpen}
      >
        <Menu className="h-5 w-5" aria-hidden="true" />
      </button>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-slate-900">{getNavTitle(pathname)}</p>
        <p className="hidden truncate text-xs text-slate-500 sm:block">
          Cold Chain MedTrack · Distribusi Vaksin &amp; Karantina Batch
        </p>
      </div>
      <span className="hidden rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600 md:inline">
        Petugas Gudang Farmasi
      </span>
    </header>
  );
}
