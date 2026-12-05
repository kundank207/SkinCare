import { useState } from 'react';
import { Link } from 'react-router-dom';
import BrandLogo from '../common/BrandLogo';
import { api, getApiErrorMessage } from '../../api/client';
import { useToast } from '../../context/ToastContext';

export default function Footer() {
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { addToast } = useToast();

  const handleSubscribe = async (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    try {
      setSubmitting(true);
      const { data } = await api.post('/newsletter', { email });
      addToast(data.message || 'Subscribed to OliveCris Journal.');
      setEmail('');
    } catch (err) {
      addToast(getApiErrorMessage(err), 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <footer className="bg-olive-deep text-ivory/90 mt-20">
      {/* Newsletter Strip */}
      <div className="border-b border-ivory/10 bg-olive/40">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 px-4 py-12 sm:px-6 lg:flex-row lg:px-8">
          <div className="max-w-md text-center lg:text-left">
            <p className="text-[11px] uppercase tracking-[0.22em] text-gold-light">The OliveCris Journal</p>
            <h3 className="font-serif text-2xl sm:text-3xl text-ivory mt-1">
              Receive Botanical Rituals & Private Launches
            </h3>
          </div>
          <form onSubmit={handleSubscribe} className="flex w-full max-w-md flex-col gap-2.5 sm:flex-row">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email address"
              className="flex-1 rounded-full border border-ivory/20 bg-ivory/10 px-5 py-3 text-sm text-ivory placeholder:text-ivory/50 focus:border-gold focus:outline-none"
            />
            <button type="submit" disabled={submitting} className="btn-gold whitespace-nowrap">
              {submitting ? 'Joining...' : 'Subscribe'}
            </button>
          </form>
        </div>
      </div>

      {/* Main Footer Columns */}
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 py-14 sm:grid-cols-2 lg:grid-cols-4 sm:px-6 lg:px-8">
        <div className="space-y-4">
          <BrandLogo variant="light" showTagline />
          <p className="text-xs leading-relaxed text-ivory/70">
            Single-origin cold-pressed Mediterranean olive actives paired with clinical skincare science. Cruelty-free,
            paraben-free, and dermatologically tested.
          </p>
        </div>

        <div>
          <h4 className="font-serif text-lg text-gold-light mb-4">Collections</h4>
          <ul className="space-y-2.5 text-xs text-ivory/75">
            <li><Link to="/shop" className="hover:text-gold transition">Shop All Formulations</Link></li>
            <li><Link to="/shop?category=face-serum" className="hover:text-gold transition">Face Serums</Link></li>
            <li><Link to="/shop?category=moisturizer" className="hover:text-gold transition">Moisturizers & Night Creams</Link></li>
            <li><Link to="/shop?category=sunscreen" className="hover:text-gold transition">Mineral Sunscreens</Link></li>
            <li><Link to="/shop?category=hair-serum" className="hover:text-gold transition">Botanical Hair Care</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-serif text-lg text-gold-light mb-4">Maison OliveCris</h4>
          <ul className="space-y-2.5 text-xs text-ivory/75">
            <li><Link to="/about" className="hover:text-gold transition">About Us & Philosophy</Link></li>
            <li><Link to="/contact" className="hover:text-gold transition">Contact Concierge</Link></li>
            <li><Link to="/faq" className="hover:text-gold transition">Frequently Asked Questions</Link></li>
            <li><Link to="/track-order" className="hover:text-gold transition">Track Your Order</Link></li>
            <li><Link to="/admin/login" className="hover:text-gold transition">Owner Portal</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-serif text-lg text-gold-light mb-4">Policies</h4>
          <ul className="space-y-2.5 text-xs text-ivory/75">
            <li><Link to="/shipping-policy" className="hover:text-gold transition">Shipping Policy</Link></li>
            <li><Link to="/return-policy" className="hover:text-gold transition">Returns & Refunds</Link></li>
            <li><Link to="/privacy-policy" className="hover:text-gold transition">Privacy Policy</Link></li>
            <li><Link to="/terms" className="hover:text-gold transition">Terms & Conditions</Link></li>
          </ul>
        </div>
      </div>

      <div className="border-t border-ivory/10 px-4 py-5 text-center text-[11px] text-ivory/55">
        © {new Date().getFullYear()} OliveCris Botanicals. All rights reserved. Crafted with Nature &amp; Luxury.
      </div>
    </footer>
  );
}
