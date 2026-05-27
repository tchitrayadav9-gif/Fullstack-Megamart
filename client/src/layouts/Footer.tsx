import React from 'react';
import { Link } from 'react-router-dom';
import { Mail, Phone, MapPin, Github, Twitter, Instagram } from 'lucide-react';

export const Footer: React.FC<{ darkMode: boolean }> = ({ darkMode }) => {
  return (
    <footer className={`border-t transition-colors duration-300 ${
      darkMode ? 'bg-zinc-950 border-zinc-900 text-zinc-400' : 'bg-zinc-50 border-zinc-200 text-zinc-600'
    }`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand Info */}
          <div className="space-y-4">
            <Link to="/" className="flex items-center gap-2 text-xl font-extrabold tracking-tight">
              <span className="bg-gradient-to-r from-violet-500 to-indigo-600 bg-clip-text text-transparent">Mega</span>
              <span className={darkMode ? 'text-zinc-100' : 'text-zinc-900'}>Mart</span>
            </Link>
            <p className="text-sm">
              Your ultimate destination for premium, multi-category e-commerce. Handpicked collections with a professional-grade experience.
            </p>
            <div className="flex gap-4">
              <a href="#" className="hover:text-violet-500 transition-colors"><Github className="w-5 h-5" /></a>
              <a href="#" className="hover:text-violet-500 transition-colors"><Twitter className="w-5 h-5" /></a>
              <a href="#" className="hover:text-violet-500 transition-colors"><Instagram className="w-5 h-5" /></a>
            </div>
          </div>

          {/* Quick Shop Links */}
          <div>
            <h3 className={`text-sm font-semibold mb-4 uppercase tracking-wider ${darkMode ? 'text-zinc-100' : 'text-zinc-900'}`}>Shop Categories</h3>
            <ul className="space-y-2 text-sm">
              <li><Link to="/shop?category=electronics" className="hover:text-violet-500 transition-colors">Electronics</Link></li>
              <li><Link to="/shop?category=fashion" className="hover:text-violet-500 transition-colors">Fashion</Link></li>
              <li><Link to="/shop?category=home-furniture" className="hover:text-violet-500 transition-colors">Home & Furniture</Link></li>
              <li><Link to="/shop?category=grocery" className="hover:text-violet-500 transition-colors">Grocery Products</Link></li>
              <li><Link to="/shop?category=beauty" className="hover:text-violet-500 transition-colors">Beauty & Personal Care</Link></li>
            </ul>
          </div>

          {/* Customer Support */}
          <div>
            <h3 className={`text-sm font-semibold mb-4 uppercase tracking-wider ${darkMode ? 'text-zinc-100' : 'text-zinc-900'}`}>Customer Service</h3>
            <ul className="space-y-2 text-sm">
              <li><Link to="/profile" className="hover:text-violet-500 transition-colors">Track Orders</Link></li>
              <li><Link to="/cart" className="hover:text-violet-500 transition-colors">Shopping Cart</Link></li>
              <li><Link to="/wishlist" className="hover:text-violet-500 transition-colors">My Wishlist</Link></li>
              <li><a href="#" className="hover:text-violet-500 transition-colors">Return Policy</a></li>
              <li><a href="#" className="hover:text-violet-500 transition-colors">FAQs</a></li>
            </ul>
          </div>

          {/* Contact Info */}
          <div className="space-y-3 text-sm">
            <h3 className={`text-sm font-semibold mb-4 uppercase tracking-wider ${darkMode ? 'text-zinc-100' : 'text-zinc-900'}`}>Contact Us</h3>
            <div className="flex items-start gap-2.5">
              <MapPin className="w-5 h-5 text-violet-500 shrink-0 mt-0.5" />
              <span>101 Innovation Blvd, Tech Suite 500, California, US</span>
            </div>
            <div className="flex items-center gap-2.5">
              <Phone className="w-5 h-5 text-violet-500 shrink-0" />
              <span>+1 (800) 555-0199</span>
            </div>
            <div className="flex items-center gap-2.5">
              <Mail className="w-5 h-5 text-violet-500 shrink-0" />
              <span>support@megamart.com</span>
            </div>
          </div>
        </div>

        <hr className={`my-8 ${darkMode ? 'border-zinc-900' : 'border-zinc-200'}`} />

        <div className="flex flex-col sm:flex-row items-center justify-between text-xs gap-4">
          <span>&copy; {new Date().getFullYear()} MegaMart Inc. All rights reserved.</span>
          <div className="flex gap-6">
            <a href="#" className="hover:underline">Privacy Policy</a>
            <a href="#" className="hover:underline">Terms of Service</a>
            <a href="#" className="hover:underline">Cookie Settings</a>
          </div>
        </div>
      </div>
    </footer>
  );
};
