import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../redux/store';
import {
  productRequest,
  productDetailsSuccess,
  productFail,
  productListSuccess
} from '../redux/slices/productSlice';
import { addToCart } from '../redux/slices/cartSlice';
import { updateWishlistSuccess } from '../redux/slices/authSlice';
import api from '../services/api';
import { ProductCard } from '../components/ProductCard';
import { Star, Heart, ShoppingBag, Plus, Minus, Tag, Calendar } from 'lucide-react';

interface ProductDetailsProps {
  darkMode: boolean;
  onShowToast: (message: string, type: 'success' | 'info') => void;
}

export const ProductDetails: React.FC<ProductDetailsProps> = ({ darkMode, onShowToast }) => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { productDetails, products, loading, error } = useSelector((state: RootState) => state.products);
  const { userInfo } = useSelector((state: RootState) => state.auth);

  // Local Page UI states
  const [selectedImage, setSelectedImage] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [reviewSubmitLoading, setReviewSubmitLoading] = useState(false);

  const isWishlisted = userInfo?.wishlist?.includes(productDetails?._id || '') || false;

  useEffect(() => {
    const fetchProductDetails = async () => {
      if (!id) return;
      dispatch(productRequest());
      try {
        const { data } = await api.get(`/api/products/${id}`);
        dispatch(productDetailsSuccess(data));
        setSelectedImage(data.images[0]);

        // Load similar items in the category
        const catalogResponse = await api.get('/api/products', {
          params: { category: data.category }
        });
        dispatch(productListSuccess(catalogResponse.data.products));
      } catch (err: any) {
        dispatch(productFail(err.response?.data?.message || err.message));
      }
    };
    fetchProductDetails();
  }, [id, dispatch]);

  const handleWishlistToggle = async () => {
    if (!userInfo) {
      navigate('/login');
      return;
    }
    if (!productDetails) return;

    try {
      const { data } = await api.post('/api/auth/wishlist', { productId: productDetails._id });
      dispatch(updateWishlistSuccess(data));
      onShowToast(isWishlisted ? 'Removed from Wishlist' : 'Added to Wishlist', 'info');
    } catch (err: any) {
      console.error(err);
    }
  };

  const handleAddToCart = () => {
    if (!productDetails) return;
    dispatch(
      addToCart({
        product: productDetails._id,
        name: productDetails.name,
        price: productDetails.price,
        quantity,
        image: productDetails.images[0],
        stock: productDetails.stock,
        discount: productDetails.discount
      })
    );
    onShowToast(`${productDetails.name} added to cart!`, 'success');
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userInfo) {
      navigate('/login');
      return;
    }
    if (!productDetails || !reviewComment.trim()) return;

    setReviewSubmitLoading(true);
    try {
      await api.post(`/api/products/${productDetails._id}/reviews`, {
        rating: reviewRating,
        comment: reviewComment
      });

      // Reload product details to show new review
      const { data } = await api.get(`/api/products/${productDetails._id}`);
      dispatch(productDetailsSuccess(data));

      setReviewComment('');
      setReviewRating(5);
      onShowToast('Review submitted successfully!', 'success');
    } catch (err: any) {
      onShowToast(err.response?.data?.message || 'Failed to submit review', 'info');
    } finally {
      setReviewSubmitLoading(false);
    }
  };

  if (loading && !productDetails) {
    return (
      <div className="pt-24 max-w-7xl mx-auto px-4 py-20 flex justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-violet-600" />
      </div>
    );
  }

  if (error || !productDetails) {
    return (
      <div className="pt-24 max-w-7xl mx-auto px-4 py-20 text-center text-red-500 font-bold">
        {error || 'Product not found'}
      </div>
    );
  }

  const finalPrice = productDetails.price * (1 - productDetails.discount / 100);
  const relatedProducts = products.filter((p) => p._id !== productDetails._id).slice(0, 4);

  return (
    <div className="pt-24 pb-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
      
      {/* 1. Main Specs Segment */}
      <div className="flex flex-col md:flex-row gap-8 lg:gap-12">
        {/* Left Column: Image Viewer */}
        <div className="md:w-1/2 space-y-4">
          <div className={`aspect-square overflow-hidden rounded-3xl border ${
            darkMode ? 'border-zinc-800 bg-zinc-900/50' : 'border-zinc-200 bg-zinc-105'
          }`}>
            <img
              src={selectedImage || productDetails.images[0]}
              alt={productDetails.name}
              className="w-full h-full object-cover transition-transform duration-300 hover:scale-105"
            />
          </div>

          {/* Gallery Selector */}
          {productDetails.images.length > 1 && (
            <div className="flex gap-3 overflow-x-auto pb-1">
              {productDetails.images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setSelectedImage(img)}
                  className={`w-20 h-20 border-2 rounded-xl overflow-hidden shrink-0 transition-colors ${
                    (selectedImage || productDetails.images[0]) === img ? 'border-violet-500' : 'border-zinc-800'
                  }`}
                >
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right Column: Descriptions */}
        <div className="md:w-1/2 space-y-6">
          <div className="space-y-2">
            <span className="text-xs font-bold tracking-widest text-violet-500 uppercase">
              {productDetails.brand} &bull; {productDetails.category}
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight leading-tight">
              {productDetails.name}
            </h1>

            {/* Ratings Summary */}
            <div className="flex items-center gap-2">
              <div className="flex text-amber-400">
                {Array.from({ length: 5 }).map((_, idx) => (
                  <Star
                    key={idx}
                    className={`w-4 h-4 ${
                      idx < Math.round(productDetails.rating) ? 'fill-current' : 'text-zinc-700'
                    }`}
                  />
                ))}
              </div>
              <span className="text-xs font-semibold text-zinc-400">
                {productDetails.rating.toFixed(1)} Rating ({productDetails.reviews.length} Reviews)
              </span>
            </div>
          </div>

          <hr className={darkMode ? 'border-zinc-850' : 'border-zinc-200'} />

          {/* Pricing Block */}
          <div className="flex items-baseline gap-3">
            {productDetails.discount > 0 ? (
              <>
                <span className="text-2xl font-black text-violet-500">${finalPrice.toFixed(2)}</span>
                <span className="text-sm text-zinc-400 line-through">${productDetails.price.toFixed(2)}</span>
                <span className="text-xs bg-red-500/10 text-red-500 font-bold px-2 py-0.5 rounded flex items-center gap-0.5">
                  <Tag className="w-3.5 h-3.5" /> Save {productDetails.discount}%
                </span>
              </>
            ) : (
              <span className="text-2xl font-black">${productDetails.price.toFixed(2)}</span>
            )}
          </div>

          <p className={`text-sm leading-relaxed ${darkMode ? 'text-zinc-400' : 'text-zinc-650'}`}>
            {productDetails.description}
          </p>

          {/* Inventory status */}
          <div className="flex items-center gap-2 text-xs">
            <span className={`w-2.5 h-2.5 rounded-full ${productDetails.stock > 0 ? 'bg-emerald-500' : 'bg-red-500'}`} />
            <span className="font-semibold">
              {productDetails.stock > 0 ? `In Stock (${productDetails.stock} units available)` : 'Out of Stock'}
            </span>
          </div>

          {/* CTA controls */}
          {productDetails.stock > 0 && (
            <div className="flex flex-col sm:flex-row gap-4 pt-2">
              {/* Quantity Counter */}
              <div className={`flex items-center rounded-full border px-4 py-1.5 self-start ${
                darkMode ? 'border-zinc-800' : 'border-zinc-200'
              }`}>
                <button
                  onClick={() => setQuantity((prev) => Math.max(1, prev - 1))}
                  className="p-1 hover:text-violet-500"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-12 text-center text-sm font-bold">{quantity}</span>
                <button
                  onClick={() => setQuantity((prev) => Math.min(productDetails.stock, prev + 1))}
                  className="p-1 hover:text-violet-500"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              {/* Add to Cart CTA */}
              <button
                onClick={handleAddToCart}
                className="bg-violet-600 hover:bg-violet-700 text-white font-semibold px-8 py-2.5 rounded-full flex items-center justify-center gap-2 text-sm transition-colors grow shadow-lg shadow-violet-600/30"
              >
                <ShoppingBag className="w-4.5 h-4.5" /> Add to Cart
              </button>

              {/* Wishlist CTA */}
              <button
                onClick={handleWishlistToggle}
                className={`p-3 rounded-full border transition-colors flex items-center justify-center ${
                  isWishlisted
                    ? 'border-red-500 bg-red-500/10 text-red-500'
                    : 'border-zinc-800 hover:bg-zinc-800'
                }`}
                aria-label="Add to wishlist"
              >
                <Heart className="w-5 h-5 fill-current" />
              </button>
            </div>
          )}

          {/* Specs Sheet Grid */}
          {Object.keys(productDetails.specifications || {}).length > 0 && (
            <div className={`p-5 rounded-2xl border space-y-3 text-xs ${
              darkMode ? 'glass-panel border-zinc-850' : 'bg-zinc-50 border-zinc-200'
            }`}>
              <h3 className="font-bold text-sm">Specifications</h3>
              <div className="grid grid-cols-2 gap-y-2 gap-x-4">
                {Object.entries(productDetails.specifications).map(([key, val]) => (
                  <div key={key} className="flex flex-col sm:flex-row sm:justify-between border-b dark:border-zinc-900 pb-1.5">
                    <span className="text-zinc-500 font-semibold">{key}</span>
                    <span className={darkMode ? 'text-zinc-300' : 'text-zinc-800'}>{val}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 2. Reviews Segment */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Review list */}
        <div className="lg:col-span-2 space-y-6">
          <h2 className="text-lg font-bold">Customer Reviews</h2>
          {productDetails.reviews.length === 0 ? (
            <p className="text-sm text-zinc-400">No reviews yet. Be the first to review this product!</p>
          ) : (
            <div className="space-y-4">
              {productDetails.reviews.map((rev) => (
                <div
                  key={rev._id}
                  className={`p-4 rounded-xl border space-y-2 text-xs ${
                    darkMode ? 'glass-panel border-zinc-850' : 'bg-white shadow-sm border-zinc-200'
                  }`}
                >
                  <div className="flex justify-between items-center">
                    <span className="font-bold">{rev.name}</span>
                    <div className="flex items-center gap-1.5 text-zinc-400">
                      <Calendar className="w-3.5 h-3.5" />
                      <span>{new Date(rev.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                  <div className="flex text-amber-400">
                    {Array.from({ length: 5 }).map((_, idx) => (
                      <Star key={idx} className={`w-3.5 h-3.5 ${idx < rev.rating ? 'fill-current' : 'text-zinc-700'}`} />
                    ))}
                  </div>
                  <p className={darkMode ? 'text-zinc-400' : 'text-zinc-650'}>{rev.comment}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Add Review Form */}
        <div>
          <div className={`p-6 rounded-2xl border space-y-4 ${
            darkMode ? 'glass-panel border-zinc-800' : 'bg-white border-zinc-200 shadow-sm'
          }`}>
            <h3 className="font-bold text-sm">Write a Customer Review</h3>
            {userInfo ? (
              userInfo.role === 'customer' ? (
                <form onSubmit={handleReviewSubmit} className="space-y-3">
                  <div className="space-y-1.5">
                    <label className="text-xs text-zinc-400 block">Rating</label>
                    <select
                      value={reviewRating}
                      onChange={(e) => setReviewRating(Number(e.target.value))}
                      className={`w-full text-xs px-3 py-2 rounded-lg border outline-none ${
                        darkMode ? 'bg-zinc-900 border-zinc-800 text-zinc-200' : 'bg-white border-zinc-200'
                      }`}
                    >
                      <option value="5">5 - Excellent</option>
                      <option value="4">4 - Good</option>
                      <option value="3">3 - Average</option>
                      <option value="2">2 - Poor</option>
                      <option value="1">1 - Terrible</option>
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs text-zinc-400 block">Comment</label>
                    <textarea
                      rows={3}
                      placeholder="Share your thoughts about this product..."
                      value={reviewComment}
                      onChange={(e) => setReviewComment(e.target.value)}
                      className={`w-full text-xs px-3 py-2 rounded-lg border outline-none ${
                        darkMode ? 'bg-zinc-900 border-zinc-800 text-zinc-200' : 'bg-white border-zinc-200'
                      }`}
                      required
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={reviewSubmitLoading}
                    className="w-full bg-violet-600 hover:bg-violet-700 text-white font-semibold py-2 rounded-lg text-xs transition-colors"
                  >
                    {reviewSubmitLoading ? 'Submitting...' : 'Submit Review'}
                  </button>
                </form>
              ) : (
                <p className="text-xs text-zinc-400">Only customer accounts can submit reviews.</p>
              )
            ) : (
              <p className="text-xs text-zinc-400">
                Please{' '}
                <span onClick={() => navigate('/login')} className="text-violet-500 font-bold underline cursor-pointer">
                  sign in
                </span>{' '}
                to leave a review.
              </p>
            )}
          </div>
        </div>
      </div>

      {/* 3. Related Products Slider */}
      {relatedProducts.length > 0 && (
        <section className="space-y-6">
          <h2 className="text-lg sm:text-xl font-bold">Similar Products You May Like</h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {relatedProducts.map((p) => (
              <ProductCard key={p._id} product={p} darkMode={darkMode} onShowToast={onShowToast} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
