import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ShoppingCart, ArrowLeft, Plus, Minus, Shield, Star, CheckCircle } from 'lucide-react';
import { api } from '../lib/api';
import { Product } from '../lib/types';
import { useCart } from '../context/CartContext';
import Footer from '../components/Footer';

export default function ProductDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { addToCart, items } = useCart();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [qty, setQty] = useState(1);
  const [addedMsg, setAddedMsg] = useState(false);
  const [activeImage, setActiveImage] = useState(0);

  useEffect(() => {
    if (!id) return;
    api<Product>(`/products/${id}`)
      .then(setProduct)
      .catch(() => setProduct(null))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen pt-24 flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-green-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen pt-24 flex flex-col items-center justify-center gap-4">
        <p className="text-xl text-gray-600">Product not found</p>
        <Link to="/products" className="text-green-700 font-semibold underline">Browse all products</Link>
      </div>
    );
  }

  const discount = Math.round(((product.mrp - product.price) / product.mrp) * 100);
  const cartItem = items.find(i => i.product.id === product.id);

  function handleAddToCart() {
    if (!product) return;
    addToCart(product, qty);
    setAddedMsg(true);
    setTimeout(() => setAddedMsg(false), 2000);
  }

  return (
    <div className="min-h-screen pt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-green-700 hover:text-green-800 mb-6 font-medium">
          <ArrowLeft size={18} /> Back
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
          {/* Images */}
          <div>
            <div className="bg-white rounded-2xl overflow-hidden shadow-sm mb-3">
              <img
                src={product.images[activeImage] || 'https://images.pexels.com/photos/1640777/pexels-photo-1640777.jpeg?auto=compress&cs=tinysrgb&w=600'}
                alt={product.name_en}
                className="w-full h-80 md:h-[420px] object-cover"
              />
            </div>
            {product.images.length > 1 && (
              <div className="flex gap-2">
                {product.images.map((img, i) => (
                  <button
                    key={i}
                    onClick={() => setActiveImage(i)}
                    className={`w-16 h-16 rounded-lg overflow-hidden border-2 transition-colors ${activeImage === i ? 'border-green-600' : 'border-transparent'}`}
                  >
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Details */}
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="bg-green-100 text-green-700 text-xs font-bold px-3 py-1 rounded-full uppercase">
                {product.category}
              </span>
              <span className="flex items-center gap-1 bg-green-50 text-green-700 text-xs px-3 py-1 rounded-full font-medium">
                <Shield size={12} /> 100% Natural
              </span>
            </div>

            <h1 className="font-display text-3xl font-bold text-gray-800 mb-1">{product.name_en}</h1>
            <p className="text-lg text-gray-400 mb-4" style={{ fontFamily: 'system-ui' }}>{product.name_hi}</p>

            <div className="flex items-center gap-1 mb-4">
              {[...Array(5)].map((_, i) => (
                <Star key={i} size={16} className="fill-gold-500 text-gold-500" />
              ))}
              <span className="text-sm text-gray-500 ml-1">4.8 (124 reviews)</span>
            </div>

            <div className="flex items-baseline gap-3 mb-6">
              <span className="text-4xl font-bold text-green-700">₹{product.price}</span>
              {product.mrp > product.price && (
                <>
                  <span className="text-xl text-gray-400 line-through">₹{product.mrp}</span>
                  <span className="bg-green-600 text-white text-sm font-bold px-3 py-1 rounded-full">
                    {discount}% OFF
                  </span>
                </>
              )}
            </div>

            <p className="text-gray-600 leading-relaxed mb-2">{product.description_en}</p>
            {product.description_hi && (
              <p className="text-gray-400 text-sm mb-6" style={{ fontFamily: 'system-ui' }}>{product.description_hi}</p>
            )}

            {product.benefits.length > 0 && (
              <div className="mb-6">
                <h3 className="font-semibold text-gray-800 mb-3">Key Benefits</h3>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {product.benefits.map(b => (
                    <li key={b} className="flex items-start gap-2 text-sm text-gray-600">
                      <CheckCircle size={16} className="text-green-600 flex-shrink-0 mt-0.5" />
                      {b}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Qty + CTA */}
            {product.stock > 0 ? (
              <div className="space-y-4">
                <div className="flex items-center gap-4">
                  <span className="text-sm font-medium text-gray-700">Quantity:</span>
                  <div className="flex items-center border border-gray-200 rounded-xl overflow-hidden">
                    <button
                      onClick={() => setQty(q => Math.max(1, q - 1))}
                      className="w-10 h-10 flex items-center justify-center text-gray-600 hover:bg-gray-50 transition-colors"
                    >
                      <Minus size={16} />
                    </button>
                    <span className="w-12 text-center font-semibold text-gray-800">{qty}</span>
                    <button
                      onClick={() => setQty(q => Math.min(product.stock, q + 1))}
                      className="w-10 h-10 flex items-center justify-center text-gray-600 hover:bg-gray-50 transition-colors"
                    >
                      <Plus size={16} />
                    </button>
                  </div>
                  <span className="text-xs text-gray-400">{product.stock} in stock</span>
                </div>

                <div className="flex gap-3">
                  <button
                    onClick={handleAddToCart}
                    className="flex-1 flex items-center justify-center gap-2 bg-green-700 hover:bg-green-800 text-white font-bold py-4 rounded-xl transition-all hover:shadow-md"
                  >
                    <ShoppingCart size={20} />
                    {addedMsg ? '✓ Added to Cart!' : 'Add to Cart'}
                  </button>
                  <Link
                    to="/cart"
                    className="flex-1 flex items-center justify-center gap-2 border-2 border-green-700 text-green-700 hover:bg-green-700 hover:text-white font-bold py-4 rounded-xl transition-all text-center"
                  >
                    {cartItem ? `View Cart (${cartItem.qty})` : 'Go to Cart'}
                  </Link>
                </div>
              </div>
            ) : (
              <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-red-600 text-center font-semibold">
                Out of Stock
              </div>
            )}

            {/* Trust badges */}
            <div className="flex flex-wrap gap-3 mt-6 pt-6 border-t border-gray-100">
              {['100% Natural', 'Lab Tested', 'Eco-Friendly', 'Free Delivery ₹499+'].map(badge => (
                <span key={badge} className="text-xs bg-green-50 text-green-700 border border-green-200 px-3 py-1.5 rounded-full font-medium">
                  ✓ {badge}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}
