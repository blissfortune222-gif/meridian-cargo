import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import Button from '@/components/Button';

interface ServicePageProps {
  icon: ReactNode;
  eyebrow: string;
  title: string;
  intro: string;
  image: string;
  features: { title: string; text: string }[];
  details: { label: string; value: string }[];
  ctaTitle: string;
  ctaText: string;
  faqs: { q: string; a: string }[];
}

export default function ServicePage({
  icon,
  eyebrow,
  title,
  intro,
  image,
  features,
  details,
  ctaTitle,
  ctaText,
  faqs,
}: ServicePageProps) {
  return (
    <div>
      <section className="relative overflow-hidden bg-navy-950 py-20 lg:py-28">
        <img
          src={image}
          alt=""
          className="absolute inset-0 h-full w-full object-cover opacity-30"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-navy-950 via-navy-950/80 to-navy-950/40" />
        <div className="container-app relative">
          <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-gold-500/30 bg-gold-500/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-gold-400">
            {icon} {eyebrow}
          </p>
          <h1 className="max-w-2xl font-display text-4xl font-semibold text-white sm:text-5xl">
            {title}
          </h1>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-navy-200">{intro}</p>
          <div className="mt-8 flex flex-wrap gap-4">
            <Button to="/register" variant="gold" size="lg">
              Get a Quote <ArrowRight className="h-4 w-4" />
            </Button>
            <Button to="/tracking" variant="secondary" size="lg" className="!border-white/20 !bg-transparent !text-white hover:!bg-white/10">
              Track Shipment
            </Button>
          </div>
        </div>
      </section>

      <section className="py-20">
        <div className="container-app">
          <div className="grid gap-6 md:grid-cols-3">
            {features.map((f, i) => (
              <div
                key={f.title}
                className="rounded-2xl border border-navy-100 bg-white p-8 shadow-card transition-all duration-300 hover:-translate-y-1 hover:shadow-elevated"
              >
                <span className="font-display text-3xl font-semibold text-gold-500/40">
                  0{i + 1}
                </span>
                <h3 className="mt-3 font-display text-xl font-semibold text-navy-900">{f.title}</h3>
                <p className="mt-2.5 text-sm leading-relaxed text-charcoal-600">{f.text}</p>
              </div>
            ))}
          </div>

          <div className="mt-16 grid gap-10 lg:grid-cols-5">
            <div className="lg:col-span-3">
              <h2 className="font-display text-2xl font-semibold text-navy-900 sm:text-3xl">
                Service specifications
              </h2>
              <dl className="mt-6 divide-y divide-navy-100 rounded-2xl border border-navy-100 bg-white shadow-card">
                {details.map((d) => (
                  <div key={d.label} className="flex items-center justify-between gap-4 px-6 py-4">
                    <dt className="text-sm font-medium text-charcoal-500">{d.label}</dt>
                    <dd className="text-sm font-semibold text-navy-900">{d.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <div className="lg:col-span-2">
              <h2 className="font-display text-2xl font-semibold text-navy-900 sm:text-3xl">
                Common questions
              </h2>
              <div className="mt-6 space-y-4">
                {faqs.map((f) => (
                  <details
                    key={f.q}
                    className="group rounded-xl border border-navy-100 bg-white shadow-soft open:ring-1 open:ring-gold-500/30"
                  >
                    <summary className="cursor-pointer list-none px-5 py-4 text-sm font-semibold text-navy-900 marker:hidden">
                      <span className="flex items-center justify-between gap-3">
                        {f.q}
                        <span className="text-gold-600 transition-transform group-open:rotate-45">
                          +
                        </span>
                      </span>
                    </summary>
                    <p className="px-5 pb-4 text-sm leading-relaxed text-charcoal-600">{f.a}</p>
                  </details>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-16 rounded-3xl bg-navy-900 px-8 py-12 text-center shadow-elevated">
            <h2 className="font-display text-2xl font-semibold text-white sm:text-3xl">
              {ctaTitle}
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-navy-200">{ctaText}</p>
            <div className="mt-7 flex flex-wrap justify-center gap-4">
              <Button to="/dashboard/packages/new" variant="gold" size="lg">
                Create Shipment <ArrowRight className="h-4 w-4" />
              </Button>
              <Button to="/contact" variant="secondary" size="lg" className="!border-white/20 !bg-transparent !text-white hover:!bg-white/10">
                Talk to an Expert
              </Button>
            </div>
            <p className="mt-6 text-sm text-navy-300">
              Prefer to browse first? <Link to="/sea-freight" className="text-gold-400 hover:underline">Compare sea freight</Link>
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
