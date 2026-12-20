import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { ShoppingBag, Menu, X, User, ArrowUpRight } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import Logo from './brand/Logo';
import { SITE } from '../lib/site';

const LINKS = [
  { to: '/products', label: 'Shop' },
  { to: '/products?category=immunity', label: 'Immunity' },
  { to: '/products?category=digestive', label: 'Digestive' },
  { to: '/track', label: 'Track order' },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [cartBounce, setCartBounce] = useState(false);
  const prevTotalItems = useRef(0);

  const { totalItems } = useCart();
  const { user, signOut } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
    window.scrollTo({ top: 0 });
  }, [location.pathname]);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [menuOpen]);

  useEffect(() => {
    if (totalItems > prevTotalItems.current) {
      setCartBounce(true);
      const timer = setTimeout(() => setCartBounce(false), 450);
      prevTotalItems.current = totalItems;
      return () => clearTimeout(timer);
    }
    prevTotalItems.current = totalItems;
  }, [totalItems]);

  async function handleSignOut() {
    await signOut();
    navigate('/');
  }

  const linkClass = (active: boolean) =>
    `relative py-1 text-[13px] font-medium tracking-wide transition-colors after:absolute after:left-0 after:-bottom-0.5 after:h-px after:bg-gold-600 after:transition-all after:duration-300 ${
      active ? 'text-green-900 after:w-full' : 'text-ink-soft hover:text-green-900 after:w-0 hover:after:w-full'
    }`;

  return (
    <>
      {/* Announcement strip */}
      <div className="bg-green-950 text-ivory-200">
        <div className="container-site flex h-9 items-center justify-center gap-6 text-[11.5px] tracking-wide">
          <p className="truncate">
            Use <span className="font-semibold text-gold-300">{SITE.coupon.code}</span> for {SITE.coupon.text}
          </p>
          <span className="hidden h-3 w-px bg-ivory-50/20 sm:block" />
          <p className="hidden sm:block">Free delivery on orders above ₹{SITE.freeDeliveryMin}</p>
        </div>
      </div>

      <header
        className={`sticky top-0 z-50 transition-all duration-500 ${
          scrolled ? 'bg-ivory/85 shadow-[0_1px_0_rgba(29,42,31,0.08)] backdrop-blur-xl' : 'bg-ivory'
        }`}
      >
        <div className={`container-site grid grid-cols-[1fr_auto_1fr] items-center transition-all duration-500 ${scrolled ? 'h-[72px]' : 'h-[104px]'}`}>
          {/* Left: links (desktop) / menu button (mobile) */}
          <nav className="flex items-center gap-7" aria-label="Main">
            <button
              onClick={() => setMenuOpen(true)}
              className="-ml-2 rounded-full p-2 text-ink lg:hidden"
              aria-label="Open menu"
            >
              <Menu size={22} strokeWidth={1.6} />
            </button>
            {LINKS.map(({ to, label }) => {
              const [path, query] = to.split('?');
              const active = location.pathname === path && (query ? location.search === `?${query}` : !location.search || path !== '/products');
              return (
                <NavLink key={to} to={to} className={`hidden lg:inline-block ${linkClass(active)}`}>
                  {label}
                </NavLink>
              );
            })}
          </nav>

          {/* Center: wordmark */}
          <div className="justify-self-center">
            <Logo size={scrolled ? 'sm' : 'md'} />
          </div>

          {/* Right: account + cart */}
          <div className="flex items-center justify-end gap-1 sm:gap-2">
            {user ? (
              <div className="group relative hidden sm:block">
                <button className="flex items-center gap-2 rounded-full px-3 py-2 text-[13px] font-medium text-ink-soft transition-colors hover:text-green-900">
                  <User size={18} strokeWidth={1.6} />
                  Account
                </button>
                <div className="invisible absolute right-0 top-full w-48 translate-y-2 rounded-2xl bg-ivory-50 p-1.5 opacity-0 shadow-lift transition-all duration-200 group-focus-within:visible group-focus-within:translate-y-1 group-focus-within:opacity-100 group-hover:visible group-hover:translate-y-1 group-hover:opacity-100">
                  <Link to="/account" className="block rounded-xl px-4 py-2.5 text-sm text-ink hover:bg-ivory-200">
                    My orders
                  </Link>
                  <button onClick={handleSignOut} className="block w-full rounded-xl px-4 py-2.5 text-left text-sm text-clay hover:bg-clay-50">
                    Sign out
                  </button>
                </div>
              </div>
            ) : (
              <Link
                to="/login"
                className="hidden items-center gap-2 rounded-full px-3 py-2 text-[13px] font-medium text-ink-soft transition-colors hover:text-green-900 sm:flex"
              >
                <User size={18} strokeWidth={1.6} />
                Sign in
              </Link>
            )}

            <Link
              to="/cart"
              className="group relative flex items-center gap-2 rounded-full bg-green-900 py-2.5 pl-3.5 pr-4 text-ivory-50 transition-all hover:bg-green-800 hover:shadow-soft"
              aria-label={`Cart, ${totalItems} item${totalItems === 1 ? '' : 's'}`}
            >
              <ShoppingBag size={17} strokeWidth={1.8} />
              <span className={`min-w-[1ch] text-[13px] font-semibold tabular-nums ${cartBounce ? 'animate-cart-pop' : ''}`}>
                {totalItems}
              </span>
            </Link>
          </div>
        </div>
      </header>

      {/* Mobile / tablet menu */}
      <div
        className={`fixed inset-0 z-[70] bg-green-950 text-ivory-50 transition-all duration-500 lg:hidden ${
          menuOpen ? 'visible opacity-100' : 'invisible opacity-0'
        }`}
        aria-hidden={!menuOpen}
      >
        <div className="container-site flex h-20 items-center justify-between">
          <Logo tone="light" size="sm" />
          <button onClick={() => setMenuOpen(false)} className="rounded-full p-2" aria-label="Close menu">
            <X size={24} strokeWidth={1.5} />
          </button>
        </div>
        <nav className="container-site mt-8 flex flex-col">
          {[...LINKS, ...(user ? [{ to: '/account', label: 'My orders' }] : [{ to: '/login', label: 'Sign in' }])].map(({ to, label }, i) => (
            <Link
              key={to}
              to={to}
              onClick={() => setMenuOpen(false)}
              className={`flex items-center justify-between border-b border-ivory-50/10 py-5 font-display text-3xl transition-all duration-500 ${
                menuOpen ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
              }`}
              style={{ transitionDelay: menuOpen ? `${120 + i * 60}ms` : '0ms' }}
            >
              {label}
              <ArrowUpRight size={22} strokeWidth={1.3} className="text-gold-300" />
            </Link>
          ))}
          {user && (
            <button onClick={handleSignOut} className="mt-8 self-start text-sm text-ivory-200 underline underline-offset-4">
              Sign out
            </button>
          )}
        </nav>
        <p className="container-site absolute bottom-8 left-0 right-0 font-deva text-lg text-gold-300/80">प्रकृति की शक्ति, आपके घर तक</p>
      </div>
    </>
  );
}
