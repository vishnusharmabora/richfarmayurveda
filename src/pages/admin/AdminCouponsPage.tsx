import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, X, Save } from 'lucide-react';
import { api, ApiError } from '../../lib/api';
import { Coupon } from '../../lib/types';
import AdminSidebar from '../../components/AdminSidebar';

const emptyForm = {
  code: '', type: 'percentage' as 'percentage' | 'flat',
  value: '', min_order: '', expiry_date: '', usage_limit: '',
  is_active: true,
};

export default function AdminCouponsPage() {
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  async function loadCoupons() {
    const data = await api<Coupon[]>('/coupons');
    setCoupons(data);
    setLoading(false);
  }

  useEffect(() => { loadCoupons(); }, []);

  function openCreate() {
    setEditId(null);
    setForm(emptyForm);
    setError('');
    setShowModal(true);
  }

  function openEdit(c: Coupon) {
    setEditId(c.id);
    setForm({
      code: c.code, type: c.type, value: String(c.value), min_order: String(c.min_order),
      expiry_date: c.expiry_date || '', usage_limit: c.usage_limit ? String(c.usage_limit) : '',
      is_active: c.is_active,
    });
    setError('');
    setShowModal(true);
  }

  async function handleSave() {
    if (!form.code || !form.value) { setError('Code and value are required'); return; }
    setSaving(true);
    const payload = {
      code: form.code.toUpperCase().trim(),
      type: form.type,
      value: Number(form.value),
      min_order: Number(form.min_order) || 0,
      expiry_date: form.expiry_date || null,
      usage_limit: form.usage_limit ? Number(form.usage_limit) : null,
      is_active: form.is_active,
    };

    try {
      if (editId) {
        await api(`/coupons/${editId}`, { method: 'PATCH', body: JSON.stringify(payload) });
      } else {
        await api('/coupons', { method: 'POST', body: JSON.stringify(payload) });
      }
      setShowModal(false);
      loadCoupons();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not save the coupon');
    }
    setSaving(false);
  }

  async function handleDelete(id: string) {
    if (!confirm('Delete this coupon?')) return;
    await api(`/coupons/${id}`, { method: 'DELETE' });
    loadCoupons();
  }

  async function toggleActive(c: Coupon) {
    await api(`/coupons/${c.id}`, { method: 'PATCH', body: JSON.stringify({ is_active: !c.is_active }) });
    loadCoupons();
  }

  return (
    <div className="flex min-h-screen bg-gray-50">
      <AdminSidebar />
      <main className="flex-1 p-6 overflow-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Coupons</h1>
            <p className="text-gray-500 text-sm">{coupons.length} coupons</p>
          </div>
          <button onClick={openCreate} className="flex items-center gap-2 bg-green-700 hover:bg-green-800 text-white font-semibold px-4 py-2.5 rounded-xl transition-colors">
            <Plus size={18} /> Create Coupon
          </button>
        </div>

        <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  {['Code', 'Type', 'Discount', 'Min Order', 'Expiry', 'Used / Limit', 'Status', 'Actions'].map(h => (
                    <th key={h} className="text-left px-4 py-3 text-gray-500 font-medium">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  [...Array(3)].map((_, i) => <tr key={i}><td colSpan={8} className="px-4 py-3"><div className="h-4 bg-gray-100 rounded animate-pulse" /></td></tr>)
                ) : coupons.map(c => (
                  <tr key={c.id} className="border-b border-gray-50 hover:bg-gray-50">
                    <td className="px-4 py-3 font-mono font-bold text-green-700">{c.code}</td>
                    <td className="px-4 py-3 capitalize text-gray-600">{c.type}</td>
                    <td className="px-4 py-3 font-semibold text-gray-800">
                      {c.type === 'percentage' ? `${c.value}%` : `₹${c.value}`}
                    </td>
                    <td className="px-4 py-3 text-gray-600">{c.min_order > 0 ? `₹${c.min_order}` : '—'}</td>
                    <td className="px-4 py-3 text-gray-600">{c.expiry_date || '—'}</td>
                    <td className="px-4 py-3 text-gray-600">{c.used_count} / {c.usage_limit ?? '∞'}</td>
                    <td className="px-4 py-3">
                      <button onClick={() => toggleActive(c)}
                        className={`text-xs font-semibold px-3 py-1 rounded-full transition-colors ${c.is_active ? 'bg-green-100 text-green-700 hover:bg-green-200' : 'bg-gray-100 text-gray-500 hover:bg-gray-200'}`}>
                        {c.is_active ? 'Active' : 'Inactive'}
                      </button>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <button onClick={() => openEdit(c)} className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
                          <Pencil size={16} />
                        </button>
                        <button onClick={() => handleDelete(c.id)} className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors">
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {!loading && coupons.length === 0 && (
                  <tr><td colSpan={8} className="text-center py-12 text-gray-400">No coupons yet</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {showModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl w-full max-w-md">
              <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
                <h2 className="font-bold text-gray-800">{editId ? 'Edit Coupon' : 'Create Coupon'}</h2>
                <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600"><X size={20} /></button>
              </div>
              <div className="p-6 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Coupon Code *</label>
                  <input value={form.code} onChange={e => setForm(f => ({ ...f, code: e.target.value.toUpperCase() }))} placeholder="SUMMER20"
                    className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-400 font-mono uppercase" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
                    <select value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value as 'percentage' | 'flat' }))}
                      className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm bg-white focus:outline-none focus:ring-2 focus:ring-green-400">
                      <option value="percentage">Percentage (%)</option>
                      <option value="flat">Flat (₹)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Value *</label>
                    <input type="number" value={form.value} onChange={e => setForm(f => ({ ...f, value: e.target.value }))} placeholder={form.type === 'percentage' ? '15' : '50'}
                      className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-400" />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Min. Order (₹)</label>
                    <input type="number" value={form.min_order} onChange={e => setForm(f => ({ ...f, min_order: e.target.value }))} placeholder="299"
                      className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-400" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Usage Limit</label>
                    <input type="number" value={form.usage_limit} onChange={e => setForm(f => ({ ...f, usage_limit: e.target.value }))} placeholder="∞ unlimited"
                      className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-400" />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Expiry Date</label>
                  <input type="date" value={form.expiry_date} onChange={e => setForm(f => ({ ...f, expiry_date: e.target.value }))}
                    className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-400" />
                </div>
                <label className="flex items-center gap-3 cursor-pointer">
                  <input type="checkbox" checked={form.is_active} onChange={e => setForm(f => ({ ...f, is_active: e.target.checked }))} className="w-4 h-4 accent-green-600" />
                  <span className="text-sm font-medium text-gray-700">Active</span>
                </label>
                {error && <p className="text-red-500 text-sm">{error}</p>}
              </div>
              <div className="px-6 pb-6 flex justify-end gap-3">
                <button onClick={() => setShowModal(false)} className="px-4 py-2.5 border border-gray-200 text-gray-600 rounded-xl hover:bg-gray-50 text-sm font-medium">Cancel</button>
                <button onClick={handleSave} disabled={saving} className="flex items-center gap-2 bg-green-700 hover:bg-green-800 disabled:bg-green-300 text-white font-semibold px-5 py-2.5 rounded-xl text-sm">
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
