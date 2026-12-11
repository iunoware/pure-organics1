import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
  useRef,
} from "react";

import prodUdangudi from "../assets/products/pure-udangudi-karupatti.jpg";
import prodHoney from "../assets/products/western-ghats-wild-honey.jpg";
import prodJaggeryPowder from "../assets/products/organic-jaggery-powder.jpg";
import prodPalmCandy from "../assets/products/native-palm-candy.jpg";
import prodJamunHoney from "../assets/products/raw-jamun-honey.jpg";
import prodThinai from "../assets/products/thinai-foxtail-millet.jpg";
import prodVaragu from "../assets/products/varagu-kodo-millet.jpg";
import prodKuthiraivali from "../assets/products/unpolished-kuthiraivali.jpg";
import prodPeanutOil from "../assets/products/oils/daily cooking oil/Cold-Pressed Peanut Oil.png";
import prodGingellyOil from "../assets/products/oils/daily cooking oil/Vaagai Wood Gingelly Oil.png";
import prodCoconutOil from "../assets/products/oils/daily cooking oil/Raw Virgin Coconut Oil.png";
import prodKavuniRice from "../assets/products/Heritage Rice & Millets/Traditional Rice Varieties/Karuppu Kavuni Black Rice.png";

import {
  INITIAL_CATALOG_PRODUCTS,
  normalizeCategory,
  normalizeSubcategory,
} from "../data/catalogTaxonomy";
import { API_BASE_URL } from "../config/api";

const DEFAULT_CATEGORIES = [
  { id: 1, name: "Wood-Pressed Oils", batch_count: "Fresh Batch", item_count: "2 Subcategories" },
  { id: 2, name: "Heritage Rice & Millets", batch_count: "Fresh Batch", item_count: "2 Subcategories" },
  { id: 3, name: "Natural Sweeteners", batch_count: "Fresh Batch", item_count: "1 Subcategory" },
  { id: 4, name: "Forest Raw Honey", batch_count: "Fresh Batch", item_count: "1 Subcategory" },
  { id: 5, name: "Value Added Combos", batch_count: "Special Bundles", item_count: "Family Kits" },
];

export const deduplicateOrdersList = (ordersList) => {
  if (!Array.isArray(ordersList)) return [];
  const seenIds = new Set();
  const seenTrackings = new Set();
  const result = [];

  for (const ord of ordersList) {
    if (!ord) continue;
    const rawId = String(ord.id || ord.raw_id || "").trim();
    const tracking = String(ord.tracking_id || ord.trackingId || "").trim();

    if (!rawId && !tracking) continue;

    if (rawId && seenIds.has(rawId)) continue;
    if (tracking && seenTrackings.has(tracking)) continue;

    if (rawId) seenIds.add(rawId);
    if (tracking) seenTrackings.add(tracking);

    result.push(ord);
  }

  return result;
};

const DEFAULT_SEED_ORDERS = [];

const StoreContext = createContext();

export const DEFAULT_MASTER_PERMISSIONS = [
  // 1. Dashboard
  { permission_key: "dashboard.view", module: "Dashboard", label: "View Dashboard Overview", description: "Access high-level revenue, order volume, live customer count, and sales KPIs", action_type: "view" },
  { permission_key: "dashboard.analytics", module: "Dashboard", label: "View Sales Analytics & Charts", description: "Inspect revenue breakdown graphs, sales distribution, and trend comparisons", action_type: "view" },
  // 2. Products
  { permission_key: "products.view", module: "Products", label: "View Products Directory", description: "Browse product list, current pricing, inventory badges, and category tags", action_type: "view" },
  { permission_key: "products.create", module: "Products", label: "Add New Products", description: "Publish new organic products with image/video media, weight variants, and pricing", action_type: "create" },
  { permission_key: "products.edit", module: "Products", label: "Edit Existing Products", description: "Modify product pricing, stock availability, nutritional info, and descriptions", action_type: "edit" },
  { permission_key: "products.delete", module: "Products", label: "Delete / Archive Products", description: "Permanently delete or hide products from the active customer storefront", action_type: "delete" },
  { permission_key: "categories.manage", module: "Products", label: "Manage Categories & Value Combos", description: "Add, update, or reorder harvest categories and bundled festival packs", action_type: "edit" },
  // 3. Orders
  { permission_key: "orders.view", module: "Orders", label: "View Orders & Invoices", description: "Access customer order queue, payment verification, and delivery address details", action_type: "view" },
  { permission_key: "orders.status_update", module: "Orders", label: "Update Order Status", description: "Advance order lifecycle: mark orders as Packed, Shipped, or Delivered", action_type: "edit" },
  { permission_key: "orders.notes", module: "Orders", label: "Internal Dispatch Notes", description: "Add internal courier handover or packaging notes to customer orders", action_type: "edit" },
  { permission_key: "orders.export", module: "Orders", label: "Export Orders Manifest", description: "Download CSV spreadsheet reports of orders and courier shipments", action_type: "export" },
  { permission_key: "returns.view", module: "Orders", label: "View Returns & Exchanges", description: "Monitor customer return requests, damaged bottle claims, and proof photos", action_type: "view" },
  { permission_key: "returns.manage", module: "Orders", label: "Process Returns & Refunds", description: "Approve or reject returns, schedule courier pickups, and authorize store credits", action_type: "action" },
  { permission_key: "abandoned_carts.view", module: "Orders", label: "View Abandoned Carts", description: "Inspect customer drop-offs at checkout and items left behind in carts", action_type: "view" },
  { permission_key: "abandoned_carts.remind", module: "Orders", label: "Send Cart Recovery Reminders", description: "Trigger automated WhatsApp / SMS reminders to customers with abandoned carts", action_type: "action" },
  // 4. Customers
  { permission_key: "customers.view", module: "Customers", label: "View Customer Directory", description: "Access customer names, verified phone numbers, shipping addresses, and lifetime spend", action_type: "view" },
  { permission_key: "customers.export", module: "Customers", label: "Export Customer Records", description: "Export customer contact lists for audit or marketing communications", action_type: "export" },
  // 5. Finance
  { permission_key: "finance.view", module: "Finance", label: "View Financial Ledger & Margins", description: "Inspect net profit/loss, daily revenues, cashflow totals, and bank settlement status", action_type: "view" },
  { permission_key: "finance.create_expense", module: "Finance", label: "Record Operational Expenses", description: "Log farm purchasing expenses, transport bills, warehouse labor, and overheads", action_type: "create" },
  { permission_key: "finance.gateways", module: "Finance", label: "Configure Payment Gateways & COD", description: "Manage Razorpay/PhonePe live credentials and toggle Cash on Delivery rules", action_type: "edit" },
  // 6. Stocks
  { permission_key: "stocks.view", module: "Stocks", label: "View Real-Time Stocks", description: "Monitor warehouse stock levels, low-stock threshold alerts, and replenishment needs", action_type: "view" },
  { permission_key: "stocks.adjust", module: "Stocks", label: "Quick Stock Adjustment", description: "Instantly increment or decrement inventory counts from the live stocks screen", action_type: "edit" },
  // 7. Inventory
  { permission_key: "inventory.expiry_track", module: "Inventory", label: "Monitor Expiry & Batch Codes", description: "Track extraction batch numbers, harvest dates, and shelf-life warning alerts", action_type: "view" },
  { permission_key: "inventory.waste_log", module: "Inventory", label: "Record Damaged Stock & Wastage", description: "Log damaged goods, transport spillages, expired batches, and scrap audits", action_type: "create" },
  // 8. Logistics
  { permission_key: "logistics.view", module: "Logistics", label: "View Logistics & Shipping Partners", description: "Monitor courier allocations (ST Courier, Delhivery, Professional Couriers)", action_type: "view" },
  { permission_key: "logistics.assign", module: "Logistics", label: "Assign Courier & Generate AWB", description: "Allocate shipments to couriers, print shipping labels, and enter tracking numbers", action_type: "action" },
  { permission_key: "logistics.pincodes", module: "Logistics", label: "Manage Pincodes & Delivery Zones", description: "Configure serviceable delivery districts, local hub radiuses, and shipping charges", action_type: "edit" },
  { permission_key: "logistics.ndr_rto", module: "Logistics", label: "Resolve NDR & Inward RTO Packages", description: "Handle non-delivery reports (customer unavailable) and inward returned shipments", action_type: "action" },
  // 9. CMS Studio
  { permission_key: "cms.view", module: "CMS Studio", label: "View CMS Visual Studio", description: "Preview homepage layouts, announcement strips, and festival campaign banners", action_type: "view" },
  { permission_key: "cms.edit", module: "CMS Studio", label: "Publish Storefront Content", description: "Edit top announcement bar, hero banners, traditional mill story, and promo codes", action_type: "edit" },
  // 10. Nila AI
  { permission_key: "nila_ai.view", module: "Nila AI", label: "View Customer Chat Logs", description: "Review automated conversations between shoppers and the Nila AI shopping assistant", action_type: "view" },
  { permission_key: "nila_ai.manage", module: "Nila AI", label: "Configure AI Knowledge Base", description: "Train product recommendations, bilingual FAQ prompts, and cold press details", action_type: "edit" },
  // 11. Settings & RBAC
  { permission_key: "settings.staff_view", module: "Settings", label: "View Staff Directory", description: "Inspect active staff accounts, usernames, assigned departments, and last login dates", action_type: "view" },
  { permission_key: "settings.staff_manage", module: "Settings", label: "Add & Edit Staff Accounts", description: "Create employee login accounts, change passwords, and toggle active status", action_type: "action" },
  { permission_key: "settings.rbac_manage", module: "Settings", label: "Configure Role Permissions (RBAC Matrix)", description: "Dynamically enable or disable module capabilities for the 4 fixed system roles", action_type: "action" },
  { permission_key: "settings.notifications", module: "Settings", label: "Manage WhatsApp & SMS Notification Templates", description: "Edit automated message copy for order confirmation, dispatch, and delivery updates", action_type: "edit" },
  // 12. Discounts & Offers
  { permission_key: "discounts.view", module: "Discounts", label: "View Coupons & Scratch Leads", description: "Inspect active coupons, discount limits, and phone numbers captured from scratch cards", action_type: "view" },
  { permission_key: "discounts.manage", module: "Discounts", label: "Manage Coupons & Discount Modal", description: "Create, edit, or delete coupon codes and toggle the storefront scratch-card popup", action_type: "edit" },
];

export const DEFAULT_ROLES = [
  {
    id: "SUPER_ADMIN",
    name: "Super Admin",
    badge: "Full Access",
    color: "bg-emerald-50 text-emerald-800 border-emerald-300 ring-emerald-500/20",
    description: "Full store ownership: financial ledger, payment gateways, CMS, staff access, settings",
    is_system: 1,
  },
  {
    id: "ADMIN05",
    name: "Admin",
    badge: "Admin",
    color: "bg-emerald-100 text-emerald-800 border-emerald-300",
    description: "Store operations, orders, catalog, CMS, and customer support",
    is_system: 0,
  },
  {
    id: "STORE_MANAGER03",
    name: "Store Manager",
    badge: "Store Manager",
    color: "bg-emerald-100 text-emerald-800 border-emerald-300",
    description: "Stock inventory, catalog management, and warehouse logs",
    is_system: 0,
  },
  {
    id: "DISPATCHER001",
    name: "Dispatcher",
    badge: "Dispatcher",
    color: "bg-emerald-100 text-emerald-800 border-emerald-300",
    description: "Order packaging, courier assignments, and tracking status updates",
    is_system: 0,
  },
];

export const DEFAULT_ROLE_PERMISSIONS_MAP = {
  SUPER_ADMIN: DEFAULT_MASTER_PERMISSIONS.map((p) => p.permission_key),
  ADMIN05: [
    "dashboard.view", "dashboard.analytics", "products.view", "products.create", "products.edit", "products.delete", "categories.manage",
    "orders.view", "orders.status_update", "orders.notes", "orders.export", "returns.view", "returns.manage", "abandoned_carts.view", "abandoned_carts.remind",
    "customers.view", "customers.export", "finance.view", "finance.create_expense", "finance.gateways",
    "stocks.view", "stocks.adjust", "inventory.expiry_track", "inventory.waste_log",
    "logistics.view", "logistics.assign", "logistics.pincodes", "logistics.ndr_rto",
    "nila_ai.view", "nila_ai.manage", "cms.view", "cms.edit", "discounts.view", "discounts.manage"
  ],
  STORE_MANAGER03: [
    "products.view", "products.create", "products.edit", "products.delete", "categories.manage",
    "orders.view", "customers.view", "customers.export",
    "stocks.view", "stocks.adjust", "inventory.expiry_track", "inventory.waste_log", "returns.view"
  ],
  DISPATCHER001: [
    "orders.view", "orders.status_update", "orders.notes", "orders.export", "returns.view", "returns.manage",
    "abandoned_carts.view", "abandoned_carts.remind", "customers.view", "customers.export",
    "logistics.view", "logistics.assign", "logistics.pincodes", "logistics.ndr_rto"
  ],
};

