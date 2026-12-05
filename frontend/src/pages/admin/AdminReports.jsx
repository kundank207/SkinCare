import { useEffect, useState } from 'react';
import { api } from '../../api/client';
import { formatDate, formatPrice } from '../../utils/format';

export default function AdminReports() {
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [report, setReport] = useState({ statusBreakdown: [], orders: [] });

  useEffect(() => {
    const params = new URLSearchParams();
    if (startDate) params.set('startDate', startDate);
    if (endDate) params.set('endDate', endDate);
    api.get(`/admin/reports?${params.toString()}`).then((res) => setReport(res.data)).catch(() => {});
  }, [startDate, endDate]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-serif text-3xl text-olive-deep">Sales Reports</h1>
        <div className="flex items-center gap-2">
          <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="input-luxury py-2 text-xs w-auto" />
          <span className="text-xs">to</span>
          <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="input-luxury py-2 text-xs w-auto" />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
        {(report.statusBreakdown || []).map((s) => (
          <div key={s.status} className="card-luxury p-4">
            <p className="text-[11px] uppercase tracking-wider text-ink/55">{s.status}</p>
            <p className="font-serif text-2xl font-semibold text-olive-deep mt-1">{s.count}</p>
            <p className="text-xs text-ink/70">{formatPrice(s.amount)}</p>
          </div>
        ))}
      </div>

      <div className="card-luxury overflow-x-auto p-4">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-beige-dark text-ink/55 uppercase tracking-wider">
              <th className="py-3 pr-4">Order #</th>
              <th className="py-3 pr-4">Customer</th>
              <th className="py-3 pr-4">Date</th>
              <th className="py-3 pr-4">Status</th>
              <th className="py-3 pr-4">Payment</th>
              <th className="py-3 text-right">Total</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-beige-dark/60">
            {(report.orders || []).map((o) => (
              <tr key={o.order_number}>
                <td className="py-3 pr-4 font-semibold text-olive-deep">{o.order_number}</td>
                <td className="py-3 pr-4">{o.shipping_name}</td>
                <td className="py-3 pr-4">{formatDate(o.created_at)}</td>
                <td className="py-3 pr-4">{o.status}</td>
                <td className="py-3 pr-4">{o.payment_status}</td>
                <td className="py-3 text-right font-semibold">{formatPrice(o.total_amount)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
