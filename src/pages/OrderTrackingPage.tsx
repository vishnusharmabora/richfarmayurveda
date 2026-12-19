import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, Package, CreditCard } from 'lucide-react';
import { api } from '../lib/api';
import { payForOrder } from '../lib/razorpay';
import { Order } from '../lib/types';
import StatusTimeline from '../components/StatusTimeline';
import Footer from '../components/Footer';

export default function OrderTrackingPage() {
  const [searchParams] = useSearchParams();
  const [orderId, setOrderId] = useState(searchParams.get('id') || '');
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [searched, setSearched] = useState(false);
  const [paying, setPaying] = useState(false);
  const [payError, setPayError] = useState('');

  useEffect(() => {
    if (searchParams.get('id')) {
      trackOrder(searchParams.get('id')!);
    }
  }, []);

  async function trackOrder(id?: string) {
    const trackId = (id || orderId).trim().toUpperCase();
    if (!trackId) return;
    setLoading(true);
    setError('');
    setSearched(true);

    try {
      const data = await api<Order>(`/orders/track/${encodeURIComponent(trackId)}`);
      setOrder(data);
    } catch {
      setOrder(null);
      setError('No order found with this Order ID. Please check and try again.');
    }
    setLoading(false);
  }

  async function handlePayNow() {
    if (!order) return;
    setPaying(true);
    setPayError('');

    await payForOrder({
      orderId: order.order_id,
      name: order.customer_info.name,
      email: order.customer_info.email,
      phone: order.customer_info.phone,
      onSuccess: () => {
        setPaying(false);
        trackOrder(order.order_id);
      },
      onError: (message) => {
        setPayError(message);
        setPaying(false);
      },
      onDismiss: () => {
        setPaying(false);
        setPayError('Payment was cancelled. You can try again.');
      },
    });
  }

  return (
    <div className="min-h-screen pt-20">
      {/* Header */}
      <div className="bg-hero-gradient py-14">
        <div className="max-w-2xl mx-auto px-4 text-center">
          <h1 className="font-display text-4xl font-bold text-white mb-2">Track Your Order</h1>
          <p className="text-green-200 mb-8">Enter your Order ID to see live status updates</p>

          <div className="flex gap-3">
            <input
              type="text"
              value={orderId}
              onChange={e => setOrderId(e.target.value.toUpperCase())}
              onKeyDown={e => e.key === 'Enter' && trackOrder()}
              placeholder="e.g. RFA-123456"
              className="flex-1 px-4 py-3.5 rounded-xl border-0 focus:ring-2 focus:ring-gold-400 text-gray-800 font-mono text-lg"
            />
            <button
              onClick={() => trackOrder()}
              disabled={loading || !orderId.trim()}
              className="flex items-center gap-2 bg-gold-600 hover:bg-gold-700 disabled:bg-gray-400 text-white font-bold px-6 py-3.5 rounded-xl transition-colors"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <><Search size={18} /> Track</>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Results */}
      <div className="max-w-2xl mx-auto px-4 py-10">
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-2xl p-6 text-center animate-fade-in">
            <Package size={40} className="text-red-300 mx-auto mb-3" />
            <p className="text-red-600 font-semibold">{error}</p>
          </div>
        )}

        {order && (
          <div className="animate-slide-up space-y-6">
            {/* Order header */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
              <div className="flex items-start justify-between gap-4 flex-wrap">
                <div>
                  <p className="text-sm text-gray-500">Order ID</p>
                  <p className="font-mono text-2xl font-bold text-green-700">{order.order_id}</p>
                </div>
                <span className={`px-4 py-1.5 rounded-full text-sm font-bold ${
                  order.status === 'Delivered' ? 'bg-green-100 text-green-700' :
                  order.status === 'Cancelled' ? 'bg-red-100 text-red-700' :
                  order.status === 'Shipped' || order.status === 'Out for Delivery' ? 'bg-blue-100 text-blue-700' :
                  order.status === 'Confirmed' ? 'bg-purple-100 text-purple-700' :
                  'bg-amber-100 text-amber-700'
                }`}>
                  {order.status}
                </span>
              </div>
              <div className="mt-4 pt-4 border-t border-gray-100 grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-gray-400">Customer</p>
                  <p className="font-medium text-gray-700">{order.customer_info.name}</p>
                </div>
                <div>
                  <p className="text-gray-400">Order Date</p>
                  <p className="font-medium text-gray-700">
                    {new Date(order.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </p>
                </div>
                <div>
                  <p className="text-gray-400">Items</p>
                  <p className="font-medium text-gray-700">{order.items.length} product(s)</p>
                </div>
                <div>
                  <p className="text-gray-400">Total</p>
                  <p className="font-bold text-green-700">₹{order.total}</p>
                </div>
              </div>

              {order.payment_status !== 'paid' && order.status !== 'Cancelled' && (
                <div className="mt-4 pt-4 border-t border-gray-100">
                  <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-center justify-between gap-3 flex-wrap">
                    <div>
                      <p className="text-sm font-semibold text-amber-800">Payment pending</p>
                      <p className="text-xs text-amber-600">Complete your payment to confirm this order.</p>
                    </div>
                    <button
                      onClick={handlePayNow}
                      disabled={paying}
                      className="flex items-center gap-2 bg-green-700 hover:bg-green-800 disabled:bg-green-300 text-white font-bold px-5 py-2.5 rounded-xl text-sm transition-colors"
                    >
                      {paying ? (
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      ) : (
                        <CreditCard size={16} />
                      )}
                      Pay Now · ₹{order.total}
                    </button>
                  </div>
                  {payError && <p className="text-red-500 text-xs mt-2 text-center">{payError}</p>}
                </div>
              )}
            </div>

            {/* Timeline */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
              <h2 className="font-semibold text-gray-800 mb-6">Order Status</h2>
              <StatusTimeline currentStatus={order.status} statusHistory={order.status_history} />
            </div>

            {/* Items */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
              <h2 className="font-semibold text-gray-800 mb-4">Items Ordered</h2>
              <div className="space-y-3">
                {order.items.map((item, i) => (
                  <div key={i} className="flex items-center gap-3">
                    {item.image && (
                      <img src={item.image} alt={item.name_en} className="w-12 h-12 rounded-lg object-cover flex-shrink-0" />
                    )}
                    <div className="flex-1">
                      <p className="font-medium text-gray-700 text-sm">{item.name_en}</p>
                      <p className="text-xs text-gray-400">Qty: {item.qty}</p>
                    </div>
                    <p className="font-semibold text-gray-700">₹{item.price * item.qty}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {!searched && (
          <div className="text-center py-12 text-gray-400">
            <Package size={48} className="mx-auto mb-4 opacity-50" />
            <p>Enter your Order ID above to track your order</p>
          </div>
        )}
      </div>

      <Footer />
    </div>
  );
}
