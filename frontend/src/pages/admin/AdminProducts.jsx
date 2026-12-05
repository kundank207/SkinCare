import { useEffect, useState } from 'react';
import { Eye, EyeOff, Plus, Trash2, Upload, Edit3, X } from 'lucide-react';
import { api, getApiErrorMessage } from '../../api/client';
import { useToast } from '../../context/ToastContext';
import { formatPrice } from '../../utils/format';

const EMPTY_FORM = {
  category_id: '',
  name: '',
  sku: '',
  short_description: '',
  description: '',
  ingredients: '',
  usage_instructions: '',
  size_label: '',
  price: '',
  discount_price: '',
  stock: 20,
  is_featured: false,
  is_best_seller: false,
  is_published: true,
};

export default function AdminProducts() {
  const { addToast } = useToast();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [saving, setSaving] = useState(false);

  const loadData = async () => {
    const [prodRes, catRes] = await Promise.all([
      api.get('/products?includeUnpublished=true&limit=50'),
      api.get('/categories?all=true'),
    ]);
    setProducts(prodRes.data.products || []);
    setCategories(catRes.data.categories || []);
  };

  useEffect(() => {
    loadData().catch(() => {});
  }, []);

  const openCreate = () => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, category_id: categories[0]?.id || '' });
    setSelectedFiles([]);
    setModalOpen(true);
  };

  const openEdit = (p) => {
    setEditingId(p.id);
    setForm({
      category_id: p.category_id,
      name: p.name,
      sku: p.sku,
      short_description: p.short_description || '',
      description: p.description || '',
      ingredients: p.ingredients || '',
      usage_instructions: p.usage_instructions || '',
      size_label: p.size_label || '',
      price: p.price,
      discount_price: p.discount_price ?? '',
      stock: p.stock,
      is_featured: Boolean(p.is_featured),
      is_best_seller: Boolean(p.is_best_seller),
      is_published: Boolean(p.is_published),
    });
    setSelectedFiles([]);
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      let productId = editingId;
      if (editingId) {
        await api.put(`/products/${editingId}`, form);
        addToast('Product updated.');
      } else {
        const { data } = await api.post('/products', form);
        productId = data.product.id;
        addToast('Product created.');
      }

      if (selectedFiles.length > 0 && productId) {
        const fd = new FormData();
        for (const f of selectedFiles) fd.append('images', f);
        await api.post(`/products/${productId}/images`, fd, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        addToast('Product images uploaded.');
      }

      setModalOpen(false);
      await loadData();
    } catch (err) {
      addToast(getApiErrorMessage(err), 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleTogglePublish = async (id) => {
    try {
      await api.patch(`/products/${id}/publish`);
      await loadData();
      addToast('Product visibility updated.');
    } catch (err) {
      addToast(getApiErrorMessage(err), 'error');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this product?')) return;
    try {
      const { data } = await api.delete(`/products/${id}`);
      addToast(data.message);
      await loadData();
    } catch (err) {
      addToast(getApiErrorMessage(err), 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl text-olive-deep">Product Catalog</h1>
          <p className="text-xs text-ink/60">Manage OliveCris skincare &amp; haircare formulations, pricing, and stock.</p>
        </div>
        <button onClick={openCreate} className="btn-primary">
          <Plus className="h-4 w-4" /> Add Product
        </button>
      </div>

      <div className="card-luxury overflow-x-auto p-4">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-beige-dark text-ink/55 uppercase tracking-wider">
              <th className="py-3 pr-4">Product</th>
              <th className="py-3 pr-4">SKU</th>
              <th className="py-3 pr-4">Category</th>
              <th className="py-3 pr-4">Price</th>
              <th className="py-3 pr-4">Stock</th>
              <th className="py-3 pr-4">Status</th>
              <th className="py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-beige-dark/60">
            {products.map((p) => (
              <tr key={p.id}>
                <td className="py-3 pr-4">
                  <div className="flex items-center gap-3">
                    <img src={p.primary_image} alt={p.name} className="h-11 w-11 rounded-xl object-cover bg-beige" />
                    <div>
                      <p className="font-semibold text-olive-deep">{p.name}</p>
                      <p className="text-[11px] text-ink/50">{p.size_label}</p>
                    </div>
                  </div>
                </td>
                <td className="py-3 pr-4 font-mono text-[11px]">{p.sku}</td>
                <td className="py-3 pr-4">{p.category_name}</td>
                <td className="py-3 pr-4">
                  <span className="font-semibold">{formatPrice(p.discount_price ?? p.price)}</span>
                  {p.discount_price && (
                    <span className="ml-1.5 text-ink/40 line-through">{formatPrice(p.price)}</span>
                  )}
                </td>
                <td className="py-3 pr-4">
                  <span className={p.stock <= 10 ? 'font-semibold text-amber-700' : ''}>{p.stock}</span>
                </td>
                <td className="py-3 pr-4">
                  <button
                    onClick={() => handleTogglePublish(p.id)}
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                      p.is_published ? 'bg-olive/10 text-olive' : 'bg-beige text-ink/60'
                    }`}
                  >
                    {p.is_published ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
                    {p.is_published ? 'Published' : 'Draft'}
                  </button>
                </td>
                <td className="py-3 text-right">
                  <div className="inline-flex items-center gap-2">
                    <button onClick={() => openEdit(p)} className="p-1.5 text-olive hover:bg-beige rounded-lg">
                      <Edit3 className="h-4 w-4" />
                    </button>
                    <button onClick={() => handleDelete(p.id)} className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Add/Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 p-4 backdrop-blur-xs">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-ivory p-6 sm:p-8 shadow-2xl">
            <div className="flex items-center justify-between border-b border-beige-dark pb-4 mb-5">
              <h2 className="font-serif text-2xl text-olive-deep">
                {editingId ? 'Edit Product' : 'Add New Product'}
              </h2>
              <button onClick={() => setModalOpen(false)} className="p-1 text-ink/60 hover:text-ink">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-medium mb-1">Product Name *</label>
                  <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input-luxury" />
                </div>
                <div>
                  <label className="block font-medium mb-1">Category *</label>
                  <select required value={form.category_id} onChange={(e) => setForm({ ...form, category_id: e.target.value })} className="input-luxury">
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block font-medium mb-1">SKU *</label>
                  <input required value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} className="input-luxury" />
                </div>
                <div>
                  <label className="block font-medium mb-1">Price (₹) *</label>
                  <input type="number" step="0.01" required value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} className="input-luxury" />
                </div>
                <div>
                  <label className="block font-medium mb-1">Discount (₹)</label>
                  <input type="number" step="0.01" value={form.discount_price} onChange={(e) => setForm({ ...form, discount_price: e.target.value })} className="input-luxury" />
                </div>
                <div>
                  <label className="block font-medium mb-1">Stock *</label>
                  <input type="number" required value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} className="input-luxury" />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-medium mb-1">Size / Volume</label>
                  <input placeholder="e.g. 50 ml" value={form.size_label} onChange={(e) => setForm({ ...form, size_label: e.target.value })} className="input-luxury" />
                </div>
                <div>
                  <label className="block font-medium mb-1">Short Tagline</label>
                  <input value={form.short_description} onChange={(e) => setForm({ ...form, short_description: e.target.value })} className="input-luxury" />
                </div>
              </div>

              <div>
                <label className="block font-medium mb-1">Full Description *</label>
                <textarea required rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="input-luxury" />
              </div>

              <div>
                <label className="block font-medium mb-1">Ingredients</label>
                <textarea rows={2} value={form.ingredients} onChange={(e) => setForm({ ...form, ingredients: e.target.value })} className="input-luxury" />
              </div>

              <div>
                <label className="block font-medium mb-1">Usage Instructions</label>
                <textarea rows={2} value={form.usage_instructions} onChange={(e) => setForm({ ...form, usage_instructions: e.target.value })} className="input-luxury" />
              </div>

              <div>
                <label className="block font-medium mb-1">Upload Product Images (Multiple)</label>
                <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-olive/40 bg-white p-4 text-olive hover:bg-beige/40">
                  <Upload className="h-4 w-4" />
                  <span>{selectedFiles.length ? `${selectedFiles.length} image(s) selected` : 'Choose JPEG, PNG, or WebP files'}</span>
                  <input
                    type="file"
                    multiple
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => setSelectedFiles(Array.from(e.target.files || []))}
                  />
                </label>
              </div>

              <div className="flex flex-wrap gap-5 pt-2">
                <label className="inline-flex items-center gap-2">
                  <input type="checkbox" checked={form.is_published} onChange={(e) => setForm({ ...form, is_published: e.target.checked })} />
                  Published
                </label>
                <label className="inline-flex items-center gap-2">
                  <input type="checkbox" checked={form.is_featured} onChange={(e) => setForm({ ...form, is_featured: e.target.checked })} />
                  Featured Product
                </label>
                <label className="inline-flex items-center gap-2">
                  <input type="checkbox" checked={form.is_best_seller} onChange={(e) => setForm({ ...form, is_best_seller: e.target.checked })} />
                  Best Seller
                </label>
              </div>

              <div className="flex justify-end gap-3 pt-4">
                <button type="button" onClick={() => setModalOpen(false)} className="btn-outline py-2.5">
                  Cancel
                </button>
                <button type="submit" disabled={saving} className="btn-primary py-2.5">
                  {saving ? 'Saving...' : 'Save Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
