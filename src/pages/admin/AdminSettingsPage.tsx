import { useState } from 'react';
import { Building2, Bell, Globe, CreditCard, ShieldCheck, CheckCircle2 } from 'lucide-react';
import PageHeader from '@/components/PageHeader';
import Card from '@/components/Card';
import Button from '@/components/Button';
import { Input, Select } from '@/components/FormField';
import { useAuth } from '@/contexts/AuthContext';

const sections = [
  { id: 'company', label: 'Company', icon: Building2 },
  { id: 'operations', label: 'Operations', icon: Globe },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'billing', label: 'Billing', icon: CreditCard },
] as const;

export default function AdminSettingsPage() {
  const { user } = useAuth();
  const [tab, setTab] = useState<(typeof sections)[number]['id']>('company');
  const [saved, setSaved] = useState(false);
  const [company, setCompany] = useState({
    name: 'Meridian Cargo International',
    email: 'bookings@meridiancargo.com',
    phone: '+1 212 555 0184',
    address: '440 Harbor Point Drive, New York, NY 10013',
  });
  const [ops, setOps] = useState({
    defaultOrigin: 'New York, United States',
    airRate: '8.50',
    seaRate: '2.40',
    handlingFee: '25.00',
  });
  const [notify, setNotify] = useState({
    newBooking: true,
    statusChange: true,
    customerMessage: true,
    weeklyDigest: false,
  });
  const [billing, setBilling] = useState({
    currency: 'USD',
    taxId: 'US-98-4471205',
    invoicePrefix: 'MC-INV',
    paymentTerms: '14',
  });

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const set =
    <T extends Record<string, string>>(setter: React.Dispatch<React.SetStateAction<T>>) =>
    (key: keyof T) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
      setter((f) => ({ ...f, [key]: e.target.value }));

  const inputCls = '!border-white/10 !bg-charcoal-800 !text-white placeholder:!text-navy-400';

  const toggle = (key: keyof typeof notify) =>
    setNotify((n) => ({ ...n, [key]: !n[key] }));

  return (
    <div>
      <PageHeader
        title="Admin Settings"
        subtitle={`Signed in as ${user?.name ?? 'Administrator'} · configuration for the operations console.`}
      />

      <div className="mb-6 flex flex-wrap gap-2">
        {sections.map((s) => (
          <button
            key={s.id}
            onClick={() => setTab(s.id)}
            className={`flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium transition-colors ${
              tab === s.id
                ? 'bg-gold-500/15 text-gold-400 ring-1 ring-gold-500/30'
                : 'text-navy-300 hover:bg-white/5 hover:text-white'
            }`}
          >
            <s.icon className="h-4 w-4" /> {s.label}
          </button>
        ))}
      </div>

      <form onSubmit={save} className="max-w-3xl">
        {tab === 'company' && (
          <Card className="border-white/5 bg-charcoal-900 p-6 sm:p-8">
            <h2 className="font-display text-lg font-semibold text-white">Company Details</h2>
            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              <Input id="set-name" label="Company Name" value={company.name} onChange={set(setCompany)('name')} className={inputCls} />
              <Input id="set-email" label="Bookings Email" type="email" value={company.email} onChange={set(setCompany)('email')} className={inputCls} />
              <Input id="set-phone" label="Phone" value={company.phone} onChange={set(setCompany)('phone')} className={inputCls} />
              <Input id="set-addr" label="Head Office Address" value={company.address} onChange={set(setCompany)('address')} className={inputCls} />
            </div>
          </Card>
        )}

        {tab === 'operations' && (
          <Card className="border-white/5 bg-charcoal-900 p-6 sm:p-8">
            <h2 className="font-display text-lg font-semibold text-white">Rate Card & Defaults</h2>
            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              <Select id="set-org" label="Default Origin" value={ops.defaultOrigin} onChange={set(setOps)('defaultOrigin')} className={inputCls}>
                {['New York, United States', 'London, United Kingdom', 'Lagos, Nigeria', 'Milan, Italy'].map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </Select>
              <Input id="set-air" label="Air Rate (per kg, USD)" type="number" step="0.01" value={ops.airRate} onChange={set(setOps)('airRate')} className={inputCls} />
              <Input id="set-sea" label="Sea Rate (per kg, USD)" type="number" step="0.01" value={ops.seaRate} onChange={set(setOps)('seaRate')} className={inputCls} />
              <Input id="set-hand" label="Handling Fee (USD)" type="number" step="0.01" value={ops.handlingFee} onChange={set(setOps)('handlingFee')} className={inputCls} />
            </div>
          </Card>
        )}

        {tab === 'notifications' && (
          <Card className="border-white/5 bg-charcoal-900 p-6 sm:p-8">
            <h2 className="font-display text-lg font-semibold text-white">Notification Preferences</h2>
            <ul className="mt-6 divide-y divide-white/5">
              {(
                [
                  { key: 'newBooking', label: 'New booking received', desc: 'Email when a customer creates a package.' },
                  { key: 'statusChange', label: 'Status change alerts', desc: 'Notify the operations channel on every status update.' },
                  { key: 'customerMessage', label: 'Customer messages', desc: 'Alert when a customer sends a chat message.' },
                  { key: 'weeklyDigest', label: 'Weekly digest', desc: 'Summary of shipments and revenue every Monday.' },
                ] as const
              ).map((row) => (
                <li key={row.key} className="flex items-center justify-between gap-4 py-4">
                  <div>
                    <p className="text-sm font-medium text-white">{row.label}</p>
                    <p className="text-xs text-navy-400">{row.desc}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggle(row.key)}
                    className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
                      notify[row.key] ? 'bg-gold-500' : 'bg-white/10'
                    }`}
                    aria-label={`Toggle ${row.label}`}
                  >
                    <span
                      className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-all ${
                        notify[row.key] ? 'left-[22px]' : 'left-0.5'
                      }`}
                    />
                  </button>
                </li>
              ))}
            </ul>
          </Card>
        )}

        {tab === 'billing' && (
          <Card className="border-white/5 bg-charcoal-900 p-6 sm:p-8">
            <h2 className="font-display text-lg font-semibold text-white">Billing & Invoicing</h2>
            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              <Select id="set-cur" label="Invoice Currency" value={billing.currency} onChange={set(setBilling)('currency')} className={inputCls}>
                {['USD', 'EUR', 'GBP'].map((c) => <option key={c}>{c}</option>)}
              </Select>
              <Input id="set-tax" label="Tax ID / VAT" value={billing.taxId} onChange={set(setBilling)('taxId')} className={inputCls} />
              <Input id="set-pre" label="Invoice Prefix" value={billing.invoicePrefix} onChange={set(setBilling)('invoicePrefix')} className={inputCls} />
              <Input id="set-terms" label="Payment Terms (days)" type="number" value={billing.paymentTerms} onChange={set(setBilling)('paymentTerms')} className={inputCls} />
            </div>
            <p className="mt-5 flex items-center gap-2 text-xs text-navy-400">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
              Payments are visual-only in this build — no processor is connected.
            </p>
          </Card>
        )}

        <div className="mt-6 flex items-center gap-4">
          <Button type="submit" variant="gold">Save Settings</Button>
          {saved && (
            <span className="flex items-center gap-1.5 text-sm font-medium text-emerald-400">
              <CheckCircle2 className="h-4 w-4" /> Settings saved
            </span>
          )}
        </div>
      </form>
    </div>
  );
}
