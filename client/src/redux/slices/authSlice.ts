import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { User } from '../../types';

interface AuthState {
  userInfo: User | null;
  loading: boolean;
  error: string | null;
}

const initialState: AuthState = {
  userInfo: localStorage.getItem('userInfo')
    ? JSON.parse(localStorage.getItem('userInfo')!)
    : null,
  loading: false,
  error: null
};

export const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    loginRequest: (state) => {
      state.loading = true;
      state.error = null;
    },
    loginSuccess: (state, action: PayloadAction<User>) => {
      state.loading = false;
      state.userInfo = action.payload;
      localStorage.setItem('userInfo', JSON.stringify(action.payload));
    },
    loginFail: (state, action: PayloadAction<string>) => {
      state.loading = false;
      state.error = action.payload;
    },
    logout: (state) => {
      state.userInfo = null;
      localStorage.removeItem('userInfo');
      localStorage.removeItem('cartItems'); // Optionally clear cart
    },
    updateProfileSuccess: (state, action: PayloadAction<User>) => {
      state.userInfo = {
        ...state.userInfo,
        ...action.payload
      };
      localStorage.setItem('userInfo', JSON.stringify(state.userInfo));
    },
    updateWishlistSuccess: (state, action: PayloadAction<string[]>) => {
      if (state.userInfo) {
        state.userInfo.wishlist = action.payload;
        localStorage.setItem('userInfo', JSON.stringify(state.userInfo));
      }
    },
    clearError: (state) => {
      state.error = null;
    }
  }
});

export const {
  loginRequest,
  loginSuccess,
  loginFail,
  logout,
  updateProfileSuccess,
  updateWishlistSuccess,
  clearError
} = authSlice.actions;

export default authSlice.reducer;
