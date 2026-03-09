import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  orders: [],
  loading: false,
  error: null
};

const orderSlice = createSlice({
  name: "orders",
  initialState,
  reducers: {

    setOrders: (state, action) => {
      state.orders = action.payload;
    },

    addOrder: (state, action) => {
      state.orders.push(action.payload);
    },

    updateOrderStatus: (state, action) => {
      const { id, status } = action.payload;

      const order = state.orders.find(o => o.id === id);

      if (order) {
        order.status = status;
      }
    },

    setLoading: (state, action) => {
      state.loading = action.payload;
    },

    setError: (state, action) => {
      state.error = action.payload;
    }

  }
});

export const {
  setOrders,
  addOrder,
  updateOrderStatus,
  setLoading,
  setError
} = orderSlice.actions;

export default orderSlice.reducer;