import { useCallback, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Boxes,
  Building2,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  FileEdit,
  Package,
  PackageCheck,
  ShieldAlert,
  Syringe,
  Truck,
  WifiOff,
} from 'lucide-react';
import PageHeader from '../components/PageHeader';
import StatCard from '../components/StatCard';
import LiveIndicator from '../components/LiveIndicator';
import ErrorState from '../components/ErrorState';
import EmptyState from '../components/EmptyState';
import Skeleton, { SkeletonCards } from '../components/Skeleton';
import CriticalStockWidget from '../components/dashboard/CriticalStockWidget';
import QuarantineWidget from '../components/dashboard/QuarantineWidget';
import ThresholdInput from '../components/dashboard/ThresholdInput';
import { usePolling } from '../hooks/usePolling';
import { useDebounce } from '../hooks/useDebounce';
import { getDashboardStats } from '../services/dashboardService';
import {
  DASHBOARD_POLL_INTERVAL,
  DEFAULT_CRITICAL_THRESHOLD,
  SHIPMENT_STATUS,
} from '../utils/constants';
import { getErrorMessage } from '../utils/format';

const STATUS_CARDS = [
  { key: 'DRAFT', icon: FileEdit, accent: 'slate' },
  { key: 'PENDING_QA', icon: Clock, accent: 'amber' },
  { key: 'APPROVED', icon: ClipboardCheck, accent: 'sky' },
  { key: 'QUARANTINED', icon: ShieldAlert, accent: 'red' },
  { key: 'DELIVERED', icon: CheckCircle2, accent: 'emerald' },
];

/** Mengubah input ambang menjadi bilangan bulat >= 0, atau null bila tidak valid. */
function parseThreshold(value) {
  if (value === '' || value === null) return null;
  const num = Number(value);
  return Number.isInteger(num) && num >= 0 ? num : null;
}

function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <SkeletonCards count={6} className="grid-cols-2 md:grid-cols-3 xl:grid-cols-6" />
      <SkeletonCards count={4} className="grid-cols-2 xl:grid-cols-4" />
      <div className="grid gap-4 lg:grid-cols-2">
        <Skeleton className="h-72 w-full rounded-xl" />
        <Skeleton className="h-72 w-full rounded-xl" />
      </div>
    </div>
  );
}

function SectionHeading({ children }) {
  return <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500">{children}</h2>;
}

export default function DashboardPage() {
  const [thresholdInput, setThresholdInput] = useState(String(DEFAULT_CRITICAL_THRESHOLD));
  const debouncedThreshold = useDebounce(thresholdInput, 500);
  const threshold = parseThreshold(debouncedThreshold) ?? DEFAULT_CRITICAL_THRESHOLD;

  const fetchStats = useCallback(
    (signal) => getDashboardStats({ criticalThreshold: threshold }, signal),
    [threshold]
  );

  const { data, error, isInitialLoading, isOnline, refresh } = usePolling(fetchStats, DASHBOARD_POLL_INTERVAL);

  const liveStatus = data ? (isOnline ? 'live' : 'offline') : error ? 'offline' : 'connecting';

  const header = (
    <PageHeader
      title="Dashboard"
      description="Ringkasan distribusi vaksin cold chain, diperbarui otomatis setiap 5 detik."
      actions={
        <div className="flex flex-col items-start gap-2 sm:items-end">
          <LiveIndicator status={liveStatus} updatedAt={data?.generatedAt} />
          <ThresholdInput
            value={thresholdInput}
            onChange={setThresholdInput}
            invalid={parseThreshold(thresholdInput) === null}
          />
        </div>
      }
    />
  );

  if (isInitialLoading) {
    return (
      <>
        {header}
        <DashboardSkeleton />
      </>
    );
  }

  if (!data) {
    return (
      <>
        {header}
        <ErrorState
          title="Gagal memuat dashboard"
          message={getErrorMessage(error)}
          onRetry={refresh}
        />
      </>
    );
  }

  const { shipmentsByStatus, doses, masterCounts, alerts } = data;
  const isSystemEmpty =
    shipmentsByStatus.total === 0 && masterCounts.products === 0 && masterCounts.facilities === 0;

  return (
    <>
      {header}

      {!isOnline && (
        <div
          role="alert"
          className="mb-6 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          <WifiOff className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <p>
            Koneksi ke server terputus ({getErrorMessage(error)}). Menampilkan data terakhir, mencoba lagi
            otomatis setiap 5 detik.
          </p>
        </div>
      )}

      {isSystemEmpty && (
        <div className="mb-6">
          <EmptyState
            title="Belum ada data"
            description="Mulai dengan menambahkan produk vaksin, batch, dan fasilitas kesehatan."
            action={
              <Link to="/master/products" className="text-sm font-semibold text-sky-700 hover:underline">
                Kelola data vaksin →
              </Link>
            }
          />
        </div>
      )}

      <div className="space-y-8">
        <section>
          <SectionHeading>Pengiriman per status</SectionHeading>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
            <StatCard label="Total pengiriman" value={shipmentsByStatus.total} icon={Truck} accent="indigo" highlight />
            {STATUS_CARDS.map(({ key, icon, accent }) => (
              <StatCard
                key={key}
                label={SHIPMENT_STATUS[key].label}
                value={shipmentsByStatus[key]}
                icon={icon}
                accent={accent}
              />
            ))}
          </div>
        </section>

        <section>
          <SectionHeading>Dosis</SectionHeading>
          <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
            <StatCard
              label="Tersedia"
              value={doses.totalAvailable}
              suffix="dosis"
              icon={PackageCheck}
              accent="emerald"
              hint="Batch rilis & belum kedaluwarsa"
            />
            <StatCard
              label="Karantina"
              value={doses.totalQuarantined}
              suffix="dosis"
              icon={ShieldAlert}
              accent="red"
              hint="Stok pada batch karantina"
            />
            <StatCard
              label="Terdistribusi"
              value={doses.totalDistributed}
              suffix="dosis"
              icon={Truck}
              accent="sky"
              hint="Pengiriman disetujui & terkirim"
            />
            <StatCard
              label="Menunggu QA"
              value={doses.totalPendingQa}
              suffix="dosis"
              icon={Clock}
              accent="amber"
              hint="Pengiriman menunggu QA"
            />
          </div>
        </section>

        <section>
          <SectionHeading>Master data</SectionHeading>
          <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
            <StatCard label="Jenis vaksin" value={masterCounts.products} icon={Syringe} accent="violet" />
            <StatCard label="Total batch" value={masterCounts.batches} icon={Boxes} accent="slate" />
            <StatCard label="Batch layak pakai" value={masterCounts.usableBatches} icon={Package} accent="emerald" />
            <StatCard label="Fasilitas kesehatan" value={masterCounts.facilities} icon={Building2} accent="sky" />
          </div>
        </section>

        <section className="grid gap-4 lg:grid-cols-2">
          <CriticalStockWidget batches={alerts.criticalStockBatches} threshold={alerts.criticalThreshold} />
          <QuarantineWidget batches={alerts.quarantinedBatches} shipments={alerts.quarantinedShipments} />
        </section>
      </div>
    </>
  );
}
