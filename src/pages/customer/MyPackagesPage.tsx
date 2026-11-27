import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Plus, ArrowRight, SlidersHorizontal } from 'lucide-react';
import PageHeader from '@/components/PageHeader';
import Button from '@/components/Button';
import StatusBadge from '@/components/StatusBadge';
import Table, { type TableColumn } from '@/components/Table';
import { Select } from '@/components/FormField';
import { usePackages } from '@/contexts/PackageContext';
import { useAuth } from '@/contexts/AuthContext';
import { formatCurrency, formatDate } from '@/utils/format';
import type { CargoPackage, PackageStatus } from '@/types';

const STATUSES: PackageStatus[] = [
  'Pending',
  'Confirmed',
  'Processing',
  'In Transit',
  'Arrived',
  'Delivered',
  'Cancelled',
];

export default function MyPackagesPage() {
  const { packages } = usePackages();
  const { user } = useAuth();
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState<'all' | PackageStatus>('all');
  const [method, setMethod] = useState<'all' | 'air' | 'sea'>('all');

  const mine = useMemo(
    () =>
      packages.filter(
        (p) => user && (p.customerId === user.id || p.senderEmail === user.email),
      ),
    [packages, user],
  );
  const list = mine.length > 0 ? mine : packages;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return list.filter((p) => {
      const matchQ =
        !q ||
        p.trackingNumber.toLowerCase().includes(q) ||
        p.destination.toLowerCase().includes(q) ||
        p.origin.toLowerCase().includes(q) ||
        p.receiverName.toLowerCase().includes(q);
      const matchS = status === 'all' || p.status === status;
      const matchM = method === 'all' || p.method === method;
      return matchQ && matchS && matchM;
    });
  }, [list, query, status, method]);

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
    { key: 'receiver', header: 'Receiver', render: (p) => <span className="text-sm">{p.receiverName}</span> },
    { key: 'cost', header: 'Cost', render: (p) => <span className="text-sm font-medium">{formatCurrency(p.estimatedCost)}</span> },
    { key: 'eta', header: 'Est. Delivery', render: (p) => <span className="text-sm">{formatDate(p.estimatedDelivery)}</span> },
    { key: 'status', header: 'Status', render: (p) => <StatusBadge status={p.status} /> },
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
        title="My Packages"
        subtitle={`${filtered.length} shipment${filtered.length === 1 ? '' : 's'} found`}
        actions={<Button to="/dashboard/packages/new" variant="gold"><Plus className="h-4 w-4" /> Create Package</Button>}
      />

      <div className="mb-6 flex flex-wrap items-end gap-3">
        <div className="min-w-[220px] flex-1">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by tracking, route or receiver…"
              className="w-full rounded-lg border border-navy-200 bg-white py-2.5 pl-9 pr-3.5 text-sm focus:border-gold-500 focus:outline-none focus:ring-2 focus:ring-gold-500/20"
            />
          </div>
        </div>
        <Select id="filter-status" value={status} onChange={(e) => setStatus(e.target.value as 'all' | PackageStatus)} className="!w-auto min-w-[150px]">
          <option value="all">All Statuses</option>
          {STATUSES.map((s) => <option key={s}>{s}</option>)}
        </Select>
        <Select id="filter-method" value={method} onChange={(e) => setMethod(e.target.value as 'all' | 'air' | 'sea')} className="!w-auto min-w-[130px]">
          <option value="all">All Methods</option>
          <option value="air">Air</option>
          <option value="sea">Sea</option>
        </Select>
      </div>

      <Table
        columns={columns}
        data={filtered}
        rowKey={(p) => p.id}
        emptyMessage={
          <span className="flex flex-col items-center gap-2">
            <SlidersHorizontal className="h-8 w-8 text-charcoal-300" />
            No packages match your filters.
          </span>
        }
      />
    </div>
  );
}
