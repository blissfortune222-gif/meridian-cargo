import { Ship } from 'lucide-react';
import ServicePage from './ServicePage';

export default function SeaFreightPage() {
  return (
    <ServicePage
      icon={<Ship className="h-3.5 w-3.5" />}
      eyebrow="Sea Freight"
      title="Reliable ocean freight across 400+ global ports"
      intro="Full container loads, shared containers and specialist cargo — our ocean desk delivers dependable schedules, competitive rates and port-to-door coverage worldwide."
      image="https://images.pexels.com/photos/1117210/pexels-photo-1117210.jpeg?auto=compress&cs=tinysrgb&w=1600"
      features={[
        {
          title: 'FCL & LCL Flexibility',
          text: 'Book a full 20ft or 40ft container, or share space in a consolidated container for smaller, cost-efficient consignments.',
        },
        {
          title: 'Reefer & Out-of-Gauge',
          text: 'Temperature-controlled reefer containers and flat-rack solutions for machinery, vehicles and oversized project cargo.',
        },
        {
          title: 'Port & Customs Expertise',
          text: 'Local teams at every major port handle discharge, customs clearance and inland delivery to your final address.',
        },
      ]}
      details={[
        { label: 'Typical transit time', value: '18–28 business days' },
        { label: 'Container options', value: '20ft, 40ft, 40ft HC, reefer' },
        { label: 'LCL minimum', value: '1 cbm / 500 kg' },
        { label: 'Tracking', value: 'Vessel & container milestones' },
        { label: 'Insurance', value: 'All-risk marine cargo cover' },
        { label: 'Documentation', value: 'Bill of lading, customs, packing list' },
      ]}
      ctaTitle="Set sail with confidence"
      ctaText="Tell us your route and cargo — we will quote the best available sailing with transparent, all-in pricing."
      faqs={[
        {
          q: 'How is sea freight cost calculated?',
          a: 'Ocean rates are based on weight or volume, whichever yields more revenue (measured in cbm). Port fees, fuel surcharges and handling are itemised on your quote.',
        },
        {
          q: 'FCL or LCL — which do I need?',
          a: 'Above roughly 15 cbm a full container usually costs less. Below that, shared container space keeps your cost proportional to your cargo.',
        },
        {
          q: 'How long does customs clearance take?',
          a: 'With pre-filed documents, most consignments clear within 1–3 business days of vessel arrival. We prepare everything before the ship docks.',
        },
        {
          q: 'Do you handle door delivery?',
          a: 'Yes — inland trucking, rail and barge connections deliver from port to any address, with lift-gate and forklift options.',
        },
      ]}
    />
  );
}
