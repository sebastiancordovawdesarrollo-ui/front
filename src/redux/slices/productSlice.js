import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  products: [],
  loading: false,
  error: null,
  uploadProgress: 0
};

const productSlice = createSlice({
  name: "products",
  initialState,
  reducers: {

    setProducts: (state, action) => {
      state.products = action.payload;
    },

    addProduct: (state, action) => {
      
    },

    updateProduct: (state, action) => {
      
    },

    deleteProduct: (state, action) => {
      const id = action.payload;

      state.products = state.products.filter(
        product => product.id !== id
      );
    },

    setLoading: (state, action) => {
      state.loading = action.payload;
    },

    setError: (state, action) => {
      state.error = action.payload;
    },

    setUploadProgress: (state, action) => {
      state.uploadProgress = action.payload;
    }

  }
});

export const {
  setProducts,
  addProduct,
  updateProduct,
  deleteProduct,
  setLoading,
  setError,
  setUploadProgress
} = productSlice.actions;

export default productSlice.reducer;