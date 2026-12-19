import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, Users, DollarSign, TrendingUp, AlertTriangle, Clock } from 'lucide-react';
import { api } from '../../lib/api';
import { Order, Product } from '../../lib/types';
import AdminSidebar from '../../components/AdminSidebar';

interface Stats {
  totalOrders: number;
  revenueToday: number;
  revenueMonth: number;
  totalCustomers: number;
  lowStockProducts: Product[];
  recentOrders: Order[];
}

const statusColors: Record<string, string> = {
  'Pending': 'bg-amber-100 text-amber-700',
  'Confirmed': 'bg-purple-100 text-purple-700',
  'Shipped': 'bg-blue-100 text-blue-700',
  'Out for Delivery': 'bg-indigo-100 text-indigo-700',
  'Delivered': 'bg-green-100 text-green-700',
};

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<Stats>({
    totalOrders: 0, revenueToday: 0, revenueMonth: 0,
    totalCustomers: 0, lowStockProducts: [], recentOrders: [],
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadStats() {
      try {
        const data = await api<Stats>('/admin/dashboard');
        setStats(data);
      } finally {
        setLoading(false);
      }
    }
    loadStats();
  }, []);

  const cards = [
    { label: 'Total Orders', value: stats.totalOrders, icon: ShoppingBag, color: 'bg-blue-500', link: '/admin/orders' },
    { label: "Revenue Today", value: `₹${stats.revenueToday.toLocaleString('en-IN')}`, icon: DollarSign, color: 'bg-green-600', link: '/admin/orders' },
    { label: 'Revenue This Month', value: `₹${stats.revenueMonth.toLocaleString('en-IN')}`, icon: TrendingUp, color: 'bg-purple-500', link: '/admin/orders' },
    { label: 'Total Customers', value: stats.totalCustomers, icon: Users, color: 'bg-gold-600', link: '/admin/customers' },
  ];

  return (
    <div className="flex min-h-screen bg-gray-50">
      <AdminSidebar />
      <main className="flex-1 p-6 overflow-auto">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-800">Dashboard</h1>
          <p className="text-gray-500 text-sm">
            {new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
          </p>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            {[...Array(4)].map((_, i) => <div key={i} className="h-28 bg-white rounded-2xl animate-pulse" />)}
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            {cards.map(card => (
              <Link key={card.label} to={card.link} className="bg-white rounded-2xl p-5 shadow-sm hover:shadow-md transition-shadow">
                <div className={`w-10 h-10 ${card.color} rounded-xl flex items-center justify-center mb-3`}>
                  <card.icon size={20} className="text-white" />
                </div>
                <p className="text-2xl font-bold text-gray-800">{card.value}</p>
                <p className="text-sm text-gray-500 mt-1">{card.label}</p>
              </Link>
            ))}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Recent orders */}
          <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold text-gray-800 flex items-center gap-2">
                <Clock size={16} className="text-green-600" /> Recent Orders
              </h2>
              <Link to="/admin/orders" className="text-green-700 text-sm font-medium hover:underline">View all</Link>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-100">
                    <th className="text-left py-2 pr-3 text-gray-500 font-medium">Order ID</th>
                    <th className="text-left py-2 pr-3 text-gray-500 font-medium">Customer</th>
                    <th className="text-left py-2 pr-3 text-gray-500 font-medium">Amount</th>
                    <th className="text-left py-2 text-gray-500 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.recentOrders.map(order => (
                    <tr key={order.id} className="border-b border-gray-50 hover:bg-gray-50">
                      <td className="py-3 pr-3 font-mono text-green-700 font-semibold">{order.order_id}</td>
                      <td className="py-3 pr-3 text-gray-700">{order.customer_info?.name || '—'}</td>
                      <td className="py-3 pr-3 font-semibold text-gray-800">₹{order.total}</td>
                      <td className="py-3">
                        <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${statusColors[order.status] || 'bg-gray-100 text-gray-600'}`}>
                          {order.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                  {!loading && stats.recentOrders.length === 0 && (
                    <tr><td colSpan={4} className="text-center py-8 text-gray-400">No orders yet</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Low stock */}
          <div className="bg-white rounded-2xl shadow-sm p-5">
            <h2 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <AlertTriangle size={16} className="text-orange-500" /> Low Stock Alert
            </h2>
            {stats.lowStockProducts.length === 0 ? (
              <p className="text-gray-400 text-sm text-center py-6">All products are well stocked!</p>
            ) : (
              <div className="space-y-3">
                {stats.lowStockProducts.map(p => (
                  <div key={p.id} className="flex items-center gap-3">
                    <img src={p.images[0]} alt="" className="w-10 h-10 rounded-lg object-cover flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-700 line-clamp-1">{p.name_en}</p>
                      <p className={`text-xs font-semibold ${p.stock === 0 ? 'text-red-600' : 'text-orange-500'}`}>
                        {p.stock === 0 ? 'Out of stock' : `Only ${p.stock} left`}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
