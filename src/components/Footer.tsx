import { Link } from 'react-router-dom';
import { Instagram, Facebook, Youtube, Phone, Mail, MapPin, ArrowUpRight } from 'lucide-react';
import Logo from './brand/Logo';
import { Sprig } from './brand/Botanical';
import { CATEGORIES } from '../lib/types';
import { SITE } from '../lib/site';

const SOCIAL = [
  { href: SITE.social.instagram, icon: Instagram, label: 'Instagram' },
  { href: SITE.social.facebook, icon: Facebook, label: 'Facebook' },
  { href: SITE.social.youtube, icon: Youtube, label: 'YouTube' },
].filter((item) => item.href);

export default function Footer() {
  return (
    <footer className="relative overflow-hidden bg-green-950 text-ivory-200">
      <Sprig className="pointer-events-none absolute -right-10 bottom-0 h-[420px] text-ivory-50/[0.06]" />

      <div className="container-site relative pt-20">
        {/* Sign-off */}
        <div className="grid gap-10 border-b border-ivory-50/10 pb-14 lg:grid-cols-[1.4fr_1fr] lg:items-end">
          <div>
            <p className="eyebrow !text-gold-300">From our farm to your home</p>
            <h2 className="mt-5 max-w-xl font-display text-4xl font-light leading-[1.05] text-ivory-50 md:text-6xl">
              Wellness, the way it was <em className="text-gold-300">always meant</em> to be.
            </h2>
          </div>
          <div className="flex flex-wrap gap-3 lg:justify-end">
            <Link to="/products" className="btn-gold">
              Shop the apothecary <ArrowUpRight size={18} />
            </Link>
            <Link to="/track" className="btn-outline-light">
              Track an order
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-10 py-14 md:grid-cols-4">
          <div className="col-span-2 md:col-span-1">
            <Logo tone="light" />
            <p className="mt-5 max-w-xs text-sm leading-relaxed text-ivory-200/70">
              Authentic Ayurvedic formulations from farm-grown herbs, prepared in small batches and delivered across India.
            </p>
            {SOCIAL.length > 0 && (
              <div className="mt-6 flex gap-2">
                {SOCIAL.map(({ href, icon: Icon, label }) => (
                  <a
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={label}
                    className="flex h-10 w-10 items-center justify-center rounded-full border border-ivory-50/15 transition-colors hover:border-gold-300 hover:text-gold-300"
                  >
                    <Icon size={16} strokeWidth={1.6} />
                  </a>
                ))}
              </div>
            )}
          </div>

          <div>
            <h4 className="eyebrow !text-ivory-50/50">Shop</h4>
            <ul className="mt-5 space-y-3 text-sm">
              {CATEGORIES.filter((c) => c.value !== 'general').map((c) => (
                <li key={c.value}>
                  <Link
                    to={c.value === 'all' ? '/products' : `/products?category=${c.value}`}
                    className="text-ivory-200/80 transition-colors hover:text-gold-300"
                  >
                    {c.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="eyebrow !text-ivory-50/50">Help</h4>
            <ul className="mt-5 space-y-3 text-sm">
              {[
                { label: 'Track your order', to: '/track' },
                { label: 'My account', to: '/account' },
                { label: 'Your bag', to: '/cart' },
                { label: 'Sign in', to: '/login' },
              ].map((link) => (
                <li key={link.to}>
                  <Link to={link.to} className="text-ivory-200/80 transition-colors hover:text-gold-300">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="col-span-2 md:col-span-1">
            <h4 className="eyebrow !text-ivory-50/50">Visit &amp; write</h4>
            <ul className="mt-5 space-y-4 text-sm text-ivory-200/80">
              <li className="flex gap-3">
                <Phone size={16} strokeWidth={1.6} className="mt-0.5 flex-shrink-0 text-gold-300" />
                <a href={`tel:${SITE.phone.replace(/\s/g, '')}`} className="hover:text-gold-300">{SITE.phone}</a>
              </li>
              <li className="flex gap-3">
                <Mail size={16} strokeWidth={1.6} className="mt-0.5 flex-shrink-0 text-gold-300" />
                <a href={`mailto:${SITE.email}`} className="break-all hover:text-gold-300">{SITE.email}</a>
              </li>
              <li className="flex gap-3">
                <MapPin size={16} strokeWidth={1.6} className="mt-0.5 flex-shrink-0 text-gold-300" />
                {SITE.address}
              </li>
            </ul>
          </div>
        </div>

        <div className="flex flex-col items-center justify-between gap-3 border-t border-ivory-50/10 py-7 text-xs text-ivory-200/50 md:flex-row">
          <p>© {new Date().getFullYear()} {SITE.name}. All rights reserved.</p>
          <p className="font-deva text-sm text-ivory-200/60">प्रकृति की शक्ति, आपके घर तक</p>
        </div>
      </div>

      {/* Oversized wordmark */}
      <p
        aria-hidden="true"
        className="pointer-events-none select-none whitespace-nowrap text-center font-display text-[18vw] font-light leading-[0.75] text-ivory-50/[0.04]"
      >
        Rich Farm
      </p>
    </footer>
  );
}
