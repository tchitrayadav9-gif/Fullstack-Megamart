import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../redux/store';
import {
  addToCart,
  removeFromCart,
  applyCoupon,
  removeCoupon
} from '../redux/slices/cartSlice';
import { Plus, Minus, Trash2, Tag, X, ArrowRight, ShoppingBag } from 'lucide-react';

interface CartProps {
  darkMode: boolean;
  onShowToast: (message: string, type: 'success' | 'info') => void;
}

export const Cart: React.FC<CartProps> = ({ darkMode, onShowToast }) => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [couponInput, setCouponInput] = useState('');

  const {
    cartItems,
    couponCode,
    discountValue,
    itemsPrice,
    shippingPrice,
    taxPrice,
    totalPrice
  } = useSelector((state: RootState) => state.cart);

  const { userInfo } = useSelector((state: RootState) => state.auth);

  const handleQtyChange = (item: any, newQty: number) => {
    if (newQty < 1) return;
    if (newQty > item.stock) {
      onShowToast(`Only ${item.stock} units available in inventory`, 'info');
      return;
    }

    dispatch(
      addToCart({
        ...item,
        quantity: newQty
      })
    );
  };

  const handleRemove = (productId: string) => {
    dispatch(removeFromCart(productId));
    onShowToast('Item removed from cart', 'info');
  };

  const handleCouponApply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponInput.trim()) return;

    dispatch(applyCoupon(couponInput));
    if (couponInput.toUpperCase() === 'MEGAMART10' || couponInput.toUpperCase() === 'MEGASALE20') {
      onShowToast('Coupon code applied successfully!', 'success');
    } else {
      onShowToast('Invalid coupon code', 'info');
    }
    setCouponInput('');
  };

  const handleCouponRemove = () => {
    dispatch(removeCoupon());
    onShowToast('Coupon code removed', 'info');
  };

  const handleCheckout = () => {
    if (!userInfo) {
      navigate('/login?redirect=checkout');
    } else {
      navigate('/checkout');
    }
  };

  if (cartItems.length === 0) {
    return (
      <div className="pt-24 max-w-7xl mx-auto px-4 py-20 text-center space-y-4">
        <div className="inline-flex p-4 rounded-full bg-violet-500/10 text-violet-500">
          <ShoppingBag className="w-10 h-10" />
        </div>
        <h2 className="text-xl font-bold">Your Cart is Empty</h2>
        <p className="text-sm text-zinc-400 max-w-sm mx-auto">
          Add items to get started with your premium capstone checkout validation.
        </p>
        <Link
          to="/shop"
          className="inline-block bg-violet-600 text-white font-semibold text-xs px-6 py-2.5 rounded-full hover:bg-violet-750"
        >
          Browse Shop Products
        </Link>
      </div>
    );
  }

  const discountAmount = itemsPrice * (discountValue / 100);

  return (
    <div className="pt-24 pb-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <h1 className="text-2xl sm:text-3xl font-black mb-8">Shopping Cart</h1>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Left Column: Cart Items List */}
        <div className="flex-1 space-y-4">
          {cartItems.map((item) => {
            const finalUnitPrice = item.price * (1 - item.discount / 100);
            return (
              <div
                key={item.product}
                className={`p-4 rounded-2xl border flex flex-col sm:flex-row items-center justify-between gap-4 ${
                  darkMode ? 'glass-panel border-zinc-800' : 'bg-white border-zinc-200 shadow-sm'
                }`}
              >
                <div className="flex items-center gap-4 w-full sm:w-auto">
                  <div className="w-20 h-20 rounded-xl overflow-hidden shrink-0 border dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-900">
                    <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                  </div>
                  <div className="space-y-1">
                    <Link to={`/product/${item.product}`} className="font-bold text-sm hover:text-violet-500 transition-colors line-clamp-2">
                      {item.name}
                    </Link>
                    <span className="text-xs text-zinc-400">Unit Price: ${finalUnitPrice.toFixed(2)}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-6 w-full sm:w-auto mt-2 sm:mt-0">
                  {/* Quantity Modifier */}
                  <div className={`flex items-center rounded-full border px-3 py-1 ${
                    darkMode ? 'border-zinc-800' : 'border-zinc-200'
                  }`}>
                    <button
                      onClick={() => handleQtyChange(item, item.quantity - 1)}
                      className="p-0.5 hover:text-violet-500"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="w-8 text-center text-xs font-bold">{item.quantity}</span>
                    <button
                      onClick={() => handleQtyChange(item, item.quantity + 1)}
                      className="p-0.5 hover:text-violet-500"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Total Item Price */}
                  <span className="text-sm font-bold w-20 text-right">
                    ${(finalUnitPrice * item.quantity).toFixed(2)}
                  </span>

                  {/* Delete Item */}
                  <button
                    onClick={() => handleRemove(item.product)}
                    className="text-zinc-500 hover:text-red-500 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Right Column: Order Summary Card */}
        <div className="lg:w-80 shrink-0 space-y-6">
          <div className={`p-6 rounded-3xl border space-y-4 ${
            darkMode ? 'glass-panel border-zinc-800' : 'bg-white border-zinc-200 shadow-sm'
          }`}>
            <h2 className="font-bold text-base">Order Summary</h2>

            <div className="space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-zinc-400">Subtotal</span>
                <span>${itemsPrice.toFixed(2)}</span>
              </div>
              {discountValue > 0 && (
                <div className="flex justify-between text-red-500">
                  <span>Coupon Promo ({discountValue}%)</span>
                  <span>-${discountAmount.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-zinc-400">Shipping Standard</span>
                <span>{shippingPrice === 0 ? 'FREE' : `$${shippingPrice.toFixed(2)}`}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-400">Estimated Tax (8.25%)</span>
                <span>${taxPrice.toFixed(2)}</span>
              </div>

              <hr className={darkMode ? 'border-zinc-850' : 'border-zinc-200'} />

              <div className="flex justify-between text-sm font-black">
                <span>Grand Total</span>
                <span className="text-violet-500">${totalPrice.toFixed(2)}</span>
              </div>
            </div>

            {/* Coupon input */}
            {couponCode ? (
              <div className="bg-violet-600/10 border border-violet-500/20 rounded-xl p-3 flex justify-between items-center text-xs">
                <div className="flex items-center gap-1.5 font-bold text-violet-500">
                  <Tag className="w-3.5 h-3.5" /> {couponCode}
                </div>
                <button onClick={handleCouponRemove}>
                  <X className="w-4 h-4 text-zinc-400 hover:text-red-500 transition-colors" />
                </button>
              </div>
            ) : (
              <form onSubmit={handleCouponApply} className="flex gap-2">
                <input
                  type="text"
                  placeholder="Coupon code"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                  className={`w-full text-xs px-3 py-2 rounded-lg border outline-none ${
                    darkMode ? 'bg-zinc-900 border-zinc-800 text-zinc-200 focus:border-violet-500' : 'bg-white border-zinc-200 focus:border-violet-500'
                  }`}
                />
                <button
                  type="submit"
                  className="bg-violet-600 hover:bg-violet-700 text-white font-semibold text-xs px-3 py-2 rounded-lg"
                >
                  Apply
                </button>
              </form>
            )}

            <button
              onClick={handleCheckout}
              className="w-full bg-violet-600 hover:bg-violet-700 text-white font-semibold py-2.5 rounded-full flex items-center justify-center gap-2 text-xs transition-colors shadow-lg shadow-violet-600/30"
            >
              Proceed Checkout <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
