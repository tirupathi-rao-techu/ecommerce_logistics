import { configureStore } from "@reduxjs/toolkit";
import authReducer from "../features/auth/authSlice";
import logisticsReducer from "../features/logistics/logisticsSlice";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    logistics: logisticsReducer,
  },
});
