import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Package, Plus, Trash2, User } from 'lucide-react';
import { api, getApiErrorMessage } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { formatDate, formatPrice } from '../../utils/format';

export default function Account() {
  const { user, refreshUser } = useAuth();
  const { addToast } = useToast();
  const [tab, setTab] = useState('orders');
  const [orders, setOrders] = useState([]);
  const [addresses, setAddresses] = useState([]);

  const [profileForm, setProfileForm] = useState({ name: user?.name || '', phone: user?.phone || '' });
  const [pwdForm, setPwdForm] = useState({ currentPassword: '', newPassword: '' });
  const [addrForm, setAddrForm] = useState({
    full_name: '',
    phone: '',
    address_line1: '',
    address_line2: '',
    city: '',
    state: '',
    postal_code: '',
    country: 'India',
    is_default: true,
  });

  const loadData = async () => {
    try {
      const [ordRes, addrRes] = await Promise.all([api.get('/orders/my'), api.get('/customer/addresses')]);
      setOrders(ordRes.data.orders || []);
      setAddresses(addrRes.data.addresses || []);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    try {
      await api.put('/auth/profile', profileForm);
      await refreshUser();
      addToast('Profile updated.');
    } catch (err) {
      addToast(getApiErrorMessage(err), 'error');
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    try {
      await api.put('/auth/password', pwdForm);
      setPwdForm({ currentPassword: '', newPassword: '' });
      addToast('Password changed successfully.');
    } catch (err) {
      addToast(getApiErrorMessage(err), 'error');
    }
  };

  const handleAddAddress = async (e) => {
    e.preventDefault();
    try {
      await api.post('/customer/addresses', addrForm);
      setAddrForm({
        full_name: '',
        phone: '',
        address_line1: '',
        address_line2: '',
        city: '',
        state: '',
        postal_code: '',
        country: 'India',
        is_default: false,
      });
      await loadData();
      addToast('Address saved.');
    } catch (err) {
      addToast(getApiErrorMessage(err), 'error');
    }
  };

  const handleDeleteAddress = async (id) => {
    try {
      await api.delete(`/customer/addresses/${id}`);
      await loadData();
      addToast('Address removed.');
    } catch (err) {
      addToast(getApiErrorMessage(err), 'error');
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-beige-dark pb-6">
        <div>
          <p className="text-[11px] uppercase tracking-[0.22em] text-gold-dark font-semibold">My Account</p>
          <h1 className="font-serif text-4xl text-olive-deep mt-1">Welcome, {user?.name}</h1>
        </div>
        <div className="flex gap-2">
          {[
            { id: 'orders', label: 'Order History', icon: Package },
            { id: 'addresses', label: 'Addresses', icon: MapPin },
            { id: 'profile', label: 'Profile & Security', icon: User },
          ].map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition ${
                  tab === t.id ? 'bg-olive text-ivory' : 'border border-beige-dark bg-white text-ink/75 hover:border-olive'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {t.label}
              </button>
            );
          })}
        </div>
      </div>

      {tab === 'orders' && (
        <div className="space-y-4">
          {orders.length === 0 ? (
            <div className="card-luxury p-12 text-center">
              <p className="font-serif text-2xl text-olive-deep">No orders placed yet</p>
              <Link to="/shop" className="btn-primary mt-5">
                Start Shopping
              </Link>
            </div>
          ) : (
            orders.map((order) => (
              <div key={order.id} className="card-luxury p-6">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-beige-dark pb-4">
                  <div>
                    <p className="text-xs text-ink/55">Order Number</p>
                    <p className="font-semibold text-olive-deep">{order.order_number}</p>
                  </div>
                  <div>
                    <p className="text-xs text-ink/55">Placed On</p>
                    <p className="text-xs font-medium">{formatDate(order.created_at)}</p>
                  </div>
                  <div>
                    <p className="text-xs text-ink/55">Total</p>
                    <p className="text-sm font-semibold text-olive-deep">{formatPrice(order.total_amount)}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-olive/10 px-3 py-1 text-xs font-semibold text-olive">
                      {order.status}
                    </span>
                    <Link
                      to={`/track-order?orderNumber=${order.order_number}`}
                      className="text-xs font-semibold text-gold-dark hover:underline"
                    >
                      Track
                    </Link>
                  </div>
                </div>
                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {(order.items || []).map((item) => (
                    <div key={item.id} className="flex items-center gap-3 text-xs">
                      <img
                        src={item.product_image || '/images/collection-skincare.jpg'}
                        alt={item.product_name}
                        className="h-12 w-12 rounded-xl object-cover bg-beige"
                      />
                      <div>
                        <p className="font-medium text-ink">{item.product_name}</p>
                        <p className="text-ink/55">
                          Qty {item.quantity} × {formatPrice(item.unit_price)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'addresses' && (
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-6 space-y-4">
            <h2 className="font-serif text-2xl text-olive-deep">Saved Addresses</h2>
            {addresses.length === 0 ? (
              <p className="text-sm text-ink/60">No saved addresses yet.</p>
            ) : (
              addresses.map((addr) => (
                <div key={addr.id} className="card-luxury p-5 flex items-start justify-between">
                  <div className="text-xs space-y-1">
                    <div className="flex items-center gap-2">
                      <p className="font-semibold text-sm text-olive-deep">{addr.full_name}</p>
                      {addr.is_default === 1 && (
                        <span className="rounded-full bg-gold/20 px-2 py-0.5 text-[10px] font-semibold text-gold-dark">
                          Default
                        </span>
                      )}
                    </div>
                    <p className="text-ink/75">{addr.address_line1}</p>
                    {addr.address_line2 && <p className="text-ink/75">{addr.address_line2}</p>}
                    <p className="text-ink/75">
                      {addr.city}, {addr.state} - {addr.postal_code}
                    </p>
                    <p className="text-ink/55">Phone: {addr.phone}</p>
                  </div>
                  <button onClick={() => handleDeleteAddress(addr.id)} className="text-ink/40 hover:text-red-600 p-1">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))
            )}
          </div>

          <div className="lg:col-span-6">
            <form onSubmit={handleAddAddress} className="card-luxury p-6 space-y-3">
              <h2 className="font-serif text-2xl text-olive-deep flex items-center gap-2">
                <Plus className="h-5 w-5" /> Add New Address
              </h2>
              <div className="grid grid-cols-2 gap-3">
                <input
                  required
                  placeholder="Full Name"
                  value={addrForm.full_name}
                  onChange={(e) => setAddrForm({ ...addrForm, full_name: e.target.value })}
                  className="input-luxury"
                />
                <input
                  required
                  placeholder="Phone"
                  value={addrForm.phone}
                  onChange={(e) => setAddrForm({ ...addrForm, phone: e.target.value })}
                  className="input-luxury"
                />
              </div>
              <input
                required
                placeholder="Address Line 1"
                value={addrForm.address_line1}
                onChange={(e) => setAddrForm({ ...addrForm, address_line1: e.target.value })}
                className="input-luxury"
              />
              <input
                placeholder="Address Line 2 (Optional)"
                value={addrForm.address_line2}
                onChange={(e) => setAddrForm({ ...addrForm, address_line2: e.target.value })}
                className="input-luxury"
              />
              <div className="grid grid-cols-3 gap-3">
                <input
                  required
                  placeholder="City"
                  value={addrForm.city}
                  onChange={(e) => setAddrForm({ ...addrForm, city: e.target.value })}
                  className="input-luxury"
                />
                <input
                  required
                  placeholder="State"
                  value={addrForm.state}
                  onChange={(e) => setAddrForm({ ...addrForm, state: e.target.value })}
                  className="input-luxury"
                />
                <input
                  required
                  placeholder="Postal Code"
                  value={addrForm.postal_code}
                  onChange={(e) => setAddrForm({ ...addrForm, postal_code: e.target.value })}
                  className="input-luxury"
                />
              </div>
              <button type="submit" className="btn-primary w-full">
                Save Address
              </button>
            </form>
          </div>
        </div>
      )}

      {tab === 'profile' && (
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
          <form onSubmit={handleProfileSave} className="card-luxury p-6 space-y-4">
            <h2 className="font-serif text-2xl text-olive-deep">Personal Details</h2>
            <div>
              <label className="block text-xs font-medium text-ink/70 mb-1">Full Name</label>
              <input
                required
                value={profileForm.name}
                onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                className="input-luxury"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-ink/70 mb-1">Email</label>
              <input disabled value={user?.email || ''} className="input-luxury bg-beige/40 opacity-75" />
            </div>
            <div>
              <label className="block text-xs font-medium text-ink/70 mb-1">Phone</label>
              <input
                value={profileForm.phone}
                onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                className="input-luxury"
              />
            </div>
            <button type="submit" className="btn-primary">
              Update Profile
            </button>
          </form>

          <form onSubmit={handlePasswordChange} className="card-luxury p-6 space-y-4">
            <h2 className="font-serif text-2xl text-olive-deep">Change Password</h2>
            <div>
              <label className="block text-xs font-medium text-ink/70 mb-1">Current Password</label>
              <input
                type="password"
                required
                value={pwdForm.currentPassword}
                onChange={(e) => setPwdForm({ ...pwdForm, currentPassword: e.target.value })}
                className="input-luxury"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-ink/70 mb-1">New Password</label>
              <input
                type="password"
                required
                value={pwdForm.newPassword}
                onChange={(e) => setPwdForm({ ...pwdForm, newPassword: e.target.value })}
                className="input-luxury"
              />
            </div>
            <button type="submit" className="btn-outline">
              Update Password
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
