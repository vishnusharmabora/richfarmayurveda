import { useEffect, useState } from 'react';
import { Save, Loader } from 'lucide-react';
import { api } from '../../lib/api';
import AdminSidebar from '../../components/AdminSidebar';

interface SettingMap {
  [key: string]: string;
}

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<SettingMap>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    api<{ key: string; value: string }[]>('/settings')
      .then((data) => {
        const map: SettingMap = {};
        data.forEach(s => { map[s.key] = s.value; });
        setSettings(map);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  function update(key: string, value: string) {
    setSettings(s => ({ ...s, [key]: value }));
    setSaved(false);
  }

  async function handleSave() {
    setSaving(true);
    await api('/settings', { method: 'PUT', body: JSON.stringify({ settings }) });
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  }

  if (loading) {
    return (
      <div className="flex min-h-screen bg-gray-50">
        <AdminSidebar />
        <main className="flex-1 flex items-center justify-center">
          <div className="w-8 h-8 border-4 border-green-600 border-t-transparent rounded-full animate-spin" />
        </main>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-gray-50">
      <AdminSidebar />
      <main className="flex-1 p-6 overflow-auto">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-800">Settings</h1>
          <p className="text-gray-500 text-sm">Configure your store settings</p>
        </div>

        <div className="max-w-2xl space-y-6">
          {/* Store */}
          <div className="bg-white rounded-2xl shadow-sm p-6">
            <h2 className="font-semibold text-gray-800 mb-4">Store Information</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Store Name</label>
                <input value={settings['store_name'] || ''} onChange={e => update('store_name', e.target.value)}
                  className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-400" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Free Delivery Minimum (₹)</label>
                <input type="number" value={settings['free_delivery_min'] || ''} onChange={e => update('free_delivery_min', e.target.value)}
                  className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-400" />
              </div>
            </div>
          </div>

          {/* Payments */}
          <div className="bg-white rounded-2xl shadow-sm p-6">
            <h2 className="font-semibold text-gray-800 mb-4">Payments</h2>
            <p className="text-sm text-gray-500">
              Checkout is processed entirely through Razorpay. Manage your API keys and view settlements
              in the <a href="https://dashboard.razorpay.com" target="_blank" rel="noreferrer" className="text-green-700 font-medium hover:underline">Razorpay Dashboard</a>.
            </p>
          </div>

          <button onClick={handleSave} disabled={saving}
            className="flex items-center gap-2 bg-green-700 hover:bg-green-800 disabled:bg-green-300 text-white font-bold px-6 py-3 rounded-xl transition-colors">
            {saving ? <Loader size={18} className="animate-spin" /> : <Save size={18} />}
            {saved ? '✓ Saved!' : saving ? 'Saving...' : 'Save Settings'}
          </button>
        </div>
      </main>
    </div>
  );
}
