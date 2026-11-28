import React from "react";
import { useStore } from "../../context/storecontext";
import SuperAdminDashboard from "./SuperAdminDashboard";

export default function AdminDashboard({ onLogout }) {
  const storeContext = useStore() || {};
  const { currentAdmin } = storeContext;

  return (
    <SuperAdminDashboard
      onLogout={onLogout}
      currentUser={currentAdmin}
    />
  );
}
