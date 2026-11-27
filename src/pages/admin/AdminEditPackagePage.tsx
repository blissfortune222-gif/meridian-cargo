import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Save, CheckCircle2, ArrowLeft } from 'lucide-react';
import PageHeader from '@/components/PageHeader';
import Card from '@/components/Card';
import Button from '@/components/Button';
import StatusBadge from '@/components/StatusBadge';
import { Input, Select, Textarea } from '@/components/FormField';
import { usePackages } from '@/contexts/PackageContext';
import { STATUSES, type StatusOption } from '@/data/statuses';

export default function AdminEditPackagePage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { packages, updatePackage } = usePackages();
  const pkg = packages.find((p) => p.id === id);

  const [form, setForm] = useState(() => ({
    senderName: pkg?.senderName ?? '',
    senderEmail: pkg?.senderEmail ?? '',
    senderPhone: pkg?.senderPhone ?? '',
    receiverName: pkg?.receiverName ?? '',
    receiverEmail: pkg?.receiverEmail ?? '',
    receiverPhone: pkg?.receiverPhone ?? '',
    origin: pkg?.origin ?? '',
    destination: pkg?.destination ?? '',
    description: pkg?.description ?? '',
    weight: String(pkg?.weight ?? ''),
    length: String(pkg?.dimensions.length ?? ''),
    width: String(pkg?.dimensions.width ?? ''),
    height: String(pkg?.dimensions.height ?? ''),
    specialInstructions: pkg?.specialInstructions ?? '',
    method: pkg?.method ?? 'air',
    status: pkg?.status ?? 'Pending',
    estimatedCost: String(pkg?.estimatedCost ?? ''),
    estimatedDelivery: pkg ? pkg.estimatedDelivery.slice(0, 10) : '',
  }));
  const [saved, setSaved] = useState(false);

  if (!pkg) {
    return (
      <Card className="border-white/5 bg-charcoal-900 mx-auto max-w-lg p-10 text-center">
        <h2 className="font-display text-xl font-semibold text-white">Package not found</h2>
        <Button to="/admin/packages" variant="secondary" className="mt-6">
          <ArrowLeft className="h-4 w-4" /> Back to packages
        </Button>
      </Card>
    );
  }

  const set =
    (key: keyof typeof form) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
      setForm((f) => ({ ...f, [key]: e.target.value }));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updatePackage(pkg.id, {
      senderName: form.senderName,
      senderEmail: form.senderEmail,
      senderPhone: form.senderPhone,
      receiverName: form.receiverName,
      receiverEmail: form.receiverEmail,
      receiverPhone: form.receiverPhone,
      origin: form.origin,
      destination: form.destination,
      description: form.description,
      weight: Number(form.weight) || 0,
      dimensions: {
        length: Number(form.length) || 0,
        width: Number(form.width) || 0,
        height: Number(form.height) || 0,
        unit: 'cm',
      },
      specialInstructions: form.specialInstructions,
      method: form.method as 'air' | 'sea',
      status: form.status as StatusOption,
      estimatedCost: Number(form.estimatedCost) || 0,
      estimatedDelivery: new Date(form.estimatedDelivery).toISOString(),
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const inputCls =
    '!border-white/10 !bg-charcoal-800 !text-white placeholder:!text-navy-400';

  return (
    <div>
      <PageHeader
        title={`Edit ${pkg.trackingNumber}`}
        subtitle="Update shipment information and status."
        actions={
          <>
            <Button variant="ghost" size="sm" onClick={() => navigate('/admin/packages')} className="!text-navy-300 hover:!bg-white/10 hover:!text-white">
              <ArrowLeft className="h-4 w-4" /> Back
            </Button>
            <Button variant="secondary" size="sm" to={`/admin/packages/${pkg.id}`}>
              View Details
            </Button>
          </>
        }
      />

      <form onSubmit={handleSubmit} className="grid gap-6 xl:grid-cols-3">
        <div className="space-y-6 xl:col-span-2">
          <Card className="border-white/5 bg-charcoal-900 p-6 sm:p-8">
            <h2 className="mb-5 font-display text-lg font-semibold text-white">Shipment</h2>
            <div className="grid gap-5 sm:grid-cols-2">
              <Select id="e-origin" label="Origin" value={form.origin} onChange={set('origin')} className={inputCls}>
                {['London, United Kingdom', 'Lagos, Nigeria', 'Milan, Italy', 'Osaka, Japan', 'Manchester, United Kingdom', 'New York, United States'].map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </Select>
              <Select id="e-dest" label="Destination" value={form.destination} onChange={set('destination')} className={inputCls}>
                {['New York, United States', 'Accra, Ghana', 'Lyon, France', 'Mumbai, India', 'Port Harcourt, Nigeria', 'Warsaw, Poland'].map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </Select>
              <Select id="e-method" label="Shipping Method" value={form.method} onChange={set('method')} className={inputCls}>
                <option value="air">Air Freight</option>
                <option value="sea">Sea Freight</option>
              </Select>
              <Select id="e-status" label="Status" value={form.status} onChange={set('status')} className={inputCls}>
                {STATUSES.map((s) => <option key={s}>{s}</option>)}
              </Select>
              <div className="sm:col-span-2">
                <Textarea id="e-desc" label="Package Description" value={form.description} onChange={set('description')} className={inputCls} />
              </div>
              <Input id="e-weight" label="Weight (kg)" type="number" min="0" step="0.1" value={form.weight} onChange={set('weight')} className={inputCls} />
              <Input id="e-cost" label="Estimated Cost (USD)" type="number" min="0" step="0.01" value={form.estimatedCost} onChange={set('estimatedCost')} className={inputCls} />
              <Input id="e-len" label="Length (cm)" type="number" min="0" value={form.length} onChange={set('length')} className={inputCls} />
              <Input id="e-wid" label="Width (cm)" type="number" min="0" value={form.width} onChange={set('width')} className={inputCls} />
              <Input id="e-hei" label="Height (cm)" type="number" min="0" value={form.height} onChange={set('height')} className={inputCls} />
              <Input id="e-eta" label="Estimated Delivery" type="date" value={form.estimatedDelivery} onChange={set('estimatedDelivery')} className={inputCls} />
              <div className="sm:col-span-2">
                <Textarea id="e-instr" label="Special Instructions" value={form.specialInstructions} onChange={set('specialInstructions')} className={inputCls} />
              </div>
            </div>
          </Card>

          <Card className="border-white/5 bg-charcoal-900 p-6 sm:p-8">
            <h2 className="mb-5 font-display text-lg font-semibold text-white">Sender & Receiver</h2>
            <div className="grid gap-5 sm:grid-cols-2">
              <Input id="e-sn" label="Sender Name" value={form.senderName} onChange={set('senderName')} className={inputCls} />
              <Input id="e-se" label="Sender Email" type="email" value={form.senderEmail} onChange={set('senderEmail')} className={inputCls} />
              <Input id="e-sp" label="Sender Phone" value={form.senderPhone} onChange={set('senderPhone')} className={inputCls} />
              <Input id="e-rn" label="Receiver Name" value={form.receiverName} onChange={set('receiverName')} className={inputCls} />
              <Input id="e-re" label="Receiver Email" type="email" value={form.receiverEmail} onChange={set('receiverEmail')} className={inputCls} />
              <Input id="e-rp" label="Receiver Phone" value={form.receiverPhone} onChange={set('receiverPhone')} className={inputCls} />
            </div>
          </Card>
        </div>

        <div className="xl:col-span-1">
          <div className="sticky top-24 space-y-6">
            <Card className="border-white/5 bg-charcoal-900 p-6">
              <h2 className="font-display text-lg font-semibold text-white">Current State</h2>
              <div className="mt-4 flex items-center justify-between">
                <span className="text-sm text-navy-300">Status</span>
                <StatusBadge status={pkg.status} />
              </div>
              <div className="mt-3 flex items-center justify-between text-sm">
                <span className="text-navy-300">Tracking</span>
                <span className="font-mono text-gold-400">{pkg.trackingNumber}</span>
              </div>
              <div className="mt-3 flex items-center justify-between text-sm">
                <span className="text-navy-300">Events</span>
                <span className="text-white">{pkg.events.length}</span>
              </div>
              {saved && (
                <p className="mt-4 flex items-center gap-1.5 rounded-lg bg-emerald-500/10 px-3 py-2 text-sm font-medium text-emerald-400">
                  <CheckCircle2 className="h-4 w-4" /> Changes saved
                </p>
              )}
              <Button type="submit" variant="gold" size="lg" className="mt-5 w-full">
                <Save className="h-4 w-4" /> Save Changes
              </Button>
            </Card>
            <Card className="border-gold-500/20 bg-gold-500/5 p-6">
              <h3 className="text-sm font-semibold text-gold-400">Status note</h3>
              <p className="mt-2 text-xs leading-relaxed text-navy-300">
                Changing status here updates the package silently. Use “Update status” from Manage
                Packages to also log a tracking event for the customer.
              </p>
            </Card>
          </div>
        </div>
      </form>
    </div>
  );
}
