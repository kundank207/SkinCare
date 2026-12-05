import { useEffect, useState } from 'react';
import { Plus, Trash2, Upload } from 'lucide-react';
import { api, getApiErrorMessage } from '../../api/client';
import { useToast } from '../../context/ToastContext';

export default function AdminBanners() {
  const { addToast } = useToast();
  const [banners, setBanners] = useState([]);
  const [form, setForm] = useState({
    title: '',
    subtitle: '',
    cta_text: 'Explore Collection',
    cta_link: '/shop',
    placement: 'hero',
    image_url: '',
  });
  const [file, setFile] = useState(null);

  const load = async () => {
    const { data } = await api.get('/banners?all=true');
    setBanners(data.banners || []);
  };

  useEffect(() => {
    load().catch(() => {});
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      if (file) fd.append('image', file);
      await api.post('/admin/banners', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      setForm({ title: '', subtitle: '', cta_text: 'Explore Collection', cta_link: '/shop', placement: 'hero', image_url: '' });
      setFile(null);
      addToast('Banner created.');
      await load();
    } catch (err) {
      addToast(getApiErrorMessage(err), 'error');
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/admin/banners/${id}`);
      addToast('Banner deleted.');
      await load();
    } catch (err) {
      addToast(getApiErrorMessage(err), 'error');
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="font-serif text-3xl text-olive-deep">Homepage Banners</h1>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <form onSubmit={handleCreate} className="lg:col-span-4 card-luxury p-6 space-y-3 h-fit text-xs">
          <h2 className="font-serif text-xl text-olive-deep flex items-center gap-2">
            <Plus className="h-4 w-4" /> Add Banner
          </h2>
          <input required placeholder="Headline" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="input-luxury" />
          <textarea rows={2} placeholder="Subtitle" value={form.subtitle} onChange={(e) => setForm({ ...form, subtitle: e.target.value })} className="input-luxury" />
          <input placeholder="CTA Button Text" value={form.cta_text} onChange={(e) => setForm({ ...form, cta_text: e.target.value })} className="input-luxury" />
          <input placeholder="CTA Link (/shop)" value={form.cta_link} onChange={(e) => setForm({ ...form, cta_link: e.target.value })} className="input-luxury" />
          <select value={form.placement} onChange={(e) => setForm({ ...form, placement: e.target.value })} className="input-luxury">
            <option value="hero">Hero Banner</option>
            <option value="collection">Collection Banner</option>
            <option value="promo">Promo Banner</option>
          </select>
          <input placeholder="Or Image URL (/images/hero-banner.jpg)" value={form.image_url} onChange={(e) => setForm({ ...form, image_url: e.target.value })} className="input-luxury" />
          <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-olive/40 p-3 text-olive">
            <Upload className="h-4 w-4" />
            <span>{file ? file.name : 'Upload Banner Image'}</span>
            <input type="file" accept="image/*" className="hidden" onChange={(e) => setFile(e.target.files?.[0] || null)} />
          </label>
          <button type="submit" className="btn-primary w-full">Save Banner</button>
        </form>

        <div className="lg:col-span-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
          {banners.map((b) => (
            <div key={b.id} className="card-luxury overflow-hidden">
              <img src={b.image_url} alt={b.title} className="h-40 w-full object-cover" />
              <div className="p-4 flex items-start justify-between gap-2">
                <div>
                  <span className="text-[10px] uppercase tracking-wider text-gold-dark font-semibold">{b.placement}</span>
                  <h3 className="font-serif text-lg text-olive-deep">{b.title}</h3>
                  <p className="text-xs text-ink/60 line-clamp-2">{b.subtitle}</p>
                </div>
                <button onClick={() => handleDelete(b.id)} className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
