import { configureStore } from "@reduxjs/toolkit";
import { setupListeners } from "@reduxjs/toolkit/query";
import authReducer from "./slices/authSlice";
import { baseApi } from "../api/baseApi";

/**
 * Redux Store Configuration
 *
 * Combines:
 * - Auth slice for authentication state
 * - RTK Query API slice for data fetching
 *
 * Middleware includes RTK Query middleware for caching and invalidation
 */
export const store = configureStore({
  reducer: {
    auth: authReducer,
    // Add the RTK Query API reducer
    [baseApi.reducerPath]: baseApi.reducer,
  },
  // Adding the api middleware enables caching, invalidation, polling, and other features
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(baseApi.middleware),
});

// Enable refetchOnFocus and refetchOnReconnect behaviors
setupListeners(store.dispatch);
