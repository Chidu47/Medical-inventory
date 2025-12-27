import { baseApi } from "./baseApi";

/**
 * Users API Service
 *
 * Endpoints:
 * - getCurrentUser: GET /users/me
 * - createUser: POST /users (ADMIN only)
 *
 * Uses RTK Query for automatic caching and state management
 */
export const usersApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    /**
     * Get Current User Query
     *
     * Fetches the authenticated user's profile
     * Cached with 'User' tag
     */
    getCurrentUser: builder.query({
      query: () => "/users/me",
      transformResponse: (response) => response.data,
      providesTags: ["User"],
    }),

    /**
     * Create User Mutation (ADMIN only)
     *
     * @param {Object} userData - { name, email, password, role }
     * @returns {Object} Created user
     */
    createUser: builder.mutation({
      query: (userData) => ({
        url: "/users",
        method: "POST",
        body: userData,
      }),
      transformResponse: (response) => response.data,
      invalidatesTags: ["User"],
    }),
  }),
});

// Export auto-generated hooks
export const { useGetCurrentUserQuery, useCreateUserMutation } = usersApi;
