import { Navigate } from "react-router-dom";
import { useSelector } from "react-redux";
import {
  selectIsAuthenticated,
  selectCurrentRole,
} from "../store/slices/authSlice";

/**
 * Protected Route Component
 *
 * Protects routes that require authentication
 * Optionally restricts access based on user role
 *
 * @param {ReactNode} children - Component to render if authenticated
 * @param {string} requiredRole - Optional role requirement (e.g., 'ADMIN')
 */
const ProtectedRoute = ({ children, requiredRole }) => {
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const userRole = useSelector(selectCurrentRole);

  // Redirect to login if not authenticated
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // Check role-based access if required
  if (requiredRole && userRole !== requiredRole) {
    return <Navigate to="/" replace />;
  }

  return children;
};

export default ProtectedRoute;
