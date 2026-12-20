import { ReactNode, useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Package, ShoppingBag, Tag, Users, Settings, LogOut, Menu, X, ExternalLink } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { LogoImage } from '../brand/Logo';
import { Sprig } from '../brand/Botanical';

const GROUPS = [
  {
    label: 'Overview',
    links: [{ to: '/admin/dashboard', icon: LayoutDashboard, label: 'Dashboard' }],
  },
  {
    label: 'Store',
    links: [
      { to: '/admin/orders', icon: ShoppingBag, label: 'Orders' },
      { to: '/admin/products', icon: Package, label: 'Products' },
      { to: '/admin/coupons', icon: Tag, label: 'Coupons' },
      { to: '/admin/customers', icon: Users, label: 'Customers' },
    ],
  },
  {
    label: 'System',
    links: [{ to: '/admin/settings', icon: Settings, label: 'Settings' }],
  },
];

function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const { profile, signOut } = useAuth();
  const navigate = useNavigate();

  async function handleSignOut() {
    await signOut();
    navigate('/admin');
  }

  return (
    <div className="relative flex h-full flex-col overflow-hidden bg-green-950 text-ivory-200">
      <Sprig className="pointer-events-none absolute -bottom-6 -right-10 h-72 text-ivory-50/[0.05]" />

      <div className="flex items-center gap-3 px-6 pb-6 pt-7">
        <LogoImage onDark className="h-12 w-12" />
        <div>
          <p className="font-display text-xl leading-none text-ivory-50">Rich Farm</p>
          <p className="mt-1.5 text-[10px] font-semibold uppercase tracking-[0.3em] text-gold-300">Admin</p>
        </div>
      </div>

      <nav className="relative flex-1 space-y-7 overflow-y-auto px-4 py-2" aria-label="Admin">
        {GROUPS.map((group) => (
          <div key={group.label}>
            <p className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-[0.25em] text-ivory-50/35">{group.label}</p>
            <div className="space-y-0.5">
              {group.links.map(({ to, icon: Icon, label }) => (
                <NavLink
                  key={to}
                  to={to}
                  onClick={onNavigate}
                  className={({ isActive }) =>
                    `group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all ${
                      isActive ? 'bg-ivory-50/10 text-ivory-50' : 'text-ivory-200/70 hover:bg-ivory-50/5 hover:text-ivory-50'
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <span
                        className={`absolute left-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-r-full bg-gold-400 transition-opacity ${
                          isActive ? 'opacity-100' : 'opacity-0'
                        }`}
                      />
                      <Icon size={18} strokeWidth={1.7} className={isActive ? 'text-gold-300' : ''} />
                      {label}
                    </>
                  )}
                </NavLink>
              ))}
            </div>
          </div>
        ))}
      </nav>

      <div className="relative space-y-1 border-t border-ivory-50/10 p-4">
        <a
          href="/"
          target="_blank"
          rel="noreferrer"
          className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-ivory-200/70 transition-colors hover:bg-ivory-50/5 hover:text-ivory-50"
        >
          <ExternalLink size={18} strokeWidth={1.7} />
          View store
        </a>
        <div className="mt-2 flex items-center gap-3 rounded-2xl bg-ivory-50/5 p-3">
          <span className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full bg-gold-500 font-display text-sm text-green-950">
            {(profile?.name || profile?.email || 'A').charAt(0).toUpperCase()}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-ivory-50">{profile?.name || 'Admin'}</p>
            <p className="truncate text-[11px] text-ivory-200/50">{profile?.email}</p>
          </div>
          <button
            onClick={handleSignOut}
            className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full text-ivory-200/60 transition-colors hover:bg-clay hover:text-white"
            aria-label="Sign out"
            title="Sign out"
          >
            <LogOut size={15} />
          </button>
        </div>
      </div>
    </div>
  );
}

interface Props {
  title: string;
  subtitle?: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
}

export default function AdminLayout({ title, subtitle, actions, children }: Props) {
  const [open, setOpen] = useState(false);
  const location = useLocation();

  useEffect(() => setOpen(false), [location.pathname]);

  useEffect(() => {
    document.title = `${title} · Rich Farm Admin`;
  }, [title]);

  return (
    <div className="min-h-screen bg-ivory">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-72 lg:block">
        <Sidebar />
      </aside>

      {/* Mobile drawer */}
      <div className={`fixed inset-0 z-50 lg:hidden ${open ? 'visible' : 'invisible'}`}>
        <div
          className={`absolute inset-0 bg-green-950/50 backdrop-blur-sm transition-opacity ${open ? 'opacity-100' : 'opacity-0'}`}
          onClick={() => setOpen(false)}
        />
        <aside className={`absolute inset-y-0 left-0 w-72 transition-transform duration-300 ${open ? 'translate-x-0' : '-translate-x-full'}`}>
          <Sidebar onNavigate={() => setOpen(false)} />
          <button
            onClick={() => setOpen(false)}
            className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full text-ivory-50/70 hover:bg-ivory-50/10"
            aria-label="Close menu"
          >
            <X size={18} />
          </button>
        </aside>
      </div>

      <div className="lg:pl-72">
        {/* Top bar */}
        <header className="sticky top-0 z-30 border-b border-ink/[0.07] bg-ivory/85 backdrop-blur-xl">
          <div className="flex min-h-[76px] flex-wrap items-center gap-x-4 gap-y-3 px-5 py-4 sm:px-8">
            <button onClick={() => setOpen(true)} className="admin-icon-btn -ml-2 lg:hidden" aria-label="Open menu">
              <Menu size={20} />
            </button>
            <div className="min-w-0 flex-1">
              <h1 className="truncate font-display text-2xl font-light leading-tight text-green-950 sm:text-[1.75rem]">{title}</h1>
              {subtitle && <p className="mt-0.5 text-[13px] text-ink-muted">{subtitle}</p>}
            </div>
            {actions && <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">{actions}</div>}
          </div>
        </header>

        <main className="px-5 py-8 sm:px-8">{children}</main>

        <footer className="px-5 pb-8 text-[11px] text-ink-muted sm:px-8">
          <Link to="/" className="hover:text-green-900">Rich Farm Ayurveda</Link> · Admin
        </footer>
      </div>
    </div>
  );
}
