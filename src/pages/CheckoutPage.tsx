import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { ShieldCheck, CreditCard, MapPin, User, Phone, Mail, ChevronDown } from 'lucide-react';
import { api, ApiError } from '../lib/api';
import { payForOrder } from '../lib/razorpay';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { Coupon, Order, Setting } from '../lib/types';
import Footer from '../components/Footer';
import SmartImage from '../components/SmartImage';
import { BotanicalPanel } from '../components/brand/Botanical';

const STATES = [
  'Andhra Pradesh','Arunachal Pradesh','Assam','Bihar','Chhattisgarh','Goa','Gujarat',
  'Haryana','Himachal Pradesh','Jharkhand','Karnataka','Kerala','Madhya Pradesh',
  'Maharashtra','Manipur','Meghalaya','Mizoram','Nagaland','Odisha','Punjab','Rajasthan',
  'Sikkim','Tamil Nadu','Telangana','Tripura','Uttar Pradesh','Uttarakhand','West Bengal',
  'Delhi','Jammu & Kashmir','Ladakh',
];

export default function CheckoutPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { items, subtotal, clearCart } = useCart();
  const { user, profile, loading: authLoading } = useAuth();
  const coupon = (location.state as { coupon?: Coupon })?.coupon ?? null;

  const [form, setForm] = useState({
    name: profile?.name || '',
    phone: profile?.phone || '',
    email: profile?.email || '',
    address: profile?.address || '',
    pincode: profile?.pincode || '',
    city: profile?.city || '',
    state: profile?.state || '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [freeDeliveryMin, setFreeDeliveryMin] = useState(499);

  useEffect(() => {
    if (profile) {
      setForm({
        name: profile.name || '',
        phone: profile.phone || '',
        email: profile.email || '',
        address: profile.address || '',
        pincode: profile.pincode || '',
        city: profile.city || '',
        state: profile.state || '',
      });
    }
  }, [profile]);

  useEffect(() => {
    api<Setting[]>('/settings')
      .then((rows) => {
        const value = Number(rows.find((row) => row.key === 'free_delivery_min')?.value);
        if (Number.isFinite(value) && value >= 0) setFreeDeliveryMin(value);
      })
      .catch(() => undefined);
  }, []);

  useEffect(() => {
    if (items.length === 0) {
      navigate('/cart', { replace: true });
      return;
    }
    if (!authLoading && !user) {
      navigate('/login', {
        replace: true,
        state: { from: '/checkout', coupon, message: 'Please sign in or create an account to continue with checkout.' },
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items.length, authLoading, user, navigate]);

  const discount = coupon
    ? coupon.type === 'percentage' ? Math.round((subtotal * coupon.value) / 100) : coupon.value
    : 0;
  const deliveryFee = subtotal - discount >= freeDeliveryMin ? 0 : 50;
  const total = subtotal - discount + deliveryFee;

  function update(field: string, value: string) {
    setForm(f => ({ ...f, [field]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (items.length === 0) return;
    setError('');

    if (!form.name || !form.phone || !form.address || !form.pincode || !form.city || !form.state) {
      setError('Please fill all required fields');
      return;
    }
    if (!/^\d{10}$/.test(form.phone)) {
      setError('Please enter a valid 10-digit phone number');
      return;
    }

    setLoading(true);
    let order: Order;
    try {
      order = await api<Order>('/orders', {
        method: 'POST',
        body: JSON.stringify({
          items: items.map(({ product, qty }) => ({ product_id: product.id, qty })),
          coupon_code: coupon?.code || null,
          customer_info: form,
        }),
      });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to place order. Please try again.');
      setLoading(false);
      return;
    }

    await payForOrder({
      orderId: order.order_id,
      name: form.name,
      email: form.email,
      phone: form.phone,
      onSuccess: async () => {
        clearCart();
        navigate(`/order-confirmation/${order.order_id}`, {
          state: { orderId: order.order_id, total: order.total, items: items.length, customerName: form.name }
        });
      },
      onError: (message) => {
        setError(message);
        setLoading(false);
      },
      onDismiss: () => {
        setLoading(false);
        setError('Payment was cancelled. You can try again.');
      },
    });
  }

  if (items.length === 0 || authLoading || !user) {
    return (
      <div className="min-h-[70vh] py-16 flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-green-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <p className="eyebrow">Almost there</p>
        <h1 className="mt-3 mb-10 font-display text-5xl font-light text-green-950">Checkout</h1>

        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left: Shipping details */}
            <div className="lg:col-span-2 space-y-6">
              {/* Shipping */}
              <div className="bg-white rounded-2xl p-6 shadow-sm">
                <h2 className="font-semibold text-gray-800 mb-5 flex items-center gap-2">
                  <MapPin size={18} className="text-green-600" /> Delivery Address
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Full Name <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <User size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                      <input
                        value={form.name}
                        onChange={e => update('name', e.target.value)}
                        placeholder="Enter your full name"
                        className="w-full pl-9 pr-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-400"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Phone <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <Phone size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                      <input
                        value={form.phone}
                        onChange={e => update('phone', e.target.value.replace(/\D/g, '').slice(0, 10))}
                        placeholder="10-digit mobile number"
                        className="w-full pl-9 pr-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-400"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Email <span className="text-gray-400 text-xs">(optional)</span>
                    </label>
                    <div className="relative">
                      <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                      <input
                        type="email"
                        value={form.email}
                        onChange={e => update('email', e.target.value)}
                        placeholder="email@example.com"
                        className="w-full pl-9 pr-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-400"
                      />
                    </div>
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Address <span className="text-red-500">*</span>
                    </label>
                    <textarea
                      value={form.address}
                      onChange={e => update('address', e.target.value)}
                      placeholder="House No., Street, Area"
                      rows={2}
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-400 resize-none"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Pincode <span className="text-red-500">*</span>
                    </label>
                    <input
                      value={form.pincode}
                      onChange={e => update('pincode', e.target.value.replace(/\D/g, '').slice(0, 6))}
                      placeholder="6-digit pincode"
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-400"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      City <span className="text-red-500">*</span>
                    </label>
                    <input
                      value={form.city}
                      onChange={e => update('city', e.target.value)}
                      placeholder="City"
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-400"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      State <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <select
                        value={form.state}
                        onChange={e => update('state', e.target.value)}
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-400 appearance-none bg-white"
                      >
                        <option value="">Select State</option>
                        {STATES.map(s => <option key={s} value={s}>{s}</option>)}
                      </select>
                      <ChevronDown size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                    </div>
                  </div>
                </div>
              </div>

              {/* Payment */}
              <div className="bg-white rounded-2xl p-6 shadow-sm">
                <h2 className="font-semibold text-gray-800 mb-5 flex items-center gap-2">
                  <CreditCard size={18} className="text-green-600" /> Payment Method
                </h2>
                <div className="flex items-start gap-3 p-4 border-2 border-green-600 bg-green-50 rounded-xl">
                  <ShieldCheck size={18} className="text-green-700 mt-0.5" />
                  <div>
                    <span className="font-semibold text-gray-800">Secure Payment via Razorpay</span>
                    <p className="text-xs text-gray-500 mt-1">Cards, UPI, NetBanking &amp; wallets — you'll be asked to complete payment before your order is placed.</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Right: Summary */}
            <div>
              <div className="bg-white rounded-2xl p-5 shadow-sm sticky top-24">
                <h3 className="font-semibold text-gray-800 mb-4">Order Summary</h3>
                <div className="space-y-3 max-h-48 overflow-y-auto mb-4">
                  {items.map(({ product, qty }) => (
                    <div key={product.id} className="flex gap-3 items-center">
                      <div className="h-14 w-12 flex-shrink-0 overflow-hidden rounded-t-full rounded-b-lg bg-ivory-200">
                        <SmartImage src={product.images[0]} alt="" className="h-full w-full object-cover" fallback={<BotanicalPanel tone="#33512E" />} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-700 line-clamp-1">{product.name_en}</p>
                        <p className="text-xs text-gray-400">Qty: {qty}</p>
                      </div>
                      <p className="text-sm font-semibold text-gray-800">₹{product.price * qty}</p>
                    </div>
                  ))}
                </div>

                <div className="border-t border-gray-100 pt-4 space-y-2 text-sm">
                  <div className="flex justify-between text-gray-600">
                    <span>Subtotal</span><span>₹{subtotal}</span>
                  </div>
                  {discount > 0 && (
                    <div className="flex justify-between text-green-600">
                      <span>Discount</span><span>-₹{discount}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-gray-600">
                    <span>Delivery</span>
                    <span className={deliveryFee === 0 ? 'text-green-600' : ''}>{deliveryFee === 0 ? 'FREE' : `₹${deliveryFee}`}</span>
                  </div>
                  <div className="flex justify-between font-bold text-base text-gray-800 border-t border-gray-100 pt-2">
                    <span>Total</span><span className="text-green-700">₹{total}</span>
                  </div>
                </div>

                {error && <p className="text-red-500 text-sm mt-3 bg-red-50 px-3 py-2 rounded-lg">{error}</p>}

                <button
                  type="submit"
                  disabled={loading}
                  className="mt-5 w-full bg-green-700 hover:bg-green-800 disabled:bg-green-300 text-white font-bold py-4 rounded-xl transition-colors flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      Processing...
                    </>
                  ) : (
                    `Pay ₹${total} Securely`
                  )}
                </button>
              </div>
            </div>
          </div>
        </form>
      </div>
      <Footer />
    </div>
  );
}
