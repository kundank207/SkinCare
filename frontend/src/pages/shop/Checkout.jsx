import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Lock, MapPin, ShieldCheck } from 'lucide-react';
import { api, getApiErrorMessage } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useToast } from '../../context/ToastContext';
import { formatPrice } from '../../utils/format';

export default function Checkout() {
  const { user } = useAuth();
  const { items: cartItems, subtotal: cartSubtotal, shippingFee: cartShipping, total: cartTotal, fetchCart } = useCart();
  const { addToast } = useToast();
  const location = useLocation();
  const navigate = useNavigate();

  const buyNowItem = location.state?.buyNowItem || null;
  const checkoutItems = buyNowItem ? [buyNowItem] : cartItems;
  const subtotal = buyNowItem ? buyNowItem.unit_price * buyNowItem.quantity : cartSubtotal;
  const shippingFee = subtotal >= 1499 ? 0 : 99;
  const total = subtotal + shippingFee;

  const [addresses, setAddresses] = useState([]);
  const [processing, setProcessing] = useState(false);
  const [form, setForm] = useState({
    shipping_name: user?.name || '',
    shipping_email: user?.email || '',
    shipping_phone: user?.phone || '',
    shipping_address_line1: '',
    shipping_address_line2: '',
    shipping_city: '',
    shipping_state: '',
    shipping_postal_code: '',
    shipping_country: 'India',
    notes: '',
  });

  useEffect(() => {
    api.get('/customer/addresses').then((res) => {
      const list = res.data.addresses || [];
      setAddresses(list);
      const def = list.find((a) => a.is_default) || list[0];
      if (def) {
        setForm((prev) => ({
          ...prev,
          shipping_name: def.full_name,
          shipping_phone: def.phone,
          shipping_address_line1: def.address_line1,
          shipping_address_line2: def.address_line2 || '',
          shipping_city: def.city,
          shipping_state: def.state,
          shipping_postal_code: def.postal_code,
          shipping_country: def.country || 'India',
        }));
      }
    }).catch(() => {});
  }, []);

  const applyAddress = (addr) => {
    setForm((prev) => ({
      ...prev,
      shipping_name: addr.full_name,
      shipping_phone: addr.phone,
      shipping_address_line1: addr.address_line1,
      shipping_address_line2: addr.address_line2 || '',
      shipping_city: addr.city,
      shipping_state: addr.state,
      shipping_postal_code: addr.postal_code,
      shipping_country: addr.country || 'India',
    }));
  };

  const handleCheckout = async (e) => {
    e.preventDefault();
    if (!checkoutItems.length) {
      addToast('Your bag is empty.', 'error');
      return;
    }

    if (typeof window.Razorpay === 'undefined') {
      addToast('Razorpay SDK failed to load. Please refresh the page.', 'error');
      return;
    }

    setProcessing(true);
    try {
      const payload = {
        ...form,
        ...(buyNowItem ? { items: [{ product_id: buyNowItem.product_id, quantity: buyNowItem.quantity }] } : {}),
      };

      const { data } = await api.post('/orders', payload);
      const { order, razorpay } = data;

      const options = {
        key: razorpay.key_id || import.meta.env.VITE_RAZORPAY_KEY_ID,
        amount: razorpay.amount,
        currency: razorpay.currency,
        name: 'OliveCris',
        description: `Order ${order.order_number} — Nature Meets Luxury`,
        order_id: razorpay.order_id,
        prefill: {
          name: form.shipping_name,
          email: form.shipping_email,
          contact: form.shipping_phone,
        },
        theme: {
          color: '#3E4F3C',
        },
        handler: async function (response) {
          try {
            await api.post('/payments/verify', {
              order_id: order.id,
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });
            await fetchCart();
            navigate('/order-success', { state: { orderNumber: order.order_number, total: order.total_amount } });
          } catch (verifyErr) {
            navigate('/order-failure', {
              state: {
                orderNumber: order.order_number,
                reason: getApiErrorMessage(verifyErr, 'Payment verification failed.'),
              },
            });
          }
        },
        modal: {
          ondismiss: async function () {
            await api.post('/payments/failed', {
              order_id: order.id,
              razorpay_order_id: razorpay.order_id,
              reason: 'Payment window closed before completion.',
            }).catch(() => {});
            setProcessing(false);
            navigate('/order-failure', {
              state: { orderNumber: order.order_number, reason: 'Payment was cancelled before completion.' },
            });
          },
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.on('payment.failed', async function (resp) {
        await api.post('/payments/failed', {
          order_id: order.id,
          razorpay_order_id: razorpay.order_id,
          reason: resp?.error?.description || 'Payment declined.',
        }).catch(() => {});
        navigate('/order-failure', {
          state: {
            orderNumber: order.order_number,
            reason: resp?.error?.description || 'Payment failed.',
          },
        });
      });
      rzp.open();
    } catch (err) {
      addToast(getApiErrorMessage(err), 'error');
      setProcessing(false);
    }
  };

  if (!checkoutItems.length) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <h1 className="font-serif text-3xl text-olive-deep">Nothing to Checkout</h1>
        <p className="mt-2 text-sm text-ink/60">Add items to your bag before proceeding to checkout.</p>
        <button onClick={() => navigate('/shop')} className="btn-primary mt-6">
          Shop OliveCris
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <p className="text-[11px] uppercase tracking-[0.22em] text-gold-dark font-semibold">Secure Checkout</p>
        <h1 className="font-serif text-4xl text-olive-deep mt-1">Shipping &amp; Payment</h1>
      </div>

      <form onSubmit={handleCheckout} className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-7 space-y-6">
          {addresses.length > 0 && (
            <div className="card-luxury p-5">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-olive-deep mb-3 flex items-center gap-2">
                <MapPin className="h-4 w-4 text-gold-dark" /> Saved Addresses
              </h2>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {addresses.map((addr) => (
                  <button
                    type="button"
                    key={addr.id}
                    onClick={() => applyAddress(addr)}
                    className="rounded-xl border border-beige-dark bg-ivory/60 p-3 text-left text-xs hover:border-olive transition"
                  >
                    <p className="font-semibold text-olive-deep">{addr.full_name}</p>
                    <p className="text-ink/70 mt-0.5">{addr.address_line1}, {addr.city}</p>
                    <p className="text-ink/55">{addr.state} - {addr.postal_code}</p>
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="card-luxury p-6 space-y-4">
            <h2 className="font-serif text-2xl text-olive-deep">Delivery Details</h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-ink/70 mb-1">Full Name *</label>
                <input
                  required
                  value={form.shipping_name}
                  onChange={(e) => setForm({ ...form, shipping_name: e.target.value })}
                  className="input-luxury"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-ink/70 mb-1">Email Address *</label>
                <input
                  type="email"
                  required
                  value={form.shipping_email}
                  onChange={(e) => setForm({ ...form, shipping_email: e.target.value })}
                  className="input-luxury"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-ink/70 mb-1">Phone Number *</label>
                <input
                  required
                  value={form.shipping_phone}
                  onChange={(e) => setForm({ ...form, shipping_phone: e.target.value })}
                  className="input-luxury"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-ink/70 mb-1">Postal Code *</label>
                <input
                  required
                  value={form.shipping_postal_code}
                  onChange={(e) => setForm({ ...form, shipping_postal_code: e.target.value })}
                  className="input-luxury"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-ink/70 mb-1">Address Line 1 *</label>
              <input
                required
                value={form.shipping_address_line1}
                onChange={(e) => setForm({ ...form, shipping_address_line1: e.target.value })}
                placeholder="House / Flat No., Building, Street"
                className="input-luxury"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-ink/70 mb-1">Address Line 2 (Optional)</label>
              <input
                value={form.shipping_address_line2}
                onChange={(e) => setForm({ ...form, shipping_address_line2: e.target.value })}
                placeholder="Landmark, Area"
                className="input-luxury"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="block text-xs font-medium text-ink/70 mb-1">City *</label>
                <input
                  required
                  value={form.shipping_city}
                  onChange={(e) => setForm({ ...form, shipping_city: e.target.value })}
                  className="input-luxury"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-ink/70 mb-1">State *</label>
                <input
                  required
                  value={form.shipping_state}
                  onChange={(e) => setForm({ ...form, shipping_state: e.target.value })}
                  className="input-luxury"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-ink/70 mb-1">Country *</label>
                <input
                  required
                  value={form.shipping_country}
                  onChange={(e) => setForm({ ...form, shipping_country: e.target.value })}
                  className="input-luxury"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-ink/70 mb-1">Order Notes (Optional)</label>
              <textarea
                rows={2}
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                placeholder="Gift note or delivery instructions..."
                className="input-luxury"
              />
            </div>
          </div>
        </div>

        {/* Summary & Razorpay Button */}
        <div className="lg:col-span-5">
          <div className="card-luxury p-6 space-y-5 sticky top-28">
            <h2 className="font-serif text-2xl text-olive-deep">Order Summary</h2>
            <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
              {checkoutItems.map((item) => (
                <div key={item.product_id} className="flex items-center gap-3 text-xs">
                  <img
                    src={item.image_url || '/images/collection-skincare.jpg'}
                    alt={item.name}
                    className="h-14 w-14 rounded-xl object-cover bg-beige"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-ink truncate">{item.name}</p>
                    <p className="text-ink/55">Qty: {item.quantity}</p>
                  </div>
                  <p className="font-semibold text-olive-deep">
                    {formatPrice(item.unit_price * item.quantity)}
                  </p>
                </div>
              ))}
            </div>

            <div className="space-y-2 border-y border-beige-dark py-4 text-sm">
              <div className="flex justify-between text-ink/75">
                <span>Subtotal</span>
                <span>{formatPrice(subtotal)}</span>
              </div>
              <div className="flex justify-between text-ink/75">
                <span>Shipping</span>
                <span>{shippingFee === 0 ? 'Complimentary' : formatPrice(shippingFee)}</span>
              </div>
            </div>

            <div className="flex justify-between text-lg font-semibold text-olive-deep">
              <span>Total Payable</span>
              <span>{formatPrice(total)}</span>
            </div>

            <button type="submit" disabled={processing} className="btn-primary w-full py-4">
              <Lock className="h-4 w-4" />
              {processing ? 'Initiating Secure Payment...' : `Pay ${formatPrice(total)} via Razorpay`}
            </button>

            <div className="flex items-center justify-center gap-2 text-[11px] text-ink/55">
              <ShieldCheck className="h-4 w-4 text-olive" />
              <span>256-bit SSL Encrypted • Verified Server-Side Payment</span>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
