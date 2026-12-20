import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, X, Save, Upload, Search, Package, ImagePlus } from 'lucide-react';
import { api, ApiError } from '../../lib/api';
import { Product, CATEGORIES, categoryLabel } from '../../lib/types';
import AdminLayout from '../../components/admin/AdminLayout';
import { EmptyState, Field, Modal, SkeletonRows, Spinner, StatusBadge } from '../../components/admin/ui';
import SmartImage from '../../components/SmartImage';
import { BotanicalPanel } from '../../components/brand/Botanical';

const emptyForm = {
  name_en: '', name_hi: '', description_en: '', description_hi: '',
  category: 'general', price: '', mrp: '', stock: '',
  images: '', benefits: '', is_active: true,
};

type Filter = 'all' | 'active' | 'inactive' | 'low';

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<Filter>('all');

  async function loadProducts() {
    try {
      const data = await api<Product[]>('/products?include_inactive=true');
      setProducts(data);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { loadProducts(); }, []);

  function openCreate() {
    setEditId(null);
    setForm(emptyForm);
    setError('');
    setUploadError('');
    setShowModal(true);
  }

  function openEdit(p: Product) {
    setEditId(p.id);
    setForm({
      name_en: p.name_en, name_hi: p.name_hi,
      description_en: p.description_en, description_hi: p.description_hi,
      category: p.category, price: String(p.price), mrp: String(p.mrp), stock: String(p.stock),
      images: p.images.join('\n'), benefits: p.benefits.join('\n'), is_active: p.is_active,
    });
    setError('');
    setUploadError('');
    setShowModal(true);
  }

  async function handleSave() {
    if (!form.name_en || !form.price || !form.mrp || !form.stock) {
      setError('Name, price, MRP and stock are required');
      return;
    }
    setSaving(true);
    setError('');
    const payload = {
      name_en: form.name_en, name_hi: form.name_hi,
      description_en: form.description_en, description_hi: form.description_hi,
      category: form.category, price: Number(form.price), mrp: Number(form.mrp), stock: Number(form.stock),
      images: form.images.split('\n').map(s => s.trim()).filter(Boolean),
      benefits: form.benefits.split('\n').map(s => s.trim()).filter(Boolean),
      is_active: form.is_active, updated_at: new Date().toISOString(),
    };

    try {
      if (editId) {
        await api(`/products/${editId}`, { method: 'PATCH', body: JSON.stringify(payload) });
      } else {
        await api('/products', { method: 'POST', body: JSON.stringify(payload) });
      }
      setShowModal(false);
      loadProducts();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not save the product');
    }
    setSaving(false);
  }

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setUploading(true);
    setUploadError('');

    const formData = new FormData();
    Array.from(files).forEach((file) => formData.append('images', file));
    let uploadedUrls: string[] = [];
    try {
      const result = await api<{ urls: string[] }>('/uploads/product-images', { method: 'POST', body: formData });
      uploadedUrls = result.urls;
    } catch (error) {
      setUploadError(error instanceof ApiError ? error.message : 'Failed to upload images');
    }

    if (uploadedUrls.length > 0) {
      setForm(f => ({
        ...f,
        images: [...f.images.split('\n').map(s => s.trim()).filter(Boolean), ...uploadedUrls].join('\n'),
      }));
    }
    setUploading(false);
    e.target.value = '';
  }

  function removeImage(url: string) {
    setForm(f => ({
      ...f,
      images: f.images.split('\n').map(s => s.trim()).filter(Boolean).filter(u => u !== url).join('\n'),
    }));
  }

  function makeCover(url: string) {
    setForm(f => {
      const list = f.images.split('\n').map(s => s.trim()).filter(Boolean);
      return { ...f, images: [url, ...list.filter(u => u !== url)].join('\n') };
    });
  }

  async function toggleActive(p: Product) {
    await api(`/products/${p.id}`, { method: 'PATCH', body: JSON.stringify({ is_active: !p.is_active }) });
    loadProducts();
  }

  async function handleDelete(id: string) {
    if (!confirm('Delete this product? This cannot be undone.')) return;
    await api(`/products/${id}`, { method: 'DELETE' });
    loadProducts();
  }

  const term = search.trim().toLowerCase();
  const counts = {
    all: products.length,
    active: products.filter(p => p.is_active).length,
    inactive: products.filter(p => !p.is_active).length,
    low: products.filter(p => p.stock <= 5).length,
  };
  const filtered = products.filter(p => {
    const matchSearch = !term || p.name_en.toLowerCase().includes(term) || p.name_hi.includes(search.trim()) || p.category.includes(term);
    const matchFilter =
      filter === 'all' || (filter === 'active' && p.is_active) || (filter === 'inactive' && !p.is_active) || (filter === 'low' && p.stock <= 5);
    return matchSearch && matchFilter;
  });
  const imageList = form.images.split('\n').map(s => s.trim()).filter(Boolean);

  return (
    <AdminLayout
      title="Products"
      subtitle={`${counts.active} live · ${counts.inactive} hidden`}
      actions={
        <button onClick={openCreate} className="admin-btn-primary">
          <Plus size={16} /> Add product
        </button>
      }
    >
      {/* Toolbar */}
      <div className="mb-5 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="flex gap-1 overflow-x-auto rounded-full bg-ivory-200/70 p-1 scrollbar-hide">
          {([
            ['all', 'All'],
            ['active', 'Live'],
            ['inactive', 'Hidden'],
            ['low', 'Low stock'],
          ] as [Filter, string][]).map(([key, label]) => (
            <button
              key={key}
              onClick={() => setFilter(key)}
              className={`flex flex-shrink-0 items-center gap-2 rounded-full px-4 py-2 text-[13px] font-medium transition-all ${
                filter === key ? 'bg-ivory-50 text-green-950 shadow-sm' : 'text-ink-muted hover:text-ink'
              }`}
            >
              {label}
              <span className="text-[11px] tabular-nums text-ink-muted">{counts[key]}</span>
            </button>
          ))}
        </div>
        <div className="relative md:w-80">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-muted" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search products" className="admin-input !rounded-full pl-10" />
        </div>
      </div>

      <div className="admin-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Category</th>
                <th>Price</th>
                <th>Stock</th>
                <th>Visible</th>
                <th className="!text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <SkeletonRows cols={6} />
              ) : (
                filtered.map(p => (
                  <tr key={p.id}>
                    <td>
                      <div className="flex items-center gap-4">
                        <span className="h-14 w-11 flex-shrink-0 overflow-hidden rounded-t-full rounded-b-lg bg-ivory-200">
                          <SmartImage src={p.images[0]} alt="" className="h-full w-full object-cover" fallback={<BotanicalPanel tone="#33512E" />} />
                        </span>
                        <div className="min-w-0">
                          <p className="font-medium text-ink">{p.name_en}</p>
                          {p.name_hi && <p className="font-deva text-[13px] text-ink-muted">{p.name_hi}</p>}
                        </div>
                      </div>
                    </td>
                    <td className="whitespace-nowrap">{categoryLabel(p.category)}</td>
                    <td>
                      <p className="font-semibold text-ink">₹{p.price}</p>
                      {p.mrp > p.price && <p className="text-xs text-ink-muted line-through">₹{p.mrp}</p>}
                    </td>
                    <td>
                      <span className={`font-semibold tabular-nums ${p.stock === 0 ? 'text-clay' : p.stock <= 5 ? 'text-gold-700' : 'text-ink'}`}>
                        {p.stock === 0 ? 'Sold out' : p.stock}
                      </span>
                    </td>
                    <td>
                      <button
                        onClick={() => toggleActive(p)}
                        role="switch"
                        aria-checked={p.is_active}
                        aria-label={p.is_active ? 'Hide from store' : 'Show in store'}
                        className={`relative h-6 w-11 rounded-full transition-colors ${p.is_active ? 'bg-green-700' : 'bg-ivory-300'}`}
                      >
                        <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${p.is_active ? 'left-[22px]' : 'left-0.5'}`} />
                      </button>
                    </td>
                    <td>
                      <div className="flex justify-end gap-1">
                        <button onClick={() => openEdit(p)} className="admin-icon-btn" aria-label={`Edit ${p.name_en}`}>
                          <Pencil size={15} />
                        </button>
                        <button onClick={() => handleDelete(p.id)} className="admin-icon-btn hover:!bg-clay-50 hover:!text-clay" aria-label={`Delete ${p.name_en}`}>
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
          {!loading && filtered.length === 0 && (
            <EmptyState
              icon={<Package size={22} strokeWidth={1.5} />}
              title={products.length === 0 ? 'No products yet' : 'Nothing matches'}
              text={products.length === 0 ? 'Add your first remedy to start selling.' : 'Try another search or filter.'}
              action={products.length === 0 && <button onClick={openCreate} className="admin-btn-primary"><Plus size={16} /> Add product</button>}
            />
          )}
        </div>
      </div>

      <Modal
        open={showModal}
        size="lg"
        title={editId ? 'Edit product' : 'New product'}
        subtitle={editId ? form.name_en : 'Add a remedy to your store'}
        onClose={() => setShowModal(false)}
        footer={
          <>
            {error && <p className="mr-auto self-center text-sm text-clay">{error}</p>}
            <button onClick={() => setShowModal(false)} className="admin-btn-ghost">Cancel</button>
            <button onClick={handleSave} disabled={saving} className="admin-btn-primary">
              {saving ? <Spinner /> : <Save size={16} />}
              {editId ? 'Save changes' : 'Create product'}
            </button>
          </>
        }
      >
        <div className="space-y-8">
          {/* Images */}
          <section>
            <p className="admin-label">Photos</p>
            <div className="grid grid-cols-3 gap-3 sm:grid-cols-5">
              {imageList.map((url, i) => (
                <div key={url} className="group relative aspect-[4/5] overflow-hidden rounded-t-full rounded-b-xl bg-ivory-200">
                  <img src={url} alt="" className="h-full w-full object-cover" />
                  {i === 0 ? (
                    <span className="absolute bottom-2 left-1/2 -translate-x-1/2 rounded-full bg-green-950/80 px-2 py-0.5 text-[10px] font-semibold text-ivory-50">Cover</span>
                  ) : (
                    <button type="button" onClick={() => makeCover(url)} className="absolute bottom-2 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-ivory-50/90 px-2 py-0.5 text-[10px] font-semibold text-ink opacity-0 transition-opacity group-hover:opacity-100">
                      Make cover
                    </button>
                  )}
                  <button type="button" onClick={() => removeImage(url)} aria-label="Remove image"
                    className="absolute right-1.5 top-[22%] flex h-6 w-6 items-center justify-center rounded-full bg-ivory-50/90 text-clay opacity-0 shadow transition-opacity group-hover:opacity-100">
                    <X size={12} />
                  </button>
                </div>
              ))}
              <label className={`flex aspect-[4/5] cursor-pointer flex-col items-center justify-center gap-2 rounded-t-full rounded-b-xl border-2 border-dashed text-center text-[12px] font-medium transition-colors ${
                uploading ? 'border-ink/10 text-ink-muted' : 'border-green-300 text-green-800 hover:border-green-600 hover:bg-green-50'
              }`}>
                {uploading ? <Spinner className="h-5 w-5" /> : imageList.length ? <ImagePlus size={20} /> : <Upload size={20} />}
                <span className="px-2">{uploading ? 'Uploading…' : imageList.length ? 'Add more' : 'Upload photos'}</span>
                <input type="file" accept="image/*" multiple onChange={handleImageUpload} disabled={uploading} className="hidden" />
              </label>
            </div>
            <p className="mt-2 text-[12px] text-ink-muted">Portrait (4:5) photos on a plain background look best. Up to 5 MB each.</p>
            {uploadError && <p className="mt-1.5 text-[12px] text-clay">{uploadError}</p>}
            <details className="mt-3">
              <summary className="cursor-pointer text-[12px] text-ink-muted hover:text-ink">Or paste image URLs</summary>
              <textarea value={form.images} onChange={e => setForm(f => ({ ...f, images: e.target.value }))}
                rows={3} placeholder="https://…/image.jpg (one per line)" className="admin-input mt-2 resize-none font-mono text-xs" />
            </details>
          </section>

          {/* Details */}
          <section className="grid gap-5 sm:grid-cols-2">
            <Field label="Name (English) *">
              <input value={form.name_en} onChange={e => setForm(f => ({ ...f, name_en: e.target.value }))} placeholder="Triphala Churna" className="admin-input" />
            </Field>
            <Field label="Name (Hindi)">
              <input value={form.name_hi} onChange={e => setForm(f => ({ ...f, name_hi: e.target.value }))} placeholder="त्रिफला चूर्ण" className="admin-input font-deva" />
            </Field>
            <Field label="Category">
              <select value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))} className="admin-input">
                {CATEGORIES.filter(c => c.value !== 'all').map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
              </select>
            </Field>
            <div className="grid grid-cols-3 gap-3">
              <Field label="Price ₹ *">
                <input type="number" min={0} value={form.price} onChange={e => setForm(f => ({ ...f, price: e.target.value }))} placeholder="299" className="admin-input" />
              </Field>
              <Field label="MRP ₹ *">
                <input type="number" min={0} value={form.mrp} onChange={e => setForm(f => ({ ...f, mrp: e.target.value }))} placeholder="399" className="admin-input" />
              </Field>
              <Field label="Stock *">
                <input type="number" min={0} value={form.stock} onChange={e => setForm(f => ({ ...f, stock: e.target.value }))} placeholder="50" className="admin-input" />
              </Field>
            </div>
            <Field label="Description (English)" className="sm:col-span-2">
              <textarea value={form.description_en} onChange={e => setForm(f => ({ ...f, description_en: e.target.value }))} rows={3} className="admin-input resize-none" />
            </Field>
            <Field label="Description (Hindi)" className="sm:col-span-2">
              <textarea value={form.description_hi} onChange={e => setForm(f => ({ ...f, description_hi: e.target.value }))} rows={2} className="admin-input resize-none font-deva" />
            </Field>
            <Field label="Benefits" hint="One per line. Shown as a list on the product page." className="sm:col-span-2">
              <textarea value={form.benefits} onChange={e => setForm(f => ({ ...f, benefits: e.target.value }))} rows={3} placeholder={'Supports digestion\nGentle daily detox'} className="admin-input resize-none" />
            </Field>
          </section>

          <label className="flex cursor-pointer items-center justify-between gap-4 rounded-2xl bg-ivory-200/60 px-5 py-4">
            <span>
              <span className="block text-sm font-semibold text-ink">Visible in store</span>
              <span className="text-[12px] text-ink-muted">Hidden products stay saved but customers can’t see them.</span>
            </span>
            <span className="flex items-center gap-3">
              <StatusBadge status={form.is_active ? 'active' : 'inactive'} />
              <input type="checkbox" checked={form.is_active} onChange={e => setForm(f => ({ ...f, is_active: e.target.checked }))} className="h-5 w-5 accent-green-700" />
            </span>
          </label>
        </div>
      </Modal>
    </AdminLayout>
  );
}
