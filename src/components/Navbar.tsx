import { useState, useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ShoppingCart, Menu, X, User, MapPin, Leaf } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const prevTotalItems = useRef(0);
  const [cartBounce, setCartBounce] = useState(false);

  const { totalItems } = useCart();
  const { user, signOut } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const isHomePage = location.pathname === '/';

  useEffect(() => {
    setMounted(true);
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Bounce cart badge on new items
  useEffect(() => {
    if (totalItems > prevTotalItems.current) {
      setCartBounce(true);
      setTimeout(() => setCartBounce(false), 400);
    }
    prevTotalItems.current = totalItems;
  }, [totalItems]);

  const isTransparent = isHomePage && !scrolled;

  const navBg = isTransparent
    ? 'bg-transparent'
    : 'bg-white/95 backdrop-blur-md shadow-sm border-b border-gray-100';

  async function handleSignOut() {
    await signOut();
    navigate('/');
  }

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${navBg} ${
        mounted ? 'animate-slide-down' : 'opacity-0'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-18 md:h-22">

          {/* ── Logo ── */}
          <Link to="/" className="flex-shrink-0 group logo-shimmer">
            <div
              className={`transition-all duration-500 rounded-xl px-2 py-1 ${
                isTransparent
                  ? 'bg-white/90 backdrop-blur-sm shadow-md'
                  : 'bg-transparent'
              }`}
            >
              <img
                src="/WhatsApp_Image_2026-06-14_at_2.54.44_PM.jpeg"
                alt="Rich Farm Auyurveda"
                className="h-14 md:h-16 w-auto object-contain transition-transform duration-300 group-hover:scale-105"
              />
            </div>
          </Link>

          {/* ── Desktop nav links ── */}
          <div className="hidden md:flex items-center gap-8">
            {[
              { to: '/products', label: 'Products' },
            ].map(({ to, label }) => (
              <Link
                key={to}
                to={to}
                className={`relative font-medium transition-colors duration-200 group ${
                  isTransparent ? 'text-white hover:text-gold-300' : 'text-gray-700 hover:text-green-700'
                }`}
              >
                {label}
                <span className={`absolute -bottom-1 left-0 h-0.5 w-0 group-hover:w-full transition-all duration-300 ${
                  isTransparent ? 'bg-gold-300' : 'bg-green-600'
                }`} />
              </Link>
            ))}
            <Link
              to="/track"
              className={`relative flex items-center gap-1.5 font-medium transition-colors duration-200 group ${
                isTransparent ? 'text-white hover:text-gold-300' : 'text-gray-700 hover:text-green-700'
              }`}
            >
              <MapPin size={16} />
              Track Order
              <span className={`absolute -bottom-1 left-0 h-0.5 w-0 group-hover:w-full transition-all duration-300 ${
                isTransparent ? 'bg-gold-300' : 'bg-green-600'
              }`} />
            </Link>
          </div>

          {/* ── Right actions ── */}
          <div className="flex items-center gap-2">
            {/* Cart */}
            <Link
              to="/cart"
              className={`relative p-2.5 rounded-xl transition-colors duration-200 ${
                isTransparent
                  ? 'text-white hover:bg-white/20'
                  : 'text-gray-700 hover:bg-green-50 hover:text-green-700'
              }`}
            >
              <ShoppingCart size={22} />
              {totalItems > 0 && (
                <span
                  className={`absolute -top-1 -right-1 bg-gold-600 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center ${
                    cartBounce ? 'animate-cart-pop' : ''
                  }`}
                >
                  {totalItems}
                </span>
              )}
            </Link>

            {/* Account (desktop) */}
            {user ? (
              <div className="relative group hidden md:block">
                <button
                  className={`flex items-center gap-2 font-medium px-3 py-2 rounded-xl transition-colors duration-200 ${
                    isTransparent ? 'text-white hover:bg-white/20' : 'text-gray-700 hover:bg-green-50 hover:text-green-700'
                  }`}
                >
                  <User size={18} />
                  <span className="text-sm">Account</span>
                </button>
                <div className="absolute right-0 mt-2 w-44 bg-white rounded-2xl shadow-xl border border-gray-100 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 origin-top-right scale-95 group-hover:scale-100">
                  <Link to="/account" className="block px-4 py-3 text-sm text-gray-700 hover:bg-green-50 hover:text-green-700 rounded-t-2xl transition-colors">
                    My Orders
                  </Link>
                  <button onClick={handleSignOut} className="block w-full text-left px-4 py-3 text-sm text-red-500 hover:bg-red-50 rounded-b-2xl transition-colors">
                    Sign Out
                  </button>
                </div>
              </div>
            ) : (
              <Link
                to="/login"
                className={`hidden md:flex items-center gap-2 font-semibold px-4 py-2 rounded-xl text-sm transition-all duration-200 hover:shadow-md hover:-translate-y-0.5 ${
                  isTransparent
                    ? 'bg-white/20 border border-white/40 text-white hover:bg-white/30'
                    : 'bg-green-700 text-white hover:bg-green-800'
                }`}
              >
                <User size={16} />
                Login
              </Link>
            )}

            {/* Mobile hamburger */}
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className={`md:hidden p-2.5 rounded-xl transition-colors duration-200 ${
                isTransparent ? 'text-white hover:bg-white/20' : 'text-gray-700 hover:bg-gray-100'
              }`}
              aria-label="Toggle menu"
            >
              <div className="relative w-5 h-5">
                <span className={`absolute transition-all duration-300 ${mobileOpen ? 'opacity-100 rotate-0' : 'opacity-0 rotate-90'}`}>
                  <X size={20} />
                </span>
                <span className={`absolute transition-all duration-300 ${mobileOpen ? 'opacity-0 -rotate-90' : 'opacity-100 rotate-0'}`}>
                  <Menu size={20} />
                </span>
              </div>
            </button>
          </div>
        </div>
      </div>

      {/* ── Mobile menu ── */}
      <div
        className={`md:hidden bg-white border-t border-gray-100 shadow-lg overflow-hidden transition-all duration-300 ${
          mobileOpen ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'
        }`}
      >
        <div className="px-4 py-4 space-y-1">
          <Link to="/products" onClick={() => setMobileOpen(false)}
            className="flex items-center gap-2 px-3 py-3 text-green-700 font-medium rounded-xl hover:bg-green-50 transition-colors">
            <Leaf size={16} /> Products
          </Link>
          <Link to="/track" onClick={() => setMobileOpen(false)}
            className="flex items-center gap-2 px-3 py-3 text-green-700 font-medium rounded-xl hover:bg-green-50 transition-colors">
            <MapPin size={16} /> Track Order
          </Link>
          {user ? (
            <>
              <Link to="/account" onClick={() => setMobileOpen(false)}
                className="flex items-center gap-2 px-3 py-3 text-green-700 font-medium rounded-xl hover:bg-green-50 transition-colors">
                <User size={16} /> My Orders
              </Link>
              <button onClick={handleSignOut}
                className="flex items-center gap-2 px-3 py-3 text-red-500 font-medium rounded-xl hover:bg-red-50 w-full transition-colors">
                Sign Out
              </button>
            </>
          ) : (
            <Link to="/login" onClick={() => setMobileOpen(false)}
              className="flex items-center gap-2 px-3 py-3 bg-green-700 text-white font-semibold rounded-xl hover:bg-green-800 transition-colors">
              <User size={16} /> Login / Register
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
}
