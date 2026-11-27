import { Plane } from 'lucide-react';
import ServicePage from './ServicePage';

export default function AirFreightPage() {
  return (
    <ServicePage
      icon={<Plane className="h-3.5 w-3.5" />}
      eyebrow="Air Freight"
      title="Fast, secure air cargo on every major trade lane"
      intro="From next-flight-out couriers to consolidated air freight, our air desk keeps your most urgent shipments moving with priority uplift and full customs handling."
      image="https://images.pexels.com/photos/358319/pexels-photo-358319.jpeg?auto=compress&cs=tinysrgb&w=1600"
      features={[
        {
          title: 'Express & Economy Options',
          text: 'Choose next-flight-out for urgent cargo or consolidated economy air for the best rate-to-speed balance on planned shipments.',
        },
        {
          title: 'Complete Customs Brokerage',
          text: 'Licensed brokers prepare and file documentation at both ends, clearing most consignments within hours of landing.',
        },
        {
          title: 'Special Cargo Handling',
          text: 'Temperature control, dangerous goods, high-value electronics and perishables handled by certified specialists.',
        },
      ]}
      details={[
        { label: 'Typical transit time', value: '3–5 business days' },
        { label: 'Minimum chargeable weight', value: '1 kg (volumetric applies)' },
        { label: 'Pickup options', value: 'Door, airport-to-airport' },
        { label: 'Tracking', value: 'Milestone-level, live' },
        { label: 'Insurance', value: 'All-risk, up to full value' },
        { label: 'Documentation', value: 'AWB, customs, certificates of origin' },
      ]}
      ctaTitle="Ready to fly your freight?"
      ctaText="Create a shipment in minutes and receive an instant estimated quote — our operations desk will confirm collection within the hour."
      faqs={[
        {
          q: 'How is air freight cost calculated?',
          a: 'Air rates use chargeable weight — the greater of actual weight and volumetric weight (length × width × height ÷ 6000). Fuel and handling are added on top.',
        },
        {
          q: 'Can you collect from my warehouse?',
          a: 'Yes. Door pickup is available in 120+ countries and can be booked the same day in most metropolitan areas.',
        },
        {
          q: 'What items cannot fly?',
          a: 'Certain dangerous goods, lithium batteries above specified limits and restricted items require special approval. Our team screens every booking.',
        },
        {
          q: 'Is cargo insurance included?',
          a: 'Carrier liability is included by default; full all-risk insurance covering declared value can be added at checkout.',
        },
      ]}
    />
  );
}
