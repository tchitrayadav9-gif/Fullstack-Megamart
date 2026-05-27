import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Order } from '../../types';

interface OrderState {
  orders: Order[];
  orderDetails: Order | null;
  loading: boolean;
  error: string | null;
  success: boolean;
}

const initialState: OrderState = {
  orders: [],
  orderDetails: null,
  loading: false,
  error: null,
  success: false
};

export const orderSlice = createSlice({
  name: 'orders',
  initialState,
  reducers: {
    orderRequest: (state) => {
      state.loading = true;
      state.error = null;
      state.success = false;
    },
    orderCreateSuccess: (state, action: PayloadAction<Order>) => {
      state.loading = false;
      state.success = true;
      state.orderDetails = action.payload;
    },
    orderListSuccess: (state, action: PayloadAction<Order[]>) => {
      state.loading = false;
      state.orders = action.payload;
    },
    orderDetailsSuccess: (state, action: PayloadAction<Order>) => {
      state.loading = false;
      state.orderDetails = action.payload;
    },
    orderUpdateSuccess: (state) => {
      state.loading = false;
      state.success = true;
    },
    orderFail: (state, action: PayloadAction<string>) => {
      state.loading = false;
      state.error = action.payload;
      state.success = false;
    },
    resetOrderState: (state) => {
      state.success = false;
      state.error = null;
    }
  }
});

export const {
  orderRequest,
  orderCreateSuccess,
  orderListSuccess,
  orderDetailsSuccess,
  orderUpdateSuccess,
  orderFail,
  resetOrderState
} = orderSlice.actions;

export default orderSlice.reducer;
