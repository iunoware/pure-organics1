import React from "react";
import {
  HashRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import { StoreProvider } from "./context/storecontext";
import ErrorBoundary from "./components/ErrorBoundary";
import ScrollToTop from "./components/ScrollToTop";

import ClientLayout from "./components/ClientLayout";

import Home from "./pages/client/Home";
import Shop from "./pages/client/Shop";
import Cart from "./pages/client/Cart";
import TrackOrder from "./pages/client/Trackorder";
import OrdersHistory from "./pages/client/OrdersHistory";
import AdminLogin from "./pages/Admin/AdminLogin";

export default function App() {
  return (
    <StoreProvider>
      <ErrorBoundary>
        <div className="min-h-screen bg-[var(--color-canvas)] text-[var(--color-primary-dark)] antialiased font-body selection:bg-[var(--color-primary)] selection:text-white">
          <Router>
            <ScrollToTop />
            <Routes>
              {/* Client Public Routes */}
              <Route element={<ClientLayout />}>
                <Route path="/" element={<Home />} />
                <Route path="/shop" element={<Shop />} />
                <Route path="/catalog" element={<Shop />} />
                <Route path="/cart" element={<Cart />} />
                <Route path="/checkout" element={<Cart />} />
                <Route path="/track" element={<TrackOrder />} />
                <Route path="/track-order" element={<TrackOrder />} />
                <Route path="/trackorder" element={<TrackOrder />} />
                <Route path="/orders" element={<OrdersHistory />} />
                <Route path="/my-orders" element={<OrdersHistory />} />
                <Route path="/returns" element={<OrdersHistory />} />
                <Route path="/return-refund" element={<OrdersHistory />} />
                <Route path="/returns-refund" element={<OrdersHistory />} />
              </Route>

              {/* Admin Protected Portal */}
              <Route path="/admin" element={<AdminLogin />} />

              {/* Fallback - Redirect non-matching routes to home */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Router>
        </div>
      </ErrorBoundary>
    </StoreProvider>
  );
}
