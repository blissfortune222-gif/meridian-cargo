import { Link } from 'react-router-dom';
import { Container, Anchor, Plane } from 'lucide-react';

export default function Logo({ variant = 'dark' }: { variant?: 'dark' | 'light' }) {
  const text = variant === 'dark' ? 'text-navy-900' : 'text-white';
  const sub = variant === 'dark' ? 'text-charcoal-500' : 'text-navy-200';
  return (
    <Link to="/" className="flex items-center gap-3">
      <span className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-navy-900 shadow-soft">
        <Container className="h-5 w-5 text-gold-400" />
        <Plane className="absolute -right-1 -top-1 h-3.5 w-3.5 text-gold-500" />
      </span>
      <span className="leading-tight">
        <span className={`block font-display text-lg font-semibold tracking-wide ${text}`}>
          Meridian Cargo
        </span>
        <span className={`block text-[10px] font-medium uppercase tracking-[0.28em] ${sub}`}>
          Global Logistics
        </span>
      </span>
      <Anchor className="hidden h-4 w-4 text-gold-500 sm:block" />
    </Link>
  );
}
