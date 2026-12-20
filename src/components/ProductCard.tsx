import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Plus } from 'lucide-react';
import { Product, categoryLabel } from '../lib/types';
import { useCart } from '../context/CartContext';
import SmartImage from './SmartImage';
import { BotanicalPanel } from './brand/Botanical';

interface Props {
  product: Product;
  index?: number;
}

const TONES = ['#33512E', '#885B1F', '#5C7F4D', '#6A461A', '#46673B'];

export default function ProductCard({ product, index = 0 }: Props) {
  const { addToCart } = useCart();
  const [added, setAdded] = useState(false);
  const discount = product.mrp > product.price ? Math.round(((product.mrp - product.price) / product.mrp) * 100) : 0;
  const soldOut = product.stock === 0;
  const tone = TONES[index % TONES.length];

  function handleAdd() {
    addToCart(product);
    setAdded(true);
    setTimeout(() => setAdded(false), 1600);
  }

  return (
    <article className="group flex flex-col">
      <Link
        to={`/products/${product.id}`}
        className="relative block aspect-[4/5] arch bg-ivory-200 transition-shadow duration-500 group-hover:shadow-lift"
      >
        <SmartImage
          src={product.images[0]}
          alt={product.name_en}
          tone={tone}
          className="h-full w-full object-cover transition-transform duration-[1.2s] ease-out group-hover:scale-[1.06]"
          fallback={<BotanicalPanel tone={tone} />}
        />

        {discount > 0 && !soldOut && (
          <span className="chip absolute left-1/2 top-[13%] -translate-x-1/2 bg-ivory-50/95 text-clay shadow-sm">
            Save {discount}%
          </span>
        )}
        {product.stock > 0 && product.stock <= 5 && (
          <span className="chip absolute bottom-4 left-4 bg-green-950/80 text-ivory-50 backdrop-blur">
            Only {product.stock} left
          </span>
        )}
        {soldOut && (
          <div className="absolute inset-0 flex items-center justify-center bg-ivory/60 backdrop-blur-[2px]">
            <span className="chip bg-ink text-ivory-50">Sold out</span>
          </div>
        )}
      </Link>

      <div className="flex flex-1 flex-col pt-5">
        <div className="flex items-center gap-2 text-[10.5px] font-semibold uppercase tracking-[0.2em] text-gold-700">
          <span>No. {String(index + 1).padStart(2, '0')}</span>
          <span className="h-px w-4 bg-gold-600/40" />
          <span className="truncate">{categoryLabel(product.category)}</span>
        </div>

        <Link to={`/products/${product.id}`} className="mt-2">
          <h3 className="font-display text-lg font-medium leading-snug text-green-950 transition-colors group-hover:text-green-700 sm:text-xl">
            {product.name_en}
          </h3>
        </Link>
        {product.name_hi && <p className="mt-0.5 font-deva text-sm text-ink-muted">{product.name_hi}</p>}

        <div className="mt-auto flex items-end justify-between gap-3 pt-4">
          <div className="flex items-baseline gap-2">
            <span className="font-display text-xl font-semibold text-green-900">₹{product.price}</span>
            {product.mrp > product.price && <span className="text-sm text-ink-muted line-through">₹{product.mrp}</span>}
          </div>
          <button
            onClick={handleAdd}
            disabled={soldOut}
            aria-label={`Add ${product.name_en} to bag`}
            className={`flex h-11 items-center gap-1.5 rounded-full px-4 text-[13px] font-semibold transition-all duration-300 disabled:cursor-not-allowed disabled:opacity-40 ${
              added ? 'bg-gold-500 text-green-950' : 'bg-green-900 text-ivory-50 hover:bg-green-700'
            }`}
          >
            {added ? <Check size={16} /> : <Plus size={16} />}
            <span className="hidden sm:inline">{added ? 'Added' : 'Add'}</span>
          </button>
        </div>
      </div>
    </article>
  );
}
