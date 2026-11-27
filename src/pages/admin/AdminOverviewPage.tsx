import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Package, Users, DollarSign, TrendingUp, ArrowRight, Plane, Ship } from 'lucide-react';
import PageHeader from '@/components/PageHeader';
import StatCard from '@/components/StatCard';
import Card from '@/components/Card';
import Button from '@/components/Button';
import StatusBadge from '@/components/StatusBadge';
import Table, { type TableColumn } from '@/components/Table';
import { usePackages } from '@/contexts/PackageContext';
import { USERS } from '@/data/mockData';
import { formatCurrency, formatDate } from '@/utils/format';
import type { CargoPackage } from '@/types';

export default function AdminOverviewPage() {
  const { packages } = usePackages();

  const revenue = packages
    .filter((p) => p.status !== 'Cancelled')
    .reduce((sum, p) => sum + p.estimatedCost, 0);
  const active = packages.filter((p) => !['Delivered', 'Cancelled'].includes(p.status)).length;
  const recent = useMemo(
    () =>
      [...packages]
        .sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt))
        .slice(0, 6),
    [packages],
  );

  const byStatus = useMemo(() => {
    const counts = new Map<string, number>();
    packages.forEach((p) => counts.set(p.status, (counts.get(p.status) ?? 0) + 1));
    return [...counts.entries()].sort((a, b) => b[1] - a[1]);
  }, [packages]);

  const columns: TableColumn<CargoPackage>[] = [
    {
      key: 'tracking',
      header: 'Tracking',
      render: (p) => (
        <Link to={`/admin/packages/${p.id}`} className="font-mono text-xs font-semibold text-gold-400 hover:underline">
          {p.trackingNumber}
        </Link>
      ),
    },
    { key: 'customer', header: 'Customer', render: (p) => <span className="text-sm">{USERS.find((u) => u.id === p.customerId)?.name ?? '—'}</span> },
    { key: 'route', header: 'Route', render: (p) => <span className="text-sm">{p.origin.split(',')[0]} → {p.destination.split(',')[0]}</span> },
    { key: 'method', header: 'Method', render: (p) => <span className="text-sm capitalize">{p.method}</span> },
    { key: 'eta', header: 'Est. Delivery', render: (p) => <span className="text-sm">{formatDate(p.estimatedDelivery)}</span> },
    { key: 'status', header: 'Status', render: (p) => <StatusBadge status={p.status} /> },
    {
      key: 'action',
      header: '',
      className: 'text-right',
      render: (p) => (
        <Link to={`/admin/packages/${p.id}`} className="text-sm font-medium text-gold-400 hover:underline">
          Manage <ArrowRight className="inline h-3.5 w-3.5" />
        </Link>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Operations Overview"
        subtitle="Live snapshot of shipments, revenue and customers."
        actions={<Button to="/admin/packages/new" variant="gold"><Package className="h-4 w-4" /> Create Package</Button>}
      />

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total Shipments" value={String(packages.length)} icon={Package} accent />
        <StatCard label="Active Shipments" value={String(active)} icon={TrendingUp} />
        <StatCard label="Estimated Revenue" value={formatCurrency(revenue)} icon={DollarSign} accent />
        <StatCard label="Customers" value={String(USERS.filter((u) => u.role === 'customer').length)} icon={Users} />
      </div>

      <div className="mt-8 grid gap-6 xl:grid-cols-3">
        <Card className="border-white/5 bg-charcoal-900 p-6 xl:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold text-white">Latest Shipments</h2>
            <Link to="/admin/packages" className="text-sm font-medium text-gold-400 hover:underline">
              Manage all
            </Link>
          </div>
          <Table columns={columns} data={recent} rowKey={(p) => p.id} />
        </Card>

        <div className="space-y-6">
          <Card className="border-white/5 bg-charcoal-900 p-6">
            <h2 className="font-display text-lg font-semibold text-white">Fleet Mix</h2>
            <div className="mt-4 space-y-4">
              {(
                [
                  { key: 'air', icon: Plane, label: 'Air Freight' },
                  { key: 'sea', icon: Ship, label: 'Sea Freight' },
                ] as const
              ).map((m) => {
                const count = packages.filter((p) => p.method === m.key).length;
                const pct = packages.length ? Math.round((count / packages.length) * 100) : 0;
                return (
                  <div key={m.key}>
                    <div className="flex items-center justify-between text-sm">
                      <span className="flex items-center gap-2 text-navy-200">
                        <m.icon className="h-4 w-4 text-gold-400" /> {m.label}
                      </span>
                      <span className="font-semibold text-white">{count}</span>
                    </div>
                    <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/10">
                      <div className="h-full rounded-full bg-gradient-to-r from-gold-600 to-gold-400" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>
          <Card className="border-white/5 bg-charcoal-900 p-6">
            <h2 className="font-display text-lg font-semibold text-white">Status Breakdown</h2>
            <ul className="mt-4 space-y-2.5">
              {byStatus.map(([status, count]) => (
                <li key={status} className="flex items-center justify-between text-sm">
                  <StatusBadge status={status as CargoPackage['status']} />
                  <span className="font-semibold text-white">{count}</span>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </div>
    </div>
  );
}
