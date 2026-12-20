import { useEffect, useState } from 'react';
import { Search, Save, ShoppingBag, ChevronRight, Phone, Mail, MapPin, User } from 'lucide-react';
import { api } from '../../lib/api';
import { Order, ORDER_STATUSES } from '../../lib/types';
import AdminLayout from '../../components/admin/AdminLayout';
import { EmptyState, Field, Modal, SkeletonRows, Spinner, StatusBadge } from '../../components/admin/ui';
import StatusTimeline from '../../components/StatusTimeline';
import SmartImage from '../../components/SmartImage';
import { BotanicalPanel } from '../../components/brand/Botanical';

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
    try {
      const data = await api<Order[]>('/orders');
      setOrders(data);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { loadOrders(); }, []);

  const term = search.trim().toLowerCase();
  const filtered = orders.filter(o => {
    const matchSearch = !term ||
      o.order_id.toLowerCase().includes(term) ||
      (o.customer_info?.name || '').toLowerCase().includes(term) ||
      (o.customer_info?.phone || '').includes(term);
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
    try {
      await api(`/orders/${selectedOrder.id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status: newStatus, note }),
      });
      setSelectedOrder(o => o ? { ...o, status: newStatus, status_history: newHistory } : null);
      setNote('');
      loadOrders();
    } finally {
      setSaving(false);
    }
  }

  function openOrder(o: Order) {
    setSelectedOrder(o);
    setNewStatus(o.status);
    setNote('');
  }

  const statusTabs = ['all', ...ORDER_STATUSES];
  const countFor = (s: string) => (s === 'all' ? orders.length : orders.filter(o => o.status === s).length);
  const pendingCount = orders.filter(o => o.status === 'Pending' || o.status === 'Confirmed').length;

  return (
    <AdminLayout
      title="Orders"
      subtitle={pendingCount > 0 ? `${pendingCount} waiting to be shipped` : `${orders.length} orders in total`}
    >
      {/* Toolbar */}
      <div className="mb-5 flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
        <div className="flex gap-1 overflow-x-auto rounded-full bg-ivory-200/70 p-1 scrollbar-hide">
          {statusTabs.map(s => (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              className={`flex flex-shrink-0 items-center gap-2 rounded-full px-4 py-2 text-[13px] font-medium transition-all ${
                statusFilter === s ? 'bg-ivory-50 text-green-950 shadow-sm' : 'text-ink-muted hover:text-ink'
              }`}
            >
              {s === 'all' ? 'All' : s}
              <span className="text-[11px] tabular-nums text-ink-muted">{countFor(s)}</span>
            </button>
          ))}
        </div>
        <div className="relative xl:w-80">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-muted" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Order ID, name or phone" className="admin-input !rounded-full pl-10" />
        </div>
      </div>

      <div className="admin-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Order</th>
                <th>Customer</th>
                <th>Amount</th>
                <th>Payment</th>
                <th>Status</th>
                <th>Date</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <SkeletonRows cols={7} />
              ) : (
                filtered.map(order => (
                  <tr key={order.id} onClick={() => openOrder(order)} className="cursor-pointer">
                    <td className="font-mono text-[13px] font-semibold text-green-800">{order.order_id}</td>
                    <td>
                      <p className="font-medium text-ink">{order.customer_info?.name || '—'}</p>
                      <p className="text-xs text-ink-muted">{order.customer_info?.phone || ''}</p>
                    </td>
                    <td className="font-semibold text-ink">₹{order.total.toLocaleString('en-IN')}</td>
                    <td><StatusBadge status={order.payment_status} /></td>
                    <td><StatusBadge status={order.status} /></td>
                    <td className="whitespace-nowrap text-xs">
                      {new Date(order.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </td>
                    <td className="text-right">
                      <ChevronRight size={16} className="ml-auto text-ink-muted" />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
          {!loading && filtered.length === 0 && (
            <EmptyState
              icon={<ShoppingBag size={22} strokeWidth={1.5} />}
              title={orders.length === 0 ? 'No orders yet' : 'Nothing matches'}
              text={orders.length === 0 ? 'Paid orders will appear here.' : 'Try another search or status.'}
            />
          )}
        </div>
      </div>

      {selectedOrder && (
        <Modal
          open
          size="lg"
          title={`Order ${selectedOrder.order_id}`}
          subtitle={new Date(selectedOrder.created_at).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}
          onClose={() => setSelectedOrder(null)}
        >
          <div className="grid gap-8 md:grid-cols-[1.2fr_1fr]">
            {/* Left: items & totals */}
            <div>
              <div className="mb-4 flex flex-wrap items-center gap-2">
                <StatusBadge status={selectedOrder.status} />
                <StatusBadge status={selectedOrder.payment_status} />
                <span className="text-[12px] capitalize text-ink-muted">via {selectedOrder.payment_method}</span>
              </div>

              <p className="admin-label">Items</p>
              <ul className="divide-y divide-ink/[0.06] rounded-2xl bg-white px-4 shadow-sm">
                {selectedOrder.items.map((item, i) => (
                  <li key={i} className="flex items-center gap-3 py-3">
                    <span className="h-12 w-10 flex-shrink-0 overflow-hidden rounded-t-full rounded-b-md bg-ivory-200">
                      <SmartImage src={item.image} alt="" className="h-full w-full object-cover" fallback={<BotanicalPanel tone="#33512E" />} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-ink">{item.name_en}</p>
                      <p className="text-xs text-ink-muted">₹{item.price} × {item.qty}</p>
                    </div>
                    <p className="font-semibold text-ink">₹{(item.price * item.qty).toLocaleString('en-IN')}</p>
                  </li>
                ))}
              </ul>

              <dl className="mt-4 space-y-2 px-1 text-sm">
                <div className="flex justify-between text-ink-soft"><dt>Subtotal</dt><dd>₹{selectedOrder.subtotal.toLocaleString('en-IN')}</dd></div>
                {selectedOrder.discount > 0 && (
                  <div className="flex justify-between text-green-700">
                    <dt>Discount {selectedOrder.coupon_code && <span className="font-mono text-xs">({selectedOrder.coupon_code})</span>}</dt>
                    <dd>−₹{selectedOrder.discount.toLocaleString('en-IN')}</dd>
                  </div>
                )}
                <div className="flex justify-between border-t border-ink/10 pt-3 font-display text-xl text-green-950">
                  <dt>Total</dt><dd>₹{selectedOrder.total.toLocaleString('en-IN')}</dd>
                </div>
              </dl>

              {selectedOrder.razorpay_payment_id && (
                <p className="mt-4 rounded-xl bg-ivory-200/60 px-3 py-2 font-mono text-[11px] text-ink-muted">
                  Razorpay payment: {selectedOrder.razorpay_payment_id}
                </p>
              )}
            </div>

            {/* Right: customer, status */}
            <div className="space-y-7">
              <div>
                <p className="admin-label">Customer</p>
                <ul className="space-y-2.5 text-sm text-ink-soft">
                  <li className="flex gap-3"><User size={16} className="mt-0.5 flex-shrink-0 text-gold-600" /><span className="font-medium text-ink">{selectedOrder.customer_info?.name}</span></li>
                  <li className="flex gap-3"><Phone size={16} className="mt-0.5 flex-shrink-0 text-gold-600" /><a href={`tel:${selectedOrder.customer_info?.phone}`} className="hover:text-green-800">{selectedOrder.customer_info?.phone}</a></li>
                  {selectedOrder.customer_info?.email && (
                    <li className="flex gap-3"><Mail size={16} className="mt-0.5 flex-shrink-0 text-gold-600" /><a href={`mailto:${selectedOrder.customer_info.email}`} className="break-all hover:text-green-800">{selectedOrder.customer_info.email}</a></li>
                  )}
                  <li className="flex gap-3">
                    <MapPin size={16} className="mt-0.5 flex-shrink-0 text-gold-600" />
                    <span>
                      {selectedOrder.customer_info?.address}, {selectedOrder.customer_info?.city}, {selectedOrder.customer_info?.state} – {selectedOrder.customer_info?.pincode}
                    </span>
                  </li>
                </ul>
              </div>

              <div className="rounded-2xl bg-ivory-200/60 p-5">
                <p className="admin-label">Update status</p>
                <div className="flex flex-wrap gap-1.5">
                  {ORDER_STATUSES.map(s => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setNewStatus(s)}
                      className={`rounded-full px-3 py-1.5 text-[12px] font-medium transition-all ${
                        newStatus === s ? 'bg-green-900 text-ivory-50' : 'bg-white text-ink-soft shadow-sm hover:text-ink'
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
                <Field label="Note for the customer" className="mt-4">
                  <input value={note} onChange={e => setNote(e.target.value)} placeholder="e.g. Courier: Delhivery, AWB 1234…" className="admin-input" />
                </Field>
                <button onClick={updateStatus} disabled={saving || newStatus === selectedOrder.status} className="admin-btn-primary mt-4 w-full">
                  {saving ? <Spinner /> : <Save size={16} />} Save status
                </button>
              </div>

              <div>
                <p className="admin-label">History</p>
                <StatusTimeline currentStatus={selectedOrder.status} statusHistory={selectedOrder.status_history} />
              </div>
            </div>
          </div>
        </Modal>
      )}
    </AdminLayout>
  );
}
