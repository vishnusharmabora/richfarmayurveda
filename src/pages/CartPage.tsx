import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Minus, Trash2, Tag, ArrowRight, ShoppingBag } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { api, ApiError } from '../lib/api';
import { Coupon } from '../lib/types';
import Footer from '../components/Footer';
import SmartImage from '../components/SmartImage';
import { BotanicalPanel } from '../components/brand/Botanical';

export default function CartPage() {
  const { items, updateQty, removeFromCart, subtotal } = useCart();
  const [couponCode, setCouponCode] = useState('');
  const [coupon, setCoupon] = useState<Coupon | null>(null);
  const [couponError, setCouponError] = useState('');
  const [couponLoading, setCouponLoading] = useState(false);

  const discount = coupon
    ? coupon.type === 'percentage'
      ? Math.round((subtotal * coupon.value) / 100)
      : coupon.value
    : 0;
  const total = Math.max(0, subtotal - discount);

  async function applyCoupon() {
    if (!couponCode.trim()) return;
    setCouponLoading(true);
    setCouponError('');
    try {
      const data = await api<Coupon>('/coupons/validate', {
        method: 'POST',
        body: JSON.stringify({ code: couponCode.trim(), subtotal }),
      });
      setCoupon(data);
    } catch (error) {
      setCoupon(null);
      setCouponError(error instanceof ApiError ? error.message : 'Invalid or expired coupon code');
    }
    setCouponLoading(false);
  }

  function removeCoupon() {
    setCoupon(null);
    setCouponCode('');
    setCouponError('');
  }

  if (items.length === 0) {
    return (
      <div className="flex min-h-[70vh] flex-col items-center justify-center px-5 py-20 text-center">
        <span className="flex h-20 w-20 items-center justify-center rounded-full bg-green-50 text-green-700">
          <ShoppingBag size={32} strokeWidth={1.3} />
        </span>
        <h1 className="mt-8 font-display text-4xl font-light text-green-950 md:text-5xl">
          Your bag is <em className="text-gold-600">empty</em>
        </h1>
        <p className="mt-3 max-w-sm text-ink-muted">Discover authentic Ayurvedic remedies and begin your wellness ritual.</p>
        <Link to="/products" className="btn-primary mt-10">
          Browse the apothecary <ArrowRight size={18} />
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <p className="eyebrow">Your selection</p>
        <h1 className="mt-3 mb-10 font-display text-5xl font-light text-green-950">Your bag</h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Cart items */}
          <div className="lg:col-span-2 space-y-4">
            {items.map(({ product, qty }) => (
              <div key={product.id} className="bg-white rounded-2xl p-4 shadow-sm flex gap-4 animate-fade-in">
                <Link to={`/products/${product.id}`} className="flex-shrink-0">
                  <div className="h-28 w-24 overflow-hidden rounded-t-full rounded-b-xl bg-ivory-200">
                    <SmartImage
                      src={product.images[0]}
                      alt={product.name_en}
                      className="h-full w-full object-cover"
                      fallback={<BotanicalPanel tone="#33512E" />}
                    />
                  </div>
                </Link>
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between gap-2">
                    <div>
                      <Link to={`/products/${product.id}`} className="font-display text-lg text-green-950 hover:text-green-700 transition-colors line-clamp-1">
                        {product.name_en}
                      </Link>
                      <p className="font-deva text-sm text-ink-muted">{product.name_hi}</p>
                    </div>
                    <button onClick={() => removeFromCart(product.id)} className="text-gray-300 hover:text-red-500 transition-colors flex-shrink-0">
                      <Trash2 size={18} />
                    </button>
                  </div>
                  <div className="flex items-center justify-between mt-3">
                    <div className="flex items-center border border-gray-200 rounded-lg overflow-hidden">
                      <button onClick={() => updateQty(product.id, qty - 1)} className="w-8 h-8 flex items-center justify-center text-gray-600 hover:bg-gray-50">
                        <Minus size={14} />
                      </button>
                      <span className="w-10 text-center font-semibold text-sm">{qty}</span>
                      <button onClick={() => updateQty(product.id, qty + 1)} className="w-8 h-8 flex items-center justify-center text-gray-600 hover:bg-gray-50">
                        <Plus size={14} />
                      </button>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-green-700">₹{product.price * qty}</p>
                      {product.mrp > product.price && (
                        <p className="text-xs text-gray-400 line-through">₹{product.mrp * qty}</p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Order summary */}
          <div className="space-y-4">
            {/* Coupon */}
            <div className="bg-white rounded-2xl p-5 shadow-sm">
              <h3 className="font-semibold text-gray-800 mb-3 flex items-center gap-2">
                <Tag size={16} className="text-green-600" /> Coupon Code
              </h3>
              {coupon ? (
                <div className="flex items-center justify-between bg-green-50 border border-green-200 rounded-xl px-4 py-3">
                  <div>
                    <p className="font-bold text-green-700 font-mono">{coupon.code}</p>
                    <p className="text-xs text-green-600">
                      {coupon.type === 'percentage' ? `${coupon.value}% off` : `₹${coupon.value} off`} applied!
                    </p>
                  </div>
                  <button onClick={removeCoupon} className="text-red-400 hover:text-red-600">
                    <Trash2 size={16} />
                  </button>
                </div>
              ) : (
                <>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={couponCode}
                      onChange={e => setCouponCode(e.target.value.toUpperCase())}
                      onKeyDown={e => e.key === 'Enter' && applyCoupon()}
                      placeholder="Enter code"
                      className="flex-1 border border-gray-200 rounded-xl px-3 py-2 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-green-400"
                    />
                    <button
                      onClick={applyCoupon}
                      disabled={couponLoading || !couponCode.trim()}
                      className="bg-green-700 hover:bg-green-800 disabled:bg-gray-200 text-white font-semibold px-4 py-2 rounded-xl text-sm transition-colors"
                    >
                      Apply
                    </button>
                  </div>
                  {couponError && <p className="text-red-500 text-xs mt-2">{couponError}</p>}
                </>
              )}
            </div>

            {/* Summary */}
            <div className="bg-white rounded-2xl p-5 shadow-sm">
              <h3 className="font-semibold text-gray-800 mb-4">Order Summary</h3>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between text-gray-600">
                  <span>Subtotal ({items.reduce((s, i) => s + i.qty, 0)} items)</span>
                  <span className="font-medium">₹{subtotal}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-green-600">
                    <span>Coupon discount</span>
                    <span className="font-medium">-₹{discount}</span>
                  </div>
                )}
                <div className="flex justify-between text-gray-600">
                  <span>Delivery</span>
                  <span className={total >= 499 ? 'text-green-600 font-medium' : 'font-medium'}>
                    {total >= 499 ? 'FREE' : '₹50'}
                  </span>
                </div>
                {total < 499 && (
                  <p className="text-xs text-gold-600 bg-gold-50 px-3 py-2 rounded-lg">
                    Add ₹{499 - total} more for free delivery!
                  </p>
                )}
                <div className="border-t border-gray-100 pt-3 flex justify-between font-bold text-base text-gray-800">
                  <span>Total</span>
                  <span className="text-green-700">₹{total + (total < 499 ? 50 : 0)}</span>
                </div>
              </div>

              <Link
                to="/checkout"
                state={{ coupon }}
                className="mt-5 w-full flex items-center justify-center gap-2 bg-green-700 hover:bg-green-800 text-white font-bold py-4 rounded-xl transition-all hover:shadow-md"
              >
                Proceed to Checkout <ArrowRight size={18} />
              </Link>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}
