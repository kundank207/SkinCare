import { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { api, getApiErrorMessage } from '../../api/client';
import { useToast } from '../../context/ToastContext';

export default function AdminCategories() {
  const { addToast } = useToast();
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({ name: '', description: '', display_order: 0 });

  const load = async () => {
    const { data } = await api.get('/categories?all=true');
    setCategories(data.categories || []);
  };

  useEffect(() => {
    load().catch(() => {});
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await api.post('/categories', form);
      setForm({ name: '', description: '', display_order: 0 });
      addToast('Category added.');
      await load();
    } catch (err) {
      addToast(getApiErrorMessage(err), 'error');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this category?')) return;
    try {
      await api.delete(`/categories/${id}`);
      addToast('Category deleted.');
      await load();
    } catch (err) {
      addToast(getApiErrorMessage(err), 'error');
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="font-serif text-3xl text-olive-deep">Product Categories</h1>
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <form onSubmit={handleCreate} className="lg:col-span-4 card-luxury p-6 space-y-4 h-fit">
          <h2 className="font-serif text-xl text-olive-deep flex items-center gap-2">
            <Plus className="h-4 w-4" /> New Category
          </h2>
          <input
            required
            placeholder="Category Name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="input-luxury"
          />
          <textarea
            rows={3}
            placeholder="Description"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="input-luxury"
          />
          <input
            type="number"
            placeholder="Display Order"
            value={form.display_order}
            onChange={(e) => setForm({ ...form, display_order: Number(e.target.value) })}
            className="input-luxury"
          />
          <button type="submit" className="btn-primary w-full">Create Category</button>
        </form>

        <div className="lg:col-span-8 card-luxury p-4 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-beige-dark text-ink/55 uppercase tracking-wider">
                <th className="py-3 pr-4">Name</th>
                <th className="py-3 pr-4">Slug</th>
                <th className="py-3 pr-4">Products</th>
                <th className="py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-beige-dark/60">
              {categories.map((c) => (
                <tr key={c.id}>
                  <td className="py-3 pr-4 font-semibold text-olive-deep">{c.name}</td>
                  <td className="py-3 pr-4 font-mono text-[11px] text-ink/60">{c.slug}</td>
                  <td className="py-3 pr-4">{c.product_count}</td>
                  <td className="py-3 text-right">
                    <button onClick={() => handleDelete(c.id)} className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
