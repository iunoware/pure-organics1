import { useEffect, useRef } from "react";
import {
  HashRouter as Router,
  Routes,
  Route,
  Navigate,
  useLocation,
  useNavigate,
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
import AdminDashboard from "./pages/Admin/Admindashboard";

const IS_INITIAL_RELOAD = (() => {
  try {
    if (typeof window === "undefined") return false;
    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }
    const navEntries = window.performance?.getEntriesByType?.("navigation");
    if (navEntries && navEntries.length > 0) {
      return navEntries[0].type === "reload";
    }
    return window.performance?.navigation?.type === 1;
  } catch {
    return false;
  }
})();

function StorefrontReloadToHome() {
  const { pathname, search } = useLocation();
  const navigate = useNavigate();
  const handled = useRef(false);

  useEffect(() => {
    if (handled.current) return;
    handled.current = true;

    const rawHash = window.location.hash || "";
    const isAdminRoute = pathname.startsWith("/admin") || rawHash.startsWith("#/admin");
    if (IS_INITIAL_RELOAD && !isAdminRoute) {
      if (pathname !== "/" || search) {
        navigate("/", { replace: true });
      }
      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
      if (document.documentElement) document.documentElement.scrollTop = 0;
      if (document.body) document.body.scrollTop = 0;
    }
  }, [pathname, search, navigate]);

  return null;
}

export default function App() {
  return (
    <StoreProvider>
      <ErrorBoundary>
        <div className="min-h-screen bg-[var(--color-canvas)] text-[var(--color-primary-dark)] antialiased font-body selection:bg-[var(--color-primary)] selection:text-white">
          <Router>
            <StorefrontReloadToHome />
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
              <Route
                path="/admin/organics/*"
                element={<AdminDashboard expectedPortal="organics" />}
              />
              <Route
                path="/admin/seafood/*"
                element={<AdminDashboard expectedPortal="seafood" />}
              />

              {/* Fallback - Redirect non-matching routes to home */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Router>
        </div>
      </ErrorBoundary>
    </StoreProvider>
  );
}
