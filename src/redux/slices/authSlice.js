import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  user: localStorage.getItem("userId") || null,
  token: localStorage.getItem("token") || null,
  isAuthenticated: !!localStorage.getItem("token")
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {

    loginSuccess: (state, action) => {
      state.user = action.payload.userId;
      state.token = action.payload.token;
      state.isAuthenticated = true;


      localStorage.setItem("token", action.payload.token);
      localStorage.setItem("userId", action.payload.userId);
      console.log("USERid",localStorage.getItem("userId"),  action.payload);
    },

    logout: (state) => {
      state.user = null;
      state.token = null;
      state.isAuthenticated = false;

      localStorage.removeItem("token");
      localStorage.removeItem("userId");
    }

  }
});

export const { loginSuccess, logout } = authSlice.actions;

export default authSlice.reducer;