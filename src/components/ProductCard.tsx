import { Link } from 'react-router-dom';
import { ShoppingCart, Star } from 'lucide-react';
import { Product } from '../lib/types';
import { useCart } from '../context/CartContext';

interface Props {
  product: Product;
}

export default function ProductCard({ product }: Props) {
  const { addToCart } = useCart();
  const discount = Math.round(((product.mrp - product.price) / product.mrp) * 100);
  const image = product.images[0] || 'https://images.pexels.com/photos/1640777/pexels-photo-1640777.jpeg?auto=compress&cs=tinysrgb&w=600';

  return (
    <div className="bg-white rounded-2xl shadow-sm hover-lift group overflow-hidden border border-gray-100 animate-fade-in">
      <Link to={`/products/${product.id}`} className="block relative overflow-hidden">
        <img
          src={image}
          alt={product.name_en}
          className="w-full h-52 object-cover group-hover:scale-105 transition-transform duration-500"
        />
        {discount > 0 && (
          <span className="absolute top-3 left-3 bg-green-600 text-white text-xs font-bold px-2.5 py-1 rounded-full">
            {discount}% OFF
          </span>
        )}
        {product.stock <= 5 && product.stock > 0 && (
          <span className="absolute top-3 right-3 bg-orange-500 text-white text-xs font-bold px-2.5 py-1 rounded-full">
            Only {product.stock} left
          </span>
        )}
        {product.stock === 0 && (
          <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
            <span className="bg-white text-gray-800 font-bold px-4 py-2 rounded-full text-sm">Out of Stock</span>
          </div>
        )}
      </Link>

      <div className="p-4">
        <div className="flex items-start justify-between gap-2 mb-1">
          <Link to={`/products/${product.id}`}>
            <h3 className="font-semibold text-gray-800 leading-snug hover:text-green-700 transition-colors line-clamp-1">
              {product.name_en}
            </h3>
          </Link>
        </div>
        <p className="text-xs text-gray-400 mb-2">{product.name_hi}</p>

        <div className="flex items-center gap-1 mb-3">
          {[...Array(5)].map((_, i) => (
            <Star key={i} size={12} className="fill-gold-500 text-gold-500" />
          ))}
          <span className="text-xs text-gray-400 ml-1">(4.8)</span>
        </div>

        <div className="flex items-center gap-2 mb-4">
          <span className="text-lg font-bold text-green-700">₹{product.price}</span>
          {product.mrp > product.price && (
            <span className="text-sm text-gray-400 line-through">₹{product.mrp}</span>
          )}
        </div>

        <button
          onClick={() => addToCart(product)}
          disabled={product.stock === 0}
          className="w-full flex items-center justify-center gap-2 bg-green-700 hover:bg-green-800 disabled:bg-gray-200 disabled:text-gray-400 text-white font-semibold py-2.5 rounded-xl transition-colors text-sm"
        >
          <ShoppingCart size={16} />
          {product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
        </button>
      </div>
    </div>
  );
}
