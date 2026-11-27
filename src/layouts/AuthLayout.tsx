import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Plane, Ship, Globe2, ShieldCheck } from 'lucide-react';
import Logo from '@/components/Logo';

export default function AuthLayout({
  children,
  title,
  subtitle,
}: {
  children: ReactNode;
  title: string;
  subtitle: string;
}) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="relative hidden overflow-hidden bg-navy-950 lg:block">
        <div
          className="absolute inset-0"
          style={{
            backgroundImage:
              'radial-gradient(ellipse 70% 60% at 60% 30%, rgba(212,163,65,0.18), transparent), radial-gradient(ellipse 60% 60% at 20% 80%, rgba(47,77,116,0.55), transparent)',
          }}
        />
        <div className="relative flex h-full flex-col justify-between p-12">
          <Logo variant="light" />
          <div>
            <h2 className="max-w-md font-display text-4xl font-semibold leading-tight text-white">
              Global freight, handled with precision.
            </h2>
            <ul className="mt-8 space-y-4">
              {[
                { icon: Plane, text: 'Air freight to 120+ countries' },
                { icon: Ship, text: 'Ocean freight across 400+ ports' },
                { icon: Globe2, text: 'Live tracking on every shipment' },
                { icon: ShieldCheck, text: 'All-risk cargo insurance included' },
              ].map((f) => (
                <li key={f.text} className="flex items-center gap-3 text-navy-200">
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 text-gold-400">
                    <f.icon className="h-[18px] w-[18px]" />
                  </span>
                  {f.text}
                </li>
              ))}
            </ul>
          </div>
          <p className="text-xs text-navy-300">© 2026 Meridian Cargo International</p>
        </div>
      </div>

      <div className="flex items-center justify-center bg-white px-6 py-12">
        <div className="w-full max-w-md">
          <div className="lg:hidden">
            <Logo />
          </div>
          <h1 className="mt-8 font-display text-3xl font-semibold text-navy-900 lg:mt-0">
            {title}
          </h1>
          <p className="mt-2 text-sm text-charcoal-600">{subtitle}</p>
          <div className="mt-8">{children}</div>
          <p className="mt-8 text-center text-xs text-charcoal-400">
            <Link to="/" className="transition-colors hover:text-navy-900">
              ← Back to homepage
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
