import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, X, Save, ToggleLeft, ToggleRight, Upload } from 'lucide-react';
import { api, ApiError } from '../../lib/api';
import { Product, CATEGORIES } from '../../lib/types';
import AdminSidebar from '../../components/AdminSidebar';

const emptyForm = {
  name_en: '', name_hi: '', description_en: '', description_hi: '',
  category: 'general', price: '', mrp: '', stock: '',
  images: '', benefits: '', is_active: true,
};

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

  async function loadProducts() {
    const data = await api<Product[]>('/products?include_inactive=true');
    setProducts(data);
    setLoading(false);
  }

  useEffect(() => { loadProducts(); }, []);

  function openCreate() {
    setEditId(null);
    setForm(emptyForm);
    setError('');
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

  async function toggleActive(p: Product) {
    await api(`/products/${p.id}`, { method: 'PATCH', body: JSON.stringify({ is_active: !p.is_active }) });
    loadProducts();
  }

  async function handleDelete(id: string) {
    if (!confirm('Delete this product?')) return;
    await api(`/products/${id}`, { method: 'DELETE' });
    loadProducts();
  }

  return (
    <div className="flex min-h-screen bg-gray-50">
      <AdminSidebar />
      <main className="flex-1 p-6 overflow-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Products</h1>
            <p className="text-gray-500 text-sm">{products.length} products</p>
          </div>
          <button onClick={openCreate} className="flex items-center gap-2 bg-green-700 hover:bg-green-800 text-white font-semibold px-4 py-2.5 rounded-xl transition-colors">
            <Plus size={18} /> Add Product
          </button>
        </div>

        <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  <th className="text-left px-4 py-3 text-gray-500 font-medium">Product</th>
                  <th className="text-left px-4 py-3 text-gray-500 font-medium">Category</th>
                  <th className="text-left px-4 py-3 text-gray-500 font-medium">Price</th>
                  <th className="text-left px-4 py-3 text-gray-500 font-medium">Stock</th>
                  <th className="text-left px-4 py-3 text-gray-500 font-medium">Status</th>
                  <th className="text-left px-4 py-3 text-gray-500 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  [...Array(5)].map((_, i) => (
                    <tr key={i} className="border-b border-gray-50">
                      <td colSpan={6} className="px-4 py-3"><div className="h-4 bg-gray-100 rounded animate-pulse" /></td>
                    </tr>
                  ))
                ) : products.map(p => (
                  <tr key={p.id} className="border-b border-gray-50 hover:bg-gray-50">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <img src={p.images[0]} alt="" className="w-10 h-10 rounded-lg object-cover flex-shrink-0" />
                        <div>
                          <p className="font-medium text-gray-800">{p.name_en}</p>
                          <p className="text-xs text-gray-400">{p.name_hi}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-gray-600 capitalize">{p.category}</td>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-gray-800">₹{p.price}</p>
                      <p className="text-xs text-gray-400 line-through">₹{p.mrp}</p>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`font-semibold ${p.stock === 0 ? 'text-red-600' : p.stock < 10 ? 'text-orange-500' : 'text-gray-700'}`}>
                        {p.stock}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <button onClick={() => toggleActive(p)} className="flex items-center gap-1.5 text-sm">
                        {p.is_active
                          ? <><ToggleRight size={20} className="text-green-600" /><span className="text-green-600">Active</span></>
                          : <><ToggleLeft size={20} className="text-gray-400" /><span className="text-gray-400">Inactive</span></>
                        }
                      </button>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <button onClick={() => openEdit(p)} className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
                          <Pencil size={16} />
                        </button>
                        <button onClick={() => handleDelete(p.id)} className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors">
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Modal */}
        {showModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
                <h2 className="font-bold text-gray-800">{editId ? 'Edit Product' : 'Add New Product'}</h2>
                <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600">
                  <X size={20} />
                </button>
              </div>
              <div className="p-6 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {[
                    { label: 'Name (English) *', field: 'name_en', placeholder: 'Product name' },
                    { label: 'Name (Hindi)', field: 'name_hi', placeholder: 'उत्पाद का नाम' },
                  ].map(({ label, field, placeholder }) => (
                    <div key={field}>
                      <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
                      <input value={form[field as keyof typeof form] as string} onChange={e => setForm(f => ({ ...f, [field]: e.target.value }))} placeholder={placeholder}
                        className="w-full px-3 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-400 text-sm" />
                    </div>
                  ))}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                  <select value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))}
                    className="w-full px-3 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-400 text-sm bg-white">
                    {CATEGORIES.filter(c => c.value !== 'all').map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
                  </select>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  {[
                    { label: 'Selling Price (₹) *', field: 'price', placeholder: '299' },
                    { label: 'MRP (₹) *', field: 'mrp', placeholder: '399' },
                    { label: 'Stock *', field: 'stock', placeholder: '50' },
                  ].map(({ label, field, placeholder }) => (
                    <div key={field}>
                      <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
                      <input type="number" value={form[field as keyof typeof form] as string}
                        onChange={e => setForm(f => ({ ...f, [field]: e.target.value }))} placeholder={placeholder}
                        className="w-full px-3 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-400 text-sm" />
                    </div>
                  ))}
                </div>

                {[
                  { label: 'Description (English)', field: 'description_en' },
                  { label: 'Description (Hindi)', field: 'description_hi' },
                ].map(({ label, field }) => (
                  <div key={field}>
                    <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
                    <textarea value={form[field as keyof typeof form] as string} onChange={e => setForm(f => ({ ...f, [field]: e.target.value }))}
                      rows={3} className="w-full px-3 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-400 text-sm resize-none" />
                  </div>
                ))}

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Product Images</label>

                  <label className={`flex items-center justify-center gap-2 border-2 border-dashed rounded-xl px-4 py-4 text-sm font-medium cursor-pointer transition-colors ${uploading ? 'border-gray-200 text-gray-400' : 'border-green-200 text-green-700 hover:border-green-400 hover:bg-green-50'}`}>
                    {uploading ? <div className="w-4 h-4 border-2 border-gray-400 border-t-transparent rounded-full animate-spin" /> : <Upload size={16} />}
                    {uploading ? 'Uploading...' : 'Click to upload image(s)'}
                    <input type="file" accept="image/*" multiple onChange={handleImageUpload} disabled={uploading} className="hidden" />
                  </label>
                  {uploadError && <p className="text-red-500 text-xs mt-1.5">{uploadError}</p>}

                  {form.images.split('\n').map(s => s.trim()).filter(Boolean).length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-3">
                      {form.images.split('\n').map(s => s.trim()).filter(Boolean).map(url => (
                        <div key={url} className="relative">
                          <img src={url} alt="" className="w-16 h-16 rounded-lg object-cover border border-gray-200" />
                          <button type="button" onClick={() => removeImage(url)}
                            className="absolute -top-1.5 -right-1.5 w-5 h-5 flex items-center justify-center bg-red-500 hover:bg-red-600 text-white rounded-full text-xs leading-none">
                            <X size={12} />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  <details className="mt-3">
                    <summary className="text-xs text-gray-400 cursor-pointer hover:text-gray-600">Or paste image URLs manually</summary>
                    <textarea value={form.images} onChange={e => setForm(f => ({ ...f, images: e.target.value }))}
                      rows={3} placeholder="https://example.com/image.jpg" className="w-full mt-2 px-3 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-400 text-sm resize-none font-mono" />
                  </details>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Benefits (one per line)</label>
                  <textarea value={form.benefits} onChange={e => setForm(f => ({ ...f, benefits: e.target.value }))}
                    rows={3} placeholder="Boosts immunity&#10;Rich in antioxidants" className="w-full px-3 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-400 text-sm resize-none" />
                </div>

                <label className="flex items-center gap-3 cursor-pointer">
                  <input type="checkbox" checked={form.is_active} onChange={e => setForm(f => ({ ...f, is_active: e.target.checked }))} className="w-4 h-4 accent-green-600" />
                  <span className="text-sm font-medium text-gray-700">Active (visible to customers)</span>
                </label>

                {error && <p className="text-red-500 text-sm">{error}</p>}
              </div>
              <div className="px-6 pb-6 flex justify-end gap-3">
                <button onClick={() => setShowModal(false)} className="px-4 py-2.5 border border-gray-200 text-gray-600 rounded-xl hover:bg-gray-50 text-sm font-medium">Cancel</button>
                <button onClick={handleSave} disabled={saving} className="flex items-center gap-2 bg-green-700 hover:bg-green-800 disabled:bg-green-300 text-white font-semibold px-5 py-2.5 rounded-xl text-sm transition-colors">
                  {saving ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <Save size={16} />}
                  {editId ? 'Update' : 'Create'}
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
