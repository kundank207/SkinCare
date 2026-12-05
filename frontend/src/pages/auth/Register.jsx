import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { getApiErrorMessage } from '../../api/client';

export default function Register() {
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' });
  const [submitting, setSubmitting] = useState(false);
  const { register } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await register(form);
      addToast('Welcome to OliveCris!');
      navigate('/account', { replace: true });
    } catch (err) {
      addToast(getApiErrorMessage(err), 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <div className="card-luxury p-8 sm:p-10">
        <div className="text-center mb-8">
          <p className="text-[11px] uppercase tracking-[0.22em] text-gold-dark font-semibold">Join OliveCris</p>
          <h1 className="font-serif text-4xl text-olive-deep mt-1">Create Account</h1>
          <p className="mt-2 text-xs text-ink/60">Enjoy seamless checkout, order tracking, and saved rituals.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-ink/70 mb-1">Full Name *</label>
            <input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Ananya Sharma"
              className="input-luxury"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-ink/70 mb-1">Email Address *</label>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="you@example.com"
              className="input-luxury"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-ink/70 mb-1">Phone Number</label>
            <input
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="+91 98765 43210"
              className="input-luxury"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-ink/70 mb-1">Password *</label>
            <input
              type="password"
              required
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder="Min 8 chars, 1 uppercase, 1 number"
              className="input-luxury"
            />
          </div>

          <button type="submit" disabled={submitting} className="btn-primary w-full py-3.5 mt-2">
            {submitting ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-ink/65">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-olive hover:underline">
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}
