import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, X, Sprout } from 'lucide-react';
import { api } from '../lib/api';
import { Product, CATEGORIES } from '../lib/types';
import { CATEGORY_TILES } from '../lib/site';
import ProductCard from '../components/ProductCard';
import Footer from '../components/Footer';
import { Sprig } from '../components/brand/Botanical';

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchParams, setSearchParams] = useSearchParams();
  const [search, setSearch] = useState('');
  const selectedCategory = searchParams.get('category') || 'all';

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    const query = selectedCategory !== 'all' ? `?category=${encodeURIComponent(selectedCategory)}` : '';
    api<Product[]>(`/products${query}`)
      .then((data) => !cancelled && setProducts(data))
      .catch(() => !cancelled && setProducts([]))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [selectedCategory]);

  const term = search.trim().toLowerCase();
  const filtered = products.filter(
    (p) => !term || p.name_en.toLowerCase().includes(term) || p.name_hi.includes(search.trim()) || p.category.toLowerCase().includes(term),
  );

  function selectCategory(cat: string) {
    setSearchParams(cat !== 'all' ? { category: cat } : {});
  }

  const active = CATEGORIES.find((c) => c.value === selectedCategory);
  const tile = CATEGORY_TILES.find((t) => t.value === selectedCategory);

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="relative overflow-hidden border-b border-ink/10">
        <Sprig className="pointer-events-none absolute -right-8 -top-6 h-80 text-green-900/[0.07]" />
        <div className="container-site relative pb-12 pt-14 md:pt-20">
          <p className="eyebrow">The apothecary</p>
          <div className="mt-4 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div>
              <h1 className="font-display text-5xl font-light leading-none text-green-950 md:text-7xl">
                {selectedCategory === 'all' ? (
                  <>
                    All <em className="text-gold-600">remedies</em>
                  </>
                ) : (
                  active?.label ?? 'Products'
                )}
              </h1>
              {tile && <p className="mt-3 font-deva text-xl text-gold-700">{tile.hi}</p>}
              <p className="mt-4 max-w-md text-ink-soft">
                {tile?.blurb ?? 'Authentic Ayurvedic formulations for every need, from our farm to your home.'}
              </p>
            </div>

            <div className="relative w-full md:w-80">
              <Search size={18} strokeWidth={1.6} className="absolute left-0 top-1/2 -translate-y-1/2 text-ink-muted" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by name or herb"
                aria-label="Search products"
                className="w-full border-0 border-b border-ink/20 !bg-transparent py-3 pl-8 pr-8 text-ink placeholder:text-ink-muted focus:border-green-900 focus:outline-none focus:ring-0"
              />
              {search && (
                <button
                  onClick={() => setSearch('')}
                  className="absolute right-0 top-1/2 -translate-y-1/2 text-ink-muted hover:text-ink"
                  aria-label="Clear search"
                >
                  <X size={16} />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Category tabs */}
        <div className="container-site">
          <div className="-mb-px flex gap-8 overflow-x-auto scrollbar-hide" role="tablist">
            {CATEGORIES.map((cat) => {
              const isActive = selectedCategory === cat.value;
              return (
                <button
                  key={cat.value}
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => selectCategory(cat.value)}
                  className={`flex-shrink-0 border-b-2 pb-4 text-sm font-medium transition-colors ${
                    isActive ? 'border-gold-600 text-green-950' : 'border-transparent text-ink-muted hover:text-green-900'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>
        </div>
      </header>

      <div className="container-site py-14">
        <p className="mb-10 text-[12px] uppercase tracking-[0.2em] text-ink-muted">
          {loading ? 'Gathering the harvest…' : `${filtered.length} ${filtered.length === 1 ? 'remedy' : 'remedies'}`}
        </p>

        {loading ? (
          <div className="grid grid-cols-2 gap-x-5 gap-y-14 lg:grid-cols-3 xl:grid-cols-4">
            {[...Array(8)].map((_, i) => (
              <div key={i}>
                <div className="aspect-[4/5] arch animate-shimmer" />
                <div className="mt-5 h-3 w-1/3 rounded animate-shimmer" />
                <div className="mt-3 h-5 w-2/3 rounded animate-shimmer" />
              </div>
            ))}
          </div>
        ) : filtered.length > 0 ? (
          <div className="grid grid-cols-2 gap-x-5 gap-y-14 lg:grid-cols-3 xl:grid-cols-4 stagger-children">
            {filtered.map((p, i) => (
              <ProductCard key={p.id} product={p} index={i} />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center py-24 text-center">
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-green-50 text-green-700">
              <Sprout size={28} strokeWidth={1.4} />
            </span>
            <h3 className="mt-6 font-display text-3xl text-green-950">Nothing here yet</h3>
            <p className="mt-2 text-ink-muted">Try another search or browse every remedy.</p>
            <button
              onClick={() => {
                setSearch('');
                selectCategory('all');
              }}
              className="btn-outline mt-8"
            >
              Clear filters
            </button>
          </div>
        )}
      </div>

      <Footer />
    </div>
  );
}
