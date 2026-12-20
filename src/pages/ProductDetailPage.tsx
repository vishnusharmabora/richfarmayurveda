import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ShoppingBag, Plus, Minus, Check, Leaf, Truck, ShieldCheck, FlaskConical, ChevronRight } from 'lucide-react';
import { api } from '../lib/api';
import { Product, categoryLabel } from '../lib/types';
import { SITE } from '../lib/site';
import { useCart } from '../context/CartContext';
import Footer from '../components/Footer';
import SmartImage from '../components/SmartImage';
import { BotanicalPanel } from '../components/brand/Botanical';

export default function ProductDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { addToCart, items } = useCart();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const [activeImage, setActiveImage] = useState(0);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    setActiveImage(0);
    setQty(1);
    api<Product>(`/products/${id}`)
      .then(setProduct)
      .catch(() => setProduct(null))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="container-site grid gap-14 py-14 lg:grid-cols-2">
        <div className="aspect-[4/5] arch animate-shimmer" />
        <div className="space-y-4 pt-8">
          <div className="h-3 w-1/4 rounded animate-shimmer" />
          <div className="h-12 w-3/4 rounded animate-shimmer" />
          <div className="h-6 w-1/3 rounded animate-shimmer" />
          <div className="h-24 rounded animate-shimmer" />
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 px-5 text-center">
        <p className="font-display text-3xl text-green-950">We couldn’t find that remedy</p>
        <Link to="/products" className="btn-outline">
          Browse all products
        </Link>
      </div>
    );
  }

  const discount = product.mrp > product.price ? Math.round(((product.mrp - product.price) / product.mrp) * 100) : 0;
  const cartItem = items.find((i) => i.product.id === product.id);
  const images = product.images.length > 0 ? product.images : [''];

  function handleAddToCart() {
    if (!product) return;
    addToCart(product, qty);
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  }

  return (
    <div className="min-h-screen">
      <div className="container-site pb-24 pt-8">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-1.5 text-[12px] text-ink-muted" aria-label="Breadcrumb">
          <Link to="/" className="hover:text-green-900">Home</Link>
          <ChevronRight size={12} />
          <Link to="/products" className="hover:text-green-900">Shop</Link>
          <ChevronRight size={12} />
          <Link to={`/products?category=${product.category}`} className="hover:text-green-900">
            {categoryLabel(product.category)}
          </Link>
          <ChevronRight size={12} />
          <span className="truncate text-ink">{product.name_en}</span>
        </nav>

        <div className="mt-10 grid gap-14 lg:grid-cols-2 lg:gap-20">
          {/* Gallery */}
          <div className="lg:sticky lg:top-28 lg:self-start">
            <div className="relative mx-auto aspect-[4/5] max-w-[560px] arch bg-ivory-200 shadow-lift">
              <SmartImage
                key={activeImage}
                src={images[activeImage]}
                alt={product.name_en}
                loading="eager"
                className="h-full w-full object-cover animate-fade-in"
                fallback={<BotanicalPanel tone="#33512E" />}
              />
              {discount > 0 && (
                <span className="chip absolute left-1/2 top-[10%] -translate-x-1/2 bg-ivory-50 text-clay shadow-sm">
                  Save {discount}%
                </span>
              )}
            </div>
            {product.images.length > 1 && (
              <div className="mt-5 flex justify-center gap-3">
                {product.images.map((img, i) => (
                  <button
                    key={img + i}
                    onClick={() => setActiveImage(i)}
                    aria-label={`Show image ${i + 1}`}
                    className={`h-20 w-16 overflow-hidden rounded-t-full rounded-b-lg border-2 transition-all ${
                      activeImage === i ? 'border-gold-500 opacity-100' : 'border-transparent opacity-60 hover:opacity-100'
                    }`}
                  >
                    <img src={img} alt="" className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Details */}
          <div>
            <p className="eyebrow">{categoryLabel(product.category)}</p>
            <h1 className="mt-4 font-display text-4xl font-light leading-[1.05] text-green-950 md:text-6xl">{product.name_en}</h1>
            {product.name_hi && <p className="mt-3 font-deva text-2xl text-gold-700">{product.name_hi}</p>}

            <div className="mt-8 flex items-baseline gap-4 border-y border-ink/10 py-6">
              <span className="font-display text-4xl font-medium text-green-900">₹{product.price}</span>
              {product.mrp > product.price && (
                <>
                  <span className="text-lg text-ink-muted line-through">₹{product.mrp}</span>
                  <span className="text-sm font-semibold text-clay">You save ₹{product.mrp - product.price}</span>
                </>
              )}
              <span className="ml-auto text-[12px] text-ink-muted">Inclusive of all taxes</span>
            </div>

            <p className="mt-8 text-[17px] leading-relaxed text-ink-soft">{product.description_en}</p>
            {product.description_hi && <p className="mt-4 font-deva text-lg leading-relaxed text-ink-muted">{product.description_hi}</p>}

            {product.benefits.length > 0 && (
              <div className="mt-10">
                <h2 className="eyebrow">Why it helps</h2>
                <ul className="mt-5 grid gap-x-8 gap-y-3 sm:grid-cols-2">
                  {product.benefits.map((b) => (
                    <li key={b} className="flex items-start gap-3 text-[15px] text-ink-soft">
                      <Leaf size={16} strokeWidth={1.6} className="mt-1 flex-shrink-0 text-green-600" />
                      {b}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Quantity + actions */}
            <div className="mt-12">
              {product.stock > 0 ? (
                <>
                  <div className="flex flex-wrap items-center gap-4">
                    <div className="flex items-center rounded-full border border-ink/15 bg-ivory-50">
                      <button
                        onClick={() => setQty((q) => Math.max(1, q - 1))}
                        className="flex h-14 w-12 items-center justify-center text-ink-soft hover:text-green-900"
                        aria-label="Decrease quantity"
                      >
                        <Minus size={16} />
                      </button>
                      <span className="w-8 text-center font-semibold tabular-nums">{qty}</span>
                      <button
                        onClick={() => setQty((q) => Math.min(product.stock, q + 1))}
                        className="flex h-14 w-12 items-center justify-center text-ink-soft hover:text-green-900"
                        aria-label="Increase quantity"
                      >
                        <Plus size={16} />
                      </button>
                    </div>
                    <button onClick={handleAddToCart} className={`flex-1 !py-4 ${added ? 'btn-gold' : 'btn-primary'}`}>
                      {added ? <Check size={18} /> : <ShoppingBag size={18} />}
                      {added ? 'Added to your bag' : `Add to bag · ₹${product.price * qty}`}
                    </button>
                  </div>
                  <div className="mt-4 flex items-center justify-between text-[13px] text-ink-muted">
                    <span>
                      {product.stock <= 5 ? (
                        <span className="font-semibold text-clay">Only {product.stock} left</span>
                      ) : (
                        'In stock, ready to ship'
                      )}
                    </span>
                    {cartItem && (
                      <Link to="/cart" className="link-underline text-green-900">
                        View bag ({cartItem.qty})
                      </Link>
                    )}
                  </div>
                </>
              ) : (
                <div className="rounded-2xl bg-ivory-200 p-5 text-center font-semibold text-ink-soft">
                  Sold out. A fresh batch is on its way.
                </div>
              )}
            </div>

            {/* Promises */}
            <ul className="mt-12 divide-y divide-ink/10 border-y border-ink/10">
              {[
                { icon: Leaf, title: '100% natural', desc: 'No synthetic chemicals or preservatives' },
                { icon: FlaskConical, title: 'Lab tested', desc: 'Every batch checked for purity and safety' },
                { icon: Truck, title: 'Free delivery', desc: `On orders above ₹${SITE.freeDeliveryMin}, across India` },
                { icon: ShieldCheck, title: 'Secure payment', desc: 'UPI, cards and netbanking via Razorpay' },
              ].map(({ icon: Icon, title, desc }) => (
                <li key={title} className="flex items-center gap-4 py-4">
                  <Icon size={20} strokeWidth={1.4} className="flex-shrink-0 text-gold-600" />
                  <span className="font-display text-[17px] text-green-950">{title}</span>
                  <span className="ml-auto text-right text-[13px] text-ink-muted">{desc}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}
