import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { CartItem } from '../../types';

interface CartState {
  cartItems: CartItem[];
  shippingAddress: any | null;
  paymentMethod: string;
  couponCode: string | null;
  discountValue: number; // percentage
  itemsPrice: number;
  shippingPrice: number;
  taxPrice: number;
  totalPrice: number;
}

const calculatePrices = (state: CartState) => {
  // Items price based on product unit price AFTER individual product discount is applied
  state.itemsPrice = state.cartItems.reduce((acc, item) => {
    const finalUnitPrice = item.price * (1 - item.discount / 100);
    return acc + finalUnitPrice * item.quantity;
  }, 0);

  // Apply Coupon Discount
  const couponDiscount = state.itemsPrice * (state.discountValue / 100);
  const discountedTotal = Math.max(0, state.itemsPrice - couponDiscount);

  // Shipping cost: free over $100, otherwise flat $10 (if cart has items)
  state.shippingPrice = state.itemsPrice > 100 || state.itemsPrice === 0 ? 0 : 10;

  // Tax: 8.25% of the discounted total
  state.taxPrice = discountedTotal * 0.0825;

  // Final total
  state.totalPrice = discountedTotal + state.shippingPrice + state.taxPrice;

  // Round values to 2 decimal places
  state.itemsPrice = Number(state.itemsPrice.toFixed(2));
  state.shippingPrice = Number(state.shippingPrice.toFixed(2));
  state.taxPrice = Number(state.taxPrice.toFixed(2));
  state.totalPrice = Number(state.totalPrice.toFixed(2));
};

const getLocalStorageCart = (): CartItem[] => {
  const items = localStorage.getItem('cartItems');
  return items ? JSON.parse(items) : [];
};

const initialState: CartState = {
  cartItems: getLocalStorageCart(),
  shippingAddress: localStorage.getItem('shippingAddress')
    ? JSON.parse(localStorage.getItem('shippingAddress')!)
    : null,
  paymentMethod: 'card',
  couponCode: null,
  discountValue: 0,
  itemsPrice: 0,
  shippingPrice: 0,
  taxPrice: 0,
  totalPrice: 0
};

// Initial calculations
calculatePrices(initialState);

export const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    addToCart: (state, action: PayloadAction<CartItem>) => {
      const item = action.payload;
      const existItem = state.cartItems.find((x) => x.product === item.product);

      if (existItem) {
        state.cartItems = state.cartItems.map((x) =>
          x.product === existItem.product ? item : x
        );
      } else {
        state.cartItems.push(item);
      }

      localStorage.setItem('cartItems', JSON.stringify(state.cartItems));
      calculatePrices(state);
    },
    removeFromCart: (state, action: PayloadAction<string>) => {
      state.cartItems = state.cartItems.filter((x) => x.product !== action.payload);
      localStorage.setItem('cartItems', JSON.stringify(state.cartItems));
      calculatePrices(state);
    },
    saveShippingAddress: (state, action: PayloadAction<any>) => {
      state.shippingAddress = action.payload;
      localStorage.setItem('shippingAddress', JSON.stringify(action.payload));
    },
    savePaymentMethod: (state, action: PayloadAction<string>) => {
      state.paymentMethod = action.payload;
    },
    applyCoupon: (state, action: PayloadAction<string>) => {
      const code = action.payload.toUpperCase();
      if (code === 'MEGAMART10') {
        state.couponCode = code;
        state.discountValue = 10; // 10% off
      } else if (code === 'MEGASALE20') {
        state.couponCode = code;
        state.discountValue = 20; // 20% off
      } else {
        state.couponCode = null;
        state.discountValue = 0;
      }
      calculatePrices(state);
    },
    removeCoupon: (state) => {
      state.couponCode = null;
      state.discountValue = 0;
      calculatePrices(state);
    },
    clearCart: (state) => {
      state.cartItems = [];
      state.couponCode = null;
      state.discountValue = 0;
      localStorage.removeItem('cartItems');
      calculatePrices(state);
    }
  }
});

export const {
  addToCart,
  removeFromCart,
  saveShippingAddress,
  savePaymentMethod,
  applyCoupon,
  removeCoupon,
  clearCart
} = cartSlice.actions;

export default cartSlice.reducer;
