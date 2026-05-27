import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../redux/store';
import { productRequest, productListSuccess, productFail } from '../redux/slices/productSlice';
import api from '../services/api';
import { ProductCard } from '../components/ProductCard';
import { ChevronLeft, ChevronRight, Sparkles, ArrowRight, Laptop, Shirt, Sofa, Apple, ShieldAlert, Award } from 'lucide-react';

const heroSlides = [
  {
    image: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1920&q=80',
    title: 'The Autumn Elegance',
    subtitle: 'Fashion Collection',
    description: 'Discover the latest trending designs with premium fabrics and tailored silhouettes.',
    category: 'Fashion',
    link: '/shop?category=Fashion'
  },
  {
    image: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=1920&q=80',
    title: 'Precision & Power',
    subtitle: 'Premium Electronics',
    description: 'Upgrade your workspace and gaming setup with industry-leading technology.',
    category: 'Electronics',
    link: '/shop?category=Electronics'
  },
  {
    image: 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1920&q=80',
    title: 'Refined Comfort',
    subtitle: 'Nordic Furniture',
    description: 'Crafted solid-wood furniture items designed to enrich modern home aesthetics.',
    category: 'Home & Furniture',
    link: '/shop?category=Home%20%26%20Furniture'
  }
];

const categoryShortcuts = [
  { name: 'Electronics', icon: Laptop, image: 'https://images.unsplash.com/photo-1496181130204-755241544e35?auto=format&fit=crop&w=300&q=80' },
  { name: 'Fashion', icon: Shirt, image: 'https://images.unsplash.com/photo-1488161628813-04466f872be2?auto=format&fit=crop&w=300&q=80' },
  { name: 'Home & Furniture', icon: Sofa, image: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=300&q=80' },
  { name: 'Grocery', icon: Apple, image: 'https://images.unsplash.com/photo-1619546813926-a78fa6372cd2?auto=format&fit=crop&w=300&q=80' }
];

interface HomeProps {
  darkMode: boolean;
  onShowToast: (message: string, type: 'success' | 'info') => void;
}

export const Home: React.FC<HomeProps> = ({ darkMode, onShowToast }) => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [activeSlide, setActiveSlide] = useState(0);

  const { products, loading, error } = useSelector((state: RootState) => state.products);

  useEffect(() => {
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
  }, [dispatch]);

  // Autoplay Hero
  useEffect(() => {
    const interval = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % heroSlides.length);
    }, 6000);
    return () => clearInterval(interval);
  }, []);

  const featuredProducts = products.slice(0, 4);

  return (
    <div className="pt-16 pb-12 space-y-16">
      {/* 1. Hero Carousel */}
      <section className="relative h-[480px] sm:h-[550px] w-full overflow-hidden bg-zinc-950">
        {heroSlides.map((slide, idx) => (
          <div
            key={idx}
            className={`absolute inset-0 w-full h-full transition-opacity duration-1000 ${
              idx === activeSlide ? 'opacity-100 z-10' : 'opacity-0 z-0'
            }`}
          >
            <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/45 to-transparent z-10" />
            <img
              src={slide.image}
              alt={slide.title}
              className="w-full h-full object-cover object-center transform scale-105 transition-transform duration-[6000ms]"
            />
            <div className="absolute inset-0 flex flex-col justify-center max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 z-20 text-white space-y-4">
              <span className="text-violet-500 font-extrabold uppercase tracking-widest text-xs sm:text-sm flex items-center gap-1.5 animate-pulse">
                <Sparkles className="w-4.5 h-4.5" /> {slide.subtitle}
              </span>
              <h1 className="text-4xl sm:text-6xl font-black tracking-tight max-w-2xl leading-none">
                {slide.title}
              </h1>
              <p className="text-sm sm:text-base text-zinc-300 max-w-lg">
                {slide.description}
              </p>
              <div className="pt-2">
                <button
                  onClick={() => navigate(slide.link)}
                  className="bg-violet-600 hover:bg-violet-700 text-white font-semibold px-6 py-2.5 rounded-full flex items-center gap-2 text-sm transition-colors shadow-lg shadow-violet-600/30"
                >
                  Explore Now <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}

        {/* Carousel Controls */}
        <button
          onClick={() => setActiveSlide((prev) => (prev - 1 + heroSlides.length) % heroSlides.length)}
          className="absolute left-4 top-1/2 -translate-y-1/2 z-20 p-2 rounded-full bg-black/40 text-white hover:bg-black/60 backdrop-blur-sm transition-colors"
          aria-label="Previous slide"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <button
          onClick={() => setActiveSlide((prev) => (prev + 1) % heroSlides.length)}
          className="absolute right-4 top-1/2 -translate-y-1/2 z-20 p-2 rounded-full bg-black/40 text-white hover:bg-black/60 backdrop-blur-sm transition-colors"
          aria-label="Next slide"
        >
          <ChevronRight className="w-5 h-5" />
        </button>

        {/* Carousel Indicators */}
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20 flex gap-2">
          {heroSlides.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setActiveSlide(idx)}
              className={`w-2.5 h-2.5 rounded-full transition-all ${
                idx === activeSlide ? 'bg-violet-500 w-6' : 'bg-white/40'
              }`}
              aria-label={`Go to slide ${idx + 1}`}
            />
          ))}
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        {/* 2. Top Categories Shortcuts */}
        <section className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className={`text-xl sm:text-2xl font-bold ${darkMode ? 'text-zinc-100' : 'text-zinc-900'}`}>
              Browse by Category
            </h2>
            <button onClick={() => navigate('/shop')} className="text-violet-500 font-semibold text-sm hover:underline flex items-center gap-1">
              View All Shop <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {categoryShortcuts.map((cat, idx) => {
              const IconComp = cat.icon;
              return (
                <div
                  key={idx}
                  onClick={() => navigate(`/shop?category=${encodeURIComponent(cat.name)}`)}
                  className={`group relative h-36 rounded-2xl overflow-hidden cursor-pointer border transition-all duration-300 ${
                    darkMode ? 'border-zinc-800 hover:border-violet-500/50' : 'border-zinc-200 hover:border-violet-500/50 shadow-sm'
                  }`}
                >
                  <img
                    src={cat.image}
                    alt={cat.name}
                    className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-black/60 group-hover:bg-black/50 transition-colors" />
                  <div className="absolute inset-0 flex flex-col justify-end p-4 text-white">
                    <IconComp className="w-6 h-6 mb-2 text-violet-400" />
                    <h3 className="font-bold text-sm tracking-wide">{cat.name}</h3>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* 3. Featured Products Slider */}
        <section className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className={`text-xl sm:text-2xl font-bold ${darkMode ? 'text-zinc-100' : 'text-zinc-900'}`}>
                New & Featured Releases
              </h2>
              <p className="text-xs text-zinc-400">Curated high-quality releases matching our standard collections</p>
            </div>
            <button onClick={() => navigate('/shop')} className="text-violet-500 font-semibold text-sm hover:underline flex items-center gap-1">
              Shop Releases <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {loading ? (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
              {Array.from({ length: 4 }).map((_, idx) => (
                <div key={idx} className="h-80 rounded-2xl skeleton-shimmer w-full" />
              ))}
            </div>
          ) : error ? (
            <div className="text-center py-12 text-red-500">{error}</div>
          ) : (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
              {featuredProducts.map((p) => (
                <ProductCard key={p._id} product={p} darkMode={darkMode} onShowToast={onShowToast} />
              ))}
            </div>
          )}
        </section>

        {/* 4. Marketing Banner */}
        <section className={`rounded-3xl border overflow-hidden p-8 sm:p-12 relative flex flex-col sm:flex-row items-center justify-between gap-8 ${
          darkMode ? 'glass-panel border-zinc-800 text-zinc-100' : 'bg-gradient-to-r from-violet-50 to-indigo-100 border-zinc-200 text-zinc-800'
        }`}>
          <div className="space-y-4 max-w-xl">
            <span className="bg-violet-600/10 text-violet-500 text-[10px] font-extrabold uppercase tracking-widest px-2.5 py-1 rounded-full">
              Mega Sale Event
            </span>
            <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
              Get an extra 10% off everything
            </h2>
            <p className={`text-sm ${darkMode ? 'text-zinc-400' : 'text-zinc-600'}`}>
              Enter coupon code <span className="font-mono font-bold text-violet-500">MEGAMART10</span> at checkout to apply a 10% total catalog deduction to your order.
            </p>
          </div>
          <div className="shrink-0">
            <button
              onClick={() => navigate('/shop')}
              className="bg-zinc-950 text-white dark:bg-white dark:text-zinc-950 px-6 py-2.5 rounded-full font-semibold text-sm hover:opacity-90 transition-opacity"
            >
              Shop the Sale
            </button>
          </div>
        </section>

        {/* 5. Features Grid */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className={`p-6 rounded-2xl border text-center space-y-3 ${darkMode ? 'glass-panel border-zinc-800' : 'bg-white shadow-sm border-zinc-200'}`}>
            <div className="inline-flex p-3 rounded-full bg-violet-500/10 text-violet-500 mb-2">
              <Award className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-base">Exceptional Quality</h3>
            <p className={`text-xs ${darkMode ? 'text-zinc-400' : 'text-zinc-500'}`}>
              Every single listing on our marketplace undergoes verify validation checks before shipment.
            </p>
          </div>
          <div className={`p-6 rounded-2xl border text-center space-y-3 ${darkMode ? 'glass-panel border-zinc-800' : 'bg-white shadow-sm border-zinc-200'}`}>
            <div className="inline-flex p-3 rounded-full bg-violet-500/10 text-violet-500 mb-2">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-base">Secured Gateway</h3>
            <p className={`text-xs ${darkMode ? 'text-zinc-400' : 'text-zinc-500'}`}>
              Fully integrated mock verification screens ensuring 256-bit encryption safeguards.
            </p>
          </div>
          <div className={`p-6 rounded-2xl border text-center space-y-3 ${darkMode ? 'glass-panel border-zinc-800' : 'bg-white shadow-sm border-zinc-200'}`}>
            <div className="inline-flex p-3 rounded-full bg-violet-500/10 text-violet-500 mb-2">
              <Sparkles className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-base">24/7 Concierge Support</h3>
            <p className={`text-xs ${darkMode ? 'text-zinc-400' : 'text-zinc-500'}`}>
              Reach our customer support channels directly from your orders progress history dashboards.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
};