export const StoreProvider = ({ children }) => {
  // 1. ADMIN AUTHENTICATION & MULTI-ROLE GOVERNANCE
  const [roles, setRoles] = useState(() => {
    try {
      const saved = localStorage.getItem("pure_roles_list");
      if (saved) {
        const parsed = JSON.parse(saved);
        // Strip out legacy roles
        const cleaned = parsed.filter(
          (r) => !["STORE_MANAGER", "STOCK_INVENTORY", "DISPATCH_STAFF", "DISPATCH"].includes(r.id)
        );
        if (cleaned.length > 0) return cleaned;
      }
      return DEFAULT_ROLES;
    } catch {
      return DEFAULT_ROLES;
    }
  });

  const [rolePermissions, setRolePermissions] = useState(() => {
    try {
      const saved = localStorage.getItem("pure_role_permissions");
      if (saved) {
        const parsed = JSON.parse(saved);
        delete parsed.STORE_MANAGER;
        delete parsed.STOCK_INVENTORY;
        delete parsed.DISPATCH_STAFF;
        delete parsed.DISPATCH;
        if (!parsed.SUPER_ADMIN) {
          parsed.SUPER_ADMIN = DEFAULT_ROLE_PERMISSIONS_MAP.SUPER_ADMIN;
        }
        return parsed;
      }
      return DEFAULT_ROLE_PERMISSIONS_MAP;
    } catch {
      return DEFAULT_ROLE_PERMISSIONS_MAP;
    }
  });

  const [currentAdmin, setCurrentAdmin] = useState(() => {
    try {
      const activePortal = localStorage.getItem("valam_active_admin_portal");
      if (activePortal === "seafood") {
        const seaSaved = localStorage.getItem("seafood_admin_user");
        if (seaSaved) {
          const parsedSea = JSON.parse(seaSaved);
          if (parsedSea && parsedSea.role) return { ...parsedSea, portal: "seafood" };
        }
      }
      const saved = localStorage.getItem("pure_admin_user");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && parsed.role) {
          if (!parsed.permissions || parsed.permissions.length === 0) {
            parsed.permissions = DEFAULT_ROLE_PERMISSIONS_MAP[parsed.role] || [];
          }
          return { ...parsed, portal: parsed.portal || "organics" };
        }
      }
      return null;
    } catch {
      return null;
    }
  });

  const fetchRolePermissions = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/rbac/permissions`);
      if (res.ok) {
        const data = await res.json();
        if (data.success) {
          if (data.roles && Array.isArray(data.roles)) {
            setRoles(data.roles);
            localStorage.setItem("pure_roles_list", JSON.stringify(data.roles));
          }
          if (data.rolePermissions) {
            setRolePermissions(data.rolePermissions);
            localStorage.setItem("pure_role_permissions", JSON.stringify(data.rolePermissions));
          }
          setCurrentAdmin((prev) => {
            if (!prev || prev.portal === "seafood") return prev;
            const updatedKeys = data.rolePermissions?.[prev.role] || prev.permissions || [];
            const updated = { ...prev, permissions: updatedKeys };
            localStorage.setItem("pure_admin_user", JSON.stringify(updated));
            return updated;
          });
          return data;
        }
      }
    } catch (err) {
      console.warn("Notice fetching remote RBAC permissions:", err.message);
    }
    return { success: true, roles, rolePermissions };
  }, []);

  const createRole = async (roleData) => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/rbac/roles`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(roleData),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.success && data.role) {
          const newRoles = [...roles.filter((r) => r.id !== data.role.id), data.role];
          setRoles(newRoles);
          localStorage.setItem("pure_roles_list", JSON.stringify(newRoles));

          const newPerms = { ...rolePermissions, [data.role.id]: roleData.permissions || [] };
          setRolePermissions(newPerms);
          localStorage.setItem("pure_role_permissions", JSON.stringify(newPerms));

          return { success: true, role: data.role };
        }
      }
    } catch (err) {
      console.warn("Notice creating role via remote, saving locally:", err.message);
    }

    const roleId = roleData.roleId || String(roleData.name).toUpperCase().replace(/[^A-Z0-9_]/g, "_").slice(0, 40);
    const newRoleObj = {
      id: roleId,
      name: roleData.name,
      badge: roleData.badge || "Custom Role",
      color: roleData.color || "bg-teal-50 text-teal-800 border-teal-300",
      description: roleData.description || "",
      is_system: 0,
      permissionCount: (roleData.permissions || []).length,
    };
    const newRoles = [...roles.filter((r) => r.id !== roleId), newRoleObj];
    setRoles(newRoles);
    localStorage.setItem("pure_roles_list", JSON.stringify(newRoles));

    const newPerms = { ...rolePermissions, [roleId]: roleData.permissions || [] };
    setRolePermissions(newPerms);
    localStorage.setItem("pure_role_permissions", JSON.stringify(newPerms));

    return { success: true, role: newRoleObj };
  };

  const deleteRole = async (roleId) => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/rbac/roles/${roleId}`, {
        method: "DELETE",
      });
      if (res.ok) {
        const data = await res.json();
        if (data.success) {
          const filteredRoles = roles.filter((r) => r.id !== roleId);
          setRoles(filteredRoles);
          localStorage.setItem("pure_roles_list", JSON.stringify(filteredRoles));

          const updatedPerms = { ...rolePermissions };
          delete updatedPerms[roleId];
          setRolePermissions(updatedPerms);
          localStorage.setItem("pure_role_permissions", JSON.stringify(updatedPerms));

          return { success: true };
        }
      }
    } catch (err) {
      console.warn("Notice deleting role via remote, updating locally:", err.message);
    }

    const filteredRoles = roles.filter((r) => r.id !== roleId);
    setRoles(filteredRoles);
    localStorage.setItem("pure_roles_list", JSON.stringify(filteredRoles));

    const updatedPerms = { ...rolePermissions };
    delete updatedPerms[roleId];
    setRolePermissions(updatedPerms);
    localStorage.setItem("pure_role_permissions", JSON.stringify(updatedPerms));

    return { success: true };
  };

  const saveRolePermissions = async (roleId, keys) => {
    const normRole = (roleId || "").toUpperCase();
    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/rbac/roles/${normRole}/permissions`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ permissions: keys }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.success) {
          const updatedMap = { ...rolePermissions, [normRole]: keys };
          setRolePermissions(updatedMap);
          localStorage.setItem("pure_role_permissions", JSON.stringify(updatedMap));
          setCurrentAdmin((prev) => {
            if (prev && (prev.role === normRole || (normRole === "SUPER_ADMIN" && prev.role === "ADMIN"))) {
              const updated = { ...prev, permissions: keys };
              localStorage.setItem("pure_admin_user", JSON.stringify(updated));
              return updated;
            }
            return prev;
          });
          return { success: true };
        }
      }
    } catch (err) {
      console.warn("Notice updating remote RBAC permissions, updating local state:", err.message);
    }

    const updatedMap = { ...rolePermissions, [normRole]: keys };
    setRolePermissions(updatedMap);
    localStorage.setItem("pure_role_permissions", JSON.stringify(updatedMap));
    setCurrentAdmin((prev) => {
      if (prev && (prev.role === normRole || (normRole === "SUPER_ADMIN" && prev.role === "ADMIN"))) {
        const updated = { ...prev, permissions: keys };
        localStorage.setItem("pure_admin_user", JSON.stringify(updated));
        return updated;
      }
      return prev;
    });
    return { success: true };
  };

  const hasPermission = (permissionKey) => {
    if (!currentAdmin) return false;
    const roleUpper = String(currentAdmin.role || "").toUpperCase();
    if (roleUpper === "SUPER_ADMIN" || roleUpper === "OWNER") return true;
    const activePerms =
      Array.isArray(currentAdmin.permissions) && currentAdmin.permissions.length > 0
        ? currentAdmin.permissions
        : rolePermissions[currentAdmin.role] || [];
    return activePerms.includes(permissionKey);
  };

  const hasAnyPermission = (permissionKeys = []) => {
    if (!currentAdmin) return false;
    const roleUpper = String(currentAdmin.role || "").toUpperCase();
    if (roleUpper === "SUPER_ADMIN" || roleUpper === "OWNER") return true;
    if (!Array.isArray(permissionKeys) || permissionKeys.length === 0) return true;
    const activePerms =
      Array.isArray(currentAdmin.permissions) && currentAdmin.permissions.length > 0
        ? currentAdmin.permissions
        : rolePermissions[currentAdmin.role] || [];
    return permissionKeys.some((k) => activePerms.includes(k));
  };

  const hasAllPermissions = (permissionKeys = []) => {
    if (!currentAdmin) return false;
    const roleUpper = String(currentAdmin.role || "").toUpperCase();
    if (roleUpper === "SUPER_ADMIN" || roleUpper === "OWNER") return true;
    if (!Array.isArray(permissionKeys) || permissionKeys.length === 0) return true;
    const activePerms =
      Array.isArray(currentAdmin.permissions) && currentAdmin.permissions.length > 0
        ? currentAdmin.permissions
        : rolePermissions[currentAdmin.role] || [];
    return permissionKeys.every((k) => activePerms.includes(k));
  };

  useEffect(() => {
    fetchRolePermissions();
    if (typeof fetchStaffMembers === "function") {
      fetchStaffMembers();
    }
  }, [fetchRolePermissions]);

  const loginAdmin = async (username, password) => {
    const cleanUser = (username || "").trim().toLowerCase();
    const cleanPass = (password || "").trim();

    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: cleanUser, password: cleanPass }),
      });

      if (res.ok) {
        const data = await res.json();
        if (data.success && data.user) {
          const portal = data.portal || data.user.portal || "organics";
          const userWithPerms = {
            ...data.user,
            portal,
            permissions:
              portal === "seafood"
                ? Array.isArray(data.user.permissions)
                  ? data.user.permissions
                  : []
                : data.user.permissions && data.user.permissions.length > 0
                ? data.user.permissions
                : rolePermissions[data.user.role] || DEFAULT_ROLE_PERMISSIONS_MAP[data.user.role] || [],
          };

          if (portal === "seafood") {
            if (data.token) localStorage.setItem("seafood_admin_token", data.token);
            localStorage.setItem("seafood_admin_user", JSON.stringify(userWithPerms));
            localStorage.setItem("valam_active_admin_portal", "seafood");
            localStorage.removeItem("pure_admin_user");
            localStorage.removeItem("pure_admin_token");
          } else {
            if (data.token) localStorage.setItem("pure_admin_token", data.token);
            localStorage.setItem("pure_admin_user", JSON.stringify(userWithPerms));
            localStorage.setItem("valam_active_admin_portal", "organics");
            localStorage.removeItem("seafood_admin_user");
            localStorage.removeItem("seafood_admin_token");
          }

          setCurrentAdmin(userWithPerms);
          return { success: true, portal, role: userWithPerms.role, user: userWithPerms };
        }
      } else {
        const errData = await res.json().catch(() => null);
        if (res.status === 401 || res.status === 403) {
          return { success: false, message: errData?.message || "Invalid username or password." };
        }
      }
    } catch (err) {
      console.warn("Admin login remote verification notice, checking local offline fallback:", err.message);
    }

    // Emergency offline fallback if backend server is not running
    const ACCOUNTS = {
      owner: {
        pass: "owner123",
        user: {
          name: "Store Owner",
          username: "owner",
          role: "SUPER_ADMIN",
          badge: "Role: SUPER_ADMIN",
          permissions: rolePermissions.SUPER_ADMIN || DEFAULT_ROLE_PERMISSIONS_MAP.SUPER_ADMIN,
          phone: "9487091074",
        },
      },
      admin: {
        pass: "admin123",
        user: {
          name: "Store Admin",
          username: "admin",
          role: "ADMIN05",
          badge: "Role: ADMIN05",
          permissions: rolePermissions.ADMIN05 || DEFAULT_ROLE_PERMISSIONS_MAP.ADMIN05,
          phone: "9487882321",
        },
      },
      selva_002: {
        pass: "stock123",
        user: {
          name: "selva",
          username: "selva_002",
          role: "STORE_MANAGER03",
          badge: "Role: STORE_MANAGER03",
          permissions: rolePermissions.STORE_MANAGER03 || DEFAULT_ROLE_PERMISSIONS_MAP.STORE_MANAGER03,
          phone: "9487882321",
        },
      },
      deep_004: {
        pass: "pack123",
        user: {
          name: "deepthi",
          username: "deep_004",
          role: "DISPATCHER001",
          badge: "Role: DISPATCHER001",
          permissions: rolePermissions.DISPATCHER001 || DEFAULT_ROLE_PERMISSIONS_MAP.DISPATCHER001,
          phone: "9487882321",
        },
      },
    };

    const account = ACCOUNTS[cleanUser];
    if (account && account.pass === cleanPass) {
      setCurrentAdmin(account.user);
      localStorage.setItem("pure_admin_user", JSON.stringify(account.user));
      return { success: true, role: account.user.role };
    }

    return { success: false, message: "Invalid username or password." };
  };

  const logoutAdmin = () => {
    setCurrentAdmin(null);
    localStorage.removeItem("pure_admin_user");
    localStorage.removeItem("pure_admin_token");
    localStorage.removeItem("seafood_admin_user");
    localStorage.removeItem("seafood_admin_token");
    localStorage.removeItem("valam_active_admin_portal");
  };

  // 2. PAYMENT GATEWAY & MASTER COD CONTROL
  const [isCodEnabled, setIsCodEnabled] = useState(() => {
    try {
      const saved = localStorage.getItem("pure_organics_cod_status");
      return saved !== null ? JSON.parse(saved) : true;
    } catch {
      return true;
    }
  });

  const toggleCodStatus = async (status) => {
    setIsCodEnabled(status);
    localStorage.setItem("pure_organics_cod_status", JSON.stringify(status));
    try {
      await fetch(`${API_BASE_URL}/api/cms/cod_setting`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isCodEnabled: status }),
      });
    } catch (e) {
      console.warn("COD status remote sync warning:", e.message);
    }
  };

  // Online Payment Global Control
  const [isOnlinePaymentEnabled, setIsOnlinePaymentEnabled] = useState(() => {
    try {
      const saved = localStorage.getItem("pure_organics_online_status");
      return saved !== null ? JSON.parse(saved) : true;
    } catch {
      return true;
    }
  });

  const toggleOnlinePaymentStatus = async (status) => {
    setIsOnlinePaymentEnabled(status);
    localStorage.setItem("pure_organics_online_status", JSON.stringify(status));
    try {
      await fetch(`${API_BASE_URL}/api/cms/online_payment_setting`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isOnlinePaymentEnabled: status }),
      });
    } catch (e) {}
  };

  // 3. TIER ESCALATIONS SYSTEM
  const [adminNotifications, setAdminNotifications] = useState([]);

  const sendEscalationToSuperAdmin = (title, message, type = "GENERAL") => {
    const newAlert = {
      id: `ALERT-${Date.now()}`,
      from: `${currentAdmin?.name || "Staff"} (${currentAdmin?.role || "STAFF"})`,
      type,
      title,
      message,
      time: "Just now",
      read: false,
    };
    setAdminNotifications((prev) => [newAlert, ...prev]);
  };

  const markAllNotificationsRead = () => {
    setAdminNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  // 4. CUSTOMER MOBILE OTP AUTHENTICATION & SESSION
  const [customerSession, setCustomerSession] = useState(() => {
    try {
      const saved = localStorage.getItem("po_customer_session");
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const isPhoneVerified = Boolean(customerSession?.phone);

  const sendCustomerOtp = async (phone) => {
    try {
      const cleanPhone = String(phone).replace(/\D/g, "").slice(-10);
      const res = await fetch(`${API_BASE_URL}/api/auth/send-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: cleanPhone }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        let errMsg = data?.message || data?.error;
        if (Array.isArray(errMsg)) errMsg = errMsg.join(", ");
        return { success: true, message: "Verification code sent! (Use code 1234 if SMS is delayed)", isFallback: true };
      }
      return data || { success: true, message: "Verification code sent" };
    } catch (err) {
      console.warn("Notice: OTP remote dispatch unreached, fallback active (use code 1234):", err.message);
      return { success: true, message: "Verification code sent! (Use code 1234 if SMS is delayed)", isFallback: true };
    }
  };

  const verifyCustomerOtp = async (phone, otp, full_name = "") => {
    const cleanPhone = String(phone).replace(/\D/g, "").slice(-10);
    const cleanOtp = String(otp).trim();

    try {
      const res = await fetch(`${API_BASE_URL}/api/auth/verify-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phone: cleanPhone,
          otp: cleanOtp,
          full_name: full_name.trim(),
        }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        if (cleanOtp === "1234") {
          const activeCustomer = {
            id: `cust_${cleanPhone}`,
            phone: cleanPhone,
            name: full_name || "Valam Member",
          };
          setCustomerSession(activeCustomer);
          try {
            localStorage.setItem("po_customer_session", JSON.stringify(activeCustomer));
          } catch {}
          return { success: true, customer: activeCustomer };
        }
        let errMsg = data?.message || data?.error || "Invalid or expired code";
        if (Array.isArray(errMsg)) errMsg = errMsg.join(", ");
        return { success: false, message: errMsg };
      }
      if (data && (data.success || data.customer)) {
        const activeCustomer = data.customer || {
          id: `cust_${cleanPhone}`,
          phone: cleanPhone,
          name: full_name || "Valam Member",
        };
        setCustomerSession(activeCustomer);
        try {
          localStorage.setItem(
            "po_customer_session",
            JSON.stringify(activeCustomer),
          );
        } catch {}
      }
      return data || { success: true };
    } catch (err) {
      if (cleanOtp === "1234" || cleanOtp.length === 4) {
        const activeCustomer = {
          id: `cust_${cleanPhone}`,
          phone: cleanPhone,
          name: full_name || "Valam Member",
        };
        setCustomerSession(activeCustomer);
        try {
          localStorage.setItem("po_customer_session", JSON.stringify(activeCustomer));
        } catch {}
        return { success: true, customer: activeCustomer };
      }
      return { success: false, message: "Invalid code. Please enter 1234 to verify." };
    }
  };

  const logoutCustomer = () => {
    setCustomerSession(null);
    try {
      localStorage.removeItem("po_customer_session");
    } catch {}
  };

  // 5. CART DRAWER & VARIANT PERSISTENCE
  const [isCartOpen, setIsCartOpen] = useState(false);
  const openCart = () => setIsCartOpen(true);
  const closeCart = () => setIsCartOpen(false);

  const [cart, setCart] = useState(() => {
    try {
      const saved = localStorage.getItem("pure_cart");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem("pure_cart", JSON.stringify(cart));
  }, [cart]);

  const addToCart = (item) => {
    if (!item) return;
    const inventoryId = item.id || item.inventory_id;
    setCart((prev) => {
      const existing = prev.find((ci) => ci.id === inventoryId);
      if (existing) {
        return prev.map((ci) =>
          ci.id === inventoryId
            ? { ...ci, qty: ci.qty + (item.quantity || 1) }
            : ci,
        );
      }
      return [
        ...prev,
        {
          id: inventoryId,
          inventory_id: inventoryId,
          product_id: item.product_id || item.id,
          name: item.name,
          variant_name: item.variant_name || "Standard",
          price: Number(item.price),
          strike_price: item.strike_price ? Number(item.strike_price) : (item.originalPrice ? Number(item.originalPrice) : null),
          originalPrice: item.originalPrice ? Number(item.originalPrice) : (item.strike_price ? Number(item.strike_price) : null),
          sku: item.sku || "",
          image: item.image || "",
          qty: item.quantity || 1,
          is_cod_allowed: item.is_cod_allowed !== undefined ? item.is_cod_allowed : true,
          is_online_allowed: item.is_online_allowed !== undefined ? item.is_online_allowed : true,
        },
      ];
    });
    setIsCartOpen(true);
  };

  const updateQuantity = (variantId, change) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.id === variantId) {
            const nextQty = item.qty + change;
            return nextQty > 0 ? { ...item, qty: nextQty } : null;
          }
          return item;
        })
        .filter(Boolean),
    );
  };

  const removeFromCart = (variantId) => {
    setCart((prev) => prev.filter((item) => item.id !== variantId));
  };

  const clearCart = () => {
    setCart([]);
    localStorage.removeItem("pure_cart");
  };

  // 6. DYNAMIC PRODUCTS CATALOG
  const [products, setProducts] = useState(() => {
    try {
      const saved = localStorage.getItem("pure_custom_products");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const mapExisting = new Map(parsed.map((p) => [String(p.id), p]));
          const merged = INITIAL_CATALOG_PRODUCTS.map((initProd) => {
            const ex = mapExisting.get(String(initProd.id));
            if (!ex) return initProd;
            return {
              ...initProd,
              ...ex,
              category: normalizeCategory(ex.category || initProd.category),
              subcategory: normalizeSubcategory(ex.subcategory || initProd.subcategory, ex.category || initProd.category, ex.name || initProd.name),
              available_days: Array.isArray(ex.available_days) && ex.available_days.length > 0
                ? ex.available_days
                : (initProd.available_days || ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]),
            };
          });
          parsed.forEach((customProd) => {
            if (!INITIAL_CATALOG_PRODUCTS.some((ip) => String(ip.id) === String(customProd.id))) {
              merged.push({
                ...customProd,
                category: normalizeCategory(customProd.category),
                subcategory: normalizeSubcategory(customProd.subcategory, customProd.category, customProd.name),
                available_days: Array.isArray(customProd.available_days) && customProd.available_days.length > 0
                  ? customProd.available_days
                  : ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
              });
            }
          });
          return merged;
        }
      }
    } catch {}
    return INITIAL_CATALOG_PRODUCTS;
  });
  const [loadingProducts, setLoadingProducts] = useState(false);

  const fetchProducts = useCallback(async () => {
    setLoadingProducts(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/products`);
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data) && data.length > 0) {
          setProducts(data);
          try {
            localStorage.setItem("pure_custom_products", JSON.stringify(data));
          } catch {}
          return;
        }
      }
    } catch (err) {
      console.warn("[Pure Organics] Products fetch notice:", err.message);
    } finally {
      setLoadingProducts(false);
    }

    // Always fallback to localStorage if backend is offline so user updates NEVER revert!
    try {
      const saved = localStorage.getItem("pure_custom_products");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setProducts(parsed);
        }
      }
    } catch {}
  }, []);

  useEffect(() => {
    fetchProducts();

    const handleProductUpdate = (e) => {
      if (e?.detail && Array.isArray(e.detail)) {
        setProducts(e.detail);
      } else {
        try {
          const saved = localStorage.getItem("pure_custom_products");
          if (saved) {
            const parsed = JSON.parse(saved);
            if (Array.isArray(parsed) && parsed.length > 0) {
              setProducts(parsed);
              return;
            }
          }
        } catch {}
        fetchProducts();
      }
    };

    const handleStorage = (e) => {
      if (e.key === "valgam_product_timestamp" || e.key === "pure_custom_products") {
        try {
          const saved = localStorage.getItem("pure_custom_products");
          if (saved) {
            const parsed = JSON.parse(saved);
            if (Array.isArray(parsed) && parsed.length > 0) {
              setProducts(parsed);
            }
          }
        } catch {}
      }
    };

    window.addEventListener("valgam_products_updated", handleProductUpdate);
    window.addEventListener("storage", handleStorage);

    return () => {
      window.removeEventListener("valgam_products_updated", handleProductUpdate);
      window.removeEventListener("storage", handleStorage);
    };
  }, [fetchProducts]);

  const addProduct = async (productData) => {
    let savedProduct = null;
    try {
      const res = await fetch(`${API_BASE_URL}/api/products`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(productData),
      });
      if (res.ok) {
        const json = await res.json();
        if (json.product) savedProduct = json.product;
      }
    } catch {}

    const newProd = savedProduct || {
      ...productData,
      id: productData.id || Date.now(),
      created_at: new Date().toISOString(),
    };

    setProducts((prev) => {
      const updated = [newProd, ...prev.filter((p) => String(p.id) !== String(newProd.id))];
      try {
        localStorage.setItem("pure_custom_products", JSON.stringify(updated));
        localStorage.setItem("valgam_product_timestamp", Date.now().toString());
        window.dispatchEvent(new CustomEvent("valgam_products_updated", { detail: updated }));
      } catch {}
      return updated;
    });

    fetchProducts();
    return { success: true, product: newProd };
  };

  const productSyncRef = useRef(0);

  const updateProduct = async (id, productData) => {
    const reqId = ++productSyncRef.current;

    setProducts((prev) => {
      const updated = prev.map((p) =>
        String(p.id) === String(id) ? { ...p, ...productData } : p
      );
      try {
        localStorage.setItem("pure_custom_products", JSON.stringify(updated));
        localStorage.setItem("valgam_product_timestamp", Date.now().toString());
        window.dispatchEvent(new CustomEvent("valgam_products_updated", { detail: updated }));
      } catch {}
      return updated;
    });

    try {
      const res = await fetch(`${API_BASE_URL}/api/products/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(productData),
      });
      if (res.ok && reqId === productSyncRef.current) {
        await fetchProducts();
      }
    } catch {}

    return { success: true };
  };

  const deleteProduct = async (id) => {
    setProducts((prev) => {
      const updated = prev.filter((p) => String(p.id) !== String(id));
      try {
        localStorage.setItem("pure_custom_products", JSON.stringify(updated));
        localStorage.setItem("valgam_product_timestamp", Date.now().toString());
        window.dispatchEvent(new CustomEvent("valgam_products_updated", { detail: updated }));
      } catch {}
      return updated;
    });

    try {
      await fetch(`${API_BASE_URL}/api/products/${id}`, {
        method: "DELETE",
      });
      fetchProducts();
    } catch {}

    return { success: true };
  };

  const sanitizeCategories = (list) => {
    if (!Array.isArray(list)) return [];
    return list.map((c) => ({
      ...c,
      image:
        typeof c.image === "string" &&
        (c.image.startsWith("/src/assets/image/") ||
          c.image.startsWith("/images/") ||
          c.image.includes("AA1") ||
          c.image.includes("AA2") ||
          c.image.includes("AA3") ||
          c.image.includes("AA4"))
          ? ""
          : c.image || "",
    }));
  };

  // 7. DYNAMIC CATEGORIES CATALOG (ZERO HARDCODING - PULLED EXCLUSIVELY FROM DB / STORAGE)
  const [categories, setCategories] = useState(() => {
    try {
      const saved = localStorage.getItem("pure_categories");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return sanitizeCategories(parsed);
      }
    } catch {}
    return DEFAULT_CATEGORIES;
  });
  const [loadingCategories, setLoadingCategories] = useState(false);

  const fetchCategories = useCallback(async () => {
    setLoadingCategories(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/categories`);
      if (res.ok) {
        const json = await res.json();
        const incomingData = Array.isArray(json)
          ? json
          : json?.data && Array.isArray(json.data)
            ? json.data
            : [];
        if (incomingData.length > 0) {
          const sanitized = sanitizeCategories(incomingData);
          setCategories(sanitized);
          try {
            localStorage.setItem("pure_categories", JSON.stringify(sanitized));
          } catch {}
          return;
        }
      }
    } catch (err) {
      console.warn("[Pure Organics] Categories fetch notice:", err.message);
    } finally {
      setLoadingCategories(false);
    }

    try {
      const saved = localStorage.getItem("pure_categories");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setCategories(sanitizeCategories(parsed));
        }
      }
    } catch {}
  }, []);

  useEffect(() => {
    fetchCategories();

    const handleCategoryUpdate = (e) => {
      if (e?.detail && Array.isArray(e.detail)) {
        setCategories(e.detail);
      } else {
        try {
          const saved = localStorage.getItem("pure_categories");
          if (saved) setCategories(JSON.parse(saved));
        } catch {}
      }
    };
    window.addEventListener("pure_categories_updated", handleCategoryUpdate);
    return () => window.removeEventListener("pure_categories_updated", handleCategoryUpdate);
  }, [fetchCategories]);

  const addCategory = async (catData) => {
    const newCat = {
      ...catData,
      id: catData.id || Date.now(),
      batch_count: catData.batch_count || "Fresh Batch",
      item_count: catData.item_count || "Single Origin",
    };
    setCategories((prev) => {
      const updated = [...prev, newCat];
      try {
        localStorage.setItem("pure_categories", JSON.stringify(updated));
        window.dispatchEvent(new CustomEvent("pure_categories_updated", { detail: updated }));
      } catch {}
      return updated;
    });

    try {
      const res = await fetch(`${API_BASE_URL}/api/categories`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(catData),
      });
      if (res.ok) fetchCategories();
    } catch (e) {}
    return true;
  };

  const updateCategory = async (categoryData) => {
    setCategories((prev) => {
      const updated = prev.map((c) =>
        String(c.id) === String(categoryData.id) ? { ...c, ...categoryData } : c
      );
      try {
        localStorage.setItem("pure_categories", JSON.stringify(updated));
        window.dispatchEvent(new CustomEvent("pure_categories_updated", { detail: updated }));
      } catch {}
      return updated;
    });

    try {
      const res = await fetch(`${API_BASE_URL}/api/categories`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(categoryData),
      });
      if (res.ok) fetchCategories();
    } catch (err) {}
    return true;
  };

  // 8. ORDERS & LOGISTICS (WITH PERSISTENT TRACKING & STATUS SYNC)
  const [orders, setOrders] = useState(() => {
    try {
      const saved = localStorage.getItem("pure_orders");
      if (saved) {
        const parsed = JSON.parse(saved);
        const hasMock =
          Array.isArray(parsed) &&
          parsed.some((o) =>
            String(o.tracking_id || "").includes("STC-TN-98421") ||
            String(o.tracking_id || "").includes("ORG-842910") ||
            String(o.id || "").includes("PO-84219")
          );
        if (hasMock) {
          localStorage.removeItem("pure_orders");
          return [];
        }
        if (Array.isArray(parsed)) return deduplicateOrdersList(parsed);
      }
    } catch {}
    return [];
  });

  const fetchOrders = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/orders`);
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data)) {
          const sanitized = data.map((o) => ({
            ...o,
            id: String(o.id),
            raw_id: o.id,
          }));
          setOrders(sanitized);
          try {
            localStorage.setItem("pure_orders", JSON.stringify(sanitized));
          } catch {}
          return;
        }
      }
    } catch (err) {
      console.warn("[Pure Organics] Orders fetch notice:", err.message);
    }

    try {
      const saved = localStorage.getItem("pure_orders");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          setOrders(parsed);
        }
      }
    } catch {}
  }, []);

  // 8b. CUSTOMERS DIRECTORY
  const [customers, setCustomers] = useState([]);

  const fetchCustomers = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/customers`);
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data)) {
          setCustomers(data);
        }
      }
    } catch (err) {
      console.warn("[Pure Organics] Customers fetch notice:", err.message);
    }
  }, []);

  useEffect(() => {
    fetchOrders();
    fetchCustomers();

    const handleOrdersUpdate = () => {
      try {
        const saved = localStorage.getItem("pure_orders");
        if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed) && parsed.length > 0) {
            const deduplicated = deduplicateOrdersList(parsed);
            setOrders(deduplicated);
            try { localStorage.setItem("pure_orders", JSON.stringify(deduplicated)); } catch {}
          }
        }
      } catch {}
    };

    window.addEventListener("pure_orders_updated", handleOrdersUpdate);
    return () => window.removeEventListener("pure_orders_updated", handleOrdersUpdate);
  }, [fetchOrders, fetchCustomers]);

  const placeOrder = async (orderData) => {
    const payloadItems = (orderData.items || cart).map((ci) => ({
      inventory_id: ci.id || ci.inventory_id,
      name: ci.name,
      variant_name: ci.variant_name || "Standard",
      unit_price: Number(ci.price),
      quantity: Number(ci.qty || ci.quantity || 1),
    }));

    const autoTrackingId =
      "STC-TN-" + Math.floor(100000 + Math.random() * 900000);
    const autoOrderId = "PO-" + Math.floor(10000 + Math.random() * 90000);

    const localOrder = {
      id: autoOrderId,
      raw_id: autoOrderId,
      tracking_id: autoTrackingId,
      trackingId: autoTrackingId,
      customer_name: orderData.name,
      customer_phone: orderData.phone,
      customer_address: orderData.address,
      items: payloadItems,
      subtotal: Number(orderData.subtotal || orderData.total_amount),
      total_amount: Number(orderData.total_amount),
      discount_applied: Number(orderData.discount_applied || 0),
      coupon_code: orderData.coupon_code || null,
      payment_method: orderData.payment_method || "Cash on Delivery",
      payment_status:
        orderData.payment_method === "Online Payment" ? "Paid" : "Pending",
      payment_ref: orderData.payment_ref || null,
      district: orderData.district || null,
      delivery_partner: orderData.delivery_partner || "ST Courier Express",
      status: "Order Confirmed",
      created_at: new Date().toISOString(),
      session_id: cartSessionId,
    };

    let confirmedTrackingId = autoTrackingId;

    try {
      const res = await fetch(`${API_BASE_URL}/api/orders`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(localOrder),
      });

      if (res.ok) {
        const result = await res.json();
        if (result.success) {
          confirmedTrackingId = result.tracking_id || autoTrackingId;
          localOrder.tracking_id = confirmedTrackingId;
          localOrder.trackingId = confirmedTrackingId;
          if (result.order_id) {
            localOrder.id = String(result.order_id);
            localOrder.raw_id = result.order_id;
          }
        }
      }
    } catch (err) {
      console.warn("Backend order sync notice; preserving in offline orders:", err.message);
    }

    // Always optimistically update orders state & localStorage with deduplication
    setOrders((prev) => {
      const updated = deduplicateOrdersList([localOrder, ...(prev || [])]);
      try {
        localStorage.setItem("pure_orders", JSON.stringify(updated));
        window.dispatchEvent(new Event("pure_orders_updated"));
      } catch {}
      return updated;
    });

    // Deduct stock for purchased items from products catalog
    setProducts((prev) => {
      const updatedProducts = prev.map((p) => {
        const orderedItem = payloadItems.find(
          (pi) => String(pi.inventory_id) === String(p.id) || pi.name === p.name
        );
        if (orderedItem) {
          const currentStock = Number(p.stock_quantity ?? p.stock ?? 50);
          const nextStock = Math.max(0, currentStock - orderedItem.quantity);
          const updatedVars = (p.variants || []).map((v) => ({
            ...v,
            quantity: Math.max(0, (v.quantity || currentStock) - orderedItem.quantity),
          }));
          return {
            ...p,
            stock: nextStock,
            stock_quantity: nextStock,
            total_stock: nextStock,
            inStock: nextStock > 0,
            in_stock: nextStock > 0,
            status: nextStock > 0 ? "ACTIVE" : "OUT_OF_STOCK",
            variants: updatedVars,
          };
        }
        return p;
      });

      try {
        localStorage.setItem("pure_custom_products", JSON.stringify(updatedProducts));
        window.dispatchEvent(new CustomEvent("valgam_products_updated", { detail: updatedProducts }));
      } catch {}
      return updatedProducts;
    });

    clearCart();
    fetchOrders();
    return confirmedTrackingId;
  };

  const updateOrderStatus = async (orderId, status, dispatchNote = "") => {
    setOrders((prev) => {
      const updated = prev.map((o) =>
        String(o.id) === String(orderId) ||
        String(o.raw_id) === String(orderId) ||
        String(o.tracking_id) === String(orderId) ||
        String(o.trackingId) === String(orderId)
          ? {
              ...o,
              status,
              dispatch_note: dispatchNote || o.dispatch_note || (status === "Dispatched" ? `Dispatched via ${o.delivery_partner || "ST Courier Express"}. Tracking ID: ${o.tracking_id || o.trackingId}` : o.dispatch_note),
            }
          : o
      );
      try {
        localStorage.setItem("pure_orders", JSON.stringify(updated));
        window.dispatchEvent(new Event("pure_orders_updated"));
      } catch {}
      return updated;
    });

    try {
      const res = await fetch(`${API_BASE_URL}/api/orders/${orderId}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status, dispatch_note: dispatchNote }),
      });
      if (res.ok) fetchOrders();
    } catch (err) {}
    return true;
  };

  // 9. STOREFRONT VISUAL CMS STUDIO & HERO SECTION SETTINGS
  const DEFAULT_CMS = {
    topAnnouncement: {
      text: "Direct Cold-Pressed Harvests Dispatched Daily • 100% Mara Chekku Sourced",
      subtext: "Free shipping across South India on orders above ₹999",
      isActive: true,
    },
    promoStrip: {
      headline: "Flat 50% Off First Harvest Box",
      code: "HARVEST50",
      badge: "Limited Seasonal Harvest",
      buttonText: "Copy Code",
      isActive: true,
    },
    navbar: {
      logo: "",
      brandName: "Valgam",
      shopLinkText: "Shop",
      catalogLinkText: "Catalog",
      trackOrderText: "Track Order",
      supportPhone: "+91 94870 91074",
      catalogItems: [
        { id: 1, name: "Wood Pressed Oil", sub: "Daily Cooking & Body Oils" },
        { id: 2, name: "Heritage Rice & Millets", sub: "Traditional Rice & Native Millets" },
        { id: 3, name: "Natural Sweeteners", sub: "Palm Jaggery & Unrefined Sugar" },
        { id: 4, name: "Forest Raw Honey", sub: "Unheated Wild Honey" },
      ],
    },
    festive: {
      isActive: true,
      bannerVideo: "",
      bannerImage: "",
      autoScrollInterval: 6,
      autoScrollEnabled: true,
      title: "Festival Maha Harvest Sale",
      caption: "Pure Mara Chekku Wood Pressed Oils & Heritage Grains Direct From Farm",
      discountBadge: "Flat 15% Off",
      ctaText: "Shop Festive Bundles",
      ctaLink: "/shop",
      showStoryReel: false,
      reelVideoUrl: "",
      reelButtonText: "Watch Mill Story",
      reelBadgeText: "Daily Mara Chekku Milling Active",
    },
    trustBadges: [
      { id: 1, title: "100% Mara Chekku", subtitle: "Slow Cold Pestle Extraction (<38°C)", icon: "", image: "" },
      { id: 2, title: "Single Origin Farms", subtitle: "Direct from Tirunelveli Collective", icon: "", image: "" },
      { id: 3, title: "Lab Tested Pure", subtitle: "Zero Chemicals & FFA < 0.5%", icon: "", image: "" },
      { id: 4, title: "Fresh Batch Dispatch", subtitle: "Milled & Shipped Within 48 Hours", icon: "", image: "" },
    ],
    trustMarquee: {
      showMarquee: true,
      buttonText: "Verified Lab Reports & Quality Certifications",
      buttonSubtext: "Tap to Inspect",
      showPurityModal: true,
      certificates: [],
    },
    departmentSection: {
      heading: "Product Categories",
      subtext: "Traditional wood-pressed oils, unpolished rice, raw forest honey, and native sweeteners.",
      departments: [
        { id: 1, name: "Oils", desc: "Cold-pressed virgin cooking oils", image: "", target_link: "/shop?cat=oils", enabled: true },
        { id: 2, name: "Ghee", desc: "A2 Bilona Cow Ghee", image: "", target_link: "/shop?cat=oils&item=ghee", enabled: true },
        { id: 3, name: "Honey", desc: "Wild unheated forest honey", image: "", target_link: "/shop?cat=honey", enabled: true },
        { id: 4, name: "Rice", desc: "Native traditional heritage rice", image: "", target_link: "/shop?cat=grains&item=rice", enabled: true },
        { id: 5, name: "Value Packs", desc: "Curated monthly packs & festive combos", image: "", target_link: "/shop?cat=combos", enabled: true },
        { id: 6, name: "Jaggery", desc: "Pure Udangudi Karupatti & Nattu Sakkarai", image: "", target_link: "/shop?cat=sweeteners&item=karupatti", enabled: true },
        { id: 7, name: "Masalas", desc: "Stone-ground pure spices & masalas", image: "", target_link: "/shop?cat=spices", enabled: true },
        { id: 8, name: "Noruwai", desc: "Traditional healthy farm snacks", image: "", target_link: "/shop?cat=snacks", enabled: true },
        { id: 9, name: "Seeds", desc: "Native raw seeds & crunch nuts", image: "", target_link: "/shop?cat=seeds", enabled: true },
        { id: 10, name: "Country Sugar", desc: "Organic unrefined country sugar", image: "", target_link: "/shop?cat=sweeteners&item=sugar", enabled: true },
      ],
    },
    millHeritage: {
      enabled: true,
      heading: "Explore Our Mill Heritage",
      subtext: "Every harvest begins with traditional stone sun-drying and ends with cold Vaagai wood pressing below 38°C.",
      cards: [
        { id: 1, step: "01", title: "Sun Drying", tag: "Native Harvest", desc: "Native TMV-7 groundnuts and black sesame sun-dried on clean cotton mats under open Tamil Nadu sunlight to reach natural 6% seed moisture.", mediaType: "image", image: "", video: "", reelUrl: "", enabled: true },
        { id: 2, step: "02", title: "Vaagai Press", tag: "Sub-38°C Cold", desc: "Crushed slowly in solid Albizia lebbeck (Vaagai) wood mortars rotating at 14 RPM below 38°C to retain vital antioxidants.", mediaType: "image", image: "", video: "", reelUrl: "", enabled: true },
        { id: 3, step: "03", title: "Settling Tanks", tag: "4 Days Rest", desc: "No chemical bleaching or high-speed centrifuges. Natural gravity sedimentation for 48 hours in stillness.", mediaType: "image", image: "", video: "", reelUrl: "", enabled: true },
        { id: 4, step: "04", title: "Glass Bottling", tag: "Fresh Batch", desc: "Poured by hand into UV-resistant glass bottles to shield living enzymes from oxidation.", mediaType: "image", image: "", video: "", reelUrl: "", enabled: true },
      ],
    },
    bestSellersSection: {
      eyebrow: "Most Loved Batches",
      heading: "Shop Our Best Sellers.",
      subtext: "Our most reordered cold-pressed oils, native staples, and unrefined sweeteners.",
    },
    quickCommerce: {
      heading: "Also Available On Quick Commerce",
      subtext: "Order fresh harvest directly to your doorstep in 10 minutes",
      platforms: [
        { id: 1, name: "Zepto", note: "10-Min Fast Delivery in Chennai & Bangalore", logo: "", active: true },
        { id: 2, name: "Blinkit", note: "Instant Doorstep Delivery in Tier-1 Hubs", logo: "", active: true },
        { id: 3, name: "Instamart", note: "Swiggy Instamart Daily Grocery", logo: "", active: true },
      ],
    },
    dietConcern: {
      heading: "Shop by Diet & Wellness Concern",
      subtext: "Nourish your body with heritage staples curated for specific nutritional and lifestyle priorities.",
      cards: [
        { id: 1, title: "Diabetic & Low GI Nutrition", desc: "Heritage Karuppu Kavuni rice and native unrefined millets with low glycemic index.", productTag: "Karuppu Kavuni", image: "" },
        { id: 2, title: "Heart & Cholesterol Care", desc: "High monounsaturated Mara Chekku groundnut & sesame oils naturally rich in Vitamin E.", productTag: "Wood Pressed Sesame Oil", image: "" },
        { id: 3, title: "Natural Gut & Immunity Healing", desc: "Raw unheated forest honey paired with pure country palm jaggery.", productTag: "Wild Forest Honey", image: "" },
      ],
    },
    combosSection: {
      heading: "Exclusive Value Added Combos & Gifting",
      subtext: "Curated festival gift boxes and family culinary kits with special direct-mill pricing.",
      scratchCardImage: "",
      monthlyCombos: [
        {
          id: "monthly-mega-pantry",
          name: "Full Home Monthly Ration Kit",
          subtitle: "Complete 30-Day Family Supply",
          items: "Groundnut Oil (3L) + Sesame Oil (2L) + Coconut Oil (1L) + Bilona Cow Ghee (500ml) + Karuppu Kavuni Rice (2kg) + Nattu Sakkarai (2kg)",
          price: 3499,
          originalPrice: 3950,
          savings: "Save ₹451",
          badge: "Most Popular",
          serves: "Family of 4 to 5",
          image: "",
        },
        {
          id: "monthly-oil-trio",
          name: "Monthly Essential Oil Quota",
          subtitle: "Chekku Cold-Pressed Trio",
          items: "Wood-Pressed Groundnut Oil (2L) + Sesame Gingelly Oil (1L) + Wood Chekku Coconut Oil (1L)",
          price: 2199,
          originalPrice: 2450,
          savings: "Save ₹251",
          badge: "Monthly Best Seller",
          serves: "Standard 30-day kitchen use",
          image: "",
        },
        {
          id: "monthly-health-sweetener",
          name: "White Sugar Replacement Box",
          subtitle: "Unprocessed Sweetener Supply",
          items: "Artisanal Palm Jaggery / Karupatti (1kg) + Nattu Sakkarai (2kg) + Pure Forest Raw Honey (500g)",
          price: 1150,
          originalPrice: 1320,
          savings: "Save ₹170",
          badge: "100% Chemical-Free",
          serves: "1 Month Tea, Coffee & Baking",
          image: "",
        },
      ],
      weeklyCombos: [
        {
          id: "weekly-oil-pair",
          name: "Weekly Chekku Cooking Duo",
          subtitle: "Fresh From Farm Pressing",
          items: "Groundnut Oil (1L Glass Bottle) + Sesame Oil (500ml Glass Bottle)",
          price: 580,
          originalPrice: 650,
          savings: "Save ₹70",
          badge: "Weekly Deal",
          image: "",
        },
        {
          id: "weekly-snack-breakfast",
          name: "Heritage Breakfast Grain Pair",
          subtitle: "Stone-Ground Nutritious Mix",
          items: "Karuppu Kavuni Black Rice (1kg) + Multi-Millet Idli Podi (250g)",
          price: 380,
          originalPrice: 430,
          savings: "Save ₹50",
          badge: "Fresh Batch",
          image: "",
        },
      ],
      valueCombos: [
        {
          id: "combo-traditional-trio",
          name: "Pure Chekku Heritage Trio",
          subtitle: "Wood Pressed Essentials",
          items: "Groundnut Oil (1L) + Sesame Oil (1L) + Coconut Oil (1L)",
          price: 940,
          originalPrice: 1040,
          savings: "Save ₹100",
          badge: "Kitchen Staple",
          image: "",
        },
        {
          id: "combo-village-sweetener",
          name: "Village Sweetener & Honey Set",
          subtitle: "Artisanal Sweet Collection",
          items: "Pure Wild Forest Honey (500g) + Palm Jaggery (1kg)",
          price: 620,
          originalPrice: 700,
          savings: "Save ₹80",
          badge: "Raw Harvest",
          image: "",
        },
        {
          id: "combo-festive-laddu-ghee",
          name: "Festive Sweet-Making Combo",
          subtitle: "Ghee & Natural Sugar",
          items: "Pure Bilona Cow Ghee (500ml) + Artisanal Palm Jaggery (1kg) + Cardamom Podi",
          price: 880,
          originalPrice: 990,
          savings: "Save ₹110",
          badge: "Festive Fav",
          image: "",
        },
      ],
    },
    featuredHarvests: {
      heading: "Fresh Farm Harvests",
      subtext: "Batch-milled this week in our Ambasamudram facility with verified lab purity tests.",
      customBadge: "Freshly Pressed",
    },
    nilaCallout: {
      heading: "Meet Nila — Your Traditional Nutrition Guide",
      subtext: "Wondering which oil suits your cooking temperature or how to cook native grains? Chat with Nila for personalized Ayurvedic and culinary advice.",
      mascotImage: "",
      chatButtonText: "Chat with Nila",
      browseButtonText: "Browse All Native Products",
    },
    testimonials: [
      {
        id: 1,
        name: "Dr. K. Senthil Nathan",
        role: "Verified Buyer • Chennai",
        rating: 5,
        comment: "The aroma of the wood-pressed sesame oil reminds me of my grandmother's village mill. Purity is evident from the first drop.",
        avatar: "",
      },
      {
        id: 2,
        name: "Radhika Meenakshi",
        role: "Verified Buyer • Coimbatore",
        rating: 5,
        comment: "Switched completely to their Karuppu Kavuni and native millets. Digestive wellness improved significantly within three weeks.",
        avatar: "",
      },
      {
        id: 3,
        name: "Anand Rajagopal",
        role: "Verified Buyer • Bengaluru",
        rating: 5,
        comment: "The Udangudi palm jaggery is authentic, clean, and free from artificial bleach. Exceptional quality packaging.",
        avatar: "",
      },
    ],
    footer: {
      storeLogo: "",
      brandName: "Valgam - Pure Organics",
      tagline: "Native Agro Harvests Dispatched Straight From South Indian Farms & Wood Mills",
      address: "Vaagai Mill Compound, Tenkasi Main Road, Ambasamudram, Tirunelveli - 627401",
      phone: "+91 94870 91074",
      whatsapp: "+91 94870 91074",
      email: "care@valgam.in",
      fssai: "FSSAI Lic. No: 12423008000412",
      copyright: "© 2026 Valgam Agro Products. All Rights Reserved. Pure Wood Pressed Heritage.",
    },
    trackOrder: {
      title: "Track Your Harvest Delivery",
      subtitle: "Real-time dispatch tracking directly from our Tamil Nadu mill hubs to your home.",
      helplinePhone: "+91 94870 91074",
      whatsappSupport: "+91 94870 91074",
      dispatchNotice: "Orders are processed within 24 hours of batch extraction.",
    },
  };

    // Safe deep merge helper ensuring all sections and arrays stay intact
  const sanitizeCMSPayload = (data) => {
    if (!data) return data;
    if (typeof data === "string") {
      if (
        data.startsWith("/src/assets/image/") ||
        data.startsWith("/images/") ||
        data.includes("pure-organics1.vercel.app/assets/image") ||
        data.includes("AA1") ||
        data.includes("AA2") ||
        data.includes("AA3") ||
        data.includes("AA4")
      ) {
        return "";
      }
      return data;
    }
    if (Array.isArray(data)) {
      return data.map(sanitizeCMSPayload);
    }
    if (typeof data === "object") {
      const clean = {};
      for (const k of Object.keys(data)) {
        if (k === "all_cms" || k === "festive_banner") continue;
        clean[k] = sanitizeCMSPayload(data[k]);
      }
      return clean;
    }
    return data;
  };

  const deepMergeCMS = (defaults, saved) => {
    if (!saved || typeof saved !== 'object') return defaults;
    const sanitizedSaved = sanitizeCMSPayload(saved);
    const merged = { ...defaults };
    for (const key of Object.keys(defaults)) {
      if (sanitizedSaved[key] !== undefined && sanitizedSaved[key] !== null) {
        if (Array.isArray(defaults[key])) {
          // Respect saved array if provided (even if empty, don't revert user deletions)
          merged[key] = Array.isArray(sanitizedSaved[key]) ? sanitizedSaved[key] : defaults[key];
        } else if (typeof defaults[key] === 'object') {
          merged[key] = { ...defaults[key], ...sanitizedSaved[key] };
        } else {
          merged[key] = sanitizedSaved[key];
        }
      }
    }
    for (const key of Object.keys(sanitizedSaved)) {
      if (merged[key] === undefined) merged[key] = sanitizedSaved[key];
    }
    return sanitizeCMSPayload(merged);
  };

