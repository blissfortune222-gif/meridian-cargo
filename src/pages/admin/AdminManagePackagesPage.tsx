import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Plus, Eye, Pencil, FileDown, ArrowRight, SlidersHorizontal } from 'lucide-react';
import PageHeader from '@/components/PageHeader';
import Button from '@/components/Button';
import StatusBadge from '@/components/StatusBadge';
import Modal from '@/components/Modal';
import Table, { type TableColumn } from '@/components/Table';
import { Select } from '@/components/FormField';
import { usePackages } from '@/contexts/PackageContext';
import { USERS } from '@/data/mockData';
import { downloadPackagePDF } from '@/utils/pdf';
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

export default function AdminManagePackagesPage() {
  const { packages, updateStatus } = usePackages();
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | PackageStatus>('all');
  const [methodFilter, setMethodFilter] = useState<'all' | 'air' | 'sea'>('all');
  const [statusTarget, setStatusTarget] = useState<CargoPackage | null>(null);
  const [nextStatus, setNextStatus] = useState<PackageStatus>('Pending');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return packages.filter((p) => {
      const customer = USERS.find((u) => u.id === p.customerId);
      const matchQ =
        !q ||
        p.trackingNumber.toLowerCase().includes(q) ||
        p.origin.toLowerCase().includes(q) ||
        p.destination.toLowerCase().includes(q) ||
        p.receiverName.toLowerCase().includes(q) ||
        (customer?.name.toLowerCase().includes(q) ?? false);
      const matchS = statusFilter === 'all' || p.status === statusFilter;
      const matchM = methodFilter === 'all' || p.method === methodFilter;
      return matchQ && matchS && matchM;
    });
  }, [packages, query, statusFilter, methodFilter]);

  const openStatusModal = (p: CargoPackage) => {
    setStatusTarget(p);
    setNextStatus(p.status);
  };

  const confirmStatus = () => {
    if (statusTarget) updateStatus(statusTarget.id, nextStatus);
    setStatusTarget(null);
  };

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
    { key: 'cost', header: 'Cost', render: (p) => <span className="text-sm font-medium text-white">{formatCurrency(p.estimatedCost)}</span> },
    { key: 'eta', header: 'Est. Delivery', render: (p) => <span className="text-sm">{formatDate(p.estimatedDelivery)}</span> },
    { key: 'status', header: 'Status', render: (p) => <StatusBadge status={p.status} /> },
    {
      key: 'actions',
      header: 'Actions',
      className: 'text-right',
      render: (p) => (
        <span className="flex justify-end gap-1.5">
          <Link
            to={`/admin/packages/${p.id}`}
            title="View details"
            className="rounded-lg p-2 text-navy-300 transition-colors hover:bg-white/10 hover:text-white"
          >
            <Eye className="h-4 w-4" />
          </Link>
          <Link
            to={`/admin/packages/${p.id}/edit`}
            title="Edit"
            className="rounded-lg p-2 text-navy-300 transition-colors hover:bg-white/10 hover:text-white"
          >
            <Pencil className="h-4 w-4" />
          </Link>
          <button
            onClick={() => openStatusModal(p)}
            title="Update status"
            className="rounded-lg p-2 text-navy-300 transition-colors hover:bg-white/10 hover:text-white"
          >
            <ArrowRight className="h-4 w-4" />
          </button>
          <button
            onClick={() => downloadPackagePDF(p, USERS.find((u) => u.id === p.customerId))}
            title="Download PDF waybill"
            className="rounded-lg p-2 text-gold-400 transition-colors hover:bg-white/10"
          >
            <FileDown className="h-4 w-4" />
          </button>
        </span>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Manage Packages"
        subtitle={`${filtered.length} shipment${filtered.length === 1 ? '' : 's'} shown`}
        actions={<Button to="/admin/packages/new" variant="gold"><Plus className="h-4 w-4" /> Create Package</Button>}
      />

      <div className="mb-6 flex flex-wrap items-end gap-3">
        <div className="min-w-[220px] flex-1">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-navy-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by tracking, customer, route or receiver…"
              className="w-full rounded-lg border border-white/10 bg-charcoal-900 py-2.5 pl-9 pr-3.5 text-sm text-white placeholder:text-navy-400 focus:border-gold-500 focus:outline-none focus:ring-2 focus:ring-gold-500/20"
            />
          </div>
        </div>
        <Select
          id="admin-filter-status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as 'all' | PackageStatus)}
          className="!w-auto min-w-[150px] !border-white/10 !bg-charcoal-900 !text-white"
        >
          <option value="all">All Statuses</option>
          {STATUSES.map((s) => <option key={s}>{s}</option>)}
        </Select>
        <Select
          id="admin-filter-method"
          value={methodFilter}
          onChange={(e) => setMethodFilter(e.target.value as 'all' | 'air' | 'sea')}
          className="!w-auto min-w-[130px] !border-white/10 !bg-charcoal-900 !text-white"
        >
          <option value="all">All Methods</option>
          <option value="air">Air</option>
          <option value="sea">Sea</option>
        </Select>
      </div>

      <div className="[&_table]:bg-charcoal-900">
        <Table
          columns={columns}
          data={filtered}
          rowKey={(p) => p.id}
          emptyMessage={
            <span className="flex flex-col items-center gap-2 text-navy-300">
              <SlidersHorizontal className="h-8 w-8 text-navy-500" />
              No packages match your filters.
            </span>
          }
        />
      </div>

      <Modal
        open={statusTarget !== null}
        onClose={() => setStatusTarget(null)}
        title={`Update Status — ${statusTarget?.trackingNumber ?? ''}`}
        footer={
          <>
            <Button variant="ghost" onClick={() => setStatusTarget(null)} className="!text-navy-300 hover:!bg-white/10 hover:!text-white">
              Cancel
            </Button>
            <Button variant="gold" onClick={confirmStatus}>Update Status</Button>
          </>
        }
      >
        <div className="space-y-4">
          <p className="text-sm text-charcoal-600">
            Current status: <StatusBadge status={statusTarget?.status ?? 'Pending'} />
          </p>
          <Select
            id="next-status"
            label="New Status"
            value={nextStatus}
            onChange={(e) => setNextStatus(e.target.value as PackageStatus)}
          >
            {STATUSES.map((s) => <option key={s}>{s}</option>)}
          </Select>
          <p className="text-xs text-charcoal-500">
            Saving adds a tracking event so the customer sees the change immediately.
          </p>
        </div>
      </Modal>
    </div>
  );
}
