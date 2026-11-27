import { useState } from 'react';
import { Mail, Phone, MapPin, Clock, Send, CheckCircle2 } from 'lucide-react';
import Card from '@/components/Card';
import Button from '@/components/Button';
import { Input, Select, Textarea } from '@/components/FormField';

export default function ContactPage() {
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSent(true);
  };

  return (
    <div className="bg-navy-50/50">
      <section className="bg-navy-950 py-16">
        <div className="container-app text-center">
          <h1 className="font-display text-3xl font-semibold text-white sm:text-4xl">Contact Us</h1>
          <p className="mx-auto mt-3 max-w-xl text-navy-200">
            Questions about a shipment, a quote or a partnership? Our team replies within one
            business day.
          </p>
        </div>
      </section>

      <section className="container-app grid gap-8 py-14 lg:grid-cols-5">
        <div className="space-y-5 lg:col-span-2">
          {[
            { icon: MapPin, title: 'Head Office', lines: ['440 Harbor Point Drive', 'New York, NY 10013, USA'] },
            { icon: Phone, title: 'Phone', lines: ['+1 212 555 0184', 'Mon–Fri, 08:00–20:00 EST'] },
            { icon: Mail, title: 'Email', lines: ['hello@meridiancargo.com', 'bookings@meridiancargo.com'] },
            { icon: Clock, title: 'Operations Desk', lines: ['24 / 7 / 365', 'For live shipments always open'] },
          ].map((c) => (
            <Card key={c.title} className="flex gap-4 p-6">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-navy-900 text-gold-400">
                <c.icon className="h-5 w-5" />
              </span>
              <div>
                <h3 className="font-semibold text-navy-900">{c.title}</h3>
                {c.lines.map((l) => (
                  <p key={l} className="mt-0.5 text-sm text-charcoal-600">{l}</p>
                ))}
              </div>
            </Card>
          ))}
        </div>

        <Card className="p-8 lg:col-span-3">
          {sent ? (
            <div className="flex h-full flex-col items-center justify-center py-14 text-center">
              <CheckCircle2 className="h-14 w-14 text-emerald-500" />
              <h2 className="mt-5 font-display text-2xl font-semibold text-navy-900">
                Message received
              </h2>
              <p className="mt-2 max-w-sm text-sm text-charcoal-600">
                Thank you for reaching out. A member of our team will reply to your message within
                one business day.
              </p>
              <Button variant="secondary" className="mt-6" onClick={() => setSent(false)}>
                Send Another Message
              </Button>
            </div>
          ) : (
            <>
              <h2 className="font-display text-2xl font-semibold text-navy-900">
                Send us a message
              </h2>
              <form onSubmit={handleSubmit} className="mt-6 grid gap-5 sm:grid-cols-2">
                <Input label="Full Name" id="c-name" required placeholder="Jane Smith" />
                <Input label="Email" id="c-email" type="email" required placeholder="jane@company.com" />
                <Input label="Phone" id="c-phone" type="tel" placeholder="+1 555 000 0000" />
                <Select label="Topic" id="c-topic" defaultValue="quote">
                  <option value="quote">Request a Quote</option>
                  <option value="shipment">Existing Shipment</option>
                  <option value="customs">Customs & Documents</option>
                  <option value="partnership">Partnership</option>
                  <option value="other">Other</option>
                </Select>
                <div className="sm:col-span-2">
                  <Textarea
                    label="Message"
                    id="c-msg"
                    required
                    rows={5}
                    placeholder="Tell us about your cargo, route and timeline…"
                  />
                </div>
                <div className="sm:col-span-2">
                  <Button type="submit" variant="primary" size="lg" className="w-full sm:w-auto">
                    <Send className="h-4 w-4" /> Send Message
                  </Button>
                </div>
              </form>
            </>
          )}
        </Card>
      </section>
    </div>
  );
}
