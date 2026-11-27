import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { CreditCard, Lock, ShieldCheck, CheckCircle2 } from 'lucide-react';
import PageHeader from '@/components/PageHeader';
import Card from '@/components/Card';
import Button from '@/components/Button';
import StatusBadge from '@/components/StatusBadge';
import { Input, Select } from '@/components/FormField';
import { usePackages } from '@/contexts/PackageContext';
import { useAuth } from '@/contexts/AuthContext';
import { formatCurrency, formatDate } from '@/utils/format';

type Step = 'select' | 'method' | 'done';

export default function PaymentPage() {
  const { packages } = usePackages();
  const { user } = useAuth();
  const [step, setStep] = useState<Step>('select');
  const [selectedId, setSelectedId] = useState('');
  const [card, setCard] = useState({ number: '', name: '', expiry: '', cvc: '' });
  const [method, setMethod] = useState('card');
  const [error, setError] = useState('');

  const mine = useMemo(
    () =>
      packages.filter(
        (p) =>
          user &&
          (p.customerId === user.id || p.senderEmail === user.email) &&
          p.status !== 'Cancelled',
      ),
    [packages, user],
  );
  const list = mine.length > 0 ? mine : packages.filter((p) => p.status !== 'Cancelled');
  const selected = list.find((p) => p.id === selectedId);

  const handlePay = (e: React.FormEvent) => {
    e.preventDefault();
    if (method !== 'card') {
      setError('Please choose a card in this demo.');
      return;
    }
    const digits = card.number.replace(/\s/g, '');
    if (digits.length < 12 || !card.name || !card.expiry || card.cvc.length < 3) {
      setError('Please complete all card fields with valid details.');
      return;
    }
    setError('');
    setStep('done');
  };

  return (
    <div>
      <PageHeader
        title="Payment"
        subtitle="Settle your shipment charges securely. (Demo checkout — no real charge is made.)"
      />

      {step === 'done' ? (
        <Card className="mx-auto max-w-lg p-10 text-center">
          <CheckCircle2 className="mx-auto h-14 w-14 text-emerald-500" />
          <h2 className="mt-5 font-display text-2xl font-semibold text-navy-900">
            Payment successful
          </h2>
          <p className="mt-2 text-sm text-charcoal-600">
            {formatCurrency(selected?.estimatedCost ?? 0)} paid for{' '}
            <span className="font-mono font-semibold text-gold-700">{selected?.trackingNumber}</span>.
            A receipt has been sent to your email.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Button variant="primary" onClick={() => { setStep('select'); setSelectedId(''); }}>
              Pay Another Shipment
            </Button>
            <Button variant="secondary" to="/dashboard/packages">
              Back to Packages
            </Button>
          </div>
        </Card>
      ) : step === 'select' ? (
        <div className="mx-auto max-w-3xl space-y-4">
          {list.length === 0 && (
            <Card className="p-10 text-center text-sm text-charcoal-600">
              No invoices due. Create a package to get started.
            </Card>
          )}
          {list.map((p) => (
            <Card key={p.id} className="p-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <Link
                    to={`/dashboard/packages/${p.id}`}
                    className="font-mono text-sm font-semibold text-gold-700 hover:underline"
                  >
                    {p.trackingNumber}
                  </Link>
                  <p className="mt-1 text-sm text-charcoal-600">
                    {p.origin.split(',')[0]} → {p.destination.split(',')[0]} · Est. delivery{' '}
                    {formatDate(p.estimatedDelivery)}
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  <StatusBadge status={p.status} />
                  <span className="font-display text-xl font-semibold text-navy-900">
                    {formatCurrency(p.estimatedCost)}
                  </span>
                  <Button
                    variant="gold"
                    size="sm"
                    onClick={() => {
                      setSelectedId(p.id);
                      setStep('method');
                    }}
                  >
                    <CreditCard className="h-4 w-4" /> Pay
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        selected && (
          <div className="mx-auto grid max-w-4xl gap-6 lg:grid-cols-5">
            <Card className="p-6 sm:p-8 lg:col-span-3">
              <button
                onClick={() => setStep('select')}
                className="mb-5 text-sm font-medium text-gold-700 hover:underline"
              >
                ← Choose a different shipment
              </button>
              <h2 className="font-display text-xl font-semibold text-navy-900">Payment Method</h2>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {[
                  { key: 'card', label: 'Credit / Debit Card' },
                  { key: 'bank', label: 'Bank Transfer' },
                ].map((m) => (
                  <button
                    key={m.key}
                    type="button"
                    onClick={() => setMethod(m.key)}
                    className={`rounded-xl border p-4 text-left text-sm font-semibold transition-all ${
                      method === m.key
                        ? 'border-gold-500 bg-gold-50 text-navy-900 ring-2 ring-gold-500/20'
                        : 'border-navy-200 text-charcoal-600 hover:border-navy-300'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>

              <form onSubmit={handlePay} className="mt-6 space-y-5">
                <Input
                  label="Card Number"
                  id="pay-num"
                  inputMode="numeric"
                  placeholder="4242 4242 4242 4242"
                  value={card.number}
                  onChange={(e) =>
                    setCard((c) => ({
                      ...c,
                      number: e.target.value
                        .replace(/\D/g, '')
                        .slice(0, 16)
                        .replace(/(\d{4})(?=\d)/g, '$1 '),
                    }))
                  }
                />
                <Input
                  label="Name on Card"
                  id="pay-name"
                  placeholder="JANE SMITH"
                  value={card.name}
                  onChange={(e) => setCard((c) => ({ ...c, name: e.target.value }))}
                />
                <div className="grid grid-cols-2 gap-5">
                  <Input
                    label="Expiry (MM/YY)"
                    id="pay-exp"
                    placeholder="08/28"
                    value={card.expiry}
                    onChange={(e) => {
                      const v = e.target.value.replace(/\D/g, '').slice(0, 4);
                      setCard((c) => ({
                        ...c,
                        expiry: v.length > 2 ? `${v.slice(0, 2)}/${v.slice(2)}` : v,
                      }));
                    }}
                  />
                  <Input
                    label="CVC"
                    id="pay-cvc"
                    inputMode="numeric"
                    placeholder="123"
                    value={card.cvc}
                    onChange={(e) => setCard((c) => ({ ...c, cvc: e.target.value.replace(/\D/g, '').slice(0, 4) }))}
                  />
                </div>
                <Select label="Country" id="pay-country" defaultValue="United States">
                  {['United States', 'United Kingdom', 'Nigeria', 'Italy', 'Japan', 'Other'].map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </Select>
                {error && <p className="text-sm text-red-600">{error}</p>}
                <Button type="submit" variant="gold" size="lg" className="w-full">
                  <Lock className="h-4 w-4" /> Pay {formatCurrency(selected.estimatedCost)}
                </Button>
                <p className="flex items-center justify-center gap-1.5 text-xs text-charcoal-500">
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
                  Demo checkout — no real payment is processed.
                </p>
              </form>
            </Card>

            <Card className="h-fit p-6 lg:col-span-2">
              <h2 className="font-display text-lg font-semibold text-navy-900">Order Summary</h2>
              <dl className="mt-4 space-y-3 text-sm">
                <div className="flex justify-between">
                  <dt className="text-charcoal-500">Tracking</dt>
                  <dd className="font-mono font-semibold text-gold-700">{selected.trackingNumber}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-charcoal-500">Service</dt>
                  <dd className="font-medium text-navy-900">{selected.method === 'air' ? 'Air Freight' : 'Sea Freight'}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-charcoal-500">Weight</dt>
                  <dd className="font-medium text-navy-900">{selected.weight} kg</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-charcoal-500">Route</dt>
                  <dd className="text-right font-medium text-navy-900">
                    {selected.origin.split(',')[0]} → {selected.destination.split(',')[0]}
                  </dd>
                </div>
              </dl>
              <div className="mt-5 space-y-2 border-t border-navy-100 pt-4 text-sm">
                <div className="flex justify-between">
                  <span className="text-charcoal-500">Freight & handling</span>
                  <span className="font-medium text-navy-900">{formatCurrency(selected.estimatedCost)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-charcoal-500">Insurance</span>
                  <span className="font-medium text-emerald-600">Included</span>
                </div>
                <div className="flex justify-between border-t border-navy-100 pt-3 font-display text-lg font-semibold text-navy-900">
                  <span>Total</span>
                  <span>{formatCurrency(selected.estimatedCost)}</span>
                </div>
              </div>
            </Card>
          </div>
        )
      )}
    </div>
  );
}
