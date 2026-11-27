import type { LucideIcon } from 'lucide-react';
import { TrendingUp, TrendingDown } from 'lucide-react';

interface StatCardProps {
  label: string;
  value: string;
  icon: LucideIcon;
  trend?: number;
  accent?: boolean;
}

export default function StatCard({ label, value, icon: Icon, trend, accent }: StatCardProps) {
  const positive = (trend ?? 0) >= 0;
  return (
    <div
      className={`rounded-2xl p-6 shadow-card ${
        accent
          ? 'bg-navy-900 text-white'
          : 'border border-navy-100 bg-white text-navy-900'
      }`}
    >
      <div className="flex items-start justify-between">
        <div>
          <p className={`text-sm font-medium ${accent ? 'text-navy-200' : 'text-charcoal-500'}`}>
            {label}
          </p>
          <p className="mt-2 font-display text-3xl font-semibold">{value}</p>
        </div>
        <span
          className={`flex h-11 w-11 items-center justify-center rounded-xl ${
            accent ? 'bg-white/10 text-gold-400' : 'bg-navy-50 text-gold-600'
          }`}
        >
          <Icon className="h-5 w-5" />
        </span>
      </div>
      {trend !== undefined && (
        <p
          className={`mt-3 flex items-center gap-1 text-xs font-medium ${
            accent ? 'text-navy-200' : 'text-charcoal-500'
          }`}
        >
          {positive ? (
            <TrendingUp className="h-3.5 w-3.5 text-emerald-500" />
          ) : (
            <TrendingDown className="h-3.5 w-3.5 text-red-500" />
          )}
          <span className={positive ? 'text-emerald-500' : 'text-red-500'}>
            {positive ? '+' : ''}{trend}%
          </span>
          vs. last month
        </p>
      )}
    </div>
  );
}
