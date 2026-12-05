import { useState } from 'react';
import { Mail, MapPin, Phone } from 'lucide-react';
import { useToast } from '../../context/ToastContext';

function PageShell({ eyebrow, title, children }) {
  return (
    <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="border-b border-beige-dark pb-6 mb-8">
        <p className="text-[11px] uppercase tracking-[0.24em] text-gold-dark font-semibold">{eyebrow}</p>
        <h1 className="font-serif text-4xl sm:text-5xl text-olive-deep mt-1">{title}</h1>
      </div>
      <div className="space-y-6 text-sm leading-relaxed text-ink/80">{children}</div>
    </div>
  );
}

export function AboutPage() {
  return (
    <PageShell eyebrow="Maison OliveCris" title="Nature Meets Luxury">
      <img src="/images/about-story.jpg" alt="OliveCris Botanicals" className="w-full rounded-3xl aspect-[16/9] object-cover shadow-luxury mb-8" />
      <p>
        Born from a reverence for Mediterranean botanical heritage and modern dermal science, <strong>OliveCris</strong>{' '}
        creates high-performance skincare and haircare rituals centered around cold-pressed olive squalane, olive leaf
        polyphenols, and clinical actives.
      </p>
      <p>
        Every formula is crafted in small batches—free from sulfates, parabens, mineral oil, and artificial dyes—designed
        to nourish your skin barrier and restore natural luminosity.
      </p>
    </PageShell>
  );
}

export function ContactPage() {
  const { addToast } = useToast();
  const [form, setForm] = useState({ name: '', email: '', message: '' });

  const handleSubmit = (e) => {
    e.preventDefault();
    addToast('Thank you for reaching out. Our OliveCris concierge will respond within 24 hours.');
    setForm({ name: '', email: '', message: '' });
  };

  return (
    <PageShell eyebrow="Client Concierge" title="Contact Us">
      <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
        <div className="md:col-span-5 space-y-4">
          <div className="card-luxury p-5 space-y-3 text-xs">
            <p className="flex items-center gap-2 font-medium text-olive-deep"><Mail className="h-4 w-4 text-gold-dark" /> concierge@olivecris.com</p>
            <p className="flex items-center gap-2 font-medium text-olive-deep"><Phone className="h-4 w-4 text-gold-dark" /> +91 22 4890 1234</p>
            <p className="flex items-center gap-2 font-medium text-olive-deep"><MapPin className="h-4 w-4 text-gold-dark" /> Bandra West, Mumbai 400050, India</p>
          </div>
        </div>
        <form onSubmit={handleSubmit} className="md:col-span-7 card-luxury p-6 space-y-4">
          <input required placeholder="Your Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input-luxury" />
          <input type="email" required placeholder="Your Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="input-luxury" />
          <textarea required rows={4} placeholder="How may we assist you?" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} className="input-luxury" />
          <button type="submit" className="btn-primary">Send Message</button>
        </form>
      </div>
    </PageShell>
  );
}

export function FaqPage() {
  const faqs = [
    { q: 'Are OliveCris products suitable for sensitive skin?', a: 'Yes. All OliveCris formulations are dermatologically tested, pH-balanced, and free from sulfates, parabens, and drying alcohols.' },
    { q: 'How long does delivery take across India?', a: 'Metro cities receive orders within 2-4 business days; other pin codes within 4-7 business days. Orders above ₹1,499 ship free.' },
    { q: 'Are your products cruelty-free?', a: '100% cruelty-free and crafted with sustainably harvested plant-derived olive squalane.' },
    { q: 'How can I track my order?', a: 'Visit our Track Order page and enter your OLV- order reference along with your email address.' },
  ];
  return (
    <PageShell eyebrow="Questions & Answers" title="Frequently Asked Questions">
      <div className="space-y-4">
        {faqs.map((f) => (
          <div key={f.q} className="card-luxury p-6">
            <h2 className="font-serif text-xl text-olive-deep">{f.q}</h2>
            <p className="mt-2 text-xs text-ink/75 leading-relaxed">{f.a}</p>
          </div>
        ))}
      </div>
    </PageShell>
  );
}

export function ShippingPolicyPage() {
  return (
    <PageShell eyebrow="Delivery Standards" title="Shipping Policy">
      <p>All OliveCris orders are dispatched within 24–48 business hours from our temperature-controlled Mumbai studio.</p>
      <p>Orders totaling ₹1,499 or more qualify for complimentary insured shipping across India. Orders under ₹1,499 carry a flat ₹99 shipping fee.</p>
    </PageShell>
  );
}

export function ReturnPolicyPage() {
  return (
    <PageShell eyebrow="Peace of Mind" title="Returns & Refunds">
      <p>Unopened, sealed OliveCris products may be returned within 14 days of delivery for a full refund or exchange.</p>
      <p>If your parcel arrives damaged, please email concierge@olivecris.com with photos within 48 hours of delivery for an immediate replacement.</p>
    </PageShell>
  );
}

export function PrivacyPolicyPage() {
  return (
    <PageShell eyebrow="Data Protection" title="Privacy Policy">
      <p>OliveCris respects your privacy. Personal details and shipping addresses are used solely to fulfill your orders and enhance your shopping experience.</p>
      <p>All online payments are processed via Razorpay’s PCI-DSS compliant gateway. We never store your card or UPI credentials on our servers.</p>
    </PageShell>
  );
}

export function TermsPage() {
  return (
    <PageShell eyebrow="Legal" title="Terms & Conditions">
      <p>By accessing and purchasing from OliveCris, you agree to our pricing, shipping, and authentic single-brand retail terms.</p>
      <p>All product formulations, trademarks, and editorial imagery belong exclusively to OliveCris Botanicals.</p>
    </PageShell>
  );
}
