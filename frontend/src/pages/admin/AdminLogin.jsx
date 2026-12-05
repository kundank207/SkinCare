import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { getApiErrorMessage } from '../../api/client';
import BrandLogo from '../../components/common/BrandLogo';

export default function AdminLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { adminLogin } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await adminLogin(email, password);
      addToast('Signed in to OliveCris Owner Portal.');
      navigate('/admin', { replace: true });
    } catch (err) {
      addToast(getApiErrorMessage(err), 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-olive-deep px-4 py-12">
      <div className="w-full max-w-md rounded-3xl border border-gold/30 bg-ivory p-8 sm:p-10 shadow-2xl">
        <div className="flex flex-col items-center text-center mb-8">
          <BrandLogo showTagline />
          <div className="mt-5 inline-flex items-center gap-1.5 rounded-full bg-olive/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-widest text-olive-deep">
            <ShieldCheck className="h-3.5 w-3.5 text-gold-dark" /> Owner Administration
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-ink/70 mb-1">Admin Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@olivecris.com"
              className="input-luxury"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-ink/70 mb-1">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="input-luxury"
            />
          </div>
          <button type="submit" disabled={submitting} className="btn-primary w-full py-3.5 mt-2">
            {submitting ? 'Verifying...' : 'Access Owner Dashboard'}
          </button>
        </form>
      </div>
    </div>
  );
}
