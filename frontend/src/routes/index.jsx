import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { selectIsAuthenticated } from "../store/slices/authSlice";

// Layouts
import PublicLayout from "../layout/PublicLayout";
import ProtectedLayout from "../layout/ProtectedLayout";

// Route Protection
import ProtectedRoute from "./ProtectedRoute";

// Pages
import Login from "../pages/Login";
import Dashboard from "../pages/Dashboard";
import Inventory from "../pages/Inventory";
import AddMedicine from "../pages/AddMedicine";
import Invoices from "../pages/Invoices";
import CreateInvoice from "../pages/CreateInvoice";
import Users from "../pages/Users";

/**
 * App Routes Configuration
 *
 * Routes:
 * - /login → Public (redirects to dashboard if authenticated)
 * - / → Protected Dashboard
 * - /inventory → Protected Inventory List
 * - /inventory/add → Protected Add Medicine
 * - /invoices → Protected Invoices List
 * - /invoices/create → Protected Create Invoice
 * - /users → Protected Users Management (ADMIN only)
 */
const AppRoutes = () => {
  const isAuthenticated = useSelector(selectIsAuthenticated);

  return (
    <BrowserRouter>
      <Routes>
        {/* Public Routes */}
        <Route
          path="/login"
          element={
            isAuthenticated ? (
              <Navigate to="/" replace />
            ) : (
              <PublicLayout>
                <Login />
              </PublicLayout>
            )
          }
        />

        {/* Protected Routes */}
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <ProtectedLayout>
                <Dashboard />
              </ProtectedLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/inventory"
          element={
            <ProtectedRoute>
              <ProtectedLayout>
                <Inventory />
              </ProtectedLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/inventory/add"
          element={
            <ProtectedRoute>
              <ProtectedLayout>
                <AddMedicine />
              </ProtectedLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/invoices"
          element={
            <ProtectedRoute>
              <ProtectedLayout>
                <Invoices />
              </ProtectedLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/invoices/create"
          element={
            <ProtectedRoute>
              <ProtectedLayout>
                <CreateInvoice />
              </ProtectedLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/users"
          element={
            <ProtectedRoute requiredRole="ADMIN">
              <ProtectedLayout>
                <Users />
              </ProtectedLayout>
            </ProtectedRoute>
          }
        />

        {/* Catch all - redirect to dashboard */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
};

export default AppRoutes;