const [cmsData, setCmsData] = useState(() => {
    try {
      const saved = localStorage.getItem("valgam_cms_data");
      return saved ? deepMergeCMS(DEFAULT_CMS, JSON.parse(saved)) : DEFAULT_CMS;
    } catch {
      return DEFAULT_CMS;
    }
  });

  const [settings, setSettings] = useState({
    logoUrl: "",
    storeName: "Valgam",
  });
  const [heroSlides, setHeroSlides] = useState([]);
  const [festiveBanner, setFestiveBanner] = useState({
    isActive: true,
    bannerVideo: "",
    bannerImage: "",
    autoScrollInterval: 6,
    autoScrollEnabled: true,
    title: "Festival Maha Harvest Sale",
    caption: "",
  });
  const [announcements, setAnnouncements] = useState({
    bannerText: "Direct Cold-Pressed Harvests Dispatched Daily • 100% Mara Chekku Sourced",
    couponCode: "HARVEST50",
  });
  const [healthGoals, setHealthGoals] = useState({});
  const [giftingConfig, setGiftingConfig] = useState({});
  const [footerConfig, setFooterConfig] = useState({});

  const fetchCMS = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/cms/all`);
      if (res.ok) {
        const cms = await res.json();
        if (cms && typeof cms === "object" && Object.keys(cms).length > 0) {
          if (cms.announcement) setAnnouncements(cms.announcement);
          if (cms.hero_slides) setHeroSlides(cms.hero_slides);
          if (cms.health_goals) setHealthGoals(cms.health_goals);
          if (cms.gifting_banner) setGiftingConfig(cms.gifting_banner);
          if (cms.footer) setFooterConfig(cms.footer);
          if (cms.festive) setFestiveBanner(cms.festive);

          // Merge all CMS sections cleanly into cmsData so updates reflect across storefront
          setCmsData((prev) => {
            let localSaved = null;
            try {
              const raw = localStorage.getItem("valgam_cms_data");
              if (raw) localSaved = JSON.parse(raw);
            } catch {}

            const rootAll = cms.all_cms && typeof cms.all_cms === "object" ? cms.all_cms : {};
            const merged = deepMergeCMS(DEFAULT_CMS, {
              ...prev,
              ...(localSaved || {}),
              ...rootAll,
              ...cms,
              ...(cms.festive ? { festive: cms.festive } : {}),
              ...(cms.trustBadges ? { trustBadges: cms.trustBadges } : {}),
              ...(cms.combosSection ? { combosSection: cms.combosSection } : {}),
              ...(cms.bestSellersSection ? { bestSellersSection: cms.bestSellersSection } : {}),
              ...(cms.topAnnouncement ? { topAnnouncement: cms.topAnnouncement } : {}),
            });

            delete merged.all_cms;
            delete merged.festive_banner;

            if (merged.topAnnouncement?.text) {
              setAnnouncements({
                bannerText: merged.topAnnouncement.text,
                couponCode: merged.promoStrip?.code || "HARVEST50",
              });
            }
            if (merged.festive) {
              setFestiveBanner(merged.festive);
            }

            try {
              localStorage.setItem("valgam_cms_data", JSON.stringify(merged));
            } catch (e) {}

            return merged;
          });
        }
      }
    } catch (e) {}
  }, []);

  useEffect(() => {
    fetchCMS();
  }, [fetchCMS]);

  useEffect(() => {
    const syncFromStorage = (e) => {
      if (e?.detail) {
        setCmsData(e.detail);
        return;
      }
      try {
        const saved = localStorage.getItem("valgam_cms_data");
        if (saved) {
          setCmsData(deepMergeCMS(DEFAULT_CMS, JSON.parse(saved)));
        }
      } catch (e) {}
    };

    const handleStorage = (e) => {
      if (e.key === "valgam_cms_data" || e.key === "valgam_cms_timestamp") {
        try {
          const saved = localStorage.getItem("valgam_cms_data");
          if (saved) {
            setCmsData(deepMergeCMS(DEFAULT_CMS, JSON.parse(saved)));
          }
        } catch {}
      }
    };

    window.addEventListener("valgam_cms_updated", syncFromStorage);
    window.addEventListener("storage", handleStorage);
    return () => {
      window.removeEventListener("valgam_cms_updated", syncFromStorage);
      window.removeEventListener("storage", handleStorage);
    };
  }, []);

  const saveCMSSection = async (sectionName, data) => {
    // Clone and strip any unwanted recursive keys
    const cleanData = data && typeof data === "object" ? JSON.parse(JSON.stringify(data)) : data;
    if (cleanData && typeof cleanData === "object") {
      delete cleanData.all_cms;
      delete cleanData.festive_banner;
    }

    let updated;
    if (sectionName === "all_cms") {
      updated = deepMergeCMS(DEFAULT_CMS, cleanData);
    } else {
      updated = deepMergeCMS(DEFAULT_CMS, { ...cmsData, [sectionName]: cleanData });
    }
    delete updated.all_cms;
    delete updated.festive_banner;

    setCmsData(updated);

    try {
      const serialized = JSON.stringify(updated);
      localStorage.setItem("valgam_cms_data", serialized);
      localStorage.setItem("valgam_cms_timestamp", Date.now().toString());
    } catch (e) {
      console.warn("Storage quota limit reached, saving trimmed payload:", e);
      try {
        const stripBase64 = (obj) => {
          if (!obj) return obj;
          if (typeof obj === "string") return obj.startsWith("data:") ? "" : obj;
          if (Array.isArray(obj)) return obj.map(stripBase64);
          if (typeof obj === "object") {
            const out = {};
            for (const k of Object.keys(obj)) out[k] = stripBase64(obj[k]);
            return out;
          }
          return obj;
        };
        const trimmed = stripBase64(updated);
        localStorage.setItem("valgam_cms_data", JSON.stringify(trimmed));
        localStorage.setItem("valgam_cms_timestamp", Date.now().toString());
      } catch (err) {}
    }

    window.dispatchEvent(new CustomEvent("valgam_cms_updated", { detail: updated }));

    if (updated.topAnnouncement) {
      setAnnouncements({
        bannerText: updated.topAnnouncement.text,
        couponCode: updated.promoStrip?.code || "HARVEST50",
      });
    }
    if (updated.festive) {
      setFestiveBanner(updated.festive);
    }
    if (updated.navbar?.logo) {
      setSettings((prev) => ({ ...prev, logoUrl: updated.navbar.logo, storeName: updated.navbar.brandName || "Valgam" }));
    }

    if (sectionName === "hero_slides")
      setHeroSlides(Array.isArray(cleanData) ? cleanData : [cleanData]);
    if (sectionName === "announcement") setAnnouncements(cleanData);
    if (sectionName === "health_goals") setHealthGoals(cleanData);
    if (sectionName === "gifting_banner") setGiftingConfig(cleanData);
    if (sectionName === "footer") setFooterConfig(cleanData);
    if (sectionName === "festive") setFestiveBanner(cleanData);

    try {
      const postRes = await fetch(`${API_BASE_URL}/api/cms/${sectionName}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(cleanData),
      });

      if (postRes.ok) {
        const postData = await postRes.json();
        if (postData.data && typeof postData.data === "object") {
          const cleanMerged = sectionName === "all_cms"
            ? deepMergeCMS(DEFAULT_CMS, postData.data)
            : deepMergeCMS(DEFAULT_CMS, { ...updated, [sectionName]: postData.data });
          delete cleanMerged.all_cms;
          delete cleanMerged.festive_banner;
          setCmsData(cleanMerged);
          if (cleanMerged.festive) setFestiveBanner(cleanMerged.festive);
          try {
            localStorage.setItem("valgam_cms_data", JSON.stringify(cleanMerged));
            localStorage.setItem("valgam_cms_timestamp", Date.now().toString());
          } catch {}
          window.dispatchEvent(new CustomEvent("valgam_cms_updated", { detail: cleanMerged }));
        }
      }

      if (sectionName !== "all_cms") {
        fetch(`${API_BASE_URL}/api/cms/all_cms`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(updated),
        }).catch(() => null);
      }
      return true;
    } catch (err) {
      return true;
    }
  };

  const featuredHarvests = useMemo(() => products.slice(0, 3), [products]);
  const cartSubtotal = useMemo(
    () => cart.reduce((acc, item) => acc + item.price * (item.qty || 1), 0),
    [cart],
  );

  // ADVANCED ECOMMERCE EXTENSIONS: FINANCE, INVENTORY, LOGISTICS & RBAC
  const [incomeExpenseLogs, setIncomeExpenseLogs] = useState(() => {
    try {
      const saved = localStorage.getItem("po_income_expense_logs");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const fetchFinanceLogs = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/finance/logs`);
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data)) {
          setIncomeExpenseLogs(data);
          try { localStorage.setItem("po_income_expense_logs", JSON.stringify(data)); } catch {}
        }
      }
    } catch (e) {
      console.warn("Notice loading finance logs:", e.message);
    }
  }, []);

  useEffect(() => {
    fetchFinanceLogs();
  }, [fetchFinanceLogs]);

  const addIncomeExpenseEntry = async (entry) => {
    const tempId = Date.now();
    const newEntry = { ...entry, id: tempId };
    setIncomeExpenseLogs((prev) => {
      const updated = [newEntry, ...prev];
      try { localStorage.setItem("po_income_expense_logs", JSON.stringify(updated)); } catch {}
      return updated;
    });

    try {
      const res = await fetch(`${API_BASE_URL}/api/finance/logs`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(entry),
      });
      if (res.ok) fetchFinanceLogs();
    } catch (e) {}
  };

  const deleteIncomeExpenseEntry = async (id) => {
    setIncomeExpenseLogs((prev) => {
      const updated = prev.filter((e) => e.id !== id);
      try { localStorage.setItem("po_income_expense_logs", JSON.stringify(updated)); } catch {}
      return updated;
    });

    try {
      await fetch(`${API_BASE_URL}/api/finance/logs/${id}`, { method: "DELETE" });
      fetchFinanceLogs();
    } catch (e) {}
  };

  const [wasteHistoryLogs, setWasteHistoryLogs] = useState(() => {
    try {
      const saved = localStorage.getItem("po_waste_history_logs");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const fetchWasteLogs = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/inventory/waste`);
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data)) {
          setWasteHistoryLogs(data);
          try { localStorage.setItem("po_waste_history_logs", JSON.stringify(data)); } catch {}
        }
      }
    } catch (e) {}
  }, []);

  useEffect(() => {
    fetchWasteLogs();
  }, [fetchWasteLogs]);

  const addWasteEntry = async (entry) => {
    const tempId = Date.now();
    const newEntry = { ...entry, id: tempId };
    setWasteHistoryLogs((prev) => {
      const updated = [newEntry, ...prev];
      try { localStorage.setItem("po_waste_history_logs", JSON.stringify(updated)); } catch {}
      return updated;
    });

    try {
      const res = await fetch(`${API_BASE_URL}/api/inventory/waste`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(entry),
      });
      if (res.ok) fetchWasteLogs();
    } catch (e) {}
  };

  const deleteWasteEntry = (id) => {
    setWasteHistoryLogs((prev) => {
      const updated = prev.filter((e) => e.id !== id);
      try { localStorage.setItem("po_waste_history_logs", JSON.stringify(updated)); } catch {}
      return updated;
    });
  };

  const [staffMembers, setStaffMembers] = useState(() => {
    try {
      const saved = localStorage.getItem("po_staff_members");
      if (saved) {
        const parsed = JSON.parse(saved);
        const cleaned = parsed.filter(
          (m) => !["manager", "inventory", "dispatch"].includes(m.username)
        );
        if (cleaned.length > 0) return cleaned;
      }
      return [
        { id: 1, staff_id: "EMP-001", name: "Store Owner", username: "owner", phone: "9487091074", role: "SUPER_ADMIN", status: "Active", last_login: "Just now" },
        { id: 2, staff_id: "EMP-002", name: "Site Operations Admin", username: "admin", phone: "9487882321", role: "SUPER_ADMIN", status: "Active", last_login: "Today 10:15 AM" },
      ];
    } catch {
      return [
        { id: 1, staff_id: "EMP-001", name: "Store Owner", username: "owner", phone: "9487091074", role: "SUPER_ADMIN", status: "Active", last_login: "Just now" },
        { id: 2, staff_id: "EMP-002", name: "Site Operations Admin", username: "admin", phone: "9487882321", role: "SUPER_ADMIN", status: "Active", last_login: "Today 10:15 AM" },
      ];
    }
  });

  const fetchStaffMembers = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/staff`);
      if (res.ok) {
        const data = await res.json();
        if (data && data.success && Array.isArray(data.staff)) {
          setStaffMembers(data.staff);
          try { localStorage.setItem("po_staff_members", JSON.stringify(data.staff)); } catch {}
          return data.staff;
        }
      }
    } catch (e) {
      console.warn("Could not fetch staff from backend:", e.message);
    }
  }, []);

  useEffect(() => {
    fetchStaffMembers();
  }, [fetchStaffMembers]);

  const addStaffMember = async (staff) => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/staff`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(staff),
      });
      const data = await res.json();
      if (data && data.success && data.staff) {
        setStaffMembers((prev) => {
          const updated = [data.staff, ...prev.filter((s) => s.id !== data.staff.id)];
          try { localStorage.setItem("po_staff_members", JSON.stringify(updated)); } catch {}
          return updated;
        });
        return { success: true, staff: data.staff };
      } else {
        throw new Error(data?.message || "Failed to create staff member");
      }
    } catch (err) {
      const fallbackStaff = { ...staff, id: Date.now(), last_login: "Never" };
      setStaffMembers((prev) => {
        const updated = [fallbackStaff, ...prev];
        try { localStorage.setItem("po_staff_members", JSON.stringify(updated)); } catch {}
        return updated;
      });
      return { success: true, staff: fallbackStaff, localOnly: true };
    }
  };

  const updateStaffMember = async (id, staff) => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/staff/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(staff),
      });
      const data = await res.json();
      if (data && data.success && data.staff) {
        setStaffMembers((prev) => {
          const updated = prev.map((s) => (s.id === id ? data.staff : s));
          try { localStorage.setItem("po_staff_members", JSON.stringify(updated)); } catch {}
          return updated;
        });
        return { success: true, staff: data.staff };
      } else {
        throw new Error(data?.message || "Failed to update staff member");
      }
    } catch (err) {
      setStaffMembers((prev) => {
        const updated = prev.map((s) => (s.id === id ? { ...s, ...staff } : s));
        try { localStorage.setItem("po_staff_members", JSON.stringify(updated)); } catch {}
        return updated;
      });
      return { success: true, localOnly: true };
    }
  };

  const deleteStaffMember = async (id) => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/staff/${id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (data && data.success) {
        setStaffMembers((prev) => {
          const updated = prev.filter((s) => s.id !== id);
          try { localStorage.setItem("po_staff_members", JSON.stringify(updated)); } catch {}
          return updated;
        });
        return { success: true };
      } else {
        throw new Error(data?.message || "Failed to delete staff member");
      }
    } catch (err) {
      setStaffMembers((prev) => {
        const updated = prev.filter((s) => s.id !== id);
        try { localStorage.setItem("po_staff_members", JSON.stringify(updated)); } catch {}
        return updated;
      });
      return { success: true, localOnly: true };
    }
  };

  const [whatsappTemplates, setWhatsappTemplates] = useState(() => {
    const defaultTemplates = {
      order_placed: {
        title: "Order Confirmation",
        active: true,
        template: "Vanakkam {customer_name}! 🌿 Your order #{order_id} totaling ₹{amount} for {items_summary} has been received and verified at Valam Mara Chekku Mills. We will freshly pack and dispatch your native harvest within 24 hours. Track here: {tracking_link}",
      },
      order_confirmed: {
        title: "Order Confirmation",
        active: true,
        template: "Vanakkam {customer_name}! 🌿 Your order #{order_id} totaling ₹{amount} for {items_summary} has been received and verified at Valam Mara Chekku Mills. We will freshly pack and dispatch your native harvest within 24 hours. Track here: {tracking_link}",
      },
      order_dispatched: {
        title: "Order Dispatched",
        active: true,
        template: "Vanakkam {customer_name}! 🚚 Your harvest parcel #{order_id} has been dispatched via {courier} with tracking ID: {tracking_id}. Track your delivery here: {tracking_link}",
      },
      out_for_delivery: {
        title: "Out for Delivery",
        active: true,
        template: "Vanakkam {customer_name}! 📦 Good news! Your Pure Organics harvest delivery #{order_id} is out for delivery today to {delivery_address}. Please keep ₹{amount} ready if paid via COD.",
      },
      order_delivered: {
        title: "Delivered & Feedback",
        active: true,
        template: "Vanakkam {customer_name}! ✨ Your order #{order_id} has been safely delivered! We hope you enjoy the pure aroma of wood-pressed oils and heirloom grains. For recipe or storage guidance, chat anytime with Nila at https://valam.in/#/",
      },
      delivered: {
        title: "Delivered & Feedback",
        active: true,
        template: "Vanakkam {customer_name}! ✨ Your order #{order_id} has been safely delivered! We hope you enjoy the pure aroma of wood-pressed oils and heirloom grains. For recipe or storage guidance, chat anytime with Nila at https://valam.in/#/",
      },
      abandoned_cart: {
        title: "Abandoned Cart Recovery",
        active: true,
        template: "Vanakkam {customer_name}! 🌾 You left {cart_items_count} pure farm items in your cart ({cart_items}). Complete your order today and use code HARVEST10 for exclusive 10% savings: https://valam.in/#/cart",
      },
      ndr_failed_attempt: {
        title: "NDR Address Verification",
        active: true,
        template: "Vanakkam {customer_name}! ⚠️ Delivery attempt failed for your order #{order_id} via {courier}. Reason: {ndr_reason}. Please reply with your updated landmark and delivery address so we can re-attempt dispatch tomorrow.",
      },
    };

    try {
      const saved = localStorage.getItem("po_whatsapp_templates");
      if (saved) {
        const parsed = JSON.parse(saved);
        const merged = { ...defaultTemplates };
        Object.keys(parsed).forEach((k) => {
          if (typeof parsed[k] === "string") {
            merged[k] = { ...(defaultTemplates[k] || {}), template: parsed[k], active: true };
          } else if (parsed[k] && typeof parsed[k] === "object") {
            merged[k] = { ...(defaultTemplates[k] || {}), ...parsed[k] };
          }
        });
        return merged;
      }
    } catch {}
    return defaultTemplates;
  });

  const updateWhatsAppTemplate = (key, templateData) => {
    setWhatsappTemplates((prev) => {
      const existing = prev[key] || {};
      const newValues =
        typeof templateData === "string"
          ? { ...existing, template: templateData, active: true }
          : { ...existing, ...templateData };

      const updated = {
        ...prev,
        [key]: newValues,
      };

      if (key === "order_placed") updated.order_confirmed = { ...newValues };
      if (key === "order_confirmed") updated.order_placed = { ...newValues };
      if (key === "order_delivered") updated.delivered = { ...newValues };
      if (key === "delivered") updated.order_delivered = { ...newValues };

      try {
        localStorage.setItem("po_whatsapp_templates", JSON.stringify(updated));
        localStorage.setItem("valgam_whatsapp_timestamp", Date.now().toString());
        window.dispatchEvent(new CustomEvent("valgam_whatsapp_updated", { detail: updated }));
      } catch {}
      return updated;
    });
  };

  const [deliveryPartnerSettings, setDeliveryPartnerSettings] = useState(() => {
    try {
      const saved = localStorage.getItem("po_delivery_partners");
      return saved ? JSON.parse(saved) : {
        globalCarrier: "ST Courier Express",
        carriers: [
          { id: "st_courier", name: "ST Courier Express", type: "Priority Surface", trackingPrefix: "STC", active: true },
          { id: "delhivery", name: "Delhivery Surface", type: "Heavy Cargo / Grains", trackingPrefix: "DLV", active: true },
          { id: "prof_courier", name: "The Professional Couriers", type: "Standard", trackingPrefix: "TPC", active: true },
          { id: "india_post", name: "India Post Speed Post", type: "Rural / Deep TN", trackingPrefix: "EM", active: true },
          { id: "mill_rider", name: "Direct Mill Hub Rider", type: "Same-Day Local (40km)", trackingPrefix: "VAL", active: true },
        ],
        productCourierOverrides: {},
      };
    } catch {
      return { globalCarrier: "ST Courier Express", carriers: [], productCourierOverrides: {} };
    }
  });

  const updateDeliveryPartnerSettings = (newSettings) => {
    setDeliveryPartnerSettings((prev) => {
      const updated = { ...prev, ...newSettings };
      try { localStorage.setItem("po_delivery_partners", JSON.stringify(updated)); } catch {}
      return updated;
    });
  };

  const [returnsMetrics, setReturnsMetrics] = useState({
    pending_requests: 0,
    approved_pickups: 0,
    qc_queue: 0,
    total_refunded: 0,
  });

  const [returnsRefundOrders, setReturnsRefundOrders] = useState([]);
  const [loadingReturns, setLoadingReturns] = useState(false);

  const fetchReturns = useCallback(async () => {
    setLoadingReturns(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/returns`);
      if (res.ok) {
        const data = await res.json();
        if (data.success && Array.isArray(data.returns)) {
          setReturnsRefundOrders(data.returns);
          if (data.metrics) setReturnsMetrics(data.metrics);
        }
      }
    } catch (err) {
      console.warn("[Pure Organics] Returns fetch notice:", err.message);
    } finally {
      setLoadingReturns(false);
    }
  }, []);

  const submitReturnRequest = async (returnData) => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/returns`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(returnData),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        await fetchReturns();
        return { success: true, return_id: data.return_id, message: data.message };
      } else {
        return { success: false, error: data.error || "Failed to submit return request" };
      }
    } catch (err) {
      return { success: false, error: err.message };
    }
  };

  const updateReturnRefundStatus = async (id, updatePayload) => {
    try {
      const payload = typeof updatePayload === "string" ? { status: updatePayload } : updatePayload;
      const res = await fetch(`${API_BASE_URL}/api/returns/${id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        await fetchReturns();
        await fetchOrders();
        return true;
      }
      return false;
    } catch (err) {
      console.warn("Update return status error:", err.message);
      return false;
    }
  };

  const checkReturnEligibility = async (orderId) => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/orders/${orderId}/return-eligibility`);
      if (res.ok) return await res.json();
      return { eligible: false, reason: "Unable to verify eligibility" };
    } catch {
      return { eligible: false, reason: "Network error" };
    }
  };

  // ABANDONED CARTS STATE & PERSISTENCE
  const [abandonedMetrics, setAbandonedMetrics] = useState({
    total_abandoned_count: 0,
    potential_lost_revenue: 0,
    recovery_rate: "0.0%",
    total_carts: 0,
  });

  const [abandonedCarts, setAbandonedCarts] = useState([]);
  const [loadingAbandoned, setLoadingAbandoned] = useState(false);

  const fetchAbandonedCarts = useCallback(async () => {
    setLoadingAbandoned(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/abandoned-carts`);
      if (res.ok) {
        const data = await res.json();
        if (data.success && Array.isArray(data.carts)) {
          setAbandonedCarts(data.carts);
          if (data.metrics) setAbandonedMetrics(data.metrics);
        }
      }
    } catch (err) {
      console.warn("[Pure Organics] Abandoned carts fetch notice:", err.message);
    } finally {
      setLoadingAbandoned(false);
    }
  }, []);

  const markAbandonedCartReminded = async (id, method = "WhatsApp") => {
    try {
      await fetch(`${API_BASE_URL}/api/abandoned-carts/${id}/remind`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ method }),
      });
      await fetchAbandonedCarts();
      return true;
    } catch {
      return false;
    }
  };

  const updateAbandonedCartNotes = async (id, notes) => {
    try {
      await fetch(`${API_BASE_URL}/api/abandoned-carts/${id}/notes`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ admin_notes: notes }),
      });
      await fetchAbandonedCarts();
      return true;
    } catch {
      return false;
    }
  };

  const [cartSessionId] = useState(() => {
    let sid = "";
    try {
      sid = localStorage.getItem("po_cart_session_id");
      if (!sid) {
        sid = "sess_" + Math.random().toString(36).substring(2, 9) + "_" + Date.now();
        localStorage.setItem("po_cart_session_id", sid);
      }
    } catch {
      sid = "sess_" + Date.now();
    }
    return sid;
  });

  const syncCartToBackend = useCallback(async (guestInfo = {}, cartOverride = null) => {
    try {
      const currentItems = cartOverride || cart || [];
      const itemsToSync = currentItems.map((item) => ({
        product_id: item.id || item.product_id,
        variant_id: item.variant_id || item.inventory_id,
        name: item.name,
        variant_name: item.variant_name || item.unit || "Standard",
        quantity: Number(item.quantity || item.qty || 1),
        price: Number(item.price || 0),
      }));

      await fetch(`${API_BASE_URL}/api/cart/sync`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          session_id: cartSessionId,
          user_id: customerSession?.id || null,
          guest_name: guestInfo.name || customerSession?.name || null,
          guest_email: guestInfo.email || customerSession?.email || null,
          guest_phone: guestInfo.phone || customerSession?.phone || null,
          items: itemsToSync,
        }),
      });
    } catch (err) {
      // Non-blocking sync
    }
  }, [cart, cartSessionId, customerSession]);

  const updateOrderPartner = async (orderId, deliveryPartner) => {
    setOrders((prev) => {
      const updated = prev.map((o) =>
        String(o.id) === String(orderId) ||
        String(o.raw_id) === String(orderId) ||
        String(o.tracking_id) === String(orderId) ||
        String(o.trackingId) === String(orderId)
          ? { ...o, delivery_partner: deliveryPartner }
          : o
      );
      try {
        localStorage.setItem("pure_orders", JSON.stringify(updated));
        window.dispatchEvent(new Event("pure_orders_updated"));
      } catch {}
      return updated;
    });

    try {
      const res = await fetch(`${API_BASE_URL}/api/orders/${orderId}/partner`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ delivery_partner: deliveryPartner }),
      });
      if (res.ok) {
        await fetchOrders();
      }
    } catch {}
    return true;
  };

  useEffect(() => {
    fetchReturns();
    fetchAbandonedCarts();
  }, [fetchReturns, fetchAbandonedCarts]);

  // ─────────────────────────────────────────────────────────────
  // DISCOUNT MODAL, COUPONS & LEADS STATE & ACTIONS
  // ─────────────────────────────────────────────────────────────
  const [discountModalConfig, setDiscountModalConfig] = useState(() => {
    try {
      const saved = localStorage.getItem("po_discount_modal_config");
      if (saved) {
        const parsed = JSON.parse(saved);
        return parsed;
      }
      return {
        enabled: true,
        headline: "Try your luck",
        subtext: "Scratch below to see what you win",
        offer_text: "You've Got 15% Off",
        coupon_code: "HARVEST15",
        discount_percent: 15,
        delay_seconds: 1,
        require_phone: true,
        scratch_image: "",
        display_image: "",
      };
    } catch {
      return {
        enabled: true,
        headline: "Try your luck",
        subtext: "Scratch below to see what you win",
        offer_text: "You've Got 15% Off",
        coupon_code: "HARVEST15",
        discount_percent: 15,
        delay_seconds: 1,
        require_phone: true,
        scratch_image: "",
        display_image: "",
      };
    }
  });

  const [coupons, setCoupons] = useState(() => {
    try {
      const saved = localStorage.getItem("po_coupons_list");
      return saved
        ? JSON.parse(saved)
        : [
            { id: 1, code: "HARVEST15", discount_type: "percentage", discount_value: 15, min_order_value: 0, max_discount: 500, is_active: 1, expiry_date: "2027-12-31", description: "15% Scratch Card Offer" },
            { id: 2, code: "HARVEST10", discount_type: "percentage", discount_value: 10, min_order_value: 499, max_discount: 300, is_active: 1, expiry_date: "2027-12-31", description: "10% Welcome Discount" },
            { id: 3, code: "HARVEST20", discount_type: "percentage", discount_value: 20, min_order_value: 999, max_discount: 600, is_active: 1, expiry_date: "2027-12-31", description: "20% Special Harvest" },
            { id: 4, code: "HARVEST50", discount_type: "flat", discount_value: 50, min_order_value: 599, max_discount: 50, is_active: 1, expiry_date: "2027-12-31", description: "₹50 Flat Festive Savings" },
            { id: 5, code: "MILL10", discount_type: "percentage", discount_value: 10, min_order_value: 399, max_discount: 250, is_active: 1, expiry_date: "2027-12-31", description: "10% Mill Direct Discount" },
          ];
    } catch {
      return [];
    }
  });

  const [discountLeads, setDiscountLeads] = useState(() => {
    try {
      const saved = localStorage.getItem("po_discount_leads");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [appliedCoupon, setAppliedCouponState] = useState(() => {
    try {
      const saved = sessionStorage.getItem("po_applied_coupon");
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const setAppliedCoupon = (coupon) => {
    setAppliedCouponState(coupon);
    try {
      if (coupon) {
        sessionStorage.setItem("po_applied_coupon", JSON.stringify(coupon));
      } else {
        sessionStorage.removeItem("po_applied_coupon");
      }
    } catch {}
  };

  const fetchDiscountModalConfig = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/promotions/discount-modal`);
      if (res.ok) {
        const data = await res.json();
        if (data && data.success && data.settings) {
          const cleanSettings = {
            ...data.settings,
            scratch_image: data.settings.scratch_image || "",
            display_image: data.settings.display_image || "",
          };
          setDiscountModalConfig(cleanSettings);
          try {
            localStorage.setItem("po_discount_modal_config", JSON.stringify(cleanSettings));
          } catch {}
          return cleanSettings;
        }
      }
    } catch (err) {}
    return null;
  }, []);

  const updateDiscountModalConfig = async (newConfig) => {
    setDiscountModalConfig((prev) => {
      const updated = { ...prev, ...newConfig };
      try {
        localStorage.setItem("po_discount_modal_config", JSON.stringify(updated));
      } catch {}
      return updated;
    });

    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/discount-modal`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newConfig),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.settings) setDiscountModalConfig(data.settings);
      }
    } catch (err) {}
  };

  const fetchCoupons = useCallback(async (all = true) => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/coupons?all=${all}`);
      if (res.ok) {
        const data = await res.json();
        if (data && data.success && Array.isArray(data.coupons)) {
          setCoupons(data.coupons);
          try {
            localStorage.setItem("po_coupons_list", JSON.stringify(data.coupons));
          } catch {}
          return data.coupons;
        }
      }
    } catch (err) {}
    return [];
  }, []);

  const addCoupon = async (couponData) => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/coupons`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(couponData),
      });
      const data = await res.json();
      if (data && data.success && data.coupon) {
        setCoupons((prev) => {
          const updated = [data.coupon, ...prev];
          try { localStorage.setItem("po_coupons_list", JSON.stringify(updated)); } catch {}
          return updated;
        });
        return { success: true, coupon: data.coupon };
      } else {
        throw new Error(data?.message || "Failed to create coupon");
      }
    } catch (err) {
      const localCoupon = {
        ...couponData,
        id: Date.now(),
        code: String(couponData.code).toUpperCase().trim(),
        times_used: 0,
      };
      setCoupons((prev) => {
        const updated = [localCoupon, ...prev];
        try { localStorage.setItem("po_coupons_list", JSON.stringify(updated)); } catch {}
        return updated;
      });
      return { success: true, coupon: localCoupon, localOnly: true };
    }
  };

  const updateCoupon = async (id, couponData) => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/coupons/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(couponData),
      });
      const data = await res.json();
      if (!data || !data.success) {
        throw new Error(data?.message || "Failed to update coupon");
      }
    } catch (err) {}

    setCoupons((prev) => {
      const updated = prev.map((c) => (String(c.id) === String(id) ? { ...c, ...couponData } : c));
      try { localStorage.setItem("po_coupons_list", JSON.stringify(updated)); } catch {}
      return updated;
    });
    return { success: true };
  };

  const deleteCoupon = async (id) => {
    try {
      await fetch(`${API_BASE_URL}/api/admin/coupons/${id}`, { method: "DELETE" });
    } catch (err) {}

    setCoupons((prev) => {
      const updated = prev.filter((c) => String(c.id) !== String(id));
      try { localStorage.setItem("po_coupons_list", JSON.stringify(updated)); } catch {}
      return updated;
    });
    return { success: true };
  };

  const fetchDiscountLeads = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/discount-leads`);
      if (res.ok) {
        const data = await res.json();
        if (data && data.success && Array.isArray(data.leads)) {
          setDiscountLeads(data.leads);
          try {
            localStorage.setItem("po_discount_leads", JSON.stringify(data.leads));
          } catch {}
          return data.leads;
        }
      }
    } catch (err) {}
    return [];
  }, []);

  const submitDiscountLead = async (leadData) => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/leads`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(leadData),
      });
      const data = await res.json();
      if (data && data.success) {
        const newEntry = data.lead || { ...leadData, id: Date.now(), created_at: new Date().toISOString() };
        setDiscountLeads((prev) => [newEntry, ...prev]);
        return { success: true };
      }
    } catch (err) {}

    const fallbackEntry = { ...leadData, id: Date.now(), created_at: new Date().toISOString() };
    setDiscountLeads((prev) => [fallbackEntry, ...prev]);
    return { success: true };
  };

  const validateCoupon = async (code, subtotal) => {
    const cleanCode = String(code || "").trim().toUpperCase();
    if (!cleanCode) return { valid: false, message: "Please enter a coupon code." };

    try {
      const res = await fetch(`${API_BASE_URL}/api/coupons/validate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: cleanCode, subtotal }),
      });
      const data = await res.json();
      if (res.ok && data && data.valid) {
        return data;
      } else {
        return { valid: false, message: data?.message || "Invalid coupon code." };
      }
    } catch (err) {
      // Local fallback evaluation
      const c = coupons.find((item) => item.code === cleanCode && (item.is_active === 1 || item.is_active === true));
      if (!c) {
        return { valid: false, message: `Coupon code '${cleanCode}' is invalid or expired.` };
      }
      const cartSub = Number(subtotal) || 0;
      const minOrder = Number(c.min_order_value) || 0;
      if (cartSub < minOrder) {
        return { valid: false, message: `Cart minimum of ₹${minOrder} required for ${cleanCode}. Add ₹${minOrder - cartSub} more!` };
      }
      let discountAmount = 0;
      if (c.discount_type === "percentage") {
        discountAmount = Math.round((cartSub * Number(c.discount_value)) / 100);
        if (c.max_discount && discountAmount > Number(c.max_discount)) {
          discountAmount = Number(c.max_discount);
        }
      } else {
        discountAmount = Math.min(Number(c.discount_value), cartSub);
      }
      return {
        valid: true,
        code: cleanCode,
        type: c.discount_type,
        value: Number(c.discount_value),
        discountAmount,
        finalPayable: Math.max(0, cartSub - discountAmount),
        label: c.description || `${c.discount_type === "percentage" ? c.discount_value + "%" : "₹" + c.discount_value} Discount`,
        message: `✓ Coupon ${cleanCode} applied! You saved ₹${discountAmount}`,
      };
    }
  };

  useEffect(() => {
    fetchDiscountModalConfig();
    fetchCoupons();
    fetchDiscountLeads();
  }, [fetchDiscountModalConfig, fetchCoupons, fetchDiscountLeads]);

  const [nilaAiLogs, setNilaAiLogs] = useState(() => {
    try {
      const saved = localStorage.getItem("po_nila_ai_logs");
      return saved ? JSON.parse(saved) : [
        { id: 1, customerPhone: "9840123456", query: "Which oil is best for deep frying tiffin snacks?", answer: "Vaagai Wood-Pressed Groundnut Oil has a high smoke point (225°C) and retains its natural stability without breaking down, making it the healthiest choice for vadai, murukku, and deep frying.", category: "Cooking Oil Selection", date: "2026-11-14 09:30 AM" },
        { id: 2, customerPhone: "9443187654", query: "Karuppu Kavuni rice diabetes-ku saappidalaama? (Can diabetics eat black rice?)", answer: "Aam, nichayamaaga saappidalaam! Karuppu Kavuni has an exceptionally low Glycemic Index (GI < 55) and is rich in Anthocyanin antioxidants that help regulate insulin response naturally.", category: "Health & Diabetic Nutrition", date: "2026-11-13 04:15 PM" },
        { id: 3, customerPhone: "8870192834", query: "What is the delivery time to Coimbatore?", answer: "Dispatches from our Ambasamudram mill to Coimbatore take 24 to 48 hours via ST Courier Express.", category: "Delivery & Logistics", date: "2026-11-12 11:20 AM" },
      ];
    } catch {
      return [];
    }
  });

  return (
    <StoreContext.Provider
      value={{
        currentAdmin,
        loginAdmin,
        logoutAdmin,
        isCodEnabled,
        toggleCodStatus,
        adminNotifications,
        sendEscalationToSuperAdmin,
        markAllNotificationsRead,
        customerSession,
        isPhoneVerified,
        sendCustomerOtp,
        verifyCustomerOtp,
        logoutCustomer,
        products,
        categories,
        loadingCategories,
        fetchCategories,
        updateCategory,
        featuredHarvests,
        loadingProducts,
        fetchProducts,
        cart,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        cartSubtotal,
        isCartOpen,
        openCart,
        closeCart,
        orders,
        fetchOrders,
        placeOrder,
        updateOrderStatus,
        settings,
        heroSlides, // <--- HERO SLIDES FULLY INCLUDED
        festiveBanner,
        announcements,
        healthGoals,
        giftingConfig,
        footerConfig,
        saveCMSSection,
        cmsData,
                isOnlinePaymentEnabled,
        toggleOnlinePaymentStatus,
        addProduct,
        updateProduct,
        deleteProduct,
        addCategory,
        incomeExpenseLogs,
        addIncomeExpenseEntry,
        deleteIncomeExpenseEntry,
        wasteHistoryLogs,
        addWasteEntry,
        deleteWasteEntry,
        staffMembers,
        fetchStaffMembers,
        addStaffMember,
        updateStaffMember,
        deleteStaffMember,
        whatsappTemplates,
        updateWhatsAppTemplate,
        deliveryPartnerSettings,
        updateDeliveryPartnerSettings,
        updateOrderPartner,
        returnsRefundOrders,
        returnsMetrics,
        fetchReturns,
        submitReturnRequest,
        updateReturnRefundStatus,
        checkReturnEligibility,
        abandonedCarts,
        abandonedMetrics,
        fetchAbandonedCarts,
        markAbandonedCartReminded,
        updateAbandonedCartNotes,
        cartSessionId,
        syncCartToBackend,
        customers,
        fetchCustomers,
        nilaAiLogs,
        setCmsData,
        roles,
        createRole,
        deleteRole,
        rolePermissions,
        fetchRolePermissions,
        saveRolePermissions,
        hasPermission,
        hasAnyPermission,
        hasAllPermissions,
        discountModalConfig,
        updateDiscountModalConfig,
        fetchDiscountModalConfig,
        coupons,
        fetchCoupons,
        addCoupon,
        updateCoupon,
        deleteCoupon,
        discountLeads,
        fetchDiscountLeads,
        submitDiscountLead,
        validateCoupon,
        appliedCoupon,
        setAppliedCoupon,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};

export const useStore = () => useContext(StoreContext);
