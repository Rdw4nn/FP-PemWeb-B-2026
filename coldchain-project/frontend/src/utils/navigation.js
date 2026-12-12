import { Building2, LayoutDashboard, Package, Syringe, Truck } from 'lucide-react';

/** Daftar menu sidebar. */
export const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/shipments', label: 'Pengiriman', icon: Truck },
  { to: '/master/products', label: 'Vaksin', icon: Syringe },
  { to: '/master/batches', label: 'Batch', icon: Package },
  { to: '/master/facilities', label: 'Fasilitas Kesehatan', icon: Building2 },
];

/** Mencari judul menu untuk pathname saat ini (dipakai navbar). */
export function getNavTitle(pathname) {
  if (pathname === '/') return 'Dashboard';
  const match = NAV_ITEMS.filter((item) => item.to !== '/' && pathname.startsWith(item.to)).sort(
    (a, b) => b.to.length - a.to.length
  )[0];
  return match?.label || 'Cold Chain MedTrack';
}
