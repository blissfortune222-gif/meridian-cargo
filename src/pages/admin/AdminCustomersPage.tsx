import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Mail, Phone, MapPin, Building2, Package } from 'lucide-react';
import PageHeader from '@/components/PageHeader';
import Card from '@/components/Card';
import Modal from '@/components/Modal';
import Button from '@/components/Button';
import StatusBadge from '@/components/StatusBadge';
import { usePackages } from '@/contexts/PackageContext';
import { USERS } from '@/data/mockData';
import { formatCurrency, formatDate } from '@/utils/format';
import type { User } from '@/types';

export default function AdminCustomersPage() {
  const { packages } = usePackages();
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<User | null>(null);

  const customers = useMemo(() => USERS.filter((u) => u.role === 'customer'), []);
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return customers;
    return customers.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        (c.company?.toLowerCase().includes(q) ?? false) ||
        c.country.toLowerCase().includes(q),
    );
  }, [customers, query]);

  const shipmentsOf = (customerId: string) =>
    packages.filter((p) => p.customerId === customerId);

  const selectedShipments = selected ? shipmentsOf(selected.id) : [];
  const selectedSpend = selectedShipments
    .filter((p) => p.status !== 'Cancelled')
    .reduce((s, p) => s + p.estimatedCost, 0);

  return (
    <div>
      <PageHeader
        title="Customers"
        subtitle={`${customers.length} registered customers`}
      />

      <div className="mb-6 max-w-md">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-navy-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search customers by name, company or country…"
            className="w-full rounded-lg border border-white/10 bg-charcoal-900 py-2.5 pl-9 pr-3.5 text-sm text-white placeholder:text-navy-400 focus:border-gold-500 focus:outline-none focus:ring-2 focus:ring-gold-500/20"
          />
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {filtered.map((c) => {
          const shipments = shipmentsOf(c.id);
          return (
            <Card key={c.id} className="border-white/5 bg-charcoal-900 p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-elevated">
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-gold-500/15 font-semibold text-gold-400">
                  {c.name[0]}
                </span>
                <div className="min-w-0">
                  <p className="truncate font-semibold text-white">{c.name}</p>
                  <p className="truncate text-xs text-navy-300">{c.country}</p>
                </div>
              </div>
              {c.company && (
                <p className="mt-3 flex items-center gap-2 text-sm text-navy-200">
                  <Building2 className="h-3.5 w-3.5 shrink-0 text-gold-500" />
                  <span className="truncate">{c.company}</span>
                </p>
              )}
              <p className="mt-1.5 flex items-center gap-2 text-sm text-navy-200">
                <Mail className="h-3.5 w-3.5 shrink-0 text-gold-500" />
                <span className="truncate">{c.email}</span>
              </p>
              <div className="mt-4 flex items-center justify-between border-t border-white/5 pt-4 text-sm">
                <span className="flex items-center gap-1.5 text-navy-300">
                  <Package className="h-4 w-4 text-gold-500" />
                  {shipments.length} shipment{shipments.length === 1 ? '' : 's'}
                </span>
                <button
                  onClick={() => setSelected(c)}
                  className="font-medium text-gold-400 hover:underline"
                >
                  View profile
                </button>
              </div>
            </Card>
          );
        })}
      </div>

      <Modal
        open={selected !== null}
        onClose={() => setSelected(null)}
        title={selected?.name ?? ''}
        footer={
          <Button variant="secondary" onClick={() => setSelected(null)}>Close</Button>
        }
      >
        {selected && (
          <div className="space-y-6">
            <div className="grid gap-3 text-sm">
              <p className="flex items-center gap-2.5 text-charcoal-700">
                <Mail className="h-4 w-4 text-gold-600" /> {selected.email}
              </p>
              <p className="flex items-center gap-2.5 text-charcoal-700">
                <Phone className="h-4 w-4 text-gold-600" /> {selected.phone ?? 'Not provided'}
              </p>
              <p className="flex items-center gap-2.5 text-charcoal-700">
                <MapPin className="h-4 w-4 text-gold-600" /> {selected.country}
              </p>
              <p className="flex items-center gap-2.5 text-charcoal-700">
                <Building2 className="h-4 w-4 text-gold-600" /> {selected.company ?? 'No company on file'}
              </p>
              <p className="text-xs text-charcoal-500">Customer since {formatDate(selected.createdAt)}</p>
            </div>
            <div>
              <h4 className="text-sm font-semibold text-navy-900">
                Shipments ({selectedShipments.length}) · Lifetime value {formatCurrency(selectedSpend)}
              </h4>
              <ul className="mt-3 space-y-2.5">
                {selectedShipments.length === 0 && (
                  <li className="text-sm text-charcoal-500">No shipments yet.</li>
                )}
                {selectedShipments.map((p) => (
                  <li
                    key={p.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-navy-100 px-4 py-3"
                  >
                    <div>
                      <Link
                        to={`/admin/packages/${p.id}`}
                        className="font-mono text-xs font-semibold text-gold-700 hover:underline"
                      >
                        {p.trackingNumber}
                      </Link>
                      <p className="text-xs text-charcoal-600">
                        {p.origin.split(',')[0]} → {p.destination.split(',')[0]} · {formatCurrency(p.estimatedCost)}
                      </p>
                    </div>
                    <StatusBadge status={p.status} />
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
