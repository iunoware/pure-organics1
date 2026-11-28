import React from "react";
import { useStore } from "../context/storecontext";

/**
 * Custom hook to inspect and verify the currently logged-in admin's permissions and role.
 */
export function usePermissions() {
  const store = useStore() || {};
  const currentAdmin = store.currentAdmin || null;

  const role = currentAdmin?.role || "";
  const permissions = Array.isArray(currentAdmin?.permissions) ? currentAdmin.permissions : [];
  const isSuperAdmin = role === "SUPER_ADMIN" || role === "ADMIN";

  const checkSingle = (key) => {
    if (typeof store.hasPermission === "function") {
      return store.hasPermission(key);
    }
    if (isSuperAdmin) return true;
    return permissions.includes(key);
  };

  const checkAny = (keys) => {
    if (typeof store.hasAnyPermission === "function") {
      return store.hasAnyPermission(keys);
    }
    if (isSuperAdmin) return true;
    if (!Array.isArray(keys) || keys.length === 0) return true;
    return keys.some((k) => permissions.includes(k));
  };

  const checkAll = (keys) => {
    if (typeof store.hasAllPermissions === "function") {
      return store.hasAllPermissions(keys);
    }
    if (isSuperAdmin) return true;
    if (!Array.isArray(keys) || keys.length === 0) return true;
    return keys.every((k) => permissions.includes(k));
  };

  return {
    role,
    permissions,
    isSuperAdmin,
    hasPermission: checkSingle,
    hasAnyPermission: checkAny,
    hasAllPermissions: checkAll,
  };
}

/**
 * Declarative component to wrap elements/buttons/sections.
 * Renders `children` only if permission check passes; otherwise renders `fallback` (or null).
 *
 * Examples:
 *   <PermissionGuard permission="products.create">
 *     <button>+ Add Product</button>
 *   </PermissionGuard>
 *
 *   <PermissionGuard permissions={["orders.view", "orders.status_update"]}>
 *     <OrdersView />
 *   </PermissionGuard>
 */
export default function PermissionGuard({
  permission,
  permissions = [],
  requireAll = false,
  fallback = null,
  children,
}) {
  const { hasPermission, hasAnyPermission, hasAllPermissions } = usePermissions();

  let isAllowed = false;

  if (permission) {
    isAllowed = hasPermission(permission);
  } else if (Array.isArray(permissions) && permissions.length > 0) {
    isAllowed = requireAll ? hasAllPermissions(permissions) : hasAnyPermission(permissions);
  } else {
    isAllowed = true;
  }

  if (!isAllowed) {
    return fallback ? <>{fallback}</> : null;
  }

  return <>{children}</>;
}
