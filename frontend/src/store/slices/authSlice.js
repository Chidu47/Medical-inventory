import { createSlice } from "@reduxjs/toolkit";

/**
 * Auth Slice
 *
 * Manages authentication state including:
 * - JWT token
 * - Current user information
 * - User role
 *
 * Token is persisted in localStorage for session management
 */

// Load token from localStorage on app initialization
const loadTokenFromStorage = () => {
  try {
    const token = localStorage.getItem("token");
    return token || null;
  } catch (error) {
    console.error("Failed to load token from localStorage:", error);
    return null;
  }
};

const initialState = {
  token: loadTokenFromStorage(),
  user: null,
  role: null,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    /**
     * Set credentials after successful login
     * Stores token in both Redux state and localStorage
     */
    setCredentials: (state, action) => {
      const { token, user } = action.payload;
      state.token = token;
      state.user = user;
      state.role = user?.role || null;

      // Persist token to localStorage
      try {
        localStorage.setItem("token", token);
      } catch (error) {
        console.error("Failed to save token to localStorage:", error);
      }
    },

    /**
     * Update user information
     * Used when user profile is updated
     */
    setUser: (state, action) => {
      state.user = action.payload;
      state.role = action.payload?.role || null;
    },

    /**
     * Logout user
     * Clears all auth state and removes token from localStorage
     */
    logout: (state) => {
      state.token = null;
      state.user = null;
      state.role = null;

      // Remove token from localStorage
      try {
        localStorage.removeItem("token");
      } catch (error) {
        console.error("Failed to remove token from localStorage:", error);
      }
    },
  },
});

export const { setCredentials, setUser, logout } = authSlice.actions;

export default authSlice.reducer;

// Selectors
export const selectCurrentUser = (state) => state.auth.user;
export const selectCurrentToken = (state) => state.auth.token;
export const selectCurrentRole = (state) => state.auth.role;
export const selectIsAuthenticated = (state) => !!state.auth.token;
