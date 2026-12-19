import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Leaf, Shield, Truck, RefreshCw, Tag, Search, ChevronRight } from 'lucide-react';
import { api } from '../lib/api';
import { Product } from '../lib/types';
import ProductCard from '../components/ProductCard';
import Footer from '../components/Footer';

export default function HomePage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [trackId, setTrackId] = useState('');

  useEffect(() => {
    api<Product[]>('/products?limit=6')
      .then(setProducts)
      .catch(() => setProducts([]));
  }, []);

  const trustItems = [
    { icon: Leaf, text: '100% Natural' },
    { icon: Truck, text: 'Free Delivery above ₹499' },
    { icon: Shield, text: 'UPI Accepted' },
    { icon: RefreshCw, text: 'Easy Returns' },
  ];

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="relative min-h-[90vh] flex flex-col justify-center bg-hero-gradient overflow-hidden">
        {/* Animated decorative orbs */}
        <div className="absolute top-20 right-10 w-72 h-72 rounded-full bg-green-500/25 blur-3xl animate-float" />
        <div className="absolute bottom-32 left-10 w-96 h-96 rounded-full bg-green-900/35 blur-3xl animate-float-delay" />
        <div className="absolute top-1/2 left-1/3 w-40 h-40 rounded-full bg-gold-500/15 blur-2xl animate-float-slow" />
        <div className="absolute top-1/4 right-1/4 w-24 h-24 rounded-full bg-white/5 blur-xl animate-float" />

        {/* Dot pattern overlay */}
        <div className="absolute inset-0 opacity-[0.04]" style={{
          backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)',
          backgroundSize: '40px 40px'
        }} />

        {/* ── Main content ── */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-10 relative z-10 flex-1 flex items-center w-full">
          <div className="w-full grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">

            {/* ── Left: text ── */}
            <div>
              <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/20 rounded-full px-4 py-2 mb-6 animate-fade-in">
                <Leaf size={14} className="text-gold-400" />
                <span className="text-white text-sm font-medium">Authentic Ayurvedic Products</span>
              </div>

              <h1
                className="font-display text-5xl md:text-6xl lg:text-7xl font-bold text-white leading-tight mb-4 animate-slide-up"
                style={{ animationDelay: '100ms' }}
              >
                Nature's Power,
                <span className="text-shimmer block">At Your Door</span>
              </h1>

              <p
                className="text-2xl text-green-100 mb-3 font-light animate-slide-up"
                style={{ fontFamily: 'system-ui', animationDelay: '200ms' }}
              >
                प्रकृति की शक्ति, आपके घर तक
              </p>

              <p
                className="text-green-200 text-lg mb-8 leading-relaxed animate-slide-up"
                style={{ animationDelay: '300ms' }}
              >
                Discover the ancient wisdom of Ayurveda with our 100% natural, ethically sourced herbal products crafted for modern wellness.
              </p>

              <div
                className="flex flex-col sm:flex-row gap-4 animate-slide-up"
                style={{ animationDelay: '400ms' }}
              >
                <Link
                  to="/products"
                  className="btn-glow inline-flex items-center justify-center gap-2 bg-gold-600 hover:bg-gold-700 text-white font-bold px-8 py-4 rounded-xl transition-all duration-200 hover:shadow-xl hover:-translate-y-1 text-lg group"
                >
                  Shop Now
                  <ArrowRight size={20} className="transition-transform duration-200 group-hover:translate-x-1" />
                </Link>
                <Link
                  to="/track"
                  className="inline-flex items-center justify-center gap-2 border-2 border-white/40 hover:border-white text-white font-semibold px-8 py-4 rounded-xl transition-all duration-200 hover:bg-white/10 hover:-translate-y-0.5"
                >
                  Track Order
                </Link>
              </div>
            </div>

            {/* ── Right: visual composition ── */}
            <div className="hidden lg:flex items-center justify-center relative h-[420px] animate-slide-up" style={{ animationDelay: '300ms' }}>
              {/* Outer ring */}
              <div className="absolute w-80 h-80 rounded-full border border-white/10 animate-float-slow" />
              <div className="absolute w-96 h-96 rounded-full border border-white/5 animate-float-delay" />

              {/* Central glowing orb */}
              <div className="relative w-52 h-52 rounded-full bg-white/10 backdrop-blur-md border border-white/25 flex flex-col items-center justify-center shadow-2xl animate-float">
                <span className="text-6xl mb-1">🌿</span>
                <p className="text-white font-bold text-sm tracking-widest uppercase opacity-80">Rich Farm</p>
                <p className="text-gold-400 text-xs tracking-wider mt-0.5">Pure · Natural · Trusted</p>
              </div>

              {/* Floating feature badges */}
              <div className="absolute top-6 right-8 bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl px-4 py-3 text-white shadow-xl animate-float" style={{ animationDelay: '200ms' }}>
                <div className="flex items-center gap-2">
                  <span className="text-xl">🌱</span>
                  <div>
                    <p className="font-semibold text-sm leading-none">100% Natural</p>
                    <p className="text-green-300 text-xs mt-0.5">No chemicals</p>
                  </div>
                </div>
              </div>

              <div className="absolute bottom-10 right-4 bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl px-4 py-3 text-white shadow-xl animate-float-delay">
                <div className="flex items-center gap-2">
                  <span className="text-xl">🚚</span>
                  <div>
                    <p className="font-semibold text-sm leading-none">Fast Delivery</p>
                    <p className="text-green-300 text-xs mt-0.5">Free above ₹499</p>
                  </div>
                </div>
              </div>

              <div className="absolute top-16 left-2 bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl px-4 py-3 text-white shadow-xl animate-float-slow">
                <div className="flex items-center gap-2">
                  <span className="text-xl">🏆</span>
                  <div>
                    <p className="font-semibold text-sm leading-none">Trusted</p>
                    <p className="text-green-300 text-xs mt-0.5">500+ customers</p>
                  </div>
                </div>
              </div>

              <div className="absolute bottom-16 left-6 bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl px-4 py-3 text-white shadow-xl animate-float" style={{ animationDelay: '600ms' }}>
                <div className="flex items-center gap-2">
                  <span className="text-xl">⭐</span>
                  <div>
                    <p className="font-semibold text-sm leading-none">4.9 Rating</p>
                    <p className="text-green-300 text-xs mt-0.5">Avg. customer rating</p>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>

        {/* ── Stats strip — pinned to the bottom of the hero ── */}
        <div className="relative z-10 w-full border-t border-white/10 bg-black/20 backdrop-blur-sm">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5">
            <div className="grid grid-cols-3 divide-x divide-white/20">
              {[
                { emoji: '🌿', value: '500+', label: 'Happy Customers', delay: '500ms' },
                { emoji: '🌱', value: '50+',  label: 'Natural Products', delay: '600ms' },
                { emoji: '⭐', value: '4.9',  label: 'Average Rating',   delay: '700ms' },
              ].map(({ emoji, value, label, delay }) => (
                <div
                  key={label}
                  className="flex flex-col sm:flex-row items-center justify-center gap-2 sm:gap-3 px-4 stat-slide"
                  style={{ animationDelay: delay }}
                >
                  <span className="text-2xl sm:text-3xl leading-none">{emoji}</span>
                  <div className="text-center sm:text-left">
                    <p className="font-bold text-xl sm:text-2xl text-gold-400 leading-none">{value}</p>
                    <p className="text-xs sm:text-sm text-green-200 mt-0.5">{label}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Trust bar */}
      <section className="bg-green-700 py-4">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex flex-wrap items-center justify-center gap-x-10 gap-y-2">
            {trustItems.map(({ icon: Icon, text }) => (
              <div key={text} className="flex items-center gap-2 text-white text-sm font-medium">
                <Icon size={16} className="text-gold-400 flex-shrink-0" />
                {text}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Coupon banner */}
      <section className="bg-gold-50 border-y border-gold-200 py-4">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-center gap-3 text-center">
          <Tag className="text-gold-600" size={20} />
          <p className="text-gray-700 font-medium">
            Use code{' '}
            <span className="font-bold text-green-700 bg-green-100 px-2 py-0.5 rounded font-mono">AYUR15</span>
            {' '}— Get <strong>15% off</strong> on orders above ₹299!
          </p>
          <Link to="/products" className="text-green-700 font-semibold text-sm flex items-center gap-1 hover:underline">
            Shop Now <ChevronRight size={14} />
          </Link>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <p className="text-green-600 font-semibold text-sm uppercase tracking-widest mb-2">Our Best Sellers</p>
          <h2 className="font-display text-3xl md:text-4xl font-bold text-gray-800">
            Featured Products
          </h2>
          <p className="text-gray-500 mt-2 max-w-md mx-auto">
            Handpicked from our collection of authentic Ayurvedic formulations
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {products.map(p => <ProductCard key={p.id} product={p} />)}
        </div>
        <div className="text-center mt-10">
          <Link
            to="/products"
            className="inline-flex items-center gap-2 border-2 border-green-700 text-green-700 hover:bg-green-700 hover:text-white font-semibold px-8 py-3 rounded-xl transition-all"
          >
            View All Products <ArrowRight size={18} />
          </Link>
        </div>
      </section>

      {/* Why choose us */}
      <section className="bg-green-50 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="font-display text-3xl font-bold text-gray-800">Why Rich Farm Auyurveda?</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { emoji: '🌿', title: '100% Natural', desc: 'No synthetic chemicals, preservatives or artificial ingredients' },
              { emoji: '🏔️', title: 'Farm Sourced', desc: 'Directly sourced from the foothills of the Himalayas' },
              { emoji: '🔬', title: 'Lab Tested', desc: 'Every batch tested for purity, potency and safety' },
              { emoji: '🚚', title: 'Pan India Delivery', desc: 'Fast and reliable shipping across India' },
            ].map((item, i) => (
              <div
                key={item.title}
                className="bg-white rounded-2xl p-6 text-center shadow-sm hover-lift cursor-default"
                style={{ animationDelay: `${i * 80}ms` }}
              >
                <div className="text-4xl mb-4 transition-transform duration-300 hover:scale-110 inline-block">{item.emoji}</div>
                <h3 className="font-bold text-gray-800 mb-2">{item.title}</h3>
                <p className="text-gray-500 text-sm">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Order Tracking */}
      <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-hero-gradient rounded-3xl p-8 md:p-12 text-center">
          <h2 className="font-display text-3xl font-bold text-white mb-2">Track Your Order</h2>
          <p className="text-green-200 mb-8">Enter your Order ID to check the status of your order</p>
          <div className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
            <input
              type="text"
              value={trackId}
              onChange={e => setTrackId(e.target.value.toUpperCase())}
              placeholder="e.g. RFA-123456"
              className="flex-1 px-4 py-3 rounded-xl border-0 focus:ring-2 focus:ring-gold-400 text-gray-800 font-mono"
            />
            <Link
              to={`/track${trackId ? `?id=${trackId}` : ''}`}
              className="flex items-center justify-center gap-2 bg-gold-600 hover:bg-gold-700 text-white font-bold px-6 py-3 rounded-xl transition-colors"
            >
              <Search size={18} /> Track
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
