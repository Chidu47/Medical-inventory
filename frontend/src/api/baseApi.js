import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { logout } from "../store/slices/authSlice";

/**
 * Base Query Configuration
 *
 * Automatically attaches JWT token from localStorage to all requests
 * Handles 401 errors globally by logging out the user
 */
const baseQuery = fetchBaseQuery({
  baseUrl: import.meta.env.VITE_API_BASE_URL || "http://localhost:5001/api",
  prepareHeaders: (headers) => {
    const token = localStorage.getItem("token");
    if (token) {
      headers.set("Authorization", `Bearer ${token}`);
    }
    return headers;
  },
});

/**
 * Base Query with Auto-Logout on 401
 */
const baseQueryWithReauth = async (args, api, extraOptions) => {
  const result = await baseQuery(args, api, extraOptions);

  // Auto-logout on 401 Unauthorized
  if (result.error?.status === 401) {
    api.dispatch(logout());
  }

  return result;
};

/**
 * Base RTK Query API
 *
 * All API services inject their endpoints into this base API
 * Tag-based cache invalidation for optimistic updates
 */
export const baseApi = createApi({
  reducerPath: "api",
  baseQuery: baseQueryWithReauth,
  tagTypes: ["Auth", "User", "Medicine", "Stock", "Invoice"],
  endpoints: () => ({}),
});
