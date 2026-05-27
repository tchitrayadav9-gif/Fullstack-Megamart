import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { RootState } from '../redux/store';
import { Home } from '../pages/Home';
import { Shop } from '../pages/Shop';
import { ProductDetails } from '../pages/ProductDetails';
import { Cart } from '../pages/Cart';
import { Wishlist } from '../pages/Wishlist';
import { Checkout } from '../pages/Checkout';
import { Login } from '../pages/Login';
import { Register } from '../pages/Register';
import { Profile } from '../pages/Profile';
import { SellerDashboard } from '../pages/SellerDashboard';
import { AdminDashboard } from '../pages/AdminDashboard';

interface RouteProps {
  darkMode: boolean;
  onShowToast: (message: string, type: 'success' | 'info') => void;
}

// Route Guard to protect routes requiring authentication
const ProtectedRoute: React.FC<{ children: React.ReactNode; allowedRoles?: string[] }> = ({
  children,
  allowedRoles
}) => {
  const { userInfo } = useSelector((state: RootState) => state.auth);

  if (!userInfo) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(userInfo.role)) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
};

export const AppRoutes: React.FC<RouteProps> = ({ darkMode, onShowToast }) => {
  return (
    <Routes>
      {/* Public Pages */}
      <Route path="/" element={<Home darkMode={darkMode} onShowToast={onShowToast} />} />
      <Route path="/shop" element={<Shop darkMode={darkMode} onShowToast={onShowToast} />} />
      <Route path="/product/:id" element={<ProductDetails darkMode={darkMode} onShowToast={onShowToast} />} />
      <Route path="/cart" element={<Cart darkMode={darkMode} onShowToast={onShowToast} />} />
      <Route path="/login" element={<Login darkMode={darkMode} onShowToast={onShowToast} />} />
      <Route path="/register" element={<Register darkMode={darkMode} onShowToast={onShowToast} />} />

      {/* Customer Protected Pages */}
      <Route
        path="/wishlist"
        element={
          <ProtectedRoute allowedRoles={['customer', 'seller', 'admin']}>
            <Wishlist darkMode={darkMode} onShowToast={onShowToast} />
          </ProtectedRoute>
        }
      />
      <Route
        path="/checkout"
        element={
          <ProtectedRoute allowedRoles={['customer']}>
            <Checkout darkMode={darkMode} onShowToast={onShowToast} />
          </ProtectedRoute>
        }
      />
      <Route
        path="/profile"
        element={
          <ProtectedRoute>
            <Profile darkMode={darkMode} onShowToast={onShowToast} />
          </ProtectedRoute>
        }
      />

      {/* Seller Dashboard Pages */}
      <Route
        path="/seller/dashboard"
        element={
          <ProtectedRoute allowedRoles={['seller']}>
            <SellerDashboard darkMode={darkMode} onShowToast={onShowToast} />
          </ProtectedRoute>
        }
      />

      {/* Admin Console Pages */}
      <Route
        path="/admin/dashboard"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <AdminDashboard darkMode={darkMode} />
          </ProtectedRoute>
        }
      />

      {/* Fallback redirect */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};
