import { baseApi } from "./baseApi";

/**
 * Auth API Service
 *
 * Endpoints:
 * - login: POST /auth/login
 *
 * Uses RTK Query for automatic caching and state management
 */
export const authApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    /**
     * Login Mutation
     *
     * @param {Object} credentials - { email, password }
     * @returns {Object} { token, user }
     */
    login: builder.mutation({
      query: (credentials) => ({
        url: "/auth/login",
        method: "POST",
        body: credentials,
      }),
      // Transform response to extract data
      transformResponse: (response) => response.data,
      // Invalidate User tag to refetch user data after login
      invalidatesTags: ["User"],
    }),
  }),
});

// Export auto-generated hooks
export const { useLoginMutation } = authApi;
