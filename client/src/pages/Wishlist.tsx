import React, { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../redux/store';
import { productRequest, productListSuccess, productFail } from '../redux/slices/productSlice';
import { addToCart } from '../redux/slices/cartSlice';
import { updateWishlistSuccess } from '../redux/slices/authSlice';
import api from '../services/api';
import { Trash2, ShoppingCart, Heart } from 'lucide-react';

interface WishlistProps {
  darkMode: boolean;
  onShowToast: (message: string, type: 'success' | 'info') => void;
}

export const Wishlist: React.FC<WishlistProps> = ({ darkMode, onShowToast }) => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { userInfo } = useSelector((state: RootState) => state.auth);
  const { products, loading, error } = useSelector((state: RootState) => state.products);

  useEffect(() => {
    if (!userInfo) {
      navigate('/login?redirect=wishlist');
      return;
    }

    const fetchProducts = async () => {
      dispatch(productRequest());
      try {
        const { data } = await api.get('/api/products');
        dispatch(productListSuccess(data.products));
      } catch (err: any) {
        dispatch(productFail(err.response?.data?.message || err.message));
      }
    };
    fetchProducts();
  }, [userInfo, dispatch, navigate]);

  const handleRemove = async (productId: string) => {
    try {
      const { data } = await api.post('/api/auth/wishlist', { productId });
      dispatch(updateWishlistSuccess(data));
      onShowToast('Removed from Wishlist', 'info');
    } catch (err: any) {
      console.error(err);
    }
  };

  const handleAddToCart = (product: any) => {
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

  if (!userInfo) return null;

  const wishlistedItems = products.filter((p) => userInfo.wishlist?.includes(p._id));

  if (wishlistedItems.length === 0) {
    return (
      <div className="pt-24 max-w-7xl mx-auto px-4 py-20 text-center space-y-4">
        <div className="inline-flex p-4 rounded-full bg-violet-500/10 text-violet-500">
          <Heart className="w-10 h-10" />
        </div>
        <h2 className="text-xl font-bold">Your Wishlist is Empty</h2>
        <p className="text-sm text-zinc-400 max-w-sm mx-auto">
          Start exploring MegaMart and tap the heart icon to save products to your personal board.
        </p>
        <Link
          to="/shop"
          className="inline-block bg-violet-600 text-white font-semibold text-xs px-6 py-2.5 rounded-full hover:bg-violet-750"
        >
          Explore Shop
        </Link>
      </div>
    );
  }

  return (
    <div className="pt-24 pb-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <h1 className="text-2xl sm:text-3xl font-black mb-8">My Wishlist</h1>

      {loading ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          {Array.from({ length: 4 }).map((_, idx) => (
            <div key={idx} className="h-80 rounded-2xl skeleton-shimmer w-full" />
          ))}
        </div>
      ) : error ? (
        <div className="text-center py-12 text-red-500 font-bold">{error}</div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          {wishlistedItems.map((p) => {
            const finalPrice = p.price * (1 - p.discount / 100);
            return (
              <div
                key={p._id}
                className={`group rounded-2xl overflow-hidden border flex flex-col h-full transition-all duration-300 ${
                  darkMode ? 'glass-panel border-zinc-800' : 'bg-white shadow-sm border-zinc-200 text-zinc-800'
                }`}
              >
                {/* Image */}
                <div className="relative aspect-square overflow-hidden bg-zinc-100 dark:bg-zinc-900">
                  <img src={p.images[0]} alt={p.name} className="w-full h-full object-cover" />
                  <button
                    onClick={() => handleRemove(p._id)}
                    className="absolute top-3 right-3 p-2 bg-black/50 text-white hover:bg-red-500 rounded-full transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                {/* Details */}
                <div className="p-4 flex-1 flex flex-col justify-between">
                  <div className="space-y-1">
                    <span className="text-[10px] font-bold tracking-widest text-violet-500 uppercase">{p.category}</span>
                    <Link to={`/product/${p._id}`} className="font-bold text-sm leading-tight line-clamp-2 block hover:text-violet-500 transition-colors">
                      {p.name}
                    </Link>
                  </div>

                  <div className="mt-4 flex items-center justify-between">
                    <div className="flex flex-col">
                      {p.discount > 0 ? (
                        <>
                          <span className="text-xs text-zinc-400 line-through">${p.price.toFixed(2)}</span>
                          <span className="text-sm font-black text-violet-500">${finalPrice.toFixed(2)}</span>
                        </>
                      ) : (
                        <span className="text-sm font-black">${p.price.toFixed(2)}</span>
                      )}
                    </div>

                    <button
                      onClick={() => handleAddToCart(p)}
                      disabled={p.stock === 0}
                      className={`p-2 rounded-full ${
                        p.stock === 0 ? 'bg-zinc-800 text-zinc-500 cursor-not-allowed' : 'bg-violet-600 text-white hover:bg-violet-750'
                      }`}
                    >
                      <ShoppingCart className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
