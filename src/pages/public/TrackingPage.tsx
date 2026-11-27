import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { PackageSearch, MapPin, CheckCircle2, Clock } from 'lucide-react';
import Card from '@/components/Card';
import Button from '@/components/Button';
import StatusBadge from '@/components/StatusBadge';
import { usePackages } from '@/contexts/PackageContext';
import { formatDate, formatDateTime } from '@/utils/format';
import type { CargoPackage } from '@/types';

export default function TrackingPage() {
  const { packages } = usePackages();
  const [searchParams] = useSearchParams();
  const initialQuery = searchParams.get('q') ?? '';
  const [query, setQuery] = useState(initialQuery);
  const [result, setResult] = useState<CargoPackage | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [searched, setSearched] = useState(initialQuery.length > 0);

  const runSearch = (value: string) => {
    const normalized = value.trim().toUpperCase();
    if (!normalized) {
      setResult(null);
      setNotFound(false);
      setSearched(false);
      return;
    }
    const found =
      packages.find((p) => p.trackingNumber.toUpperCase() === normalized) ??
      packages.find((p) => p.trackingNumber.toUpperCase().includes(normalized) && normalized.length >= 4) ??
      null;
    setResult(found);
    setNotFound(!found);
    setSearched(true);
  };

  useEffect(() => {
    if (initialQuery) runSearch(initialQuery);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialQuery, packages]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    runSearch(query);
  };

  return (
    <div className="bg-navy-50/50">
      <section className="bg-navy-950 py-16">
        <div className="container-app text-center">
          <h1 className="font-display text-3xl font-semibold text-white sm:text-4xl">
            Track Your Shipment
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-navy-200">
            Enter your Meridian tracking number to see live milestones and delivery estimates.
            Try <span className="font-mono text-gold-400">MC-4821-AX91</span>.
          </p>
          <form
            onSubmit={handleSearch}
            className="mx-auto mt-8 flex max-w-xl flex-col gap-3 sm:flex-row"
          >
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Enter tracking number, e.g. MC-4821-AX91"
              className="w-full flex-1 rounded-lg border border-white/15 bg-white/10 px-4 py-3 text-sm text-white placeholder:text-navy-300 focus:border-gold-400 focus:outline-none"
            />
            <Button type="submit" variant="gold" size="lg" className="shrink-0">
              <PackageSearch className="h-4 w-4" /> Track
            </Button>
          </form>
        </div>
      </section>

      <section className="container-app py-14">
        {searched && !result && (
          <Card className="mx-auto max-w-xl p-8 text-center">
            <PackageSearch className="mx-auto h-10 w-10 text-charcoal-300" />
            <h2 className="mt-4 font-display text-xl font-semibold text-navy-900">
              Shipment not found
            </h2>
            <p className="mt-2 text-sm text-charcoal-600">
              No shipment matches “{query}”. Check the number and try again — sample numbers:{' '}
              <span className="font-mono">MC-4821-AX91</span>,{' '}
              <span className="font-mono">MC-5177-SD42</span>.
            </p>
          </Card>
        )}

        {result && (
          <div className="mx-auto max-w-4xl space-y-6">
            <Card className="p-8">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-charcoal-500">
                    Tracking Number
                  </p>
                  <p className="mt-1 font-mono text-2xl font-semibold text-navy-900">
                    {result.trackingNumber}
                  </p>
                  <p className="mt-2 text-sm text-charcoal-600">
                    {result.origin} <span className="text-gold-600">→</span> {result.destination}
                  </p>
                </div>
                <div className="text-right">
                  <StatusBadge status={result.status} />
                  <p className="mt-2 flex items-center justify-end gap-1.5 text-sm text-charcoal-600">
                    <Clock className="h-4 w-4 text-gold-600" />
                    Est. delivery {formatDate(result.estimatedDelivery)}
                  </p>
                </div>
              </div>
              <div className="mt-6 grid gap-4 border-t border-navy-100 pt-6 sm:grid-cols-3">
                <div>
                  <p className="text-xs uppercase tracking-wider text-charcoal-500">Service</p>
                  <p className="mt-1 font-semibold text-navy-900">
                    {result.method === 'air' ? 'Air Freight' : 'Sea Freight'}
                  </p>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-wider text-charcoal-500">Weight</p>
                  <p className="mt-1 font-semibold text-navy-900">{result.weight} kg</p>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-wider text-charcoal-500">Last Update</p>
                  <p className="mt-1 font-semibold text-navy-900">
                    {result.events.length > 0
                      ? formatDateTime(result.events[result.events.length - 1].date)
                      : 'Awaiting first scan'}
                  </p>
                </div>
              </div>
            </Card>

            <Card className="p-8">
              <h2 className="font-display text-xl font-semibold text-navy-900">
                Shipment Milestones
              </h2>
              {result.events.length === 0 ? (
                <p className="mt-4 flex items-center gap-2 text-sm text-charcoal-500">
                  <Clock className="h-4 w-4" /> No scans yet — updates will appear once the shipment
                  is collected.
                </p>
              ) : (
                <ol className="mt-6 space-y-0">
                  {[...result.events].reverse().map((event, i, arr) => (
                    <li key={i} className="relative flex gap-4 pb-8 last:pb-0">
                      {i < arr.length - 1 && (
                        <span className="absolute left-[11px] top-6 h-full w-px bg-navy-100" />
                      )}
                      <span className="relative mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-50 ring-1 ring-emerald-200">
                        <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                      </span>
                      <div>
                        <p className="text-sm font-semibold text-navy-900">{event.description}</p>
                        <p className="mt-1 flex items-center gap-1.5 text-sm text-charcoal-600">
                          <MapPin className="h-3.5 w-3.5 text-gold-600" /> {event.location}
                          <span className="text-charcoal-300">·</span>
                          <span>{formatDateTime(event.date)}</span>
                        </p>
                      </div>
                    </li>
                  ))}
                </ol>
              )}
            </Card>
          </div>
        )}

        {!searched && (
          <div className="mx-auto grid max-w-4xl gap-6 sm:grid-cols-3">
            {[
              { icon: PackageSearch, t: 'Enter your number', d: 'Your tracking ID is on every confirmation email and invoice.' },
              { icon: MapPin, t: 'See each milestone', d: 'Collection, uplift, customs, arrival and delivery — all timestamped.' },
              { icon: Clock, t: 'Delivery estimate', d: 'Live estimated delivery date, adjusted as the shipment progresses.' },
            ].map((s) => (
              <Card key={s.t} className="p-7 text-center">
                <s.icon className="mx-auto h-8 w-8 text-gold-600" />
                <h3 className="mt-3 font-semibold text-navy-900">{s.t}</h3>
                <p className="mt-1.5 text-sm text-charcoal-600">{s.d}</p>
              </Card>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
