import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '../redux/store';
import { logout } from '../redux/slices/authSlice';
import { ShoppingCart, Heart, User, LogOut, Sun, Moon, Menu, X, Search, LayoutDashboard } from 'lucide-react';

interface NavbarProps {
  darkMode: boolean;
  toggleDarkMode: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ darkMode, toggleDarkMode }) => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [profileDropdown, setProfileDropdown] = useState(false);

  const { userInfo } = useSelector((state: RootState) => state.auth);
  const { cartItems } = useSelector((state: RootState) => state.cart);

  const cartCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);

  const handleLogout = () => {
    dispatch(logout());
    setProfileDropdown(false);
    navigate('/login');
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/shop?keyword=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  return (
    <nav className={`fixed top-0 left-0 w-full z-50 transition-all duration-300 ${darkMode ? 'glass-nav text-zinc-100' : 'glass-nav-light text-zinc-900'}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex-shrink-0 flex items-center">
            <Link to="/" className="flex items-center gap-2 text-xl font-extrabold tracking-tight">
              <span className="bg-gradient-to-r from-violet-500 to-indigo-600 bg-clip-text text-transparent">Mega</span>
              <span className={darkMode ? 'text-zinc-100' : 'text-zinc-900'}>Mart</span>
            </Link>
          </div>

          {/* Search Bar (Desktop) */}
          <form onSubmit={handleSearchSubmit} className="hidden md:flex flex-1 max-w-md mx-8 relative">
            <input
              type="text"
              placeholder="Search premium products..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className={`w-full py-1.5 pl-10 pr-4 text-sm rounded-full border outline-none transition-all duration-300 ${
                darkMode
                  ? 'bg-zinc-900/50 border-zinc-800 focus:border-violet-500 text-zinc-200 placeholder-zinc-500'
                  : 'bg-white border-zinc-200 focus:border-violet-500 text-zinc-800 placeholder-zinc-400'
              }`}
            />
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-zinc-400" />
          </form>

          {/* Links and Actions (Desktop) */}
          <div className="hidden md:flex items-center gap-6">
            <Link to="/shop" className="text-sm font-medium hover:text-violet-500 transition-colors">Shop</Link>
            
            {/* Dark Mode Toggle */}
            <button
              onClick={toggleDarkMode}
              className={`p-2 rounded-full transition-colors ${darkMode ? 'hover:bg-zinc-800' : 'hover:bg-zinc-150'}`}
              aria-label="Toggle dark mode"
            >
              {darkMode ? <Sun className="w-5 h-5 text-amber-400" /> : <Moon className="w-5 h-5 text-indigo-600" />}
            </button>

            {/* Wishlist Link */}
            <Link
              to="/wishlist"
              className={`relative p-2 rounded-full transition-colors ${darkMode ? 'hover:bg-zinc-800' : 'hover:bg-zinc-150'}`}
            >
              <Heart className="w-5 h-5" />
              {userInfo && userInfo.wishlist && userInfo.wishlist.length > 0 && (
                <span className="absolute -top-1 -right-1 bg-violet-600 text-white text-[10px] w-4.5 h-4.5 rounded-full flex items-center justify-center font-bold">
                  {userInfo.wishlist.length}
                </span>
              )}
            </Link>

            {/* Cart Link */}
            <Link
              to="/cart"
              className={`relative p-2 rounded-full transition-colors ${darkMode ? 'hover:bg-zinc-800' : 'hover:bg-zinc-150'}`}
            >
              <ShoppingCart className="w-5 h-5" />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-emerald-600 text-white text-[10px] w-4.5 h-4.5 rounded-full flex items-center justify-center font-bold">
                  {cartCount}
                </span>
              )}
            </Link>

            {/* User Dropdown / Login */}
            {userInfo ? (
              <div className="relative">
                <button
                  onClick={() => setProfileDropdown(!profileDropdown)}
                  className={`flex items-center gap-2 text-sm font-medium p-2 rounded-full transition-colors ${darkMode ? 'hover:bg-zinc-800' : 'hover:bg-zinc-150'}`}
                >
                  <User className="w-5 h-5" />
                  <span className="hidden lg:inline">{userInfo.name.split(' ')[0]}</span>
                </button>

                {profileDropdown && (
                  <div className={`absolute right-0 mt-2 w-48 rounded-lg shadow-xl py-1 border transition-all duration-300 ${
                    darkMode ? 'bg-zinc-900 border-zinc-800 text-zinc-200' : 'bg-white border-zinc-200 text-zinc-800'
                  }`}>
                    <Link
                      to="/profile"
                      onClick={() => setProfileDropdown(false)}
                      className={`flex items-center gap-2 px-4 py-2 text-sm transition-colors ${darkMode ? 'hover:bg-zinc-800' : 'hover:bg-zinc-100'}`}
                    >
                      <User className="w-4 h-4" /> My Profile
                    </Link>
                    
                    {userInfo.role === 'seller' && (
                      <Link
                        to="/seller/dashboard"
                        onClick={() => setProfileDropdown(false)}
                        className={`flex items-center gap-2 px-4 py-2 text-sm transition-colors ${darkMode ? 'hover:bg-zinc-800' : 'hover:bg-zinc-100'}`}
                      >
                        <LayoutDashboard className="w-4 h-4" /> Seller Desk
                      </Link>
                    )}

                    {userInfo.role === 'admin' && (
                      <Link
                        to="/admin/dashboard"
                        onClick={() => setProfileDropdown(false)}
                        className={`flex items-center gap-2 px-4 py-2 text-sm transition-colors ${darkMode ? 'hover:bg-zinc-800' : 'hover:bg-zinc-100'}`}
                      >
                        <LayoutDashboard className="w-4 h-4" /> Admin Console
                      </Link>
                    )}

                    <hr className={darkMode ? 'border-zinc-800' : 'border-zinc-100'} />
                    
                    <button
                      onClick={handleLogout}
                      className={`flex items-center gap-2 w-full text-left px-4 py-2 text-sm text-red-500 transition-colors ${darkMode ? 'hover:bg-zinc-800' : 'hover:bg-zinc-100'}`}
                    >
                      <LogOut className="w-4 h-4" /> Logout
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link
                to="/login"
                className="bg-violet-600 text-white px-4 py-1.5 rounded-full text-sm font-semibold hover:bg-violet-700 transition-colors"
              >
                Sign In
              </Link>
            )}
          </div>

          {/* Hamburger Menu (Mobile) */}
          <div className="flex md:hidden items-center gap-4">
            <button
              onClick={toggleDarkMode}
              className={`p-2 rounded-full transition-colors ${darkMode ? 'hover:bg-zinc-800' : 'hover:bg-zinc-150'}`}
            >
              {darkMode ? <Sun className="w-5 h-5 text-amber-400" /> : <Moon className="w-5 h-5 text-indigo-600" />}
            </button>

            <button
              onClick={() => setIsOpen(!isOpen)}
              className={`p-2 rounded-lg transition-colors ${darkMode ? 'hover:bg-zinc-800' : 'hover:bg-zinc-150'}`}
            >
              {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {isOpen && (
        <div className={`md:hidden px-4 pt-2 pb-4 space-y-3 shadow-xl transition-all duration-300 border-t ${
          darkMode ? 'bg-zinc-950 border-zinc-900 text-zinc-200' : 'bg-white border-zinc-100 text-zinc-800'
        }`}>
          {/* Mobile Search */}
          <form onSubmit={handleSearchSubmit} className="relative">
            <input
              type="text"
              placeholder="Search products..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className={`w-full py-2 pl-10 pr-4 text-sm rounded-lg border outline-none ${
                darkMode ? 'bg-zinc-900 border-zinc-800 text-zinc-200' : 'bg-zinc-100 border-zinc-200 text-zinc-800'
              }`}
            />
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-zinc-400" />
          </form>

          <Link
            to="/shop"
            onClick={() => setIsOpen(false)}
            className="block px-3 py-2 rounded-md text-base font-medium hover:bg-violet-600/10 hover:text-violet-500"
          >
            Shop
          </Link>

          <Link
            to="/wishlist"
            onClick={() => setIsOpen(false)}
            className="flex items-center justify-between px-3 py-2 rounded-md text-base font-medium hover:bg-violet-600/10 hover:text-violet-500"
          >
            <span>Wishlist</span>
            {userInfo?.wishlist && userInfo.wishlist.length > 0 && (
              <span className="bg-violet-600 text-white text-xs px-2.5 py-0.5 rounded-full">
                {userInfo.wishlist.length}
              </span>
            )}
          </Link>

          <Link
            to="/cart"
            onClick={() => setIsOpen(false)}
            className="flex items-center justify-between px-3 py-2 rounded-md text-base font-medium hover:bg-violet-600/10 hover:text-violet-500"
          >
            <span>Cart</span>
            {cartCount > 0 && (
              <span className="bg-emerald-600 text-white text-xs px-2.5 py-0.5 rounded-full">
                {cartCount}
              </span>
            )}
          </Link>

          {userInfo ? (
            <>
              <Link
                to="/profile"
                onClick={() => setIsOpen(false)}
                className="block px-3 py-2 rounded-md text-base font-medium hover:bg-violet-600/10 hover:text-violet-500"
              >
                My Profile
              </Link>
              {userInfo.role === 'seller' && (
                <Link
                  to="/seller/dashboard"
                  onClick={() => setIsOpen(false)}
                  className="block px-3 py-2 rounded-md text-base font-medium hover:bg-violet-600/10 hover:text-violet-500"
                >
                  Seller Dashboard
                </Link>
              )}
              {userInfo.role === 'admin' && (
                <Link
                  to="/admin/dashboard"
                  onClick={() => setIsOpen(false)}
                  className="block px-3 py-2 rounded-md text-base font-medium hover:bg-violet-600/10 hover:text-violet-500"
                >
                  Admin Console
                </Link>
              )}
              <button
                onClick={() => {
                  handleLogout();
                  setIsOpen(false);
                }}
                className="flex items-center gap-2 w-full text-left px-3 py-2 rounded-md text-base font-medium text-red-500 hover:bg-red-500/10"
              >
                Logout
              </button>
            </>
          ) : (
            <Link
              to="/login"
              onClick={() => setIsOpen(false)}
              className="block text-center w-full bg-violet-600 text-white py-2 rounded-md text-base font-semibold"
            >
              Sign In
            </Link>
          )}
        </div>
      )}
    </nav>
  );
};
