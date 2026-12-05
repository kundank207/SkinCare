import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CheckCircle2, Package, Search } from 'lucide-react';
import { api, getApiErrorMessage } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { formatDate, formatPrice } from '../../utils/format';

const STEPS = ['Pending', 'Paid', 'Processing', 'Shipped', 'Delivered'];

export default function OrderTracking() {
  const [searchParams] = useSearchParams();
  const { isAuthenticated } = useAuth();
  const { addToast } = useToast();
  const [orderNumber, setOrderNumber] = useState(searchParams.get('orderNumber') || '');
  const [email, setEmail] = useState('');
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(false);

  const fetchOrder = async (ordNum, emailVal) => {
    if (!ordNum.trim()) return;
    setLoading(true);
    try {
      const params = new URLSearchParams({ orderNumber: ordNum.trim() });
      if (emailVal.trim()) params.set('email', emailVal.trim());
      const { data } = await api.get(`/orders/track?${params.toString()}`);
      setOrder(data.order);
    } catch (err) {
      setOrder(null);
      addToast(getApiErrorMessage(err), 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const initialOrd = searchParams.get('orderNumber');
    if (initialOrd && isAuthenticated) {
      fetchOrder(initialOrd, '');
    }
  }, [searchParams, isAuthenticated]);

  const handleSubmit = (e) => {
    e.preventDefault();
    fetchOrder(orderNumber, email);
  };

  const currentStepIdx = order ? STEPS.indexOf(order.status) : -1;

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="text-center max-w-xl mx-auto mb-10">
        <p className="text-[11px] uppercase tracking-[0.22em] text-gold-dark font-semibold">Concierge Tracking</p>
        <h1 className="font-serif text-4xl text-olive-deep mt-1">Track Your Order</h1>
        <p className="mt-2 text-xs text-ink/60">
          Enter your OliveCris order number (e.g. OLV-20261205-XXXXXX) to view live fulfillment updates.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="card-luxury p-6 grid grid-cols-1 gap-3 sm:grid-cols-12">
        <input
          required
          value={orderNumber}
          onChange={(e) => setOrderNumber(e.target.value)}
          placeholder="Order Number (OLV-...)"
          className="input-luxury sm:col-span-5"
        />
        <input
          type="email"
          required={!isAuthenticated}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder={isAuthenticated ? 'Order Email (optional if signed in)' : 'Order Email Address'}
          className="input-luxury sm:col-span-5"
        />
        <button type="submit" disabled={loading} className="btn-primary sm:col-span-2 px-4">
          <Search className="h-4 w-4" /> Track
        </button>
      </form>

      {order && (
        <div className="card-luxury mt-8 p-6 sm:p-8 space-y-8">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-beige-dark pb-4">
            <div>
              <p className="text-xs text-ink/55">Order Reference</p>
              <p className="text-lg font-semibold text-olive-deep">{order.order_number}</p>
            </div>
            <div>
              <p className="text-xs text-ink/55">Destination</p>
              <p className="text-xs font-medium">
                {order.shipping_city}, {order.shipping_state}
              </p>
            </div>
            <div>
              <p className="text-xs text-ink/55">Order Date</p>
              <p className="text-xs font-medium">{formatDate(order.created_at)}</p>
            </div>
            <div>
              <p className="text-xs text-ink/55">Total</p>
              <p className="text-sm font-semibold text-olive-deep">{formatPrice(order.total_amount)}</p>
            </div>
          </div>

          {order.status === 'Cancelled' ? (
            <div className="rounded-2xl bg-red-50 p-4 text-sm text-red-700 font-medium">
              This order has been cancelled.
            </div>
          ) : (
            <div className="grid grid-cols-5 gap-2">
              {STEPS.map((step, idx) => {
                const done = idx <= currentStepIdx;
                return (
                  <div key={step} className="flex flex-col items-center text-center">
                    <div
                      className={`flex h-9 w-9 items-center justify-center rounded-full border-2 text-xs font-bold ${
                        done
                          ? 'border-olive bg-olive text-ivory'
                          : 'border-beige-dark bg-ivory text-ink/35'
                      }`}
                    >
                      {done ? <CheckCircle2 className="h-4 w-4" /> : idx + 1}
                    </div>
                    <p className={`mt-2 text-[11px] font-medium ${done ? 'text-olive-deep' : 'text-ink/45'}`}>
                      {step}
                    </p>
                  </div>
                );
              })}
            </div>
          )}

          {order.tracking_number && (
            <div className="flex items-center gap-3 rounded-2xl bg-beige/50 p-4 text-xs">
              <Package className="h-4 w-4 text-olive" />
              <span>
                Courier Tracking ID: <strong className="text-olive-deep">{order.tracking_number}</strong>
              </span>
            </div>
          )}

          <div className="space-y-3 border-t border-beige-dark pt-5">
            <h3 className="font-serif text-xl text-olive-deep">Items in Shipment</h3>
            {(order.items || []).map((item, idx) => (
              <div key={idx} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-3">
                  <img
                    src={item.product_image || '/images/collection-skincare.jpg'}
                    alt={item.product_name}
                    className="h-12 w-12 rounded-xl object-cover bg-beige"
                  />
                  <div>
                    <p className="font-medium text-ink">{item.product_name}</p>
                    <p className="text-ink/55">Qty: {item.quantity}</p>
                  </div>
                </div>
                <span className="font-semibold text-olive-deep">{formatPrice(item.total_price)}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
