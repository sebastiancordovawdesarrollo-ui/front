import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  items: [],
  totalQuantity: 0,
  totalPrice: 0
};

const cartSlice = createSlice({
  name: "cart",
  initialState,
  reducers: {

    addToCart: (state, action) => {
      const product = action.payload;

      const existingProduct = state.items.find(
        item => item.id === product.id
      );

      if (existingProduct) {
        existingProduct.quantity += 1;
      } else {
        state.items.push({
          ...product,
          quantity: 1
        });
      }

      state.totalQuantity += 1;
      state.totalPrice += product.price;
    },

    removeFromCart: (state, action) => {
      const id = action.payload;

      const existingProduct = state.items.find(
        item => item.id === id
      );

      if (!existingProduct) return;

      state.totalQuantity -= existingProduct.quantity;
      state.totalPrice -= existingProduct.price * existingProduct.quantity;

      state.items = state.items.filter(item => item.id !== id);
    },

    increaseQuantity: (state, action) => {
      const id = action.payload;

      const product = state.items.find(item => item.id === id);

      if (product) {
        product.quantity += 1;
        state.totalQuantity += 1;
        state.totalPrice += product.price;
      }
    },

    decreaseQuantity: (state, action) => {
      const id = action.payload;

      const product = state.items.find(item => item.id === id);

      if (!product) return;

      product.quantity -= 1;
      state.totalQuantity -= 1;
      state.totalPrice -= product.price;

      if (product.quantity <= 0) {
        state.items = state.items.filter(item => item.id !== id);
      }
    },

    clearCart: (state) => {
      state.items = [];
      state.totalQuantity = 0;
      state.totalPrice = 0;
    }

  }
});

export const {
  addToCart,
  removeFromCart,
  increaseQuantity,
  decreaseQuantity,
  clearCart
} = cartSlice.actions;

export default cartSlice.reducer;