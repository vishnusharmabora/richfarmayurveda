import { FormEvent, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, Leaf, ShieldCheck, Truck, RotateCcw, Search, Sprout } from 'lucide-react';
import { api } from '../lib/api';
import { Product } from '../lib/types';
import { CATEGORY_TILES, HERBS, IMAGES, SITE } from '../lib/site';
import ProductCard from '../components/ProductCard';
import Footer from '../components/Footer';
import SmartImage from '../components/SmartImage';
import { BotanicalPanel, Flourish, Seal, Sprig } from '../components/brand/Botanical';

function SectionHeading({ eyebrow, title, children }: { eyebrow: string; title: React.ReactNode; children?: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
      <div className="max-w-2xl">
        <p className="eyebrow">{eyebrow}</p>
        <h2 className="mt-4 font-display text-4xl font-light leading-[1.05] text-green-950 md:text-[3.4rem]">{title}</h2>
      </div>
      {children}
    </div>
  );
}

export default function HomePage() {
  const navigate = useNavigate();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [trackId, setTrackId] = useState('');

  useEffect(() => {
    api<Product[]>('/products?limit=8')
      .then(setProducts)
      .catch(() => setProducts([]))
      .finally(() => setLoading(false));
  }, []);

  function track(e: FormEvent) {
    e.preventDefault();
    navigate(`/track${trackId.trim() ? `?id=${encodeURIComponent(trackId.trim())}` : ''}`);
  }

  return (
    <div className="min-h-screen">
      {/* ───────── Hero ───────── */}
      <section className="relative overflow-hidden">
        <Sprig className="pointer-events-none absolute -left-16 top-10 hidden h-[520px] text-green-900/[0.06] lg:block" />
        <div className="container-site grid grid-cols-1 items-center gap-14 pb-20 pt-10 lg:grid-cols-12 lg:pb-28 lg:pt-14">
          <div className="relative z-10 min-w-0 lg:col-span-6">
            <div className="flex items-center gap-4 text-gold-700 animate-fade-in">
              <Flourish />
              <p className="eyebrow">Rooted in Ayurveda · Grown on our farm</p>
            </div>

            <h1
              className="mt-8 font-display text-[clamp(3rem,7.2vw,6.4rem)] font-light leading-[0.95] text-green-950 animate-slide-up"
              style={{ animationDelay: '80ms' }}
            >
              Ancient remedies,
              <br />
              <em className="font-normal text-gold-600">grown</em> with care.
            </h1>

            <p className="mt-6 font-deva text-2xl text-gold-700 animate-slide-up" style={{ animationDelay: '180ms' }}>
              प्रकृति की शक्ति, आपके घर तक
            </p>

            <p className="mt-6 max-w-md text-[17px] leading-relaxed text-ink-soft animate-slide-up" style={{ animationDelay: '260ms' }}>
              Churnas, oils and daily blends made the traditional way, from herbs we grow and source with care.
              Nothing synthetic, nothing hurried.
            </p>

            <div className="mt-10 flex flex-wrap items-center gap-6 animate-slide-up" style={{ animationDelay: '340ms' }}>
              <Link to="/products" className="btn-primary group">
                Shop the apothecary
                <ArrowRight size={18} className="transition-transform duration-300 group-hover:translate-x-1" />
              </Link>
              <a href="#needs" className="link-underline text-sm text-green-900">
                Find your ritual
              </a>
            </div>

            <ul className="mt-14 grid max-w-lg grid-cols-3 gap-4 border-t border-ink/10 pt-6 animate-fade-in" style={{ animationDelay: '500ms' }}>
              {[
                { icon: Sprout, label: 'Farm-grown herbs' },
                { icon: Leaf, label: 'Small batches' },
                { icon: Truck, label: 'Delivered across India' },
              ].map(({ icon: Icon, label }) => (
                <li key={label} className="flex flex-col gap-2 text-[13px] leading-snug text-ink-soft sm:flex-row sm:items-center">
                  <Icon size={18} strokeWidth={1.5} className="flex-shrink-0 text-green-600" />
                  {label}
                </li>
              ))}
            </ul>
          </div>

          {/* Composition */}
          <div className="relative mx-auto w-full max-w-[520px] lg:col-span-6 lg:mr-0">
            <div className="absolute -right-10 top-10 h-[85%] w-[85%] rounded-full bg-ivory-200" aria-hidden="true" />
            <div className="relative ml-auto aspect-[4/5] w-[82%] arch shadow-lift animate-reveal">
              <SmartImage
                src={IMAGES.hero}
                alt="Ayurvedic herbs and remedies from Rich Farm"
                loading="eager"
                className="h-full w-full object-cover"
                fallback={<BotanicalPanel tone="#33512E" />}
              />
            </div>
            <div
              className="absolute -bottom-6 left-0 aspect-[3/4] w-[38%] arch border-[6px] border-ivory shadow-lift animate-slide-up"
              style={{ animationDelay: '600ms' }}
            >
              <SmartImage
                src={IMAGES.ritual}
                alt="A daily Ayurvedic ritual"
                className="h-full w-full object-cover"
                fallback={<BotanicalPanel tone="#A97425" />}
              />
            </div>
            <Seal className="absolute -left-2 top-4 h-28 w-28 drop-shadow-xl md:h-32 md:w-32" />
            <div
              className="absolute -right-2 bottom-12 rounded-2xl bg-ivory-50/95 px-5 py-4 shadow-lift backdrop-blur animate-float md:-right-6"
            >
              <p className="eyebrow !text-[10px]">Free delivery</p>
              <p className="mt-1 font-display text-lg text-green-950">on orders above ₹{SITE.freeDeliveryMin}</p>
            </div>
          </div>
        </div>
      </section>

      {/* ───────── Herb ticker ───────── */}
      <section className="overflow-hidden bg-green-900 py-6 text-ivory-50" aria-label="Herbs we work with">
        <div className="marquee">
          {[...HERBS, ...HERBS].map((herb, i) => (
            <div key={i} className="flex items-center gap-10 pr-10">
              <span className="flex items-baseline gap-3 whitespace-nowrap">
                <span className="font-display text-3xl font-light italic">{herb.en}</span>
                <span className="font-deva text-base text-gold-300">{herb.hi}</span>
              </span>
              <svg viewBox="0 0 12 12" className="h-2.5 w-2.5 text-gold-400" aria-hidden="true">
                <path d="M6 0l6 6-6 6-6-6z" fill="currentColor" />
              </svg>
            </div>
          ))}
        </div>
      </section>

      {/* ───────── Shop by need ───────── */}
      <section id="needs" className="container-site scroll-mt-24 py-24 lg:py-32">
        <SectionHeading
          eyebrow="Shop by need"
          title={
            <>
              Find the ritual your body <em className="text-gold-600">is asking for</em>.
            </>
          }
        >
          <Link to="/products" className="link-underline self-start text-sm text-green-900 md:self-auto">
            Browse everything <ArrowUpRight size={16} />
          </Link>
        </SectionHeading>

        <div className="-mx-5 mt-14 flex snap-x snap-mandatory gap-5 overflow-x-auto px-5 pb-4 scrollbar-hide sm:-mx-8 sm:px-8 lg:mx-0 lg:grid lg:grid-cols-5 lg:overflow-visible lg:px-0">
          {CATEGORY_TILES.map((tile) => (
            <Link
              key={tile.value}
              to={`/products?category=${tile.value}`}
              className="group w-[62vw] flex-shrink-0 snap-start sm:w-[38vw] lg:w-auto"
            >
              <div className="aspect-[3/4] arch-full transition-shadow duration-500 group-hover:shadow-lift">
                <SmartImage
                  src={tile.image}
                  alt={tile.label}
                  className="h-full w-full object-cover transition-transform duration-[1.2s] group-hover:scale-105"
                  fallback={<BotanicalPanel tone={tile.tone} />}
                />
              </div>
              <div className="mt-5 flex items-start justify-between gap-3">
                <div>
                  <h3 className="font-display text-xl text-green-950">{tile.label}</h3>
                  <p className="mt-0.5 font-deva text-sm text-gold-700">{tile.hi}</p>
                  <p className="mt-2 text-sm text-ink-muted">{tile.blurb}</p>
                </div>
                <span className="mt-1 flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full border border-ink/15 transition-all duration-300 group-hover:border-green-900 group-hover:bg-green-900 group-hover:text-ivory-50">
                  <ArrowUpRight size={16} />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ───────── The apothecary ───────── */}
      <section className="bg-ivory-200/60 py-24 lg:py-32">
        <div className="container-site">
          <SectionHeading
            eyebrow="The apothecary"
            title={
              <>
                Small-batch formulations, <em className="text-gold-600">honestly made</em>.
              </>
            }
          >
            <Link to="/products" className="btn-outline self-start md:self-auto">
              View all products <ArrowRight size={16} />
            </Link>
          </SectionHeading>

          {loading ? (
            <div className="mt-14 grid grid-cols-2 gap-x-5 gap-y-12 lg:grid-cols-4">
              {[...Array(4)].map((_, i) => (
                <div key={i}>
                  <div className="aspect-[4/5] arch animate-shimmer" />
                  <div className="mt-5 h-3 w-1/3 rounded animate-shimmer" />
                  <div className="mt-3 h-5 w-2/3 rounded animate-shimmer" />
                </div>
              ))}
            </div>
          ) : products.length > 0 ? (
            <div className="mt-14 grid grid-cols-2 gap-x-5 gap-y-14 lg:grid-cols-4 stagger-children">
              {products.slice(0, 8).map((p, i) => (
                <ProductCard key={p.id} product={p} index={i} />
              ))}
            </div>
          ) : (
            <div className="mt-14 flex flex-col items-center rounded-[2rem] border border-dashed border-ink/15 px-6 py-20 text-center">
              <Sprout size={32} strokeWidth={1.3} className="text-green-600" />
              <p className="mt-4 font-display text-2xl text-green-950">A new harvest is on its way</p>
              <p className="mt-2 max-w-sm text-sm text-ink-muted">Our first products are being prepared. Check back soon.</p>
            </div>
          )}
        </div>
      </section>

      {/* ───────── Philosophy ───────── */}
      <section id="story" className="container-site grid grid-cols-1 scroll-mt-24 items-center gap-16 py-24 lg:grid-cols-2 lg:py-32">
        <div className="relative mx-auto w-full max-w-[480px]">
          <div className="aspect-[4/5] arch shadow-lift">
            <SmartImage
              src={IMAGES.story}
              alt="Herbs drying on the farm"
              className="h-full w-full object-cover"
              fallback={<BotanicalPanel tone="#5C7F4D" />}
            />
          </div>
          <div className="absolute -bottom-8 -right-4 max-w-[220px] rounded-2xl bg-green-950 p-6 text-ivory-50 shadow-lift md:-right-10">
            <p className="font-display text-lg italic leading-snug">“When diet is right, medicine is of no need.”</p>
            <p className="mt-3 text-[11px] uppercase tracking-[0.2em] text-gold-300">Ayurvedic proverb</p>
          </div>
        </div>

        <div>
          <p className="eyebrow">Our philosophy</p>
          <h2 className="mt-4 font-display text-4xl font-light leading-[1.05] text-green-950 md:text-[3.4rem]">
            From soil to shelf, <em className="text-gold-600">nothing in between</em>.
          </h2>
          <p className="mt-6 max-w-lg text-[17px] leading-relaxed text-ink-soft">
            Ayurveda asks for patience: the right herb, harvested at the right time, prepared without shortcuts. That is
            the only way we know how to work.
          </p>

          <dl className="mt-12 grid gap-x-10 sm:grid-cols-2">
            {[
              { n: '01', title: '100% natural', desc: 'No synthetic chemicals, preservatives or artificial colours.' },
              { n: '02', title: 'Farm sourced', desc: 'Herbs grown on our own farm or by growers we know by name.' },
              { n: '03', title: 'Lab tested', desc: 'Every batch is checked for purity and safety before it ships.' },
              { n: '04', title: 'Pan-India delivery', desc: 'Packed by hand and sent safely to your door, anywhere in India.' },
            ].map((item) => (
              <div key={item.n} className="border-t border-ink/10 py-6">
                <dt className="flex items-baseline gap-4">
                  <span className="font-display text-sm italic text-gold-600">{item.n}</span>
                  <span className="font-display text-xl text-green-950">{item.title}</span>
                </dt>
                <dd className="mt-2 pl-9 text-sm leading-relaxed text-ink-muted">{item.desc}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* ───────── Promises ───────── */}
      <section className="border-y border-ink/10 bg-ivory-50">
        <div className="container-site grid grid-cols-2 divide-ink/10 lg:grid-cols-4 lg:divide-x">
          {[
            { icon: Truck, title: 'Free delivery', desc: `On orders above ₹${SITE.freeDeliveryMin}` },
            { icon: ShieldCheck, title: 'Secure checkout', desc: 'UPI, cards & netbanking via Razorpay' },
            { icon: RotateCcw, title: 'Easy returns', desc: 'Something wrong? We will make it right' },
            { icon: Leaf, title: 'Pure & natural', desc: 'Nothing synthetic, ever' },
          ].map(({ icon: Icon, title, desc }) => (
            <div key={title} className="flex flex-col gap-3 px-2 py-10 sm:flex-row sm:items-center sm:gap-4 lg:px-8">
              <span className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-green-50 text-green-700">
                <Icon size={20} strokeWidth={1.5} />
              </span>
              <div>
                <p className="font-display text-lg text-green-950">{title}</p>
                <p className="text-[13px] text-ink-muted">{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ───────── Track ───────── */}
      <section className="container-site py-24">
        <div className="relative overflow-hidden rounded-[2.5rem] bg-hero-gradient px-6 py-16 text-center md:px-16 md:py-20">
          <Sprig className="pointer-events-none absolute -left-6 bottom-0 h-72 text-ivory-50/10" />
          <Sprig className="pointer-events-none absolute -right-6 top-0 h-72 rotate-180 text-ivory-50/10" />
          <p className="eyebrow !text-gold-300">Already ordered?</p>
          <h2 className="mx-auto mt-4 max-w-xl font-display text-4xl font-light text-ivory-50 md:text-5xl">
            Follow your parcel, <em className="text-gold-300">step by step</em>.
          </h2>
          <form onSubmit={track} className="relative mx-auto mt-10 flex max-w-lg flex-col gap-3 sm:flex-row">
            <input
              type="text"
              value={trackId}
              onChange={(e) => setTrackId(e.target.value.toUpperCase())}
              placeholder="Order ID, e.g. RFA-123456"
              aria-label="Order ID"
              className="flex-1 rounded-full border border-ivory-50/20 !bg-ivory-50/10 px-6 py-4 font-mono text-ivory-50 placeholder:text-ivory-200/50 focus:border-gold-300 focus:outline-none"
            />
            <button type="submit" className="btn-gold">
              <Search size={18} /> Track
            </button>
          </form>
        </div>
      </section>

      <Footer />
    </div>
  );
}
