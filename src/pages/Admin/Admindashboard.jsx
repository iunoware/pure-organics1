import { Navigate } from "react-router-dom";
import { useStore } from "../../context/storecontext";
import SuperAdminDashboard from "./SuperAdminDashboard";
import SeafoodAdminDashboard from "../SeafoodAdmin/SeafoodAdminDashboard";

export default function AdminDashboard({ onLogout, expectedPortal }) {
  const storeContext = useStore() || {};
  const { currentAdmin, logoutAdmin } = storeContext;

  if (!currentAdmin) {
    return <Navigate to="/admin" replace />;
  }

  const actualPortal = currentAdmin.portal === "seafood" ? "seafood" : "organics";

  if (expectedPortal && actualPortal !== expectedPortal) {
    return (
      <Navigate
        to={actualPortal === "seafood" ? "/admin/seafood" : "/admin/organics"}
        replace
      />
    );
  }

  const handleLogout = onLogout || logoutAdmin;

  if (actualPortal === "seafood") {
    return (
      <SeafoodAdminDashboard
        onLogout={handleLogout}
        currentUser={currentAdmin}
      />
    );
  }

  return (
    <SuperAdminDashboard
      onLogout={handleLogout}
      currentUser={currentAdmin}
    />
  );
}
