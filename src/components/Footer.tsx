import { Link } from 'react-router-dom';
import { Phone, Mail, MapPin, Instagram, Facebook, Twitter, Leaf } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-green-800 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">

          {/* Brand */}
          <div className="md:col-span-1">
            {/* Logo on dark background — shown on white pill for clarity */}
            <Link to="/" className="inline-block mb-4 group logo-shimmer">
              <div className="bg-white rounded-xl px-3 py-2 inline-flex items-center shadow-md transition-transform duration-300 group-hover:scale-105">
                <img
                  src="/WhatsApp_Image_2026-06-14_at_2.54.44_PM.jpeg"
                  alt="Rich Farm Auyurveda"
                  className="h-12 w-auto object-contain"
                />
              </div>
            </Link>
            <p className="text-green-200 text-sm leading-relaxed">
              Bringing the ancient wisdom of Ayurveda to your doorstep. 100% natural, ethically sourced products.
            </p>
            <div className="flex gap-3 mt-5">
              {[Instagram, Facebook, Twitter].map((Icon, i) => (
                <button
                  key={i}
                  className="w-9 h-9 rounded-full bg-green-700 hover:bg-gold-600 flex items-center justify-center transition-all duration-200 hover:scale-110 hover:shadow-md"
                >
                  <Icon size={16} />
                </button>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-semibold text-white mb-4 text-sm uppercase tracking-wider">Quick Links</h4>
            <ul className="space-y-2">
              {[
                { label: 'All Products', to: '/products' },
                { label: 'Track Order', to: '/track' },
                { label: 'My Account', to: '/account' },
                { label: 'Cart', to: '/cart' },
              ].map(link => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className="text-green-200 hover:text-gold-400 text-sm transition-colors duration-200 flex items-center gap-1.5 group"
                  >
                    <span className="w-0 group-hover:w-3 overflow-hidden transition-all duration-200 text-gold-400">→</span>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Categories */}
          <div>
            <h4 className="font-semibold text-white mb-4 text-sm uppercase tracking-wider">Categories</h4>
            <ul className="space-y-2">
              {['Digestive Health', 'Wellness', 'Immunity', 'Hair Care', 'Skin Care'].map(cat => (
                <li key={cat}>
                  <Link
                    to={`/products?category=${cat.toLowerCase().replace(' ', '-')}`}
                    className="text-green-200 hover:text-gold-400 text-sm transition-colors duration-200 flex items-center gap-1.5 group"
                  >
                    <span className="w-0 group-hover:w-3 overflow-hidden transition-all duration-200 text-gold-400">→</span>
                    {cat}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-semibold text-white mb-4 text-sm uppercase tracking-wider">Contact Us</h4>
            <ul className="space-y-3">
              <li className="flex items-start gap-2 text-green-200 text-sm group">
                <Phone size={16} className="mt-0.5 flex-shrink-0 text-gold-400 group-hover:scale-110 transition-transform" />
                +91 98765 43210
              </li>
              <li className="flex items-start gap-2 text-green-200 text-sm group">
                <Mail size={16} className="mt-0.5 flex-shrink-0 text-gold-400 group-hover:scale-110 transition-transform" />
                support@richfarmauyurveda.com
              </li>
              <li className="flex items-start gap-2 text-green-200 text-sm group">
                <MapPin size={16} className="mt-0.5 flex-shrink-0 text-gold-400 group-hover:scale-110 transition-transform" />
                Rich Farm, Natural Valley, Uttarakhand, India
              </li>
            </ul>

            {/* Leaf badge */}
            <div className="mt-6 inline-flex items-center gap-2 bg-green-700/60 border border-green-600 rounded-full px-4 py-2">
              <Leaf size={14} className="text-gold-400" />
              <span className="text-xs text-green-200 font-medium">100% Natural & Pure</span>
            </div>
          </div>
        </div>

        <div className="border-t border-green-700 mt-10 pt-6 flex flex-col md:flex-row items-center justify-between gap-3">
          <p className="text-green-300 text-sm">
            © {new Date().getFullYear()} Rich Farm Auyurveda. All rights reserved.
          </p>
          <p className="text-green-300 text-sm">
            Made with love for natural wellness 🌿
          </p>
        </div>
      </div>
    </footer>
  );
}
