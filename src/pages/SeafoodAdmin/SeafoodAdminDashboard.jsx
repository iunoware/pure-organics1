import { SeafoodProvider } from "../../context/SeafoodContext";
import AdminDashboardLayout from "./AdminDashboardLayout";

const SEAFOOD_STOREFRONT_URL =
  (typeof import.meta !== "undefined" && import.meta.env?.VITE_SEAFOOD_URL) ||
  (typeof window !== "undefined" &&
  (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1")
    ? "http://localhost:5174/"
    : "/");

export default function SeafoodAdminDashboard({ onLogout }) {
  return (
    <SeafoodProvider>
      <AdminDashboardLayout
        onExternalLogout={onLogout}
        externalStorefrontUrl={SEAFOOD_STOREFRONT_URL}
      />
    </SeafoodProvider>
  );
}
