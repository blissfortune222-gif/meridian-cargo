import type { PackageStatus } from '@/types';

export const STATUSES: PackageStatus[] = [
  'Pending',
  'Confirmed',
  'Processing',
  'In Transit',
  'Arrived',
  'Delivered',
  'Cancelled',
];

export type StatusOption = PackageStatus;
