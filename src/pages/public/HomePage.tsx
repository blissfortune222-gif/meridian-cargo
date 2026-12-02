import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import {
  Plane,
  Ship,
  PackageSearch,
  ShieldCheck,
  Globe2,
  Clock,
  ArrowRight,
  Star,
  Quote,
  FileCheck,
  Box,
  Headset,
  ChevronDown,
  Search,
} from "lucide-react";
import Button from "@/components/Button";

const airRoutes = [
  { city: "New York", code: "JFK" },
  { city: "London", code: "LHR" },
  { city: "Dubai", code: "DXB" },
  { city: "Singapore", code: "SIN" },
];

const seaRoutes = [
  { city: "Shanghai", code: "CNSHA" },
  { city: "Rotterdam", code: "NLRTM" },
  { city: "Lagos", code: "NGLOS" },
  { city: "Santos", code: "BRSSZ" },
];

const reasons = [
  {
    icon: Clock,
    title: "On time, every time",
    text: "99.2% of our shipments meet their promised delivery window — backed by proactive delay alerts.",
  },
  {
    icon: ShieldCheck,
    title: "Fully insured cargo",
    text: "Every consignment travels with all-risk cover and careful handling by certified specialists.",
  },
  {
    icon: Globe2,
    title: "Truly global reach",
    text: "Air lanes to 120+ countries and ocean freight across more than 400 commercial ports.",
  },
  {
    icon: Headset,
    title: "24/7 operations desk",
    text: "Real people monitoring your freight around the clock — not a ticket queue.",
  },
];

const steps = [
  {
    icon: FileCheck,
    step: "01",
    title: "Request your quote",
    text: "Share your route, cargo and timeline. Receive a tailored, all-in price within hours — no hidden surcharges.",
  },
  {
    icon: Box,
    step: "02",
    title: "We collect and book",
    text: "Pickup is arranged at your door, documentation prepared and carrier space reserved on the best service.",
  },
  {
    icon: PackageSearch,
    step: "03",
    title: "Track to delivery",
    text: "Follow every milestone live, from uplift to customs to final signature — with proof of delivery on arrival.",
  },
];

const testimonials = [
  {
    name: "Amelia Hartwell",
    role: "Head of Export, Northwind Traders",
    quote:
      "Meridian moved our seasonal consignment from London to New York without a single delay. The visibility on every leg is unlike anything we have used before.",
  },
  {
    name: "Hiroshi Tanaka",
    role: "Logistics Director, Osaka Technical Parts",
    quote:
      "Precision components demand careful handling. Packed, documented and flown to Mumbai in four days — flawless execution every quarter.",
  },
  {
    name: "Sofia Marchetti",
    role: "Export Manager, Marchetti Vini",
    quote:
      "Temperature-controlled sea freight that actually protects the cargo. Our wine arrives in Lyon exactly as it left Milan, every single time.",
  },
];

