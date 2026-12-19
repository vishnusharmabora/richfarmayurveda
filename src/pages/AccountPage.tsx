import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Package, LogOut, User, MapPin, CreditCard, Ban } from 'lucide-react';
import { api } from '../lib/api';
import { payForOrder } from '../lib/razorpay';
import { useAuth } from '../context/AuthContext';
import { Order } from '../lib/types';
import Footer from '../components/Footer';

const statusColors: Record<string, string> = {
  'Pending': 'bg-amber-100 text-amber-700',
  'Confirmed': 'bg-purple-100 text-purple-700',
  'Shipped': 'bg-blue-100 text-blue-700',
  'Out for Delivery': 'bg-indigo-100 text-indigo-700',
  'Delivered': 'bg-green-100 text-green-700',
  'Cancelled': 'bg-red-100 text-red-700',
};

export default function AccountPage() {
  const { user, profile, signOut } = useAuth();
  const navigate = useNavigate();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [payingId, setPayingId] = useState<string | null>(null);
  const [payError, setPayError] = useState('');
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  function loadOrders() {
    if (!user) return;
    api<Order[]>('/orders/mine')
      .then((data) => {
        setOrders(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }

  useEffect(() => {
    if (!user) { navigate('/login'); return; }
    loadOrders();
  }, [user]);

  async function handleSignOut() {
    await signOut();
    navigate('/');
  }

  async function handlePayNow(order: Order) {
    setPayingId(order.id);
    setPayError('');

    await payForOrder({
      orderId: order.order_id,
      name: order.customer_info.name,
      email: order.customer_info.email,
      phone: order.customer_info.phone,
      onSuccess: () => {
        setPayingId(null);
        loadOrders();
      },
      onError: (message) => {
        setPayError(message);
        setPayingId(null);
      },
      onDismiss: () => {
        setPayingId(null);
        setPayError('Payment was cancelled. You can try again.');
      },
    });
  }

  async function handleCancelOrder(order: Order) {
    if (!confirm(`Cancel order ${order.order_id}? This cannot be undone.`)) return;
    setCancellingId(order.id);
    setPayError('');

    try {
      await api(`/orders/${order.order_id}/cancel`, { method: 'POST' });
    } catch {
      setPayError('Could not cancel this order. Please try again.');
      setCancellingId(null);
      return;
    }

    setCancellingId(null);
    loadOrders();
  }

  return (
    <div className="min-h-screen pt-20 bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-start justify-between mb-8">
          <div>
            <h1 className="font-display text-3xl font-bold text-gray-800">My Account</h1>
            <p className="text-gray-500">Welcome back, {profile?.name || user?.email}</p>
          </div>
          <button onClick={handleSignOut} className="flex items-center gap-2 text-red-500 hover:text-red-700 text-sm font-medium">
            <LogOut size={16} /> Sign Out
          </button>
        </div>

        {/* Profile card */}
        {profile && (
          <div className="bg-white rounded-2xl p-6 shadow-sm mb-6">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-full bg-green-700 flex items-center justify-center text-white text-xl font-bold flex-shrink-0">
                {profile.name?.charAt(0)?.toUpperCase() || 'U'}
              </div>
              <div className="flex-1">
                <h2 className="font-semibold text-gray-800 text-lg">{profile.name}</h2>
                <p className="text-gray-500 text-sm">{profile.email}</p>
                <p className="text-gray-500 text-sm">{profile.phone}</p>
              </div>
              {profile.city && (
                <div className="hidden sm:flex items-center gap-1 text-gray-400 text-sm">
                  <MapPin size={14} />
                  {profile.city}, {profile.state}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Orders */}
        <div>
          <h2 className="font-semibold text-gray-800 text-lg mb-4 flex items-center gap-2">
            <Package size={18} className="text-green-600" /> My Orders
          </h2>

          {payError && (
            <div className="bg-red-50 border border-red-200 text-red-600 text-sm px-4 py-3 rounded-xl mb-3">
              {payError}
            </div>
          )}

          {loading ? (
            <div className="space-y-3">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="bg-white rounded-2xl p-5 animate-pulse h-24" />
              ))}
            </div>
          ) : orders.length === 0 ? (
            <div className="text-center py-16 bg-white rounded-2xl">
              <Package size={48} className="text-gray-200 mx-auto mb-4" />
              <p className="text-gray-500 font-medium mb-2">No orders yet</p>
              <Link to="/products" className="text-green-700 font-semibold text-sm hover:underline">
                Start shopping →
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {orders.map(order => (
                <div key={order.id} className="bg-white rounded-2xl p-5 shadow-sm hover:shadow-md transition-shadow">
                  <div className="flex items-start justify-between gap-3 flex-wrap">
                    <div>
                      <div className="flex items-center gap-3 mb-1">
                        <span className="font-mono font-bold text-green-700">{order.order_id}</span>
                        <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${statusColors[order.status] || 'bg-gray-100 text-gray-600'}`}>
                          {order.status}
                        </span>
                      </div>
                      <p className="text-sm text-gray-400">
                        {new Date(order.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                        {' · '}{order.items.length} item(s)
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-gray-800 text-lg">₹{order.total}</p>
                      <Link to={`/track?id=${order.order_id}`} className="text-green-700 hover:underline text-sm font-medium">
                        Track →
                      </Link>
                    </div>
                  </div>
                  <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
                    {order.items.slice(0, 4).map((item, i) => (
                      <div key={i} className="flex-shrink-0">
                        {item.image ? (
                          <img src={item.image} alt={item.name_en} className="w-10 h-10 rounded-lg object-cover" />
                        ) : (
                          <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                            <User size={16} className="text-green-600" />
                          </div>
                        )}
                      </div>
                    ))}
                    {order.items.length > 4 && (
                      <div className="flex-shrink-0 w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center text-xs font-medium text-gray-500">
                        +{order.items.length - 4}
                      </div>
                    )}
                  </div>
                  {order.payment_status !== 'paid' && order.status === 'Pending' && (
                    <div className="mt-3 flex gap-2">
                      <button
                        onClick={() => handlePayNow(order)}
                        disabled={payingId === order.id || cancellingId === order.id}
                        className="flex-1 flex items-center justify-center gap-2 bg-green-700 hover:bg-green-800 disabled:bg-green-300 text-white font-bold py-2.5 rounded-xl text-sm transition-colors"
                      >
                        {payingId === order.id ? (
                          <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        ) : (
                          <CreditCard size={16} />
                        )}
                        Pay Now · ₹{order.total}
                      </button>
                      <button
                        onClick={() => handleCancelOrder(order)}
                        disabled={payingId === order.id || cancellingId === order.id}
                        className="flex items-center justify-center gap-2 border-2 border-red-200 text-red-600 hover:bg-red-50 disabled:opacity-50 font-semibold px-4 py-2.5 rounded-xl text-sm transition-colors"
                      >
                        {cancellingId === order.id ? (
                          <div className="w-4 h-4 border-2 border-red-400 border-t-transparent rounded-full animate-spin" />
                        ) : (
                          <Ban size={16} />
                        )}
                        Cancel
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
      <Footer />
    </div>
  );
}
