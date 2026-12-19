import { useParams, useLocation, useNavigate, Link } from 'react-router-dom';
import { Package, Copy, ArrowRight, CheckCircle } from 'lucide-react';
import { useState, useEffect, useMemo } from 'react';

const CONFETTI_COLORS = ['#4CAF50', '#8BC34A', '#FFEB3B', '#F9A825', '#2E7D32', '#FFF176'];
const REDIRECT_SECONDS = 5;

function useConfetti(count = 16) {
  return useMemo(() =>
    Array.from({ length: count }, (_, i) => {
      const angle = (360 / count) * i + (Math.random() * 20 - 10);
      const distance = 90 + Math.random() * 70;
      const rad = (angle * Math.PI) / 180;
      return {
        id: i,
        tx: Math.cos(rad) * distance,
        ty: Math.sin(rad) * distance,
        rotate: Math.random() * 360,
        color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
        delay: Math.random() * 0.2,
      };
    }), [count]);
}

export default function OrderConfirmationPage() {
  const { orderId } = useParams<{ orderId: string }>();
  const location = useLocation();
  const navigate = useNavigate();
  const state = location.state as { total?: number; items?: number; customerName?: string } | null;
  const [copied, setCopied] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(REDIRECT_SECONDS);
  const confetti = useConfetti();

  function copyOrderId() {
    if (orderId) navigator.clipboard.writeText(orderId);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  useEffect(() => {
    if (!orderId) return;
    if (secondsLeft <= 0) {
      navigate(`/track?id=${orderId}`, { replace: true });
      return;
    }
    const t = setTimeout(() => setSecondsLeft(s => s - 1), 1000);
    return () => clearTimeout(t);
  }, [secondsLeft, orderId, navigate]);

  return (
    <div className="min-h-screen pt-24 flex items-center justify-center px-4 bg-gradient-to-b from-green-50 to-white">
      <div className="max-w-lg w-full text-center animate-slide-up">
        {/* Animated success checkmark */}
        <div className="relative inline-flex items-center justify-center mb-6 w-32 h-32">
          <div className="absolute inset-0 rounded-full bg-green-200 pulse-ring" />
          <div className="absolute inset-0 rounded-full bg-green-200 pulse-ring" style={{ animationDelay: '0.4s' }} />
          <div className="absolute w-24 h-24 bg-green-100 rounded-full" />

          {confetti.map(c => (
            <span
              key={c.id}
              className="confetti-piece absolute w-2 h-2 rounded-sm left-1/2 top-1/2"
              style={{
                backgroundColor: c.color,
                animationDelay: `${c.delay}s`,
                ['--tx' as string]: `${c.tx}px`,
                ['--ty' as string]: `${c.ty}px`,
                ['--rot' as string]: `${c.rotate}deg`,
              }}
            />
          ))}

          <svg viewBox="0 0 52 52" className="w-16 h-16 relative z-10">
            <circle
              className="checkmark-circle"
              cx="26" cy="26" r="24"
              fill="none"
              stroke="#2E7D32"
              strokeWidth="3"
            />
            <path
              className="checkmark-check"
              fill="none"
              stroke="#2E7D32"
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M14.5 27.5l7 7 16-16"
            />
          </svg>
        </div>

        <h1 className="font-display text-4xl font-bold text-gray-800 mb-2">Payment Successful!</h1>
        {state?.customerName && (
          <p className="text-gray-500 text-lg mb-6">Thank you, {state.customerName}! 🌿</p>
        )}

        {/* Order ID box */}
        <div className="bg-white border-2 border-green-200 rounded-2xl p-6 mb-6 shadow-sm">
          <p className="text-sm text-gray-500 mb-2">Your Order ID</p>
          <div className="flex items-center justify-center gap-3">
            <span className="font-mono text-3xl font-bold text-green-700">{orderId}</span>
            <button
              onClick={copyOrderId}
              className="text-gray-400 hover:text-green-600 transition-colors"
              title="Copy Order ID"
            >
              {copied ? <CheckCircle size={20} className="text-green-500" /> : <Copy size={20} />}
            </button>
          </div>
          <div className="mt-4 bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 text-left">
            <p className="text-amber-700 text-sm font-semibold">⚠️ Save this Order ID</p>
            <p className="text-amber-600 text-xs mt-1">You'll need this to track your order status. Keep it safe!</p>
          </div>
        </div>

        {/* Summary */}
        {(state?.total || state?.items) && (
          <div className="bg-green-50 rounded-2xl p-5 mb-6 text-left">
            <h3 className="font-semibold text-gray-800 mb-3 flex items-center gap-2">
              <Package size={16} className="text-green-600" /> Order Summary
            </h3>
            {state.items && (
              <div className="flex justify-between text-sm text-gray-600 mb-2">
                <span>Items</span>
                <span>{state.items} product(s)</span>
              </div>
            )}
            {state.total && (
              <div className="flex justify-between text-sm font-bold text-gray-800">
                <span>Total Paid</span>
                <span className="text-green-700">₹{state.total}</span>
              </div>
            )}
          </div>
        )}

        {/* Payment confirmation */}
        <div className="bg-blue-50 border border-blue-200 rounded-2xl p-4 mb-8 text-left">
          <p className="text-sm font-semibold text-blue-800 mb-1">✅ Payment Received</p>
          <p className="text-xs text-blue-600">
            Your payment via Razorpay was successful. We'll start preparing your order right away.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link
            to={`/track?id=${orderId}`}
            className="flex items-center justify-center gap-2 bg-green-700 hover:bg-green-800 text-white font-bold px-6 py-3 rounded-xl transition-colors"
          >
            Track Order Now <ArrowRight size={18} />
          </Link>
          <Link
            to="/products"
            className="flex items-center justify-center gap-2 border-2 border-gray-200 text-gray-600 hover:border-green-600 hover:text-green-700 font-semibold px-6 py-3 rounded-xl transition-colors"
          >
            Continue Shopping
          </Link>
        </div>

        <p className="text-xs text-gray-400 mt-5">
          Redirecting to your order tracking page in {secondsLeft}s...
        </p>
      </div>
    </div>
  );
}