export default function HomePage() {
  const navigate = useNavigate();
  const [trackNumber, setTrackNumber] = useState("");

  const handleTrack = (e: React.FormEvent) => {
    e.preventDefault();
    navigate(
      trackNumber.trim()
        ? `/tracking?q=${encodeURIComponent(trackNumber.trim())}`
        : "/tracking",
    );
  };

  return (
    <div>
      {/* ── Hero ─────────────────────────────────────────── */}
      <section className="relative overflow-hidden bg-navy-950">
        <div
          className="absolute inset-0"
          style={{
            backgroundImage:
              "radial-gradient(ellipse 90% 70% at 75% 10%, rgba(212,163,65,0.16), transparent), radial-gradient(ellipse 70% 60% at 10% 90%, rgba(47,77,116,0.55), transparent)",
          }}
        />
        {/* map-like route lines */}
        <svg
          className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.14]"
          viewBox="0 0 1440 700"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true">
          <path
            d="M-40 520 C 300 380, 620 560, 900 320 S 1400 160, 1560 240"
            fill="none"
            stroke="#d4a341"
            strokeWidth="1.2"
            strokeDasharray="6 8"
          />
          <path
            d="M-40 240 C 320 420, 700 180, 1020 400 S 1380 560, 1560 480"
            fill="none"
            stroke="#95abc9"
            strokeWidth="1"
            strokeDasharray="4 10"
          />
          <circle cx="900" cy="320" r="4" fill="#d4a341" />
          <circle cx="1020" cy="400" r="4" fill="#e0b95c" />
          <circle cx="300" cy="430" r="4" fill="#e0b95c" />
        </svg>

        <div className="container-app relative grid items-center gap-14 py-24 lg:grid-cols-[1.1fr_0.9fr] lg:py-32">
          <div>
            <p className="mb-6 inline-flex items-center gap-2 rounded-full border border-gold-500/30 bg-gold-500/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.22em] text-gold-400">
              <Globe2 className="h-3.5 w-3.5" /> Est. 1999 · 120+ Countries
            </p>
            <h1 className="font-display text-4xl font-semibold leading-[1.12] text-white sm:text-5xl lg:text-[3.6rem]">
              Moving Your World,{" "}
              <span className="text-gold-400">One Shipment at a Time.</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-navy-200">
              Reliable air and sea freight solutions connecting businesses and
              people across the world.
            </p>
            <div className="mt-9 flex flex-wrap gap-4">
              <Button to="/register" variant="gold" size="lg">
                Ship With Us <ArrowRight className="h-4 w-4" />
              </Button>
              <Button
                to="/tracking"
                size="lg"
                className="!border !border-white/25 !bg-transparent !text-white shadow-none hover:!bg-white/10">
                Track Shipment
              </Button>
            </div>

            {/* Compact tracking input */}
            <form
              onSubmit={handleTrack}
              className="mt-10 flex max-w-lg items-center gap-2 rounded-xl border border-white/15 bg-white/[0.07] p-2 backdrop-blur-sm">
              <Search className="ml-2 h-4 w-4 shrink-0 text-gold-400" />
              <input
                value={trackNumber}
                onChange={(e) => setTrackNumber(e.target.value)}
                placeholder="Enter tracking number, e.g. MC-4821-AX91"
                className="w-full flex-1 bg-transparent py-2.5 text-sm text-white placeholder:text-navy-300 focus:outline-none"
              />
              <Button
                type="submit"
                variant="gold"
                size="md"
                className="shrink-0">
                Track
              </Button>
            </form>
          </div>

          {/* Editorial stat panel */}
          <div className="relative hidden lg:block">
            <div className="rounded-2xl border border-white/10 bg-white/[0.05] p-10 shadow-elevated backdrop-blur-sm">
              <p className="text-xs font-semibold uppercase tracking-[0.25em] text-gold-400">
                Meridian in numbers
              </p>
              <div className="mt-8 space-y-7">
                {[
                  { v: "18k+", l: "Shipments delivered each year" },
                  { v: "99.2%", l: "On-time performance, audited" },
                  { v: "400+", l: "Commercial ports served" },
                  { v: "27", l: "Years of freight expertise" },
                ].map((s) => (
                  <div
                    key={s.l}
                    className="flex items-baseline justify-between gap-6 border-b border-white/10 pb-5 last:border-0 last:pb-0">
                    <span className="font-display text-4xl font-semibold text-white">
                      {s.v}
                    </span>
                    <span className="max-w-[180px] text-right text-sm leading-snug text-navy-200">
                      {s.l}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Service cards ────────────────────────────────── */}
      <section className="bg-white py-24">
        <div className="container-app">
          <div className="mb-14 flex flex-wrap items-end justify-between gap-6">
            <div className="max-w-xl">
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-gold-600">
                Our Services
              </p>
              <h2 className="mt-3 font-display text-3xl font-semibold text-navy-900 sm:text-4xl">
                Two ways to move the world
              </h2>
            </div>
            <p className="max-w-sm text-sm leading-relaxed text-charcoal-600">
              Whether speed or scale decides your shipment, our air and ocean
              desks deliver the same disciplined, door-to-door service.
            </p>
          </div>

          <div className="grid gap-8 lg:grid-cols-2">
            {(
              [
                {
                  icon: Plane,
                  kicker: "Air Freight",
                  title: "When every hour counts",
                  text: "Next-flight-out and consolidated air cargo with full customs brokerage, priority uplift and temperature-controlled options on every major trade lane.",
                  meta: "3–5 day typical transit · Door-to-door",
                  routes: airRoutes,
                  theme: "from-navy-900 to-navy-800",
                },
                {
                  icon: Ship,
                  kicker: "Sea Freight",
                  title: "Scale without the premium",
                  text: "FCL, LCL and reefer containers across 400+ ports, with port-side experts handling discharge, clearance and inland delivery to any address.",
                  meta: "18–28 day typical transit · FCL & LCL",
                  routes: seaRoutes,
                  theme: "from-charcoal-800 to-navy-900",
                },
              ] as const
            ).map((s) => (
              <article
                key={s.kicker}
                className={`group relative overflow-hidden rounded-3xl bg-gradient-to-br ${s.theme} p-10 shadow-elevated transition-transform duration-500 hover:-translate-y-1.5`}>
                <s.icon className="absolute -bottom-8 -right-8 h-44 w-44 text-white/[0.06] transition-transform duration-700 group-hover:scale-110" />
                <div className="relative">
                  <p className="text-xs font-semibold uppercase tracking-[0.25em] text-gold-400">
                    {s.kicker}
                  </p>
                  <h3 className="mt-4 font-display text-2xl font-semibold text-white sm:text-3xl">
                    {s.title}
                  </h3>
                  <p className="mt-4 max-w-md leading-relaxed text-navy-200">
                    {s.text}
                  </p>
                  <p className="mt-6 text-sm font-medium text-gold-300">
                    {s.meta}
                  </p>
                  <div className="mt-7 flex flex-wrap gap-x-8 gap-y-2 border-t border-white/10 pt-6">
                    {s.routes.map((r) => (
                      <span key={r.code} className="text-sm text-navy-200">
                        <span className="font-semibold text-white">
                          {r.city}
                        </span>{" "}
                        <span className="font-mono text-xs text-gold-400">
                          {r.code}
                        </span>
                      </span>
                    ))}
                  </div>
                  <div className="mt-8">
                    <Link
                      to={
                        s.kicker === "Air Freight"
                          ? "/air-freight"
                          : "/sea-freight"
                      }
                      className="inline-flex items-center gap-2 text-sm font-semibold text-gold-400 transition-colors hover:text-gold-300">
                      Explore {s.kicker.toLowerCase()}{" "}
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ── Why choose us ───────────────────────────────── */}
      <section className="bg-navy-50/60 py-24">
        <div className="container-app">
          <div className="mb-14 max-w-2xl">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-gold-600">
              Why Choose Us
            </p>
            <h2 className="mt-3 font-display text-3xl font-semibold text-navy-900 sm:text-4xl">
              The difference is in the details
            </h2>
          </div>
          <div className="grid gap-x-12 gap-y-10 sm:grid-cols-2">
            {reasons.map((r, i) => (
              <div key={r.title} className="flex gap-6">
                <span className="font-display text-3xl font-semibold text-gold-500/50">
                  0{i + 1}
                </span>
                <div>
                  <span className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-navy-900 text-gold-400">
                    <r.icon className="h-5 w-5" />
                  </span>
                  <h3 className="font-display text-xl font-semibold text-navy-900">
                    {r.title}
                  </h3>
                  <p className="mt-2 max-w-md leading-relaxed text-charcoal-600">
                    {r.text}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── How it works ────────────────────────────────── */}
      <section className="bg-white py-24">
        <div className="container-app">
          <div className="mb-14 max-w-2xl">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-gold-600">
              How It Works
            </p>
            <h2 className="mt-3 font-display text-3xl font-semibold text-navy-900 sm:text-4xl">
              Three steps from pickup to proof of delivery
            </h2>
          </div>
          <div className="relative grid gap-10 md:grid-cols-3">
            <div className="absolute left-0 right-0 top-7 hidden border-t border-dashed border-navy-200 md:block" />
            {steps.map((s) => (
              <div key={s.step} className="relative">
                <span className="relative z-10 mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-navy-900 text-gold-400 shadow-soft">
                  <s.icon className="h-6 w-6" />
                </span>
                <p className="font-mono text-xs font-semibold tracking-widest text-gold-600">
                  STEP {s.step}
                </p>
                <h3 className="mt-2 font-display text-xl font-semibold text-navy-900">
                  {s.title}
                </h3>
                <p className="mt-2.5 max-w-sm leading-relaxed text-charcoal-600">
                  {s.text}
                </p>
              </div>
            ))}
          </div>
          <div className="mt-12">
            <Button to="/dashboard/packages/new" variant="primary" size="lg">
              Start a Shipment <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </section>

      {/* ── Tracking band ───────────────────────────────── */}
      <section className="bg-navy-950 py-20">
        <div className="container-app grid items-center gap-10 lg:grid-cols-2">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-gold-400">
              Shipment Tracking
            </p>
            <h2 className="mt-3 font-display text-3xl font-semibold text-white sm:text-4xl">
              Know where your cargo is, every minute
            </h2>
            <p className="mt-4 max-w-md leading-relaxed text-navy-200">
              Milestone-level updates from collection to customs to delivery —
              with a live estimated arrival date that adjusts as your shipment
              progresses.
            </p>
          </div>
          <form
            onSubmit={handleTrack}
            className="rounded-2xl border border-white/10 bg-white/[0.06] p-6 backdrop-blur-sm">
            <label
              htmlFor="hero-track-2"
              className="text-sm font-medium text-navy-200">
              Tracking number
            </label>
            <div className="mt-3 flex flex-col gap-3 sm:flex-row">
              <input
                id="hero-track-2"
                value={trackNumber}
                onChange={(e) => setTrackNumber(e.target.value)}
                placeholder="MC-4821-AX91"
                className="w-full flex-1 rounded-lg border border-white/15 bg-white/10 px-4 py-3 text-sm text-white placeholder:text-navy-300 focus:border-gold-400 focus:outline-none"
              />
              <Button
                type="submit"
                variant="gold"
                size="lg"
                className="shrink-0">
                <PackageSearch className="h-4 w-4" /> Track
              </Button>
            </div>
            <p className="mt-4 text-xs text-navy-300">
              Try a sample:{" "}
              <button
                type="button"
                onClick={() => setTrackNumber("MC-4821-AX91")}
                className="font-mono text-gold-400 hover:underline">
                MC-4821-AX91
              </button>
            </p>
          </form>
        </div>
      </section>

      {/* ── Company introduction ────────────────────────── */}
      <section className="bg-white py-24">
        <div className="container-app grid items-center gap-14 lg:grid-cols-2">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-gold-600">
              Since 1999
            </p>
            <h2 className="mt-3 font-display text-3xl font-semibold leading-tight text-navy-900 sm:text-4xl">
              A logistics partner built on trust, not promises
            </h2>
            <p className="mt-5 leading-relaxed text-charcoal-600">
              For over 27 years Meridian Cargo has managed freight for
              importers, exporters and manufacturers on six continents. From a
              single pallet to full charter programs, we combine a disciplined
              operations team with technology that keeps every shipment visible
              and every commitment honest.
            </p>
            <ul className="mt-8 space-y-4">
              {[
                "Licensed customs brokerage at both ends of every lane",
                "All-risk cargo insurance on every consignment",
                "Dedicated account manager and 24/7 operations desk",
              ].map((point) => (
                <li
                  key={point}
                  className="flex items-start gap-3 text-sm text-charcoal-700">
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-gold-600" />
                  {point}
                </li>
              ))}
            </ul>
            <div className="mt-9 flex flex-wrap gap-4">
              <Button to="/contact" variant="secondary" size="lg">
                Talk to an Expert
              </Button>
              <Button to="/register" variant="gold" size="lg">
                Ship With Us
              </Button>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-5">
            {[
              { v: "120+", l: "Countries served" },
              { v: "99.2%", l: "On-time delivery" },
              { v: "4.9 / 5", l: "Client satisfaction" },
              { v: "27", l: "Years of operation" },
            ].map((s) => (
              <div
                key={s.l}
                className="rounded-2xl border border-navy-100 bg-navy-50/50 p-8 text-center shadow-soft">
                <p className="font-display text-3xl font-semibold text-navy-900">
                  {s.v}
                </p>
                <p className="mt-2 text-sm text-charcoal-500">{s.l}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Testimonials ────────────────────────────────── */}
      <section className="bg-navy-50/60 py-24">
        <div className="container-app">
          <div className="mb-14 max-w-2xl">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-gold-600">
              Testimonials
            </p>
            <h2 className="mt-3 font-display text-3xl font-semibold text-navy-900 sm:text-4xl">
              Trusted by shippers worldwide
            </h2>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            {testimonials.map((t) => (
              <figure
                key={t.name}
                className="flex flex-col rounded-2xl border border-navy-100 bg-white p-8 shadow-card transition-all duration-300 hover:-translate-y-1 hover:shadow-elevated">
                <Quote className="h-8 w-8 text-gold-400" />
                <blockquote className="mt-4 flex-1 text-sm leading-relaxed text-charcoal-700">
                  “{t.quote}”
                </blockquote>
                <div className="mt-5 flex items-center gap-1">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className="h-4 w-4 fill-gold-500 text-gold-500"
                    />
                  ))}
                </div>
                <figcaption className="mt-4 border-t border-navy-100 pt-4">
                  <p className="font-semibold text-navy-900">{t.name}</p>
                  <p className="text-sm text-charcoal-500">{t.role}</p>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* ── Scroll hint anchor ──────────────────────────── */}
      <div className="flex justify-center bg-white pb-8">
        <ChevronDown className="h-5 w-5 animate-bounce text-charcoal-300" />
      </div>
    </div>
  );
}
