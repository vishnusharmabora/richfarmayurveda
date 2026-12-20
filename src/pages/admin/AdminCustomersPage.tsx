import { useEffect, useState } from 'react';
import { Search, Download, Users } from 'lucide-react';
import { api } from '../../lib/api';
import { Profile } from '../../lib/types';
import AdminLayout from '../../components/admin/AdminLayout';
import { EmptyState, SkeletonRows } from '../../components/admin/ui';

interface CustomerRow extends Profile {
  totalOrders: number;
  totalSpent: number;
  lastOrderDate: string | null;
}

const AVATAR_TONES = ['bg-green-700', 'bg-gold-600', 'bg-clay', 'bg-[#2F5468]', 'bg-green-500'];

function csvCell(value: unknown): string {
  const text = String(value ?? '');
  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

function formatDate(value: string | null) {
  return value ? new Date(value).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '—';
}

export default function AdminCustomersPage() {
  const [customers, setCustomers] = useState<CustomerRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    api<CustomerRow[]>('/admin/customers')
      .then(setCustomers)
      .catch(() => undefined)
      .finally(() => setLoading(false));
  }, []);

  const term = search.trim().toLowerCase();
  const filtered = customers.filter(c =>
    !term ||
    c.name.toLowerCase().includes(term) ||
    c.phone.includes(term) ||
    c.email.toLowerCase().includes(term) ||
    (c.city || '').toLowerCase().includes(term)
  );

  const totalRevenue = customers.reduce((sum, c) => sum + c.totalSpent, 0);
  const repeat = customers.filter(c => c.totalOrders > 1).length;

  function exportCSV() {
    const headers = ['Name', 'Phone', 'Email', 'City', 'State', 'Total Orders', 'Total Spent', 'Joined', 'Last Order'];
    const rows = filtered.map(c => [
      c.name, c.phone, c.email, c.city, c.state,
      c.totalOrders, c.totalSpent,
      new Date(c.created_at).toLocaleDateString('en-IN'),
      c.lastOrderDate ? new Date(c.lastOrderDate).toLocaleDateString('en-IN') : '',
    ]);
    const csv = [headers, ...rows].map(r => r.map(csvCell).join(',')).join('\n');
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `rich-farm-customers-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <AdminLayout
      title="Customers"
      subtitle={`${customers.length} registered`}
      actions={
        <button onClick={exportCSV} disabled={filtered.length === 0} className="admin-btn-ghost">
          <Download size={16} /> Export CSV
        </button>
      }
    >
      {/* Summary */}
      <div className="mb-6 grid grid-cols-3 gap-4">
        {[
          { label: 'Customers', value: customers.length.toLocaleString('en-IN') },
          { label: 'Repeat buyers', value: repeat.toLocaleString('en-IN') },
          { label: 'Lifetime revenue', value: `₹${totalRevenue.toLocaleString('en-IN')}` },
        ].map(s => (
          <div key={s.label} className="admin-card px-6 py-5">
            <p className="font-display text-2xl font-light text-green-950 md:text-3xl">{loading ? '—' : s.value}</p>
            <p className="mt-1 text-[13px] text-ink-muted">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="relative mb-5 md:w-96">
        <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-muted" />
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Name, phone, email or city" className="admin-input !rounded-full pl-10" />
      </div>

      <div className="admin-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Customer</th>
                <th>Phone</th>
                <th>City</th>
                <th>Orders</th>
                <th>Spent</th>
                <th>Last order</th>
                <th>Joined</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <SkeletonRows cols={7} />
              ) : (
                filtered.map((c, i) => (
                  <tr key={c.id}>
                    <td>
                      <div className="flex items-center gap-3">
                        <span className={`flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full font-display text-base text-ivory-50 ${AVATAR_TONES[i % AVATAR_TONES.length]}`}>
                          {c.name?.charAt(0)?.toUpperCase() || '?'}
                        </span>
                        <div className="min-w-0">
                          <p className="font-medium text-ink">{c.name || '—'}</p>
                          <p className="truncate text-xs text-ink-muted">{c.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="whitespace-nowrap">{c.phone}</td>
                    <td>{c.city || '—'}</td>
                    <td className="font-semibold tabular-nums text-ink">{c.totalOrders}</td>
                    <td className="font-semibold tabular-nums text-green-800">₹{c.totalSpent.toLocaleString('en-IN')}</td>
                    <td className="whitespace-nowrap text-xs">{formatDate(c.lastOrderDate)}</td>
                    <td className="whitespace-nowrap text-xs">{formatDate(c.created_at)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
          {!loading && filtered.length === 0 && (
            <EmptyState
              icon={<Users size={22} strokeWidth={1.5} />}
              title={customers.length === 0 ? 'No customers yet' : 'Nothing matches'}
              text={customers.length === 0 ? 'Customers appear here after they sign up.' : 'Try another search.'}
            />
          )}
        </div>
      </div>
    </AdminLayout>
  );
}
