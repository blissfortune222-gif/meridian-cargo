import type { PackageStatus } from '@/types';

const styles: Record<PackageStatus, string> = {
  Pending: 'bg-amber-50 text-amber-700 ring-amber-200',
  Confirmed: 'bg-sky-50 text-sky-700 ring-sky-200',
  Processing: 'bg-indigo-50 text-indigo-700 ring-indigo-200',
  'In Transit': 'bg-blue-50 text-blue-700 ring-blue-200',
  Arrived: 'bg-teal-50 text-teal-700 ring-teal-200',
  Delivered: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  Cancelled: 'bg-red-50 text-red-700 ring-red-200',
};

export default function StatusBadge({ status }: { status: PackageStatus }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset whitespace-nowrap ${styles[status]}`}
    >
      {status}
    </span>
  );
}
