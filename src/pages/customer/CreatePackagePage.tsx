import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plane, Ship, PackagePlus, CheckCircle2 } from 'lucide-react';
import PageHeader from '@/components/PageHeader';
import Card from '@/components/Card';
import Button from '@/components/Button';
import { Input, Select, Textarea } from '@/components/FormField';
import { usePackages } from '@/contexts/PackageContext';
import { useAuth } from '@/contexts/AuthContext';
import { estimateShippingCost, estimateTransitDays } from '@/utils/pricing';
import { formatCurrency } from '@/utils/format';
import type { ShippingMethod } from '@/types';

const empty = {
  senderName: '',
  senderEmail: '',
  senderPhone: '',
  receiverName: '',
  receiverEmail: '',
  receiverPhone: '',
  origin: '',
  destination: '',
  description: '',
  weight: '',
  length: '',
  width: '',
  height: '',
  specialInstructions: '',
};

export default function CreatePackagePage({ role = 'customer' }: { role?: 'customer' | 'admin' }) {
  const { createPackage } = usePackages();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    ...empty,
    senderName: role === 'customer' ? user?.name ?? '' : '',
    senderEmail: role === 'customer' ? user?.email ?? '' : '',
    senderPhone: user?.phone ?? '',
  });
  const [method, setMethod] = useState<ShippingMethod>('air');
  const [created, setCreated] = useState<{ trackingNumber: string; id: string } | null>(null);
  const [error, setError] = useState('');

  const set =
    (key: keyof typeof form) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
      setForm((f) => ({ ...f, [key]: e.target.value }));

  const volume = useMemo(
    () =>
      (Number(form.length) || 0) * (Number(form.width) || 0) * (Number(form.height) || 0) || undefined,
    [form.length, form.width, form.height],
  );

  const quote = useMemo(
    () =>
      form.weight
        ? estimateShippingCost({ method, weight: Number(form.weight), volumeCm3: volume })
        : null,
    [method, form.weight, volume],
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.senderName || !form.receiverName || !form.origin || !form.destination || !form.weight) {
      setError('Please complete all required fields.');
      return;
    }
    const days = method === 'air' ? 5 : 23;
    const pkg = createPackage({
      customerId: role === 'admin' ? 'u-001' : user?.id ?? 'u-session',
      senderName: form.senderName,
      senderEmail: form.senderEmail,
      senderPhone: form.senderPhone,
      receiverName: form.receiverName,
      receiverEmail: form.receiverEmail,
      receiverPhone: form.receiverPhone,
      origin: form.origin,
      destination: form.destination,
      method,
      description: form.description,
      weight: Number(form.weight),
      dimensions: {
        length: Number(form.length) || 0,
        width: Number(form.width) || 0,
        height: Number(form.height) || 0,
        unit: 'cm',
      },
      specialInstructions: form.specialInstructions,
      status: 'Pending',
      estimatedCost: quote ?? 0,
      estimatedDelivery: new Date(Date.now() + days * 86400000).toISOString(),
      events: [],
    });
    setCreated({ trackingNumber: pkg.trackingNumber, id: pkg.id });
  };

  if (created) {
    return (
      <Card className="mx-auto max-w-lg p-10 text-center">
        <CheckCircle2 className="mx-auto h-14 w-14 text-emerald-500" />
        <h2 className="mt-5 font-display text-2xl font-semibold text-navy-900">
          Package created
        </h2>
        <p className="mt-2 text-sm text-charcoal-600">
          Your tracking number is{' '}
          <span className="font-mono font-semibold text-gold-700">{created.trackingNumber}</span>.
          You can view it in your package list.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Button variant="primary" onClick={() => navigate(`/dashboard/packages/${created.id}`)}>
            View Package
          </Button>
          <Button
            variant="secondary"
            onClick={() => {
              setForm({ ...empty, senderName: role === 'customer' ? user?.name ?? '' : '', senderEmail: role === 'customer' ? user?.email ?? '' : '', senderPhone: user?.phone ?? '' });
              setCreated(null);
            }}
          >
            Create Another
          </Button>
        </div>
      </Card>
    );
  }

  return (
    <div>
      <PageHeader
        title="Create Package"
        subtitle="Tell us about your shipment and get an instant estimated quote."
      />
      <form onSubmit={handleSubmit} className="grid gap-6 xl:grid-cols-3">
        <div className="space-y-6 xl:col-span-2">
          <Card className="p-6 sm:p-8">
            <h2 className="mb-5 font-display text-lg font-semibold text-navy-900">Sender</h2>
            <div className="grid gap-5 sm:grid-cols-2">
              <Input label="Sender Name" id="s-name" required value={form.senderName} onChange={set('senderName')} placeholder="Full name" />
              <Input label="Sender Phone" id="s-phone" type="tel" value={form.senderPhone} onChange={set('senderPhone')} placeholder="+1 555 000 0000" />
              <div className="sm:col-span-2">
                <Input label="Sender Email" id="s-email" type="email" value={form.senderEmail} onChange={set('senderEmail')} placeholder="sender@company.com" />
              </div>
            </div>
          </Card>

          <Card className="p-6 sm:p-8">
            <h2 className="mb-5 font-display text-lg font-semibold text-navy-900">Receiver</h2>
            <div className="grid gap-5 sm:grid-cols-2">
              <Input label="Receiver Name" id="r-name" required value={form.receiverName} onChange={set('receiverName')} placeholder="Full name" />
              <Input label="Receiver Phone" id="r-phone" type="tel" value={form.receiverPhone} onChange={set('receiverPhone')} placeholder="+1 555 000 0000" />
              <div className="sm:col-span-2">
                <Input label="Receiver Email" id="r-email" type="email" value={form.receiverEmail} onChange={set('receiverEmail')} placeholder="receiver@company.com" />
              </div>
            </div>
          </Card>

          <Card className="p-6 sm:p-8">
            <h2 className="mb-5 font-display text-lg font-semibold text-navy-900">Shipment</h2>
            <div className="grid gap-5 sm:grid-cols-2">
              <Input label="Origin" id="f-origin" required value={form.origin} onChange={set('origin')} placeholder="City, Country" />
              <Input label="Destination" id="f-dest" required value={form.destination} onChange={set('destination')} placeholder="City, Country" />
            </div>
            <div className="mt-5">
              <label className="mb-1.5 block text-sm font-medium text-navy-900">Shipping Method</label>
              <div className="grid gap-3 sm:grid-cols-2">
                {(
                  [
                    { key: 'air', icon: Plane, label: 'Air Freight', note: '3–5 business days' },
                    { key: 'sea', icon: Ship, label: 'Sea Freight', note: '18–28 business days' },
                  ] as const
                ).map((m) => (
                  <button
                    key={m.key}
                    type="button"
                    onClick={() => setMethod(m.key)}
                    className={`flex items-center gap-4 rounded-xl border p-4 text-left transition-all ${
                      method === m.key
                        ? 'border-gold-500 bg-gold-50 ring-2 ring-gold-500/20'
                        : 'border-navy-200 hover:border-navy-300'
                    }`}
                  >
                    <span
                      className={`flex h-10 w-10 items-center justify-center rounded-lg ${
                        method === m.key ? 'bg-gold-500 text-navy-950' : 'bg-navy-50 text-navy-700'
                      }`}
                    >
                      <m.icon className="h-5 w-5" />
                    </span>
                    <span>
                      <span className="block text-sm font-semibold text-navy-900">{m.label}</span>
                      <span className="block text-xs text-charcoal-500">{m.note}</span>
                    </span>
                  </button>
                ))}
              </div>
            </div>
            <div className="mt-5">
              <Textarea label="Package Description" id="f-desc" value={form.description} onChange={set('description')} placeholder="e.g. Retail apparel consignment — 4 cartons" />
            </div>
            <div className="mt-5 grid gap-5 sm:grid-cols-4">
              <Input label="Weight (kg)" id="f-weight" type="number" min="0" step="0.1" required value={form.weight} onChange={set('weight')} placeholder="0" />
              <Input label="Length (cm)" id="f-len" type="number" min="0" value={form.length} onChange={set('length')} placeholder="0" />
              <Input label="Width (cm)" id="f-wid" type="number" min="0" value={form.width} onChange={set('width')} placeholder="0" />
              <Input label="Height (cm)" id="f-hei" type="number" min="0" value={form.height} onChange={set('height')} placeholder="0" />
            </div>
            <div className="mt-5">
              <Textarea label="Special Instructions" id="f-instr" value={form.specialInstructions} onChange={set('specialInstructions')} placeholder="Fragile, temperature sensitive, delivery notes…" />
            </div>
          </Card>
        </div>

        <div className="xl:col-span-1">
          <div className="sticky top-24 space-y-6">
            <Card className="p-6">
              <h2 className="font-display text-lg font-semibold text-navy-900">Estimated Quote</h2>
              {quote === null ? (
                <p className="mt-3 text-sm leading-relaxed text-charcoal-600">
                  Enter the package weight to see an instant estimate.
                </p>
              ) : (
                <>
                  <p className="mt-4 font-display text-4xl font-semibold text-navy-900">
                    {formatCurrency(quote)}
                  </p>
                  <p className="mt-1 text-sm text-charcoal-600">
                    {estimateTransitDays(method)} ·{' '}
                    {method === 'air' ? 'Air Freight' : 'Sea Freight'}
                  </p>
                  <ul className="mt-5 space-y-2 border-t border-navy-100 pt-4 text-xs text-charcoal-600">
                    <li className="flex justify-between"><span>Chargeable basis</span><span className="font-medium text-navy-900">{Number(form.weight)} kg + volumetric</span></li>
                    <li className="flex justify-between"><span>Fuel & security</span><span className="font-medium text-navy-900">Included</span></li>
                    <li className="flex justify-between"><span>Handling</span><span className="font-medium text-navy-900">Included</span></li>
                  </ul>
                  <p className="mt-3 text-xs text-charcoal-400">
                    Estimate only — final pricing is confirmed by our operations desk after pickup.
                  </p>
                </>
              )}
              {error && <p className="mt-4 text-sm text-red-600">{error}</p>}
              <Button type="submit" variant="gold" size="lg" className="mt-6 w-full">
                <PackagePlus className="h-4 w-4" /> Create Package
              </Button>
            </Card>
            <Card className="p-6">
              <h3 className="text-sm font-semibold text-navy-900">What happens next?</h3>
              <ol className="mt-3 list-decimal space-y-1.5 pl-4 text-xs leading-relaxed text-charcoal-600">
                <li>Our team confirms your booking within one business hour.</li>
                <li>We arrange pickup and send collection details.</li>
                <li>Milestone tracking goes live from first scan.</li>
              </ol>
            </Card>
          </div>
        </div>
      </form>
    </div>
  );
}
