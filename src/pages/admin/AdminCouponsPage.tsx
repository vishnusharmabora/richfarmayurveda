import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, Save, Ticket, Copy, Check } from 'lucide-react';
import { api, ApiError } from '../../lib/api';
import { Coupon } from '../../lib/types';
import AdminLayout from '../../components/admin/AdminLayout';
import { EmptyState, Field, Modal, Spinner, StatusBadge } from '../../components/admin/ui';

const emptyForm = {
  code: '', type: 'percentage' as 'percentage' | 'flat',
  value: '', min_order: '', expiry_date: '', usage_limit: '',
  is_active: true,
};

function isExpired(c: Coupon) {
  return Boolean(c.expiry_date && new Date(c.expiry_date) < new Date(new Date().toDateString()));
}

export default function AdminCouponsPage() {
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState('');

  async function loadCoupons() {
    try {
      const data = await api<Coupon[]>('/coupons');
      setCoupons(data);
    } finally {
      setLoading(false);
    }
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
      expiry_date: c.expiry_date ? c.expiry_date.slice(0, 10) : '', usage_limit: c.usage_limit ? String(c.usage_limit) : '',
      is_active: c.is_active,
    });
    setError('');
    setShowModal(true);
  }

  async function handleSave() {
    if (!form.code || !form.value) { setError('Code and value are required'); return; }
    setSaving(true);
    setError('');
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

  function copy(code: string) {
    navigator.clipboard?.writeText(code).catch(() => undefined);
    setCopied(code);
    setTimeout(() => setCopied(''), 1500);
  }

  const activeCount = coupons.filter(c => c.is_active && !isExpired(c)).length;

  return (
    <AdminLayout
      title="Coupons"
      subtitle={`${activeCount} active of ${coupons.length}`}
      actions={
        <button onClick={openCreate} className="admin-btn-primary">
          <Plus size={16} /> New coupon
        </button>
      }
    >
      {loading ? (
        <div className="grid gap-5 md:grid-cols-2 2xl:grid-cols-3">
          {[...Array(3)].map((_, i) => <div key={i} className="h-52 rounded-3xl animate-shimmer" />)}
        </div>
      ) : coupons.length === 0 ? (
        <div className="admin-card">
          <EmptyState
            icon={<Ticket size={22} strokeWidth={1.5} />}
            title="No coupons yet"
            text="Create a code customers can use at checkout."
            action={<button onClick={openCreate} className="admin-btn-primary"><Plus size={16} /> New coupon</button>}
          />
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 2xl:grid-cols-3">
          {coupons.map(c => {
            const expired = isExpired(c);
            const live = c.is_active && !expired;
            const usedPct = c.usage_limit ? Math.min(100, Math.round((c.used_count / c.usage_limit) * 100)) : 0;
            return (
              <article key={c.id} className={`relative flex overflow-hidden rounded-3xl shadow-sm transition-shadow hover:shadow-soft ${live ? 'bg-ivory-50' : 'bg-ivory-200/60'}`}>
                {/* Stub */}
                <div className={`flex w-28 flex-shrink-0 flex-col items-center justify-center px-3 text-center ${live ? 'bg-green-900 text-ivory-50' : 'bg-ivory-300 text-ink-soft'}`}>
                  <p className="font-display text-4xl font-light leading-none">
                    {c.type === 'percentage' ? `${c.value}%` : `₹${c.value}`}
                  </p>
                  <p className="mt-2 text-[10px] font-semibold uppercase tracking-[0.25em] opacity-70">off</p>
                </div>
                {/* Perforation */}
                <div className="relative w-0 border-l-2 border-dashed border-ink/10">
                  <span className="absolute -left-3 -top-3 h-6 w-6 rounded-full bg-ivory" />
                  <span className="absolute -bottom-3 -left-3 h-6 w-6 rounded-full bg-ivory" />
                </div>
                {/* Body */}
                <div className="flex min-w-0 flex-1 flex-col p-5">
                  <div className="flex items-start justify-between gap-2">
                    <button onClick={() => copy(c.code)} className="group flex items-center gap-2 font-mono text-lg font-bold tracking-wider text-green-950" title="Copy code">
                      {c.code}
                      {copied === c.code ? <Check size={14} className="text-green-600" /> : <Copy size={13} className="text-ink-muted opacity-0 transition-opacity group-hover:opacity-100" />}
                    </button>
                    <StatusBadge status={expired ? 'expired' : c.is_active ? 'active' : 'inactive'} className={expired ? '!bg-clay-50 !text-clay-600' : ''} />
                  </div>
                  <dl className="mt-3 space-y-1 text-[13px] text-ink-muted">
                    <div className="flex justify-between"><dt>Min. order</dt><dd className="text-ink">{c.min_order > 0 ? `₹${c.min_order}` : 'None'}</dd></div>
                    <div className="flex justify-between">
                      <dt>Expires</dt>
                      <dd className={expired ? 'text-clay' : 'text-ink'}>
                        {c.expiry_date ? new Date(c.expiry_date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : 'Never'}
                      </dd>
                    </div>
                  </dl>
                  <div className="mt-3">
                    <div className="flex justify-between text-[12px] text-ink-muted">
                      <span>Used</span>
                      <span className="tabular-nums text-ink">{c.used_count} / {c.usage_limit ?? '∞'}</span>
                    </div>
                    <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-ink/[0.07]">
                      <div className="h-full rounded-full bg-gold-500" style={{ width: c.usage_limit ? `${usedPct}%` : `${Math.min(100, c.used_count)}%` }} />
                    </div>
                  </div>
                  <div className="mt-auto flex items-center justify-between pt-4">
                    <button
                      onClick={() => toggleActive(c)}
                      role="switch"
                      aria-checked={c.is_active}
                      aria-label={c.is_active ? 'Pause coupon' : 'Activate coupon'}
                      className={`relative h-6 w-11 rounded-full transition-colors ${c.is_active ? 'bg-green-700' : 'bg-ivory-300'}`}
                    >
                      <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${c.is_active ? 'left-[22px]' : 'left-0.5'}`} />
                    </button>
                    <div className="flex gap-1">
                      <button onClick={() => openEdit(c)} className="admin-icon-btn" aria-label={`Edit ${c.code}`}><Pencil size={15} /></button>
                      <button onClick={() => handleDelete(c.id)} className="admin-icon-btn hover:!bg-clay-50 hover:!text-clay" aria-label={`Delete ${c.code}`}><Trash2 size={15} /></button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <Modal
        open={showModal}
        title={editId ? 'Edit coupon' : 'New coupon'}
        onClose={() => setShowModal(false)}
        footer={
          <>
            {error && <p className="mr-auto self-center text-sm text-clay">{error}</p>}
            <button onClick={() => setShowModal(false)} className="admin-btn-ghost">Cancel</button>
            <button onClick={handleSave} disabled={saving} className="admin-btn-primary">
              {saving ? <Spinner /> : <Save size={16} />}
              {editId ? 'Save changes' : 'Create coupon'}
            </button>
          </>
        }
      >
        <div className="space-y-5">
          <Field label="Code *">
            <input value={form.code} onChange={e => setForm(f => ({ ...f, code: e.target.value.toUpperCase() }))} placeholder="SUMMER20"
              className="admin-input font-mono text-base uppercase tracking-wider" />
          </Field>
          <div>
            <p className="admin-label">Discount type</p>
            <div className="grid grid-cols-2 gap-2 rounded-full bg-ivory-200/70 p-1">
              {(['percentage', 'flat'] as const).map(t => (
                <button key={t} type="button" onClick={() => setForm(f => ({ ...f, type: t }))}
                  className={`rounded-full py-2 text-sm font-medium transition-all ${form.type === t ? 'bg-ivory-50 text-green-950 shadow-sm' : 'text-ink-muted'}`}>
                  {t === 'percentage' ? 'Percentage %' : 'Flat ₹'}
                </button>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Field label={form.type === 'percentage' ? 'Percent off *' : 'Rupees off *'}>
              <input type="number" min={0} value={form.value} onChange={e => setForm(f => ({ ...f, value: e.target.value }))} placeholder={form.type === 'percentage' ? '15' : '50'} className="admin-input" />
            </Field>
            <Field label="Min. order ₹">
              <input type="number" min={0} value={form.min_order} onChange={e => setForm(f => ({ ...f, min_order: e.target.value }))} placeholder="299" className="admin-input" />
            </Field>
            <Field label="Usage limit" hint="Empty = unlimited">
              <input type="number" min={0} value={form.usage_limit} onChange={e => setForm(f => ({ ...f, usage_limit: e.target.value }))} placeholder="100" className="admin-input" />
            </Field>
            <Field label="Expires on" hint="Empty = never">
              <input type="date" value={form.expiry_date} onChange={e => setForm(f => ({ ...f, expiry_date: e.target.value }))} className="admin-input" />
            </Field>
          </div>
          <label className="flex cursor-pointer items-center justify-between rounded-2xl bg-ivory-200/60 px-5 py-4">
            <span className="text-sm font-semibold text-ink">Active</span>
            <input type="checkbox" checked={form.is_active} onChange={e => setForm(f => ({ ...f, is_active: e.target.checked }))} className="h-5 w-5 accent-green-700" />
          </label>
        </div>
      </Modal>
    </AdminLayout>
  );
}
