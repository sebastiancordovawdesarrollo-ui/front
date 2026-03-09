import { configureStore, combineReducers } from "@reduxjs/toolkit";

import cartReducer from "./slices/cartSlice";
import productReducer from "./slices/productSlice";
import orderReducer from "./slices/orderSlice";
import authReducer from "./slices/authSlice";

import storage from "redux-persist/lib/storage";
import { persistReducer, persistStore } from "redux-persist";

// reducers combinados
const rootReducer = combineReducers({
  cart: cartReducer,
  products: productReducer,
  orders: orderReducer,
  auth: authReducer
});

// configuración de persistencia
const persistConfig = {
  key: "root",
  storage,
  whitelist: ["auth", "cart"] // solo estos se guardan
};

// reducer persistente
const persistedReducer = persistReducer(
  persistConfig,
  rootReducer
);

// store
export const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false
    })
});

// persist store
export const persistor = persistStore(store);