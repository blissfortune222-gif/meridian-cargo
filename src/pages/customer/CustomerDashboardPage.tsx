import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Package, CheckCircle2, Clock, Truck, ArrowRight, Wallet } from 'lucide-react';
import PageHeader from '@/components/PageHeader';
import StatCard from '@/components/StatCard';
import Card from '@/components/Card';
import StatusBadge from '@/components/StatusBadge';
import Button from '@/components/Button';
import Table, { type TableColumn } from '@/components/Table';
import { usePackages } from '@/contexts/PackageContext';
import { useAuth } from '@/contexts/AuthContext';
import { formatCurrency, formatDate } from '@/utils/format';
import type { CargoPackage } from '@/types';

export default function CustomerDashboardPage() {
  const { packages } = usePackages();
  const { user } = useAuth();

  const mine = useMemo(
    () => packages.filter((p) => user && (p.customerId === user.id || p.senderEmail === user.email)),
    [packages, user],
  );
  const list = mine.length > 0 ? mine : packages.slice(0, 3);
  const active = list.filter((p) => !['Delivered', 'Cancelled'].includes(p.status));
  const spend = list
    .filter((p) => p.status !== 'Cancelled')
    .reduce((sum, p) => sum + p.estimatedCost, 0);

  const columns: TableColumn<CargoPackage>[] = [
    {
      key: 'tracking',
      header: 'Tracking',
      render: (p) => (
        <Link to={`/dashboard/packages/${p.id}`} className="font-mono text-xs font-semibold text-gold-700 hover:underline">
          {p.trackingNumber}
        </Link>
      ),
    },
    { key: 'route', header: 'Route', render: (p) => <span className="text-sm">{p.origin.split(',')[0]} → {p.destination.split(',')[0]}</span> },
    { key: 'method', header: 'Method', render: (p) => <span className="text-sm capitalize">{p.method}</span> },
    { key: 'status', header: 'Status', render: (p) => <StatusBadge status={p.status} /> },
    { key: 'eta', header: 'Est. Delivery', render: (p) => <span className="text-sm">{formatDate(p.estimatedDelivery)}</span> },
    {
      key: 'action',
      header: '',
      className: 'text-right',
      render: (p) => (
        <Link to={`/dashboard/packages/${p.id}`} className="text-sm font-medium text-navy-900 hover:text-gold-600">
          View <ArrowRight className="inline h-3.5 w-3.5" />
        </Link>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title={`Welcome back${user ? `, ${user.name.split(' ')[0]}` : ''}`}
        subtitle="Here is what is happening with your shipments today."
        actions={<Button to="/dashboard/packages/new" variant="gold"><Package className="h-4 w-4" /> Create Package</Button>}
      />

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total Shipments" value={String(list.length)} icon={Package} />
        <StatCard label="Active Shipments" value={String(active.length)} icon={Truck} accent />
        <StatCard label="Delivered" value={String(list.filter((p) => p.status === 'Delivered').length)} icon={CheckCircle2} />
        <StatCard label="Estimated Spend" value={formatCurrency(spend)} icon={Wallet} />
      </div>

      <div className="mt-8 grid gap-6 xl:grid-cols-3">
        <Card className="p-6 xl:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold text-navy-900">Recent Shipments</h2>
            <Link to="/dashboard/packages" className="text-sm font-medium text-gold-700 hover:underline">
              View all
            </Link>
          </div>
          <Table columns={columns} data={list.slice(0, 5)} rowKey={(p) => p.id} emptyMessage="No shipments yet — create your first package." />
        </Card>

        <div className="space-y-6">
          <Card className="p-6">
            <h2 className="font-display text-lg font-semibold text-navy-900">Next Delivery</h2>
            {active.length === 0 ? (
              <p className="mt-3 text-sm text-charcoal-600">No active shipments right now.</p>
            ) : (
              (() => {
                const next = [...active].sort(
                  (a, b) => +new Date(a.estimatedDelivery) - +new Date(b.estimatedDelivery),
                )[0];
                return (
                  <div className="mt-4">
                    <p className="font-mono text-sm font-semibold text-gold-700">{next.trackingNumber}</p>
                    <p className="mt-1 text-sm text-charcoal-600">
                      {next.origin.split(',')[0]} → {next.destination.split(',')[0]}
                    </p>
                    <div className="mt-3 flex items-center justify-between">
                      <StatusBadge status={next.status} />
                      <span className="flex items-center gap-1.5 text-sm text-charcoal-600">
                        <Clock className="h-4 w-4 text-gold-600" /> {formatDate(next.estimatedDelivery)}
                      </span>
                    </div>
                  </div>
                );
              })()
            )}
          </Card>
          <Card className="bg-navy-900 p-6 text-white">
            <h2 className="font-display text-lg font-semibold">Need help?</h2>
            <p className="mt-2 text-sm leading-relaxed text-navy-200">
              Our support team is available around the clock for live shipments.
            </p>
            <Button to="/dashboard/messages" variant="gold" size="sm" className="mt-4">
              Open Support Chat
            </Button>
          </Card>
        </div>
      </div>
    </div>
  );
}
