import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, Users, IndianRupee, TrendingUp, AlertTriangle, ArrowUpRight, Plus, Tag, ExternalLink, PackageCheck } from 'lucide-react';
import { api } from '../../lib/api';
import { Order, Product } from '../../lib/types';
import AdminLayout from '../../components/admin/AdminLayout';
import { EmptyState, SkeletonRows, StatusBadge } from '../../components/admin/ui';
import SmartImage from '../../components/SmartImage';
import { BotanicalPanel } from '../../components/brand/Botanical';
import { useAuth } from '../../context/AuthContext';

interface Stats {
  totalOrders: number;
  revenueToday: number;
  revenueMonth: number;
  totalCustomers: number;
  lowStockProducts: Product[];
  recentOrders: Order[];
}

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

export default function AdminDashboardPage() {
  const { profile } = useAuth();
  const [stats, setStats] = useState<Stats>({
    totalOrders: 0, revenueToday: 0, revenueMonth: 0,
    totalCustomers: 0, lowStockProducts: [], recentOrders: [],
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api<Stats>('/admin/dashboard')
      .then(setStats)
      .catch(() => undefined)
      .finally(() => setLoading(false));
  }, []);

  const cards = [
    { label: 'Revenue today', value: `₹${stats.revenueToday.toLocaleString('en-IN')}`, icon: IndianRupee, link: '/admin/orders', accent: 'bg-gold-100 text-gold-700' },
    { label: 'Revenue this month', value: `₹${stats.revenueMonth.toLocaleString('en-IN')}`, icon: TrendingUp, link: '/admin/orders', accent: 'bg-green-100 text-green-700' },
    { label: 'Total orders', value: stats.totalOrders.toLocaleString('en-IN'), icon: ShoppingBag, link: '/admin/orders', accent: 'bg-[#E3ECF1] text-[#2F5468]' },
    { label: 'Customers', value: stats.totalCustomers.toLocaleString('en-IN'), icon: Users, link: '/admin/customers', accent: 'bg-clay-50 text-clay' },
  ];

  const today = new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  const firstName = (profile?.name || '').split(' ')[0];

  return (
    <AdminLayout
      title={`${greeting()}${firstName ? `, ${firstName}` : ''}`}
      subtitle={today}
      actions={
        <>
          <Link to="/admin/products" className="admin-btn-ghost">
            <Plus size={16} /> Product
          </Link>
          <Link to="/admin/orders" className="admin-btn-primary">
            View orders <ArrowUpRight size={16} />
          </Link>
        </>
      }
    >
      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        {cards.map((card) => (
          <Link key={card.label} to={card.link} className="admin-card group p-6 transition-shadow hover:shadow-soft">
            <div className="flex items-start justify-between">
              <span className={`flex h-11 w-11 items-center justify-center rounded-2xl ${card.accent}`}>
                <card.icon size={19} strokeWidth={1.8} />
              </span>
              <ArrowUpRight size={16} className="text-ink-muted opacity-0 transition-opacity group-hover:opacity-100" />
            </div>
            {loading ? (
              <div className="mt-6 h-9 w-2/3 rounded-lg animate-shimmer" />
            ) : (
              <p className="mt-6 font-display text-3xl font-light text-green-950 md:text-[2.4rem]">{card.value}</p>
            )}
            <p className="mt-1 text-[13px] text-ink-muted">{card.label}</p>
          </Link>
        ))}
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        {/* Recent orders */}
        <section className="admin-card overflow-hidden xl:col-span-2">
          <div className="flex items-center justify-between px-6 pb-2 pt-6">
            <div>
              <h2 className="font-display text-xl text-green-950">Recent orders</h2>
              <p className="text-[13px] text-ink-muted">The latest activity in your store</p>
            </div>
            <Link to="/admin/orders" className="link-underline text-[13px] text-green-900">
              View all
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Customer</th>
                  <th>Amount</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <SkeletonRows cols={4} rows={4} />
                ) : (
                  stats.recentOrders.map((order) => (
                    <tr key={order.id}>
                      <td className="font-mono text-[13px] font-semibold text-green-800">{order.order_id}</td>
                      <td className="text-ink">{order.customer_info?.name || '—'}</td>
                      <td className="font-semibold text-ink">₹{order.total.toLocaleString('en-IN')}</td>
                      <td><StatusBadge status={order.status} /></td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
            {!loading && stats.recentOrders.length === 0 && (
              <EmptyState icon={<ShoppingBag size={22} strokeWidth={1.5} />} title="No orders yet" text="New orders will appear here as soon as they are paid." />
            )}
          </div>
        </section>

        <div className="space-y-6">
          {/* Stock watch */}
          <section className="admin-card p-6">
            <div className="flex items-center gap-2">
              <AlertTriangle size={16} className="text-gold-600" />
              <h2 className="font-display text-xl text-green-950">Stock watch</h2>
            </div>
            {stats.lowStockProducts.length === 0 ? (
              <div className="mt-6 flex items-center gap-3 rounded-2xl bg-green-50 p-4 text-sm text-green-800">
                <PackageCheck size={18} /> Every product is well stocked.
              </div>
            ) : (
              <ul className="mt-5 space-y-3">
                {stats.lowStockProducts.map((p) => (
                  <li key={p.id} className="flex items-center gap-3">
                    <span className="h-12 w-10 flex-shrink-0 overflow-hidden rounded-t-full rounded-b-md bg-ivory-200">
                      <SmartImage src={p.images[0]} alt="" className="h-full w-full object-cover" fallback={<BotanicalPanel tone="#33512E" />} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-ink">{p.name_en}</p>
                      <p className={`text-xs font-semibold ${p.stock === 0 ? 'text-clay' : 'text-gold-700'}`}>
                        {p.stock === 0 ? 'Sold out' : `Only ${p.stock} left`}
                      </p>
                    </div>
                    <Link to="/admin/products" className="admin-icon-btn" aria-label={`Restock ${p.name_en}`}>
                      <ArrowUpRight size={15} />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* Quick actions */}
          <section className="relative overflow-hidden rounded-3xl bg-hero-gradient p-6 text-ivory-50">
            <h2 className="font-display text-xl">Quick actions</h2>
            <div className="mt-4 grid gap-2">
              {[
                { to: '/admin/products', icon: Plus, label: 'Add a product' },
                { to: '/admin/coupons', icon: Tag, label: 'Create a coupon' },
              ].map(({ to, icon: Icon, label }) => (
                <Link key={label} to={to} className="flex items-center gap-3 rounded-2xl bg-ivory-50/[0.07] px-4 py-3 text-sm transition-colors hover:bg-ivory-50/15">
                  <Icon size={16} className="text-gold-300" /> {label}
                </Link>
              ))}
              <a href="/" target="_blank" rel="noreferrer" className="flex items-center gap-3 rounded-2xl bg-ivory-50/[0.07] px-4 py-3 text-sm transition-colors hover:bg-ivory-50/15">
                <ExternalLink size={16} className="text-gold-300" /> Open the storefront
              </a>
            </div>
          </section>
        </div>
      </div>
    </AdminLayout>
  );
}
