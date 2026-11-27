import { useState } from 'react';
import { UserCircle, MapPin, Briefcase, Mail, Phone, CheckCircle2 } from 'lucide-react';
import PageHeader from '@/components/PageHeader';
import Card from '@/components/Card';
import Button from '@/components/Button';
import StatCard from '@/components/StatCard';
import { Input } from '@/components/FormField';
import { useAuth } from '@/contexts/AuthContext';
import { usePackages } from '@/contexts/PackageContext';
import { formatDate } from '@/utils/format';

export default function ProfilePage() {
  const { user } = useAuth();
  const { packages } = usePackages();
  const [saved, setSaved] = useState(false);
  const [form, setForm] = useState({
    name: user?.name ?? '',
    email: user?.email ?? '',
    company: user?.company ?? '',
    phone: user?.phone ?? '',
    country: user?.country ?? 'United States',
  });

  const set =
    (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
      setForm((f) => ({ ...f, [key]: e.target.value }));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const mine = packages.filter(
    (p) => user && (p.customerId === user.id || p.senderEmail === user.email),
  );
  const list = mine.length > 0 ? mine : packages.slice(0, 3);
  const spend = list.filter((p) => p.status !== 'Cancelled').reduce((s, p) => s + p.estimatedCost, 0);

  return (
    <div>
      <PageHeader title="My Profile" subtitle="Manage your account and contact details." />

      <div className="mb-8 grid gap-5 sm:grid-cols-3">
        <StatCard label="Shipments" value={String(list.length)} icon={Briefcase} />
        <StatCard
          label="Member Since"
          value={user ? formatDate(user.createdAt) : '—'}
          icon={UserCircle}
          accent
        />
        <StatCard
          label="Lifetime Value"
          value={spend.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 })}
          icon={CheckCircle2}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="p-6 sm:p-8 lg:col-span-2">
          <h2 className="font-display text-lg font-semibold text-navy-900">Account Details</h2>
          <form onSubmit={handleSubmit} className="mt-6 grid gap-5 sm:grid-cols-2">
            <Input label="Full Name" id="p-name" value={form.name} onChange={set('name')} />
            <Input label="Company" id="p-company" value={form.company} onChange={set('company')} placeholder="Acme Trading Co." />
            <Input label="Email" id="p-email" type="email" value={form.email} onChange={set('email')} />
            <Input label="Phone" id="p-phone" type="tel" value={form.phone} onChange={set('phone')} placeholder="+1 555 000 0000" />
            <div className="sm:col-span-2">
              <Input label="Country" id="p-country" value={form.country} onChange={set('country')} />
            </div>
            <div className="flex items-center gap-4 sm:col-span-2">
              <Button type="submit" variant="primary">Save Changes</Button>
              {saved && (
                <span className="flex items-center gap-1.5 text-sm font-medium text-emerald-600">
                  <CheckCircle2 className="h-4 w-4" /> Profile updated
                </span>
              )}
            </div>
          </form>
        </Card>

        <Card className="h-fit p-6">
          <h2 className="font-display text-lg font-semibold text-navy-900">Contact on File</h2>
          <ul className="mt-4 space-y-4 text-sm">
            <li className="flex items-center gap-3">
              <Mail className="h-[18px] w-[18px] text-gold-600" />
              <span className="text-charcoal-700">{user?.email ?? '—'}</span>
            </li>
            <li className="flex items-center gap-3">
              <Phone className="h-[18px] w-[18px] text-gold-600" />
              <span className="text-charcoal-700">{user?.phone ?? 'Not provided'}</span>
            </li>
            <li className="flex items-center gap-3">
              <MapPin className="h-[18px] w-[18px] text-gold-600" />
              <span className="text-charcoal-700">{user?.country ?? '—'}</span>
            </li>
            <li className="flex items-center gap-3">
              <Briefcase className="h-[18px] w-[18px] text-gold-600" />
              <span className="text-charcoal-700">{user?.company ?? 'No company on file'}</span>
            </li>
          </ul>
        </Card>
      </div>
    </div>
  );
}
