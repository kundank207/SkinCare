import { useEffect, useState } from 'react';
import { api } from '../../api/client';
import { formatDate, formatPrice } from '../../utils/format';

export default function AdminCustomers() {
  const [customers, setCustomers] = useState([]);

  useEffect(() => {
    api.get('/admin/customers').then((res) => setCustomers(res.data.customers || [])).catch(() => {});
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl text-olive-deep">Customers</h1>
        <p className="text-xs text-ink/60">Registered OliveCris shoppers and lifetime spend.</p>
      </div>

      <div className="card-luxury overflow-x-auto p-4">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-beige-dark text-ink/55 uppercase tracking-wider">
              <th className="py-3 pr-4">Name</th>
              <th className="py-3 pr-4">Email</th>
              <th className="py-3 pr-4">Phone</th>
              <th className="py-3 pr-4">Orders</th>
              <th className="py-3 pr-4">Total Spent</th>
              <th className="py-3">Joined</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-beige-dark/60">
            {customers.map((c) => (
              <tr key={c.id}>
                <td className="py-3 pr-4 font-semibold text-olive-deep">{c.name}</td>
                <td className="py-3 pr-4">{c.email}</td>
                <td className="py-3 pr-4">{c.phone || '—'}</td>
                <td className="py-3 pr-4">{c.order_count}</td>
                <td className="py-3 pr-4 font-semibold">{formatPrice(c.total_spent)}</td>
                <td className="py-3 text-ink/60">{formatDate(c.created_at)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
