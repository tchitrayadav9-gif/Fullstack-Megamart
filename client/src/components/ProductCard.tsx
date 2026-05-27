import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../redux/store';
import { Product } from '../types';
import { addToCart } from '../redux/slices/cartSlice';
import { updateWishlistSuccess } from '../redux/slices/authSlice';
import api from '../services/api';
import { Star, Heart, ShoppingBag, Percent } from 'lucide-react';

interface ProductCardProps {
  product: Product;
  darkMode: boolean;
  onShowToast: (message: string, type: 'success' | 'info') => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, darkMode, onShowToast }) => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { userInfo } = useSelector((state: RootState) => state.auth);
  const isWishlisted = userInfo?.wishlist?.includes(product._id) || false;

  const finalPrice = product.price * (1 - product.discount / 100);

  const handleWishlistToggle = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!userInfo) {
      navigate('/login');
      return;
    }

    try {
      const { data } = await api.post('/api/auth/wishlist', { productId: product._id });
      dispatch(updateWishlistSuccess(data));
      const msg = isWishlisted ? 'Removed from Wishlist' : 'Added to Wishlist';
      onShowToast(msg, 'info');
    } catch (err: any) {
      console.error(err);
    }
  };

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    dispatch(
      addToCart({
        product: product._id,
        name: product.name,
        price: product.price,
        quantity: 1,
        image: product.images[0],
        stock: product.stock,
        discount: product.discount
      })
    );
    onShowToast(`${product.name} added to cart!`, 'success');
  };

  return (
    <div
      onClick={() => navigate(`/product/${product._id}`)}
      className={`group cursor-pointer rounded-2xl overflow-hidden border transition-all duration-300 flex flex-col h-full ${
        darkMode ? 'glass-panel hover-glow border-zinc-800 text-zinc-100' : 'bg-white shadow-sm hover:shadow-md border-zinc-200 text-zinc-800'
      }`}
    >
      {/* Product Image */}
      <div className="relative aspect-square overflow-hidden bg-zinc-100 dark:bg-zinc-900">
        <img
          src={product.images[0]}
          alt={product.name}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
        />

        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5">
          {product.discount > 0 && (
            <span className="bg-red-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-0.5">
              <Percent className="w-3 h-3" /> {product.discount}% OFF
            </span>
          )}
          {product.stock === 0 && (
            <span className="bg-zinc-800 text-white text-[10px] font-semibold px-2 py-0.5 rounded-full">
              OUT OF STOCK
            </span>
          )}
        </div>

        {/* Wishlist Button */}
        <button
          onClick={handleWishlistToggle}
          className={`absolute top-3 right-3 p-2 rounded-full shadow-md backdrop-blur-md transition-colors ${
            isWishlisted
              ? 'bg-red-500 text-white'
              : 'bg-black/40 text-white hover:bg-black/60'
          }`}
          aria-label="Add to wishlist"
        >
          <Heart className="w-4 h-4 fill-current" />
        </button>
      </div>

      {/* Product Info */}
      <div className="p-4 flex-1 flex flex-col">
        <span className="text-[10px] font-bold tracking-widest text-violet-500 uppercase mb-1">
          {product.category}
        </span>
        <h3 className="font-semibold text-sm line-clamp-2 leading-tight group-hover:text-violet-500 transition-colors mb-2">
          {product.name}
        </h3>

        {/* Rating */}
        <div className="flex items-center gap-1 mb-3">
          <div className="flex text-amber-400">
            {Array.from({ length: 5 }).map((_, idx) => (
              <Star
                key={idx}
                className={`w-3.5 h-3.5 ${
                  idx < Math.round(product.rating || 0) ? 'fill-current' : 'text-zinc-600 dark:text-zinc-700'
                }`}
              />
            ))}
          </div>
          <span className="text-xs text-zinc-400">
            ({product.reviews?.length || 0})
          </span>
        </div>

        {/* Price & Cart CTA */}
        <div className="mt-auto flex items-center justify-between gap-2">
          <div className="flex flex-col">
            {product.discount > 0 ? (
              <>
                <span className="text-xs text-zinc-400 line-through">
                  ${product.price.toFixed(2)}
                </span>
                <span className="text-base font-bold text-violet-500">
                  ${finalPrice.toFixed(2)}
                </span>
              </>
            ) : (
              <span className="text-base font-bold">
                ${product.price.toFixed(2)}
              </span>
            )}
          </div>

          <button
            onClick={handleAddToCart}
            disabled={product.stock === 0}
            className={`p-2.5 rounded-full transition-colors ${
              product.stock === 0
                ? 'bg-zinc-800 text-zinc-500 cursor-not-allowed'
                : 'bg-violet-600 text-white hover:bg-violet-700'
            }`}
            aria-label="Add to cart"
          >
            <ShoppingBag className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
