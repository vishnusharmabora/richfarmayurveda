import { useEffect, useState } from 'react';
import { Save, Check, Store, CreditCard, Truck, ExternalLink } from 'lucide-react';
import { api, ApiError } from '../../lib/api';
import AdminLayout from '../../components/admin/AdminLayout';
import { Field, Spinner } from '../../components/admin/ui';

interface SettingMap {
  [key: string]: string;
}

function Section({ icon, title, text, children }: { icon: React.ReactNode; title: string; text: string; children: React.ReactNode }) {
  return (
    <section className="admin-card grid gap-6 p-7 md:grid-cols-[240px_1fr]">
      <div>
        <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-green-50 text-green-700">{icon}</span>
        <h2 className="mt-4 font-display text-xl text-green-950">{title}</h2>
        <p className="mt-1 text-[13px] leading-relaxed text-ink-muted">{text}</p>
      </div>
      <div className="space-y-5">{children}</div>
    </section>
  );
}

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<SettingMap>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');
  const [dirty, setDirty] = useState(false);

  useEffect(() => {
    api<{ key: string; value: string }[]>('/settings')
      .then((data) => {
        const map: SettingMap = {};
        data.forEach(s => { map[s.key] = s.value; });
        setSettings(map);
      })
      .catch(() => undefined)
      .finally(() => setLoading(false));
  }, []);

  function update(key: string, value: string) {
    setSettings(s => ({ ...s, [key]: value }));
    setSaved(false);
    setDirty(true);
  }

  async function handleSave() {
    setSaving(true);
    setError('');
    try {
      await api('/settings', { method: 'PUT', body: JSON.stringify({ settings }) });
      setSaved(true);
      setDirty(false);
      setTimeout(() => setSaved(false), 3000);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not save settings');
    }
    setSaving(false);
  }

  return (
    <AdminLayout
      title="Settings"
      subtitle="How your store looks and behaves"
      actions={
        <button onClick={handleSave} disabled={saving || loading || (!dirty && !saved)} className="admin-btn-primary">
          {saving ? <Spinner /> : saved ? <Check size={16} /> : <Save size={16} />}
          {saved ? 'Saved' : 'Save changes'}
        </button>
      }
    >
      {loading ? (
        <div className="max-w-4xl space-y-6">
          {[...Array(3)].map((_, i) => <div key={i} className="h-48 rounded-3xl animate-shimmer" />)}
        </div>
      ) : (
        <div className="max-w-4xl space-y-6">
          {error && <p className="rounded-2xl bg-clay-50 px-5 py-3 text-sm text-clay-600">{error}</p>}

          <Section icon={<Store size={18} />} title="Store" text="Your store’s name as customers see it.">
            <Field label="Store name">
              <input value={settings['store_name'] || ''} onChange={e => update('store_name', e.target.value)} className="admin-input" />
            </Field>
          </Section>

          <Section icon={<Truck size={18} />} title="Delivery" text="Orders at or above this amount (after discounts) ship free. Below it, a ₹50 delivery fee applies.">
            <Field label="Free delivery from ₹">
              <input type="number" min={0} value={settings['free_delivery_min'] || ''} onChange={e => update('free_delivery_min', e.target.value)} className="admin-input max-w-xs" />
            </Field>
          </Section>

          <Section icon={<CreditCard size={18} />} title="Payments" text="Checkout runs through Razorpay: UPI, cards, netbanking and wallets.">
            <div className="rounded-2xl bg-ivory-200/60 p-5 text-sm leading-relaxed text-ink-soft">
              API keys and settlements are managed in your Razorpay account, not here. Keys live only on the server.
              <a href="https://dashboard.razorpay.com" target="_blank" rel="noreferrer" className="mt-3 flex w-fit items-center gap-1.5 font-semibold text-green-800 hover:underline">
                Open Razorpay dashboard <ExternalLink size={14} />
              </a>
            </div>
          </Section>
        </div>
      )}
    </AdminLayout>
  );
}
