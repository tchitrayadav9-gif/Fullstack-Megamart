import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Product } from '../../types';

interface ProductState {
  products: Product[];
  productDetails: Product | null;
  loading: boolean;
  error: string | null;
  success: boolean; // flag for create/delete operations
}

const initialState: ProductState = {
  products: [],
  productDetails: null,
  loading: false,
  error: null,
  success: false
};

export const productSlice = createSlice({
  name: 'products',
  initialState,
  reducers: {
    productRequest: (state) => {
      state.loading = true;
      state.error = null;
      state.success = false;
    },
    productListSuccess: (state, action: PayloadAction<Product[]>) => {
      state.loading = false;
      state.products = action.payload;
    },
    productDetailsSuccess: (state, action: PayloadAction<Product>) => {
      state.loading = false;
      state.productDetails = action.payload;
    },
    productActionSuccess: (state) => {
      state.loading = false;
      state.success = true;
      state.error = null;
    },
    productFail: (state, action: PayloadAction<string>) => {
      state.loading = false;
      state.error = action.payload;
      state.success = false;
    },
    resetProductState: (state) => {
      state.success = false;
      state.error = null;
    }
  }
});

export const {
  productRequest,
  productListSuccess,
  productDetailsSuccess,
  productActionSuccess,
  productFail,
  resetProductState
} = productSlice.actions;

export default productSlice.reducer;
