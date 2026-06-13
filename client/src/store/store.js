import { configureStore, createSlice } from "@reduxjs/toolkit";

const storedUser = localStorage.getItem("tb_user");

const authSlice = createSlice({
  name: "auth",
  initialState: {
    user: storedUser ? JSON.parse(storedUser) : null,
    accessToken: localStorage.getItem("tb_access_token"),
  },
  reducers: {
    setCredentials: (state, action) => {
      state.user = action.payload.user;
      state.accessToken = action.payload.accessToken;
      localStorage.setItem("tb_access_token", action.payload.accessToken);
      localStorage.setItem("tb_user", JSON.stringify(action.payload.user));
    },
    clearCredentials: (state) => {
      state.user = null;
      state.accessToken = null;
      localStorage.removeItem("tb_access_token");
      localStorage.removeItem("tb_user");
    },
  },
});

export const { clearCredentials, setCredentials } = authSlice.actions;

export const store = configureStore({
  reducer: {
    auth: authSlice.reducer,
  },
});
