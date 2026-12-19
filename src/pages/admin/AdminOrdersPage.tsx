import { useEffect, useState } from 'react';
import { Search, Eye, X, ChevronDown, Save } from 'lucide-react';
import { api } from '../../lib/api';
import { Order, ORDER_STATUSES } from '../../lib/types';
import AdminSidebar from '../../components/AdminSidebar';
import StatusTimeline from '../../components/StatusTimeline';

const statusColors: Record<string, string> = {
  'Pending': 'bg-amber-100 text-amber-700',
  'Confirmed': 'bg-purple-100 text-purple-700',
  'Shipped': 'bg-blue-100 text-blue-700',
  'Out for Delivery': 'bg-indigo-100 text-indigo-700',
  'Delivered': 'bg-green-100 text-green-700',
  'Cancelled': 'bg-red-100 text-red-700',
};

const paymentStatusColors: Record<string, string> = {
  paid: 'bg-green-100 text-green-700',
  pending: 'bg-amber-100 text-amber-700',
  failed: 'bg-red-100 text-red-700',
};

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [newStatus, setNewStatus] = useState('');
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);

  async function loadOrders() {
    const data = await api<Order[]>('/orders');
    setOrders(data);
    setLoading(false);
  }

  useEffect(() => { loadOrders(); }, []);

  const filtered = orders.filter(o => {
    const matchSearch = !search ||
      o.order_id.toLowerCase().includes(search.toLowerCase()) ||
      (o.customer_info?.name || '').toLowerCase().includes(search.toLowerCase()) ||
      (o.customer_info?.phone || '').includes(search);
    const matchStatus = statusFilter === 'all' || o.status === statusFilter;
    return matchSearch && matchStatus;
  });

  async function updateStatus() {
    if (!selectedOrder || !newStatus) return;
    setSaving(true);
    const newHistory = [
      ...(selectedOrder.status_history || []),
      { status: newStatus, timestamp: new Date().toISOString(), note: note.trim() },
    ];
    await api(`/orders/${selectedOrder.id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status: newStatus, note }),
    });
    setSelectedOrder(o => o ? { ...o, status: newStatus, status_history: newHistory } : null);
    setNote('');
    setSaving(false);
    loadOrders();
  }

  function openOrder(o: Order) {
    setSelectedOrder(o);
    setNewStatus(o.status);
    setNote('');
  }

  return (
    <div className="flex min-h-screen bg-gray-50">
      <AdminSidebar />
      <main className="flex-1 p-6 overflow-auto">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-800">Orders</h1>
          <p className="text-gray-500 text-sm">{filtered.length} of {orders.length} orders</p>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-3 mb-5">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by Order ID, name or phone..."
              className="w-full pl-9 pr-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-400 text-sm bg-white" />
          </div>
          <div className="relative">
            <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}
              className="pl-3 pr-8 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-400 text-sm bg-white appearance-none">
              <option value="all">All Statuses</option>
              {ORDER_STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
            <ChevronDown size={14} className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  <th className="text-left px-4 py-3 text-gray-500 font-medium">Order ID</th>
                  <th className="text-left px-4 py-3 text-gray-500 font-medium">Customer</th>
                  <th className="text-left px-4 py-3 text-gray-500 font-medium">Phone</th>
                  <th className="text-left px-4 py-3 text-gray-500 font-medium">Amount</th>
                  <th className="text-left px-4 py-3 text-gray-500 font-medium">Payment</th>
                  <th className="text-left px-4 py-3 text-gray-500 font-medium">Status</th>
                  <th className="text-left px-4 py-3 text-gray-500 font-medium">Date</th>
                  <th className="text-left px-4 py-3 text-gray-500 font-medium"></th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  [...Array(5)].map((_, i) => (
                    <tr key={i}><td colSpan={8} className="px-4 py-3"><div className="h-4 bg-gray-100 rounded animate-pulse" /></td></tr>
                  ))
                ) : filtered.map(order => (
                  <tr key={order.id} className="border-b border-gray-50 hover:bg-gray-50">
                    <td className="px-4 py-3 font-mono text-green-700 font-semibold">{order.order_id}</td>
                    <td className="px-4 py-3 text-gray-700">{order.customer_info?.name || '—'}</td>
                    <td className="px-4 py-3 text-gray-600">{order.customer_info?.phone || '—'}</td>
                    <td className="px-4 py-3 font-semibold text-gray-800">₹{order.total}</td>
                    <td className="px-4 py-3">
                      <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${paymentStatusColors[order.payment_status] || 'bg-gray-100 text-gray-600'}`}>
                        {order.payment_status}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${statusColors[order.status] || 'bg-gray-100 text-gray-600'}`}>
                        {order.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-500 text-xs">
                      {new Date(order.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                    </td>
                    <td className="px-4 py-3">
                      <button onClick={() => openOrder(order)} className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
                        <Eye size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
                {!loading && filtered.length === 0 && (
                  <tr><td colSpan={8} className="text-center py-12 text-gray-400">No orders found</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Order detail modal */}
        {selectedOrder && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
                <h2 className="font-bold text-gray-800">Order {selectedOrder.order_id}</h2>
                <button onClick={() => setSelectedOrder(null)} className="text-gray-400 hover:text-gray-600"><X size={20} /></button>
              </div>
              <div className="p-6 space-y-6">
                {/* Customer */}
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-gray-400">Customer</p>
                    <p className="font-semibold text-gray-800">{selectedOrder.customer_info?.name}</p>
                  </div>
                  <div>
                    <p className="text-gray-400">Phone</p>
                    <p className="font-semibold text-gray-800">{selectedOrder.customer_info?.phone}</p>
                  </div>
                  {selectedOrder.customer_info?.email && (
                    <div>
                      <p className="text-gray-400">Email</p>
                      <p className="font-semibold text-gray-800">{selectedOrder.customer_info.email}</p>
                    </div>
                  )}
                  <div>
                    <p className="text-gray-400">Payment</p>
                    <p className="font-semibold text-gray-800 capitalize">
                      {selectedOrder.payment_method}{' '}
                      <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${paymentStatusColors[selectedOrder.payment_status] || 'bg-gray-100 text-gray-600'}`}>
                        {selectedOrder.payment_status}
                      </span>
                    </p>
                  </div>
                  <div className="col-span-2">
                    <p className="text-gray-400">Address</p>
                    <p className="font-semibold text-gray-800">
                      {selectedOrder.customer_info?.address}, {selectedOrder.customer_info?.city}, {selectedOrder.customer_info?.state} - {selectedOrder.customer_info?.pincode}
                    </p>
                  </div>
                </div>

                {/* Items */}
                <div>
                  <h3 className="font-semibold text-gray-800 mb-3">Items</h3>
                  <div className="space-y-2">
                    {selectedOrder.items.map((item, i) => (
                      <div key={i} className="flex items-center gap-3">
                        {item.image && <img src={item.image} alt="" className="w-10 h-10 rounded-lg object-cover" />}
                        <div className="flex-1">
                          <p className="text-sm font-medium text-gray-700">{item.name_en}</p>
                          <p className="text-xs text-gray-400">Qty: {item.qty}</p>
                        </div>
                        <p className="font-semibold text-gray-800">₹{item.price * item.qty}</p>
                      </div>
                    ))}
                  </div>
                  <div className="mt-3 pt-3 border-t border-gray-100 space-y-1 text-sm">
                    <div className="flex justify-between text-gray-600"><span>Subtotal</span><span>₹{selectedOrder.subtotal}</span></div>
                    {selectedOrder.discount > 0 && (
                      <div className="flex justify-between text-green-600"><span>Discount {selectedOrder.coupon_code && `(${selectedOrder.coupon_code})`}</span><span>-₹{selectedOrder.discount}</span></div>
                    )}
                    <div className="flex justify-between font-bold text-gray-800"><span>Total</span><span>₹{selectedOrder.total}</span></div>
                  </div>
                </div>

                {/* Status update */}
                <div>
                  <h3 className="font-semibold text-gray-800 mb-3">Update Status</h3>
                  <div className="space-y-3">
                    <div className="relative">
                      <select value={newStatus} onChange={e => setNewStatus(e.target.value)}
                        className="w-full px-3 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-400 text-sm bg-white appearance-none">
                        {ORDER_STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                      </select>
                      <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                    </div>
                    <input value={note} onChange={e => setNote(e.target.value)} placeholder="Add a note (e.g. tracking number, courier name)..."
                      className="w-full px-3 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-400 text-sm" />
                    <button onClick={updateStatus} disabled={saving || newStatus === selectedOrder.status}
                      className="flex items-center gap-2 bg-green-700 hover:bg-green-800 disabled:bg-gray-200 disabled:text-gray-400 text-white font-semibold px-4 py-2.5 rounded-xl text-sm transition-colors">
                      {saving ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <Save size={16} />}
                      Update Status
                    </button>
                  </div>
                </div>

                {/* Timeline */}
                <div>
                  <h3 className="font-semibold text-gray-800 mb-3">Status History</h3>
                  <StatusTimeline currentStatus={selectedOrder.status} statusHistory={selectedOrder.status_history} />
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
