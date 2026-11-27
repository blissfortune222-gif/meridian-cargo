import type { ShippingMethod } from '@/types';

const AIR_RATE_PER_KG = 8.5;
const SEA_RATE_PER_KG = 2.4;
const FUEL_AIR = 0.12;
const FUEL_SEA = 0.06;
const HANDLING_FEE = 25;

interface QuoteInput {
  method: ShippingMethod;
  weight: number;
  volumeCm3?: number;
}

export const estimateVolumeWeight = (volumeCm3?: number): number =>
  volumeCm3 ? volumeCm3 / 6000 : 0;

export function estimateShippingCost({ method, weight, volumeCm3 }: QuoteInput): number {
  const volumetric = estimateVolumeWeight(volumeCm3);
  const chargeable = Math.max(weight, volumetric);
  const base = method === 'air' ? chargeable * AIR_RATE_PER_KG : chargeable * SEA_RATE_PER_KG;
  const fuel = base * (method === 'air' ? FUEL_AIR : FUEL_SEA);
  return Math.round((base + fuel + HANDLING_FEE) * 100) / 100;
}

export function estimateTransitDays(method: ShippingMethod): string {
  return method === 'air' ? '3–5 business days' : '18–28 business days';
}
