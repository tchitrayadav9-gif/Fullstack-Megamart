import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../redux/store';
import { productRequest, productListSuccess, productFail } from '../redux/slices/productSlice';
import api from '../services/api';
import { ProductCard } from '../components/ProductCard';
import { SlidersHorizontal, Star, X } from 'lucide-react';

const categories = [
  'Electronics',
  'Fashion',
  'Home & Furniture',
  'Grocery',
  'Beauty & Personal Care',
  'Sports & Fitness',
  'Books & Education',
  'Toys & Kids',
  'Kitchen Appliances',
  'Automotive'
];

interface ShopProps {
  darkMode: boolean;
  onShowToast: (message: string, type: 'success' | 'info') => void;
}

export const Shop: React.FC<ShopProps> = ({ darkMode, onShowToast }) => {
  const dispatch = useDispatch();
  const location = useLocation();

  // Route URL queries
  const queryParams = new URLSearchParams(location.search);
  const initialCategory = queryParams.get('category') || '';
  const initialKeyword = queryParams.get('keyword') || '';

  // Filter states
  const [keyword, setKeyword] = useState(initialKeyword);
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [selectedBrand, setSelectedBrand] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [minRating, setMinRating] = useState('');
  const [sort, setSort] = useState('newest');

  // UI state
  const [showFiltersMobile, setShowFiltersMobile] = useState(false);

  const { products, loading, error } = useSelector((state: RootState) => state.products);

  // Sync state if Route queries change
  useEffect(() => {
    setKeyword(queryParams.get('keyword') || '');
    setSelectedCategory(queryParams.get('category') || '');
  }, [location.search]);

  // Query executor
  const fetchFilteredProducts = async () => {
    dispatch(productRequest());
    try {
      const params: any = {};
      if (keyword) params.keyword = keyword;
      if (selectedCategory) params.category = selectedCategory;
      if (selectedBrand) params.brand = selectedBrand;
      if (minPrice) params.minPrice = minPrice;
      if (maxPrice) params.maxPrice = maxPrice;
      if (minRating) params.minRating = minRating;
      if (sort) params.sort = sort;

      const { data } = await api.get('/api/products', { params });
      dispatch(productListSuccess(data.products));
    } catch (err: any) {
      dispatch(productFail(err.response?.data?.message || err.message));
    }
  };

  useEffect(() => {
    fetchFilteredProducts();
  }, [keyword, selectedCategory, selectedBrand, minRating, sort]);

  const handlePriceApply = (e: React.FormEvent) => {
    e.preventDefault();
    fetchFilteredProducts();
  };

  const handleResetFilters = () => {
    setKeyword('');
    setSelectedCategory('');
    setSelectedBrand('');
    setMinPrice('');
    setMaxPrice('');
    setMinRating('');
    setSort('newest');
  };

  return (
    <div className="pt-24 pb-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="flex flex-col lg:flex-row gap-8">
        
        {/* 1. Sidebar Filters (Desktop) */}
        <aside className={`lg:w-64 shrink-0 space-y-6 hidden lg:block`}>
          <div className="flex items-center justify-between border-b pb-4 dark:border-zinc-850">
            <h2 className="font-bold text-lg flex items-center gap-2">
              <SlidersHorizontal className="w-5 h-5 text-violet-500" /> Filters
            </h2>
            <button
              onClick={handleResetFilters}
              className="text-xs text-zinc-400 hover:text-violet-500 transition-colors font-semibold"
            >
              Clear All
            </button>
          </div>

          {/* Category Filter */}
          <div className="space-y-3">
            <h3 className="font-semibold text-sm">Categories</h3>
            <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
              <button
                onClick={() => setSelectedCategory('')}
                className={`block w-full text-left text-xs py-1 rounded transition-colors ${
                  !selectedCategory ? 'text-violet-500 font-bold' : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                All Categories
              </button>
              {categories.map((cat, idx) => (
                <button
                  key={idx}
                  onClick={() => setSelectedCategory(cat)}
                  className={`block w-full text-left text-xs py-1 rounded transition-colors ${
                    selectedCategory === cat ? 'text-violet-500 font-bold' : 'text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Price Range Filter */}
          <div className="space-y-3">
            <h3 className="font-semibold text-sm">Price Range</h3>
            <form onSubmit={handlePriceApply} className="flex gap-2 items-center">
              <input
                type="number"
                placeholder="Min"
                value={minPrice}
                onChange={(e) => setMinPrice(e.target.value)}
                className={`w-full text-xs px-2.5 py-1.5 rounded-lg border outline-none ${
                  darkMode ? 'bg-zinc-900 border-zinc-800 text-zinc-200 focus:border-violet-500' : 'bg-white border-zinc-200 text-zinc-800'
                }`}
              />
              <span className="text-zinc-500 text-xs">to</span>
              <input
                type="number"
                placeholder="Max"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                className={`w-full text-xs px-2.5 py-1.5 rounded-lg border outline-none ${
                  darkMode ? 'bg-zinc-900 border-zinc-800 text-zinc-200 focus:border-violet-500' : 'bg-white border-zinc-200 text-zinc-800'
                }`}
              />
              <button
                type="submit"
                className="bg-violet-600 hover:bg-violet-700 text-white px-3 py-1.5 rounded-lg text-xs font-bold"
              >
                Go
              </button>
            </form>
          </div>

          {/* Ratings Filter */}
          <div className="space-y-3">
            <h3 className="font-semibold text-sm">Customer Review</h3>
            <div className="space-y-2">
              {[4, 3, 2].map((rating) => (
                <button
                  key={rating}
                  onClick={() => setMinRating(rating.toString())}
                  className={`flex items-center gap-1.5 text-xs text-left w-full transition-colors ${
                    minRating === rating.toString() ? 'text-violet-500 font-bold' : 'text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  <div className="flex text-amber-400">
                    {Array.from({ length: 5 }).map((_, idx) => (
                      <Star
                        key={idx}
                        className={`w-3.5 h-3.5 ${
                          idx < rating ? 'fill-current' : 'text-zinc-700'
                        }`}
                      />
                    ))}
                  </div>
                  <span>& Up</span>
                </button>
              ))}
            </div>
          </div>
        </aside>

        {/* 2. Main Content Grid */}
        <main className="flex-1 space-y-6">
          {/* Controls Header */}
          <div className={`p-4 rounded-2xl border flex flex-col sm:flex-row items-center justify-between gap-4 ${
            darkMode ? 'glass-panel border-zinc-800' : 'bg-white border-zinc-200 shadow-sm'
          }`}>
            <span className="text-xs text-zinc-400 font-medium">
              We found <span className="font-bold text-violet-500">{products.length}</span> premium products
            </span>

            <div className="flex items-center gap-4 w-full sm:w-auto justify-end">
              {/* Sort Select */}
              <div className="flex items-center gap-2">
                <span className="text-xs text-zinc-400 shrink-0">Sort By:</span>
                <select
                  value={sort}
                  onChange={(e) => setSort(e.target.value)}
                  className={`text-xs px-2.5 py-1.5 rounded-lg border outline-none font-semibold ${
                    darkMode ? 'bg-zinc-900 border-zinc-800 text-zinc-200' : 'bg-white border-zinc-200 text-zinc-800'
                  }`}
                >
                  <option value="newest">New Arrivals</option>
                  <option value="low-to-high">Price: Low to High</option>
                  <option value="high-to-low">Price: High to Low</option>
                  <option value="popular">Popularity</option>
                </select>
              </div>

              {/* Mobile Filter Toggle */}
              <button
                onClick={() => setShowFiltersMobile(true)}
                className={`lg:hidden p-2 rounded-lg border hover:bg-zinc-850 ${
                  darkMode ? 'border-zinc-800 bg-zinc-900/50' : 'border-zinc-200 bg-zinc-50'
                }`}
                aria-label="Toggle filters menu"
              >
                <SlidersHorizontal className="w-4.5 h-4.5" />
              </button>
            </div>
          </div>

          {/* Product Items Display */}
          {loading ? (
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-6">
              {Array.from({ length: 6 }).map((_, idx) => (
                <div key={idx} className="h-80 rounded-2xl skeleton-shimmer w-full" />
              ))}
            </div>
          ) : error ? (
            <div className="text-center py-12 text-red-500 font-bold">{error}</div>
          ) : products.length === 0 ? (
            <div className="text-center py-20 space-y-4">
              <span className="text-4xl">🔍</span>
              <h3 className="font-bold text-lg">No products found</h3>
              <p className="text-sm text-zinc-400 max-w-sm mx-auto">
                We couldn't find matches. Try adjusting your sidebar filters or keyword search.
              </p>
              <button
                onClick={handleResetFilters}
                className="bg-violet-600 text-white font-semibold text-xs px-5 py-2 rounded-full hover:bg-violet-750"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-6">
              {products.map((p) => (
                <ProductCard key={p._id} product={p} darkMode={darkMode} onShowToast={onShowToast} />
              ))}
            </div>
          )}
        </main>
      </div>

      {/* 3. Mobile Filters Slide-over Menu */}
      {showFiltersMobile && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-xs" onClick={() => setShowFiltersMobile(false)} />
          
          <div className={`relative w-80 h-full p-6 flex flex-col shadow-2xl animate-slide-left ${
            darkMode ? 'bg-zinc-950 text-zinc-100' : 'bg-white text-zinc-800'
          }`}>
            <div className="flex items-center justify-between border-b pb-4 mb-6 dark:border-zinc-900">
              <h2 className="font-bold text-lg flex items-center gap-2">
                <SlidersHorizontal className="w-5 h-5 text-violet-500" /> Filters
              </h2>
              <button onClick={() => setShowFiltersMobile(false)}>
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto space-y-6 pr-2">
              {/* Category Filter */}
              <div className="space-y-3">
                <h3 className="font-semibold text-sm">Categories</h3>
                <div className="space-y-1.5">
                  <button
                    onClick={() => { setSelectedCategory(''); setShowFiltersMobile(false); }}
                    className={`block w-full text-left text-xs py-1.5 rounded ${
                      !selectedCategory ? 'text-violet-500 font-bold' : 'text-zinc-400'
                    }`}
                  >
                    All Categories
                  </button>
                  {categories.map((cat, idx) => (
                    <button
                      key={idx}
                      onClick={() => { setSelectedCategory(cat); setShowFiltersMobile(false); }}
                      className={`block w-full text-left text-xs py-1.5 rounded ${
                        selectedCategory === cat ? 'text-violet-500 font-bold' : 'text-zinc-400'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              {/* Ratings Filter */}
              <div className="space-y-3">
                <h3 className="font-semibold text-sm">Customer Review</h3>
                <div className="space-y-2.5">
                  {[4, 3, 2].map((rating) => (
                    <button
                      key={rating}
                      onClick={() => { setMinRating(rating.toString()); setShowFiltersMobile(false); }}
                      className={`flex items-center gap-1.5 text-xs text-left w-full ${
                        minRating === rating.toString() ? 'text-violet-500 font-bold' : 'text-zinc-400'
                      }`}
                    >
                      <div className="flex text-amber-400">
                        {Array.from({ length: 5 }).map((_, idx) => (
                          <Star key={idx} className={`w-3.5 h-3.5 ${idx < rating ? 'fill-current' : 'text-zinc-700'}`} />
                        ))}
                      </div>
                      <span>& Up</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="pt-4 border-t dark:border-zinc-900 mt-auto">
              <button
                onClick={() => { handleResetFilters(); setShowFiltersMobile(false); }}
                className="w-full text-center bg-zinc-800 text-white dark:bg-white dark:text-zinc-900 py-2.5 rounded-lg text-sm font-semibold hover:opacity-90"
              >
                Clear All Filters
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
