import { useEffect, useState } from 'react';
import { api, getApiErrorMessage } from '../../api/client';
import { useToast } from '../../context/ToastContext';
import { formatDate, formatPrice } from '../../utils/format';

const STATUSES = ['Pending', 'Paid', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];

export default function AdminOrders() {
  const { addToast } = useToast();
  const [orders, setOrders] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');

  const loadOrders = async () => {
    const params = new URLSearchParams();
    if (statusFilter !== 'all') params.set('status', statusFilter);
    if (search.trim()) params.set('search', search.trim());
    const { data } = await api.get(`/admin/orders?${params.toString()}`);
    setOrders(data.orders || []);
  };

  useEffect(() => {
    loadOrders().catch(() => {});
  }, [statusFilter]);

  const handleStatusUpdate = async (orderId, nextStatus, trackingNumber) => {
    try {
      await api.patch(`/admin/orders/${orderId}/status`, {
        status: nextStatus,
        tracking_number: trackingNumber,
      });
      addToast('Order status updated.');
      await loadOrders();
    } catch (err) {
      addToast(getApiErrorMessage(err), 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-serif text-3xl text-olive-deep">Customer Orders</h1>
        <div className="flex flex-wrap gap-2">
          <input
            placeholder="Search order # or customer..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && loadOrders()}
            className="input-luxury py-2 text-xs w-56"
          />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="input-luxury py-2 text-xs w-auto"
          >
            <option value="all">All Statuses</option>
            {STATUSES.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="space-y-4">
        {orders.map((order) => (
          <div key={order.id} className="card-luxury p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-beige-dark pb-3 text-xs">
              <div>
                <p className="font-semibold text-olive-deep text-sm">{order.order_number}</p>
                <p className="text-ink/60">{order.shipping_name} • {order.shipping_email} • {order.shipping_phone}</p>
              </div>
              <div className="text-right">
                <p className="font-semibold text-sm text-olive-deep">{formatPrice(order.total_amount)}</p>
                <p className="text-ink/55">{formatDate(order.created_at)} • Payment: {order.payment_status}</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 text-xs">
              <div className="text-ink/70">
                <strong>Ship to:</strong> {order.shipping_address_line1}, {order.shipping_city}, {order.shipping_state} - {order.shipping_postal_code}
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="text"
                  defaultValue={order.tracking_number || ''}
                  placeholder="Courier Tracking #"
                  onBlur={(e) => {
                    if (e.target.value !== (order.tracking_number || '')) {
                      handleStatusUpdate(order.id, order.status, e.target.value);
                    }
                  }}
                  className="input-luxury py-1.5 text-xs w-44"
                />
                <select
                  value={order.status}
                  onChange={(e) => handleStatusUpdate(order.id, e.target.value, order.tracking_number)}
                  className="input-luxury py-1.5 text-xs w-auto font-semibold text-olive-deep"
                >
                  {STATUSES.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        ))}
        {orders.length === 0 && (
          <div className="card-luxury p-10 text-center text-sm text-ink/60">No orders found.</div>
        )}
      </div>
    </div>
  );
}
