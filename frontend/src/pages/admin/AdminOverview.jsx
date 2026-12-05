import { useEffect, useState } from 'react';
import { IndianRupee, Package, ShoppingBag, Users, AlertTriangle } from 'lucide-react';
import { api } from '../../api/client';
import { formatDate, formatPrice } from '../../utils/format';

export default function AdminOverview() {
  const [data, setData] = useState(null);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const loadAnalytics = async () => {
    const params = new URLSearchParams();
    if (startDate) params.set('startDate', startDate);
    if (endDate) params.set('endDate', endDate);
    const res = await api.get(`/admin/analytics?${params.toString()}`);
    setData(res.data);
  };

  useEffect(() => {
    loadAnalytics().catch(() => {});
  }, [startDate, endDate]);

  const metrics = data?.metrics || {
    totalRevenue: 0,
    totalOrders: 0,
    totalCustomers: 0,
    totalProducts: 0,
    lowStockCount: 0,
  };

  const statCards = [
    { label: 'Verified Revenue', value: formatPrice(metrics.totalRevenue), icon: IndianRupee },
    { label: 'Total Orders', value: metrics.totalOrders, icon: ShoppingBag },
    { label: 'Registered Customers', value: metrics.totalCustomers, icon: Users },
    { label: 'Catalog Products', value: metrics.totalProducts, icon: Package },
  ];

  const maxDayRev = Math.max(1, ...(data?.revenueByDay || []).map((d) => Number(d.revenue)));

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.22em] text-gold-dark font-semibold">OliveCris Owner</p>
          <h1 className="font-serif text-3xl sm:text-4xl text-olive-deep">Executive Dashboard</h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="input-luxury py-2 text-xs w-auto"
          />
          <span className="text-xs text-ink/50">to</span>
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="input-luxury py-2 text-xs w-auto"
          />
        </div>
      </div>

      {metrics.lowStockCount > 0 && (
        <div className="flex items-center gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-5 py-3 text-xs text-amber-900">
          <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" />
          <span>
            <strong>{metrics.lowStockCount}</strong> published product(s) have low stock (10 units or fewer).
          </span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.label} className="card-luxury p-6 flex items-center justify-between">
              <div>
                <p className="text-xs text-ink/60">{card.label}</p>
                <p className="font-serif text-3xl font-semibold text-olive-deep mt-1">{card.value}</p>
              </div>
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-olive/10 text-olive">
                <Icon className="h-5 w-5" />
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Revenue Trend */}
        <div className="lg:col-span-7 card-luxury p-6">
          <h2 className="font-serif text-2xl text-olive-deep mb-4">Daily Revenue Trend</h2>
          {!data?.revenueByDay?.length ? (
            <p className="text-xs text-ink/55 py-12 text-center">No paid orders in selected date range.</p>
          ) : (
            <div className="flex items-end gap-2 h-52 pt-4">
              {data.revenueByDay.map((d) => {
                const heightPct = Math.max(8, Math.round((Number(d.revenue) / maxDayRev) * 100));
                return (
                  <div key={d.date} className="flex-1 flex flex-col items-center gap-1.5 group">
                    <span className="text-[10px] text-ink/60 opacity-0 group-hover:opacity-100 transition">
                      {formatPrice(d.revenue)}
                    </span>
                    <div
                      style={{ height: `${heightPct}%` }}
                      className="w-full max-w-[36px] rounded-t-lg bg-olive hover:bg-gold transition-colors"
                      title={`${d.date}: ${formatPrice(d.revenue)}`}
                    />
                    <span className="text-[10px] text-ink/55">{String(d.date).slice(5, 10)}</span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Top Products */}
        <div className="lg:col-span-5 card-luxury p-6">
          <h2 className="font-serif text-2xl text-olive-deep mb-4">Top Formulations</h2>
          {!data?.topProducts?.length ? (
            <p className="text-xs text-ink/55 py-12 text-center">No sales recorded yet.</p>
          ) : (
            <div className="space-y-3">
              {data.topProducts.map((p) => (
                <div key={p.product_id} className="flex items-center justify-between border-b border-beige-dark pb-3 text-xs">
                  <div>
                    <p className="font-medium text-ink">{p.product_name}</p>
                    <p className="text-ink/55">{p.units_sold} units sold</p>
                  </div>
                  <span className="font-semibold text-olive-deep">{formatPrice(p.revenue)}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Recent Orders */}
      <div className="card-luxury p-6">
        <h2 className="font-serif text-2xl text-olive-deep mb-4">Recent Orders</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-beige-dark text-ink/55 uppercase tracking-wider">
                <th className="py-3 pr-4">Order #</th>
                <th className="py-3 pr-4">Customer</th>
                <th className="py-3 pr-4">Date</th>
                <th className="py-3 pr-4">Status</th>
                <th className="py-3 pr-4">Payment</th>
                <th className="py-3 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-beige-dark/60">
              {(data?.recentOrders || []).map((o) => (
                <tr key={o.id}>
                  <td className="py-3 pr-4 font-semibold text-olive-deep">{o.order_number}</td>
                  <td className="py-3 pr-4">{o.shipping_name}</td>
                  <td className="py-3 pr-4 text-ink/60">{formatDate(o.created_at)}</td>
                  <td className="py-3 pr-4">
                    <span className="rounded-full bg-olive/10 px-2.5 py-0.5 text-[11px] font-semibold text-olive">
                      {o.status}
                    </span>
                  </td>
                  <td className="py-3 pr-4">{o.payment_status}</td>
                  <td className="py-3 text-right font-semibold">{formatPrice(o.total_amount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
