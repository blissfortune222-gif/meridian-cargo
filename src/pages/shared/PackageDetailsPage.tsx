import { useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Plane,
  Ship,
  Weight,
  Box,
  ClipboardList,
  MapPin,
  Clock,
  CheckCircle2,
} from 'lucide-react';
import PageHeader from '@/components/PageHeader';
import Card from '@/components/Card';
import StatusBadge from '@/components/StatusBadge';
import Button from '@/components/Button';
import { usePackages } from '@/contexts/PackageContext';
import { useAuth } from '@/contexts/AuthContext';
import { formatCurrency, formatDate, formatDateTime } from '@/utils/format';

export function useCurrentPackage() {
  const { id } = useParams<{ id: string }>();
  const { packages } = usePackages();
  return { id, pkg: packages.find((p) => p.id === id) };
}

export default function PackageDetailsPage({ isAdmin = false }: { isAdmin?: boolean }) {
  const { id, pkg } = useCurrentPackage();
  const { user } = useAuth();

  const customer = useMemo(
    () => (pkg && pkg.customerId === user?.id ? user : undefined),
    [pkg, user],
  );

  if (!pkg) {
    return (
      <Card className="mx-auto max-w-lg p-10 text-center">
        <h2 className="font-display text-xl font-semibold text-navy-900">Package not found</h2>
        <p className="mt-2 text-sm text-charcoal-600">
          This package may have been removed or the link is incorrect.
        </p>
        <Button to={isAdmin ? '/admin/packages' : '/dashboard/packages'} variant="secondary" className="mt-6">
          <ArrowLeft className="h-4 w-4" /> Back to packages
        </Button>
      </Card>
    );
  }

  const facts = [
    { icon: MapPin, label: 'Route', value: `${pkg.origin} → ${pkg.destination}` },
    { icon: pkg.method === 'air' ? Plane : Ship, label: 'Method', value: pkg.method === 'air' ? 'Air Freight' : 'Sea Freight' },
    { icon: Weight, label: 'Weight', value: `${pkg.weight} kg` },
    { icon: Box, label: 'Dimensions', value: `${pkg.dimensions.length} × ${pkg.dimensions.width} × ${pkg.dimensions.height} cm` },
    { icon: Clock, label: 'Created', value: formatDate(pkg.createdAt) },
    { icon: Clock, label: 'Est. Delivery', value: formatDate(pkg.estimatedDelivery) },
  ];

  return (
    <div>
      <PageHeader
        title={pkg.trackingNumber}
        subtitle={pkg.description || 'Cargo shipment'}
        actions={
          <>
            <Button
              to={isAdmin ? '/admin/packages' : '/dashboard/packages'}
              variant="secondary"
              size="sm"
            >
              <ArrowLeft className="h-4 w-4" /> Back
            </Button>
            {isAdmin && (
              <Button to={`/admin/packages/${pkg.id}/edit`} variant="primary" size="sm">
                Edit Package
              </Button>
            )}
            {!isAdmin && (
              <Button to="/dashboard/payment" variant="gold" size="sm">
                Pay Now
              </Button>
            )}
          </>
        }
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card className="p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-charcoal-500">
                  Current Status
                </p>
                <div className="mt-2">
                  <StatusBadge status={pkg.status} />
                </div>
              </div>
              <div className="text-right">
                <p className="text-xs font-semibold uppercase tracking-wider text-charcoal-500">
                  Estimated Cost
                </p>
                <p className="mt-1 font-display text-2xl font-semibold text-navy-900">
                  {formatCurrency(pkg.estimatedCost)}
                </p>
              </div>
            </div>

            <div className="mt-8 grid gap-5 sm:grid-cols-2">
              {facts.map((f) => (
                <div key={f.label} className="flex items-start gap-3 rounded-xl bg-navy-50/60 p-4">
                  <f.icon className="mt-0.5 h-[18px] w-[18px] shrink-0 text-gold-600" />
                  <div>
                    <p className="text-xs uppercase tracking-wider text-charcoal-500">{f.label}</p>
                    <p className="mt-0.5 text-sm font-medium text-navy-900">{f.value}</p>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <Card className="p-6 sm:p-8">
            <h2 className="font-display text-lg font-semibold text-navy-900">Tracking History</h2>
            {pkg.events.length === 0 ? (
              <p className="mt-4 text-sm text-charcoal-600">
                No scans recorded yet — updates appear once the shipment is collected.
              </p>
            ) : (
              <ol className="mt-6">
                {[...pkg.events].reverse().map((e, i, arr) => (
                  <li key={i} className="relative flex gap-4 pb-7 last:pb-0">
                    {i < arr.length - 1 && (
                      <span className="absolute left-[11px] top-6 h-full w-px bg-navy-100" />
                    )}
                    <span className="relative mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-50 ring-1 ring-emerald-200">
                      <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-navy-900">{e.description}</p>
                      <p className="mt-0.5 text-sm text-charcoal-600">
                        {e.location} · {formatDateTime(e.date)}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            )}
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="p-6">
            <h2 className="flex items-center gap-2 font-display text-lg font-semibold text-navy-900">
              <ClipboardList className="h-[18px] w-[18px] text-gold-600" /> Sender
            </h2>
            <dl className="mt-4 space-y-2.5 text-sm">
              <div><dt className="text-charcoal-500">Name</dt><dd className="font-medium text-navy-900">{pkg.senderName}</dd></div>
              <div><dt className="text-charcoal-500">Email</dt><dd className="font-medium text-navy-900">{pkg.senderEmail || '—'}</dd></div>
              <div><dt className="text-charcoal-500">Phone</dt><dd className="font-medium text-navy-900">{pkg.senderPhone || '—'}</dd></div>
            </dl>
          </Card>
          <Card className="p-6">
            <h2 className="flex items-center gap-2 font-display text-lg font-semibold text-navy-900">
              <MapPin className="h-[18px] w-[18px] text-gold-600" /> Receiver
            </h2>
            <dl className="mt-4 space-y-2.5 text-sm">
              <div><dt className="text-charcoal-500">Name</dt><dd className="font-medium text-navy-900">{pkg.receiverName}</dd></div>
              <div><dt className="text-charcoal-500">Email</dt><dd className="font-medium text-navy-900">{pkg.receiverEmail || '—'}</dd></div>
              <div><dt className="text-charcoal-500">Phone</dt><dd className="font-medium text-navy-900">{pkg.receiverPhone || '—'}</dd></div>
            </dl>
          </Card>
          {pkg.specialInstructions && (
            <Card className="border-gold-200 bg-gold-50 p-6">
              <h2 className="text-sm font-semibold text-navy-900">Special Instructions</h2>
              <p className="mt-2 text-sm leading-relaxed text-charcoal-700">
                {pkg.specialInstructions}
              </p>
            </Card>
          )}
          <Card className="p-6">
            <h2 className="text-sm font-semibold text-navy-900">Need help with this shipment?</h2>
            <p className="mt-1.5 text-sm text-charcoal-600">
              Message our support desk for live assistance.
            </p>
            <Link to="/dashboard/messages" className="mt-3 inline-block text-sm font-medium text-gold-700 hover:underline">
              Open support chat →
            </Link>
          </Card>
        </div>
      </div>
    </div>
  );
}
