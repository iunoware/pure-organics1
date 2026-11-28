import React, { useState, useEffect, useMemo } from "react";
import {
  LayoutDashboard,
  Boxes,
  ShoppingBag,
  Users2,
  Banknote,
  TrendingUp,
  Warehouse,
  Truck,
  Sparkles,
  Palette,
  Settings,
  Search,
  Bell,
  LogOut,
  ExternalLink,
  ChevronRight,
  Filter,
  Plus,
  RefreshCw,
  Download,
  Menu,
  X,
  ShieldCheck,
  MapPin,
  Compass,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Calendar,
  Save,
  Trash2,
  Info,
  Tag,
} from "lucide-react";
import { useStore } from "../../context/storecontext";
import StockInventoryManager from "./StockInventoryManager";
import PincodeZonesManager from "./PincodeZonesManager";
import CmsStudio from "./CmsStudio";
import { resolveImageUrl } from "../../utils/resolveImage";

// Direct imports for all 10 specialized Super Admin views
import DashboardOverviewView from "./views/DashboardOverviewView";
import ProductsView from "./views/ProductsView";
import OrdersView from "./views/OrdersView";
import CustomersView from "./views/CustomersView";
import FinanceView from "./views/FinanceView";
import StocksView from "./views/StocksView";
import InventoryView from "./views/InventoryView";
import LogisticsView from "./views/LogisticsView";
import NilaAiView from "./views/NilaAiView";
import SettingsView from "./views/SettingsView";
import DiscountsOffersView from "./views/DiscountsOffersView";

const API_BASE =
  typeof window !== "undefined" && window.location.hostname === "localhost"
    ? "http://localhost:5000"
    : "";

// ── EXACT 11 HEADINGS AND SUB-HEADINGS HIERARCHY (NO NUMBERS) ────────
const NAV_CONFIG = [
  {
    id: "dashboard",
    label: "Dashboard",
    icon: LayoutDashboard,
    badge: null,
    subItems: [],
  },
  {
    id: "products",
    label: "Products",
    icon: Boxes,
    badge: "Active",
    subItems: [
      { id: "all_products", label: "All Products", count: "Catalog" },
      { id: "value_added_combos", label: "Value Added Combos", count: "8" },
    ],
  },
  {
    id: "orders",
    label: "Orders",
    icon: ShoppingBag,
    badge: "12 New",
    badgeType: "radar", // Live radar beat ping
    subItems: [
      { id: "all_orders", label: "All Orders", count: "128" },
      { id: "returns_refund", label: "Returns & Refund", count: "3" },
      { id: "abandoned_checkouts", label: "Abandoned Checkouts", count: "9" },
    ],
  },
  {
    id: "customers",
    label: "CUSTOMERS",
    icon: Users2,
    badge: null,
    subItems: [
      { id: "customers_directory", label: "Customers Directory", count: "1.2k" },
      { id: "regular_customers", label: "Regular Customers", count: "380" },
    ],
  },
  {
    id: "finance",
    label: "Finance & Payments",
    icon: Banknote,
    badge: null,
    subItems: [
      { id: "payment_gateways", label: "Payment Gateways & Transaction", count: "Live" },
      { id: "income_expense_log", label: "Income & Expense Log", count: "FY26" },
    ],
  },
  {
    id: "stocks",
    label: "Stocks",
    icon: TrendingUp,
    badge: "Live",
    badgeType: "pulse", // Heartbeat pulse
    subItems: [
      { id: "live_stock", label: "Live Stock", count: "Realtime" },
      { id: "fast_selling", label: "Fast Selling", count: "Hot" },
    ],
  },
  {
    id: "inventory",
    label: "Inventory",
    icon: Warehouse,
    badge: "Batch",
    subItems: [
      { id: "expiry_dates", label: "Expiry Dates", count: "2 Warning" },
      { id: "stock_waste_history", label: "Stock & Waste History", count: "Audit" },
    ],
  },
  {
    id: "logistics",
    label: "Logistics & Shipping",
    icon: Truck,
    badge: "Sync",
    subItems: [
      { id: "delivery_partners", label: "Delivery Partners", count: "Integrated" },
      { id: "pincode_zones", label: "Pincode Serviceability & Zones", count: "Radius/TN" },
      { id: "ndr_rto_management", label: "NDR & RTO Management", count: "Active" },
    ],
  },
  {
    id: "nila_ai",
    label: "Nila Ai Inquiries",
    icon: Sparkles,
    badge: "AI 2.0",
    badgeType: "sparkle",
    subItems: [
      { id: "chat_logs", label: "Chat Logs", count: "48 Unread" },
    ],
  },
  {
    id: "cms_studio",
    label: "CMS Studio",
    icon: Palette,
    badge: "14 Sec",
    subItems: [
      { id: "home", label: "Home Page", count: "14 Sections" },
      { id: "shop", label: "Shop Page", count: "Catalog" },
      { id: "cart", label: "Cart & Checkout", count: "Rules" },
      { id: "track", label: "Track Order", count: "Stepper" },
    ],
  },
  {
    id: "discounts",
    label: "Discounts & Offers",
    icon: Tag,
    badge: "Live",
    subItems: [
      { id: "discount_modal", label: "Discount Popup Modal", count: "Popup" },
      { id: "coupons_manager", label: "Coupons & Codes", count: "Vouchers" },
      { id: "scratch_leads", label: "Captured Leads", count: "Leads" },
    ],
  },
  {
    id: "settings",
    label: "Settings",
    icon: Settings,
    badge: "RBAC",
    subItems: [
      { id: "staff_role", label: "Staff & Role (RBAC)", count: "Roles" },
      { id: "store_profile", label: "Store & Mill Profile", count: "Verified" },
      { id: "notifications", label: "Notification (WhatsApp/SMS)", count: "6 Active" },
    ],
  },
];

const NAV_PERMISSION_MAP = {
  dashboard: {
    permissions: ["dashboard.view", "dashboard.analytics"],
  },
  products: {
    permissions: ["products.view", "products.create", "products.edit", "products.delete", "categories.manage"],
    subItems: {
      all_products: ["products.view", "products.create", "products.edit", "products.delete"],
      value_added_combos: ["categories.manage"],
    },
  },
  orders: {
    permissions: [
      "orders.view",
      "orders.status_update",
      "orders.notes",
      "orders.export",
      "returns.view",
      "returns.manage",
      "abandoned_carts.view",
      "abandoned_carts.remind",
    ],
    subItems: {
      all_orders: ["orders.view", "orders.status_update", "orders.notes", "orders.export"],
      returns_refund: ["returns.view", "returns.manage"],
      abandoned_checkouts: ["abandoned_carts.view", "abandoned_carts.remind"],
    },
  },
  customers: {
    permissions: ["customers.view", "customers.export"],
    subItems: {
      customers_directory: ["customers.view", "customers.export"],
      regular_customers: ["customers.view", "customers.export"],
    },
  },
  finance: {
    permissions: ["finance.view", "finance.create_expense", "finance.gateways"],
    subItems: {
      payment_gateways: ["finance.gateways"],
      income_expense_log: ["finance.view", "finance.create_expense"],
    },
  },
  stocks: {
    permissions: ["stocks.view", "stocks.adjust"],
    subItems: {
      live_stock: ["stocks.view", "stocks.adjust"],
      fast_selling: ["stocks.view"],
    },
  },
  inventory: {
    permissions: ["inventory.expiry_track", "inventory.waste_log"],
    subItems: {
      expiry_dates: ["inventory.expiry_track"],
      stock_waste_history: ["inventory.waste_log"],
    },
  },
  logistics: {
    permissions: ["logistics.view", "logistics.assign", "logistics.pincodes", "logistics.ndr_rto"],
    subItems: {
      delivery_partners: ["logistics.view", "logistics.assign"],
      pincode_zones: ["logistics.pincodes"],
      ndr_rto_management: ["logistics.ndr_rto"],
    },
  },
  nila_ai: {
    permissions: ["nila_ai.view", "nila_ai.manage"],
    subItems: {
      chat_logs: ["nila_ai.view", "nila_ai.manage"],
    },
  },
  cms_studio: {
    permissions: ["cms.view", "cms.edit"],
    subItems: {
      home: ["cms.view", "cms.edit"],
      shop: ["cms.view", "cms.edit"],
      cart: ["cms.view", "cms.edit"],
      track: ["cms.view", "cms.edit"],
    },
  },
  discounts: {
    permissions: ["discounts.view", "discounts.manage"],
    subItems: {
      discount_modal: ["discounts.manage"],
      coupons_manager: ["discounts.view", "discounts.manage"],
      scratch_leads: ["discounts.view"],
    },
  },
  settings: {
    permissions: ["settings.staff_view", "settings.staff_manage", "settings.rbac_manage", "settings.notifications"],
    subItems: {
      staff_role: ["settings.staff_view", "settings.staff_manage", "settings.rbac_manage"],
      store_profile: ["settings.staff_view", "settings.staff_manage"],
      notifications: ["settings.notifications"],
    },
  },
};

export default function SuperAdminDashboard({ onLogout, currentUser }) {
  const storeContext = useStore() || {};
  const {
    products = [],
    orders = [],
    returnsRefundOrders = [],
    abandonedCarts = [],
    currentAdmin: ctxAdmin,
    logoutAdmin,
    cmsData,
    settings,
    roles = [],
  } = storeContext;

  const currentAdmin = useMemo(() => {
    if (currentUser && currentUser.role) return currentUser;
    if (ctxAdmin && ctxAdmin.role) return ctxAdmin;
    try {
      const saved = localStorage.getItem("pure_admin_user");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && parsed.role) return parsed;
      }
    } catch {}
    return null;
  }, [currentUser, ctxAdmin]);

  const getRoleDisplayName = (role) => {
    const u = String(role || "").toUpperCase();
    if (u === "SUPER_ADMIN" || u === "OWNER") return "Super Admin";
    if (u === "ADMIN05" || u === "ADMIN") return "Admin";
    if (u === "STORE_MANAGER03" || u === "STORE_MANAGER") return "Store Manager";
    if (u === "DISPATCHER001" || u === "DISPATCHER") return "Dispatcher";
    const found = Array.isArray(roles) ? roles.find(
      (r) =>
        (r.id || r.role_id)?.toUpperCase() === u ||
        r.name?.toUpperCase() === u
    ) : null;
    if (found?.name) return found.name.charAt(0).toUpperCase() + found.name.slice(1);
    return role || "Staff";
  };

  const roleDisplayName = getRoleDisplayName(currentAdmin?.role);

  const rawLogo = cmsData?.navbar?.logo || settings?.logoUrl || "";
  const dynamicLogo = rawLogo ? resolveImageUrl(rawLogo) : "";

  const { hasAnyPermission } = storeContext;

  // Filter navigation items dynamically based on active user's role permissions
  const authorizedNavItems = useMemo(() => {
    const roleUpper = String(currentAdmin?.role || "").toUpperCase();
    const isSuper = roleUpper === "SUPER_ADMIN" || roleUpper === "OWNER";
    if (isSuper) return NAV_CONFIG;

    return NAV_CONFIG.filter((item) => {
      const mapping = NAV_PERMISSION_MAP[item.id];
      if (!mapping) return true;

      const canAccessModule = hasAnyPermission ? hasAnyPermission(mapping.permissions) : true;
      if (!canAccessModule) return false;

      if (item.subItems && item.subItems.length > 0) {
        const allowedSubs = item.subItems.filter((sub) => {
          const subPerms = mapping.subItems?.[sub.id] || mapping.permissions;
          return hasAnyPermission ? hasAnyPermission(subPerms) : true;
        });
        return allowedSubs.length > 0;
      }
      return true;
    }).map((item) => {
      const mapping = NAV_PERMISSION_MAP[item.id];
      if (item.subItems && item.subItems.length > 0 && mapping?.subItems) {
        const filteredSubs = item.subItems.filter((sub) => {
          const subPerms = mapping.subItems[sub.id] || mapping.permissions;
          return hasAnyPermission ? hasAnyPermission(subPerms) : true;
        });
        return { ...item, subItems: filteredSubs };
      }
      return item;
    });
  }, [currentAdmin, hasAnyPermission]);

  // Determine initial module safely based on authorized items and saved session
  const getInitialMainId = () => {
    try {
      const savedTab = sessionStorage.getItem(`valam_admin_tab_${currentAdmin?.username || "user"}`);
      if (savedTab && authorizedNavItems.some((item) => item.id === savedTab)) {
        return savedTab;
      }
    } catch {}

    const u = String(currentAdmin?.role || "").toUpperCase();
    if ((u === "SUPER_ADMIN" || u === "OWNER" || u === "ADMIN05" || u === "ADMIN") && authorizedNavItems.some((item) => item.id === "dashboard")) {
      return "dashboard";
    }
    if ((u === "STORE_MANAGER03" || u === "STORE_MANAGER") && authorizedNavItems.some((item) => item.id === "products")) {
      return "products";
    }
    if ((u === "DISPATCHER001" || u === "DISPATCHER") && authorizedNavItems.some((item) => item.id === "orders")) {
      return "orders";
    }
    return authorizedNavItems[0]?.id || "products";
  };

  // Navigation State
  const [activeMainId, setActiveMainId] = useState(getInitialMainId);
  const [activeSubIdMap, setActiveSubIdMap] = useState({
    products: "all_products",
    orders: "all_orders",
    customers: "customers_directory",
    finance: "payment_gateways",
    stocks: "live_stock",
    inventory: "expiry_dates",
    logistics: "pincode_zones", // Default to the newly added Pincode & Radius zones
    nila_ai: "chat_logs",
    cms_studio: "home",
    discounts: "discount_modal",
    settings: "staff_role",
  });

  const handleNavClick = (navId) => {
    setActiveMainId(navId);
    try {
      sessionStorage.setItem(`valam_admin_tab_${currentAdmin?.username || "user"}`, navId);
    } catch {}
  };

  // Accordion toggle state for sidebar items
  const [expandedMenus, setExpandedMenus] = useState({
    products: true,
    orders: true,
    discounts: true,
    settings: true,
  });

  const handleToggleMenu = (nav) => {
    handleNavClick(nav.id);
    setExpandedMenus((prev) => ({
      ...prev,
      [nav.id]: !prev[nav.id],
    }));
    if (nav.subItems && nav.subItems.length > 0) {
      const curSub = activeSubIdMap[nav.id];
      if (!curSub || !nav.subItems.some((s) => s.id === curSub)) {
        handleSubTabChange(nav.subItems[0].id);
      }
    }
    if (window.innerWidth < 1024 && (!nav.subItems || nav.subItems.length === 0)) {
      setSidebarOpen(false);
    }
  };

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [globalSearch, setGlobalSearch] = useState("");
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState("");

  const showToast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(""), 3500);
  };

  // Active Main Nav Object
  const currentNav = useMemo(
    () => authorizedNavItems.find((item) => item.id === activeMainId) || authorizedNavItems[0] || NAV_CONFIG[0],
    [authorizedNavItems, activeMainId]
  );

  // Auto-redirect if current active module or sub-item becomes unauthorized
  useEffect(() => {
    if (authorizedNavItems.length > 0) {
      const isAllowed = authorizedNavItems.some((item) => item.id === activeMainId);
      if (!isAllowed) {
        const first = authorizedNavItems[0];
        setActiveMainId(first.id);
        try {
          sessionStorage.setItem(`valam_admin_tab_${currentAdmin?.username || "user"}`, first.id);
        } catch {}
        if (first.subItems && first.subItems.length > 0) {
          setActiveSubIdMap((prev) => ({ ...prev, [first.id]: first.subItems[0].id }));
        }
      }
    }
  }, [authorizedNavItems, activeMainId, currentAdmin]);

  // Active Sub-tab ID
  const currentSubId = activeSubIdMap[activeMainId] || (currentNav.subItems[0]?.id ?? null);

  const handleSubTabChange = (subId) => {
    setActiveSubIdMap((prev) => ({
      ...prev,
      [activeMainId]: subId,
    }));
  };

  const handleLogout = () => {
    if (typeof onLogout === "function") {
      onLogout();
    } else if (typeof logoutAdmin === "function") {
      logoutAdmin();
    } else {
      window.location.href = "/";
    }
  };

  if (!currentAdmin) {
    return (
      <div className="font-outfit min-h-screen bg-[#003403] text-white flex items-center justify-center p-6 select-none">
        <div className="text-center space-y-3">
          <div className="w-10 h-10 border-4 border-emerald-400 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-sm font-bold text-emerald-200 tracking-wide">Restoring secure session...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="font-outfit min-h-screen bg-[#F7F9F6] text-stone-800 flex antialiased overflow-x-hidden selection:bg-[#CAFFC4] selection:text-[#003403]">
      
      {/* ── GOOGLE FONT INJECTION (Exact Outfit font from reference image) ── */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800;900&display=swap');
        .font-outfit {
          font-family: 'Outfit', sans-serif !important;
        }
      `}</style>

      {/* Floating Toast Notification */}
      {toastMsg && (
        <div className="fixed top-5 right-5 z-60 bg-[#003403] text-white px-5 py-3 rounded-2xl shadow-2xl border border-[#29FE1D]/40 flex items-center gap-3 animate-in fade-in slide-in-from-top-3">
          <CheckCircle2 className="w-5 h-5 text-[#29FE1D]" />
          <span className="text-xs font-bold tracking-wide">{toastMsg}</span>
        </div>
      )}

      {/* Mobile / Tablet Backdrop Overlay */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-xs lg:hidden transition-opacity cursor-pointer"
        />
      )}

      {/* ─────────────────────────────────────────────────────────────
          1. FIXED LEFT SIDEBAR (Dark Forest Green: #003403)
      ───────────────────────────────────────────────────────────── */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-72 bg-[#003403] text-white flex flex-col justify-between border-r border-[#0B5C0D] transition-transform duration-300 ease-in-out lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0 shadow-2xl" : "-translate-x-full"
        }`}
      >
        {/* TOP BRAND HEADER: ONLY LOGO & SUPER ADMIN (Crystal Clear Visible Font Colors) */}
        <div className="px-6 py-6 border-b border-[#0B5C0D]/80 bg-gradient-to-b from-[#002802] to-[#003403]">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3.5">
              {/* Valam Brand Logo */}
              <div className="w-12 h-12 rounded-2xl bg-white p-1.5 flex items-center justify-center shadow-lg shadow-black/25 ring-2 ring-[#08E500]/40 overflow-hidden">
                {dynamicLogo ? (
                  <img
                    src={dynamicLogo}
                    alt="Valam Logo"
                    className="w-full h-full object-contain"
                    onError={(e) => {
                      e.currentTarget.style.display = "none";
                    }}
                  />
                ) : (
                  <span className="text-[#008000] font-black text-2xl font-serif">V</span>
                )}
              </div>

              {/* Crystal Clear Typography: Bright White & Mint Green */}
              <div>
                <h1 className="text-xl font-extrabold tracking-tight text-white leading-none">
                  Valam
                </h1>
                <div className="flex items-center gap-1.5 mt-1">
                  <span className="w-2 h-2 rounded-full bg-[#29FE1D] animate-pulse" />
                  <span className="text-xs font-bold tracking-wide text-[#CAFFC4] uppercase">
                    {roleDisplayName}
                  </span>
                </div>
              </div>
            </div>

            {/* Mobile close button */}
            <button
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden p-2 text-stone-300 hover:text-white rounded-xl hover:bg-white/10"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* SIDEBAR NAVIGATION ITEMS (Directly Under Header, No Numbers, No "Main Navigation" text) */}
        <div className="flex-1 overflow-y-auto px-3.5 py-4 space-y-1.5 scrollbar-thin scrollbar-thumb-[#0B5C0D] scrollbar-track-transparent">
          {authorizedNavItems.map((nav) => {
            const Icon = nav.icon;
            const isActive = activeMainId === nav.id;
            const hasSub = nav.subItems && nav.subItems.length > 0;
            const isExpanded = hasSub && (expandedMenus[nav.id] ?? isActive);

            return (
              <div key={nav.id} className="space-y-1">
                <button
                  type="button"
                  onClick={() => handleToggleMenu(nav)}
                  className={`w-full group flex items-center justify-between px-4 py-3 rounded-2xl text-left transition-all duration-200 cursor-pointer ${
                    isActive
                      ? "bg-[#008000] text-white shadow-lg shadow-[#008000]/35 font-bold ring-1 ring-[#5BFF50]/50"
                      : "text-[#E7FFE4]/85 hover:bg-[#076D08]/60 hover:text-white font-medium"
                  }`}
                >
                  <div className="flex items-center gap-3.5">
                    <Icon
                      className={`w-5 h-5 transition-transform duration-200 group-hover:scale-110 ${
                        isActive ? "text-white" : "text-[#99FF90]/80 group-hover:text-white"
                      }`}
                    />

                    <span className="text-sm tracking-wide capitalize">
                      {nav.label}
                    </span>
                  </div>

                  {/* Status Badges with Live Beat Animations */}
                  <div className="flex items-center gap-2">
                    {nav.badgeType === "radar" && (
                      <span className="relative flex h-2.5 w-2.5">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#29FE1D] opacity-75" />
                        <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#29FE1D]" />
                      </span>
                    )}

                    {nav.badgeType === "pulse" && (
                      <span className="relative flex h-2.5 w-2.5">
                        <span className="animate-pulse absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-90" />
                        <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#08E500]" />
                      </span>
                    )}

                    {nav.badge && (
                      <span
                        className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full transition-colors ${
                          isActive
                            ? "bg-[#003403]/90 text-[#CAFFC4] border border-[#5BFF50]/40"
                            : "bg-[#076D08] text-[#E7FFE4]"
                        }`}
                      >
                        {nav.badge}
                      </span>
                    )}

                    {hasSub && (
                      <ChevronRight
                        className={`w-4 h-4 transition-transform duration-200 ${
                          isExpanded ? "rotate-90 text-[#CAFFC4]" : "text-stone-400 opacity-60"
                        }`}
                      />
                    )}
                  </div>
                </button>

                {/* Sub-items directly in sidebar for instant 1-click opening */}
                {isExpanded && hasSub && (
                  <div className="pl-4 pr-1 py-1 space-y-1 border-l-2 border-[#0B5C0D] ml-5 my-1">
                    {nav.subItems.map((sub) => {
                      const isSubActive = isActive && currentSubId === sub.id;
                      let count = sub.count;
                      if (sub.id === "all_orders") count = String(orders.length);
                      else if (sub.id === "returns_refund") count = String(returnsRefundOrders.length);
                      else if (sub.id === "abandoned_checkouts") {
                        count = String(abandonedCarts.filter((c) => c.status === "Abandoned").length || abandonedCarts.length);
                      }

                      return (
                        <button
                          key={sub.id}
                          type="button"
                          onClick={() => {
                            setActiveMainId(nav.id);
                            handleSubTabChange(sub.id);
                            if (window.innerWidth < 1024) setSidebarOpen(false);
                          }}
                          className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                            isSubActive
                              ? "bg-[#29FE1D]/20 text-[#29FE1D] font-bold ring-1 ring-[#29FE1D]/40"
                              : "text-[#CAFFC4]/75 hover:bg-white/5 hover:text-white"
                          }`}
                        >
                          <span className="truncate">{sub.label}</span>
                          {count && (
                            <span
                              className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                                isSubActive
                                  ? "bg-[#29FE1D] text-[#003403]"
                                  : "bg-[#0B5C0D] text-[#CAFFC4]"
                              }`}
                            >
                              {count}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Master Admin Profile & Logout */}
        <div className="p-3.5 border-t border-[#0B5C0D] bg-[#002802]">
          <div className="flex items-center justify-between p-2.5 rounded-2xl bg-white/5 border border-white/5">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#008000] to-[#08E500] flex items-center justify-center font-bold text-white text-sm shadow-md">
                {currentAdmin.name?.charAt(0) || "S"}
              </div>
              <div className="leading-tight">
                <p className="text-sm font-bold text-white truncate max-w-[120px]">
                  {currentAdmin.name || "Staff Member"}
                </p>
                <p className="text-xs text-[#99FF90]/80 font-medium capitalize">
                  {roleDisplayName}
                </p>
              </div>
            </div>

            <button
              onClick={handleLogout}
              title={`Logout from ${roleDisplayName}`}
              className="p-2 text-stone-300 hover:text-rose-400 hover:bg-rose-500/10 rounded-xl transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* ─────────────────────────────────────────────────────────────
          2. MAIN CONTENT VIEWPORT
      ───────────────────────────────────────────────────────────── */}
      <div className="flex-1 lg:pl-72 flex flex-col min-h-screen w-full max-w-full overflow-x-hidden">
        
        {/* Top Header Bar */}
        <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-stone-200/80 px-4 sm:px-6 lg:px-8 py-3.5 flex items-center justify-between shadow-2xs">
          <div className="flex items-center gap-2.5 sm:gap-3.5 min-w-0">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 text-stone-600 hover:text-stone-900 rounded-xl hover:bg-stone-100 cursor-pointer shrink-0"
              aria-label="Toggle navigation menu"
            >
              <Menu className="w-5 h-5" />
            </button>

            {/* Breadcrumb Navigation */}
            <div className="flex items-center gap-1.5 sm:gap-2 text-xs font-semibold text-stone-500 truncate">
              <span className="text-[#008000] font-bold">Valam</span>
              <span>/</span>
              <span className="text-stone-900 capitalize truncate">{currentNav.label}</span>
              {currentNav.subItems.length > 0 && (
                <>
                  <span>/</span>
                  <span className="text-[#008000] font-bold capitalize truncate">
                    {currentNav.subItems.find((s) => s.id === currentSubId)?.label || ""}
                  </span>
                </>
              )}
            </div>
          </div>

          {/* Quick Actions & Search */}
          <div className="flex items-center gap-3">
            {/* Global Search */}
            <div className="relative hidden md:block w-72 lg:w-80">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400" />
              <input
                type="text"
                value={globalSearch}
                onChange={(e) => setGlobalSearch(e.target.value)}
                placeholder="Search orders, SKU, pincodes..."
                className="w-full pl-10 pr-12 py-2 text-xs font-medium bg-stone-50 border border-stone-200 rounded-2xl focus:outline-hidden focus:border-[#008000] focus:ring-2 focus:ring-[#008000]/10 transition-all"
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-bold text-stone-400 border border-stone-200 px-1.5 py-0.5 rounded-md bg-white">
                ⌘K
              </span>
            </div>

            {/* View Live Store */}
            <a
              href="#/"
              target="_blank"
              rel="noreferrer"
              className="hidden sm:flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-[#008000] bg-[#E7FFE4] hover:bg-[#CAFFC4] rounded-2xl border border-[#99FF90] transition-colors"
            >
              <span>Live Store</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>

            {/* Notifications Bell */}
            <div className="relative">
              <button
                onClick={() => setNotificationsOpen(!notificationsOpen)}
                className="relative p-2.5 text-stone-600 hover:text-stone-900 rounded-2xl hover:bg-stone-100 transition-colors cursor-pointer"
              >
                <Bell className="w-4 h-4" />
                <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-[#08E500] ring-2 ring-white" />
              </button>

              {notificationsOpen && (
                <div className="absolute right-0 mt-2 w-80 bg-white rounded-3xl shadow-xl border border-stone-200 p-5 z-50">
                  <div className="flex items-center justify-between pb-3 border-b border-stone-100">
                    <h4 className="text-xs font-bold text-stone-900">Notifications</h4>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#E7FFE4] text-[#008000]">
                      3 New
                    </span>
                  </div>
                  <div className="divide-y divide-stone-100 text-xs py-2">
                    <div className="py-2.5">
                      <p className="font-semibold text-stone-900">New Order #ORD-1092</p>
                      <p className="text-stone-500 text-[11px]">₹1,240 • Groundnut Oil (5L) via UPI</p>
                      <span className="text-[10px] text-stone-400">2 mins ago</span>
                    </div>
                    <div className="py-2.5">
                      <p className="font-semibold text-amber-700">Pincode Service Check</p>
                      <p className="text-stone-500 text-[11px]">Radius calculated for Ambasamudram (627401)</p>
                      <span className="text-[10px] text-stone-400">10 mins ago</span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Top Right Admin Profile & Date/Time Badge (Matching Reference Image) */}
            <div className="hidden lg:flex items-center gap-3 pl-2 border-l border-stone-200">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold text-xs shadow-sm">
                  {currentAdmin.name?.charAt(0) || "S"}
                </div>
                <div className="leading-tight text-left">
                  <p className="text-xs font-bold text-stone-900 leading-none capitalize">
                    {roleDisplayName}
                  </p>
                  <p className="text-[10px] text-stone-500 font-medium">
                    {currentAdmin.email || `${currentAdmin.username || "staff"}@valam.in`}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-stone-100 text-stone-600 text-[11px] font-bold border border-stone-200">
                <Calendar className="w-3.5 h-3.5 text-stone-500" />
                <span>
                  {new Date().toLocaleDateString("en-IN", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })}
                </span>
              </div>
            </div>

            {/* Operational Status Pill */}
            <div className="hidden xl:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#E7FFE4] text-[#008000] border border-[#CAFFC4] text-xs font-bold">
              <span className="w-2 h-2 rounded-full bg-[#08E500] animate-pulse" />
              <span>Operational</span>
            </div>
          </div>
        </header>

        {/* ─────────────────────────────────────────────────────────────
            3. WORKSPACE CONTENT AREA (Clean, Single Navigation in Left Bar)
        ───────────────────────────────────────────────────────────── */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 space-y-6 w-full max-w-7xl mx-auto overflow-x-hidden">
          {/* ROUTER FOR WORKSPACE VIEWS */}
          {activeMainId === "dashboard" && authorizedNavItems.some((item) => item.id === "dashboard") && (
            <DashboardOverviewView
              onNavigate={(mainId, subId) => {
                handleNavClick(mainId);
                if (subId) handleSubTabChange(subId);
              }}
              onOpenAddProduct={() => {
                handleNavClick("products");
                handleSubTabChange("all_products");
              }}
            />
          )}

          {activeMainId === "products" && (
            <ProductsView subTab={currentSubId} showToast={showToast} />
          )}

          {activeMainId === "orders" && (
            <OrdersView
              subTab={currentSubId}
              onTabChange={(tabId) => handleSubTabChange(tabId)}
              showToast={showToast}
            />
          )}

          {activeMainId === "customers" && (
            <CustomersView subTab={currentSubId} showToast={showToast} />
          )}

          {activeMainId === "finance" && (
            <FinanceView subTab={currentSubId} showToast={showToast} />
          )}

          {activeMainId === "stocks" && (
            <StocksView subTab={currentSubId} showToast={showToast} />
          )}

          {activeMainId === "inventory" && (
            <InventoryView subTab={currentSubId} showToast={showToast} />
          )}

          {activeMainId === "logistics" && (
            <LogisticsView subTab={currentSubId} showToast={showToast} />
          )}

          {activeMainId === "nila_ai" && (
            <NilaAiView subTab={currentSubId} showToast={showToast} />
          )}

          {activeMainId === "cms_studio" && (
            <CmsStudio
              initialTab={currentSubId || "home"}
              onTabChange={handleSubTabChange}
              showToast={showToast}
            />
          )}

          {activeMainId === "discounts" && (
            <DiscountsOffersView
              subTab={currentSubId}
              onTabChange={handleSubTabChange}
              showToast={showToast}
            />
          )}

          {activeMainId === "settings" && (
            <SettingsView subTab={currentSubId} showToast={showToast} />
          )}

        </main>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────
// LOGISTICS & PINCODE SERVICEABILITY SUITE
// ─────────────────────────────────────────────────────────────────────────

function LogisticsShell({ subTab, showToast }) {
  if (subTab === "pincode_zones") {
    return <PincodeZonesManager showToast={showToast} />;
  }

  const getTitle = () => {
    if (subTab === "ndr_rto_management") return "NDR & RTO Management (Non-Delivery Reports & Return-to-Origin)";
    return "Integrated Delivery Partners (Shiprocket & Delhivery)";
  };

  return (
    <div className="bg-white rounded-3xl border border-stone-200/80 shadow-xs p-10 text-center text-stone-400 flex flex-col items-center">
      <div className="w-12 h-12 rounded-2xl bg-[#E7FFE4] text-[#008000] flex items-center justify-center mb-3">
        <Truck className="w-6 h-6" />
      </div>
      <p className="text-sm font-bold text-stone-800">{getTitle()}</p>
      <p className="text-xs text-stone-500 max-w-sm mt-1 font-medium">
        Automated courier allocation, airway bills (AWB) generation, and SLA monitoring.
      </p>
    </div>
  );
}

function PincodeServiceabilityView({ showToast }) {
  // Delivery Settings State
  const [settings, setSettings] = useState({
    hub_name: "Valam Main Hub",
    hub_pincode: "627001",
    hub_latitude: 8.7139,
    hub_longitude: 77.7567,
    max_radius_km: 40,
    shipping_fee: 50,
    free_delivery_above: 499,
  });

  const [savingSettings, setSavingSettings] = useState(false);

  // Manual Overrides State
  const [overrides, setOverrides] = useState([]);
  const [newOverride, setNewOverride] = useState({
    pincode: "",
    status: "allow",
    reason: "",
  });
  const [submittingOverride, setSubmittingOverride] = useState(false);

  // Live Pincode Verification Simulator State
  const [testPin, setTestPin] = useState("");
  const [testResult, setTestResult] = useState(null);
  const [testingPin, setTestingPin] = useState(false);

  // Fetch Delivery Settings & Overrides from server
  const loadData = async () => {
    try {
      const setRes = await fetch(`${API_BASE}/api/admin/delivery-settings`);
      if (setRes.ok) {
        const data = await setRes.json();
        if (data && data.hub_pincode) setSettings(data);
      }

      const ovRes = await fetch(`${API_BASE}/api/admin/pincode-overrides`);
      if (ovRes.ok) {
        const data = await ovRes.json();
        if (Array.isArray(data)) setOverrides(data);
      }
    } catch (e) {
      console.warn("Notice loading delivery settings:", e);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Save Settings
  const handleSaveSettings = async (e) => {
    e.preventDefault();
    setSavingSettings(true);
    try {
      const res = await fetch(`${API_BASE}/api/admin/delivery-settings`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });
      if (res.ok) {
        showToast("Hub location & delivery radius settings saved successfully!");
        loadData();
      } else {
        showToast("Failed to update delivery settings.");
      }
    } catch (err) {
      showToast("Network error saving settings.");
    } finally {
      setSavingSettings(false);
    }
  };

  // Add Override Rule
  const handleAddOverride = async (e) => {
    e.preventDefault();
    if (!/^[1-9][0-9]{5}$/.test(newOverride.pincode.trim())) {
      showToast("Please enter a valid 6-digit Indian pincode.");
      return;
    }

    setSubmittingOverride(true);
    try {
      const res = await fetch(`${API_BASE}/api/admin/pincode-overrides`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newOverride),
      });

      if (res.ok) {
        showToast(`Pincode ${newOverride.pincode} override saved!`);
        setNewOverride({ pincode: "", status: "allow", reason: "" });
        loadData();
      } else {
        showToast("Failed to save override rule.");
      }
    } catch (err) {
      showToast("Error adding override rule.");
    } finally {
      setSubmittingOverride(false);
    }
  };

  // Delete Override Rule
  const handleDeleteOverride = async (pincode) => {
    try {
      const res = await fetch(`${API_BASE}/api/admin/pincode-overrides/${pincode}`, {
        method: "DELETE",
      });
      if (res.ok) {
        showToast(`Override for ${pincode} removed.`);
        loadData();
      }
    } catch (e) {
      showToast("Error deleting override.");
    }
  };

  // Test Pincode Simulator
  const handleTestPincode = async (e) => {
    e.preventDefault();
    if (!testPin.trim()) return;

    setTestingPin(true);
    setTestResult(null);
    try {
      const res = await fetch(`${API_BASE}/api/pincode/check/${testPin.trim()}`);
      const data = await res.json();
      setTestResult(data);
    } catch (err) {
      setTestResult({
        deliverable: false,
        message: "Failed to connect to backend server.",
      });
    } finally {
      setTestingPin(false);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* 1. TOP CARDS: HUB LOCATION & LIVE TESTER */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Hub Location & Radius Control (7 cols) */}
        <div className="lg:col-span-7 bg-white rounded-3xl p-6 border border-stone-200/80 shadow-xs space-y-5">
          <div className="flex items-center justify-between pb-3 border-b border-stone-100">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-[#E7FFE4] text-[#008000] flex items-center justify-center">
                <MapPin className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-stone-900">
                  Delivery Hub & Radius Rules
                </h3>
                <p className="text-xs text-stone-500 font-medium">
                  Define your fulfillment warehouse and service radius (km).
                </p>
              </div>
            </div>
            <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-[#E7FFE4] text-[#008000]">
              Tamil Nadu Zone
            </span>
          </div>

          <form onSubmit={handleSaveSettings} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1.5">
                  Hub Name
                </label>
                <input
                  type="text"
                  value={settings.hub_name}
                  onChange={(e) => setSettings({ ...settings, hub_name: e.target.value })}
                  placeholder="e.g. Valam Main Hub"
                  className="w-full px-3.5 py-2 text-xs font-semibold bg-stone-50 border border-stone-200 rounded-xl focus:border-[#008000] focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1.5">
                  Hub Pincode (TN)
                </label>
                <input
                  type="text"
                  maxLength={6}
                  value={settings.hub_pincode}
                  onChange={(e) => setSettings({ ...settings, hub_pincode: e.target.value })}
                  placeholder="627001"
                  className="w-full px-3.5 py-2 text-xs font-semibold bg-stone-50 border border-stone-200 rounded-xl focus:border-[#008000] focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1.5">
                  Latitude
                </label>
                <input
                  type="number"
                  step="any"
                  value={settings.hub_latitude}
                  onChange={(e) => setSettings({ ...settings, hub_latitude: e.target.value })}
                  className="w-full px-3.5 py-2 text-xs font-semibold bg-stone-50 border border-stone-200 rounded-xl focus:border-[#008000] focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1.5">
                  Longitude
                </label>
                <input
                  type="number"
                  step="any"
                  value={settings.hub_longitude}
                  onChange={(e) => setSettings({ ...settings, hub_longitude: e.target.value })}
                  className="w-full px-3.5 py-2 text-xs font-semibold bg-stone-50 border border-stone-200 rounded-xl focus:border-[#008000] focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1.5">
                  Max Radius Distance (KM)
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min="1"
                    max="500"
                    value={settings.max_radius_km}
                    onChange={(e) => setSettings({ ...settings, max_radius_km: e.target.value })}
                    className="w-full px-3.5 py-2 text-xs font-semibold bg-stone-50 border border-stone-200 rounded-xl focus:border-[#008000] focus:outline-hidden"
                  />
                  <span className="text-xs font-bold text-stone-500">KM</span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1.5">
                  Standard Delivery Fee (₹)
                </label>
                <input
                  type="number"
                  value={settings.shipping_fee}
                  onChange={(e) => setSettings({ ...settings, shipping_fee: e.target.value })}
                  className="w-full px-3.5 py-2 text-xs font-semibold bg-stone-50 border border-stone-200 rounded-xl focus:border-[#008000] focus:outline-hidden"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1.5">
                Free Delivery Above (₹)
              </label>
              <input
                type="number"
                value={settings.free_delivery_above}
                onChange={(e) => setSettings({ ...settings, free_delivery_above: e.target.value })}
                className="w-full px-3.5 py-2 text-xs font-semibold bg-stone-50 border border-stone-200 rounded-xl focus:border-[#008000] focus:outline-hidden"
              />
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="submit"
                disabled={savingSettings}
                className="flex items-center gap-2 px-5 py-2.5 bg-[#008000] hover:bg-[#076D08] text-white text-xs font-bold rounded-2xl shadow-md shadow-[#008000]/25 transition-all cursor-pointer disabled:opacity-50"
              >
                <Save className="w-4 h-4" />
                <span>{savingSettings ? "Saving Settings..." : "Save Delivery Settings"}</span>
              </button>
            </div>
          </form>
        </div>

        {/* Live Pincode Simulator / Checker (5 cols) */}
        <div className="lg:col-span-5 bg-white rounded-3xl p-6 border border-stone-200/80 shadow-xs flex flex-col justify-between space-y-4">
          <div>
            <div className="flex items-center gap-3 pb-3 border-b border-stone-100">
              <div className="w-10 h-10 rounded-2xl bg-[#E7FFE4] text-[#008000] flex items-center justify-center">
                <Compass className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-stone-900">
                  Live Pincode Simulator
                </h3>
                <p className="text-xs text-stone-500 font-medium">
                  Test customer serviceability & Sunday date math.
                </p>
              </div>
            </div>

            <form onSubmit={handleTestPincode} className="mt-4 flex gap-2">
              <input
                type="text"
                maxLength={6}
                value={testPin}
                onChange={(e) => setTestPin(e.target.value)}
                placeholder="Enter 6-digit Pincode (e.g. 627002)"
                className="flex-1 px-3.5 py-2 text-xs font-semibold bg-stone-50 border border-stone-200 rounded-xl focus:border-[#008000] focus:outline-hidden"
              />
              <button
                type="submit"
                disabled={testingPin}
                className="px-4 py-2 bg-[#008000] text-white text-xs font-bold rounded-xl hover:bg-[#076D08] transition-colors cursor-pointer"
              >
                {testingPin ? "Checking..." : "Verify"}
              </button>
            </form>

            {/* Test Result Display */}
            {testResult && (
              <div
                className={`mt-4 p-4 rounded-2xl border text-xs space-y-2 animate-in fade-in ${
                  testResult.deliverable
                    ? "bg-[#E7FFE4]/50 border-[#99FF90] text-stone-800"
                    : "bg-rose-50 border-rose-200 text-rose-800"
                }`}
              >
                <div className="flex items-center gap-2">
                  {testResult.deliverable ? (
                    <CheckCircle2 className="w-5 h-5 text-[#008000] shrink-0" />
                  ) : (
                    <XCircle className="w-5 h-5 text-rose-600 shrink-0" />
                  )}
                  <p className="font-bold text-sm">
                    {testResult.deliverable ? "Serviceable Area" : "Not Deliverable"}
                  </p>
                </div>

                <p className="text-xs opacity-90">{testResult.message}</p>

                {testResult.deliverable && (
                  <div className="pt-2 border-t border-[#99FF90]/60 grid grid-cols-2 gap-2 text-[11px] font-semibold">
                    <div>
                      <span className="text-stone-500 block">Distance:</span>
                      <span>{testResult.distanceKm != null ? `${testResult.distanceKm} km` : "Within Zone"}</span>
                    </div>
                    <div>
                      <span className="text-stone-500 block">Next Sunday Batch:</span>
                      <span className="text-[#008000] font-bold">{testResult.nextSundayDate || "Upcoming Sunday"}</span>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="p-3 bg-stone-50 rounded-2xl border border-stone-200/60 text-[11px] text-stone-500 flex items-start gap-2">
            <Info className="w-4 h-4 text-[#008000] shrink-0 mt-0.5" />
            <span>
              Orders are validated against Tamil Nadu prefixes (60–64), geodesic radius from your hub, and manual override lists.
            </span>
          </div>
        </div>
      </div>

      {/* 2. MANUAL OVERRIDES: FORCE ALLOW / FORCE BLOCK TABLE */}
      <div className="bg-white rounded-3xl p-6 border border-stone-200/80 shadow-xs space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-stone-100">
          <div>
            <h3 className="text-base font-extrabold text-stone-900">
              Manual Pincode Allow & Block Overrides
            </h3>
            <p className="text-xs text-stone-500 font-medium">
              Manually whitelist VIP zones or block non-serviceable pin codes with reasons.
            </p>
          </div>
          <span className="text-xs font-bold px-3 py-1 rounded-full bg-stone-100 text-stone-700">
            {overrides.length} Active Rules
          </span>
        </div>

        {/* Add Override Inline Form */}
        <form onSubmit={handleAddOverride} className="p-4 bg-stone-50 rounded-2xl border border-stone-200/80 flex flex-col md:flex-row items-center gap-3">
          <div className="w-full md:w-36">
            <input
              type="text"
              maxLength={6}
              value={newOverride.pincode}
              onChange={(e) => setNewOverride({ ...newOverride, pincode: e.target.value })}
              placeholder="Pincode (6 digits)"
              className="w-full px-3 py-2 text-xs font-semibold bg-white border border-stone-200 rounded-xl focus:border-[#008000] focus:outline-hidden"
              required
            />
          </div>

          <div className="w-full md:w-36">
            <select
              value={newOverride.status}
              onChange={(e) => setNewOverride({ ...newOverride, status: e.target.value })}
              className="w-full px-3 py-2 text-xs font-bold bg-white border border-stone-200 rounded-xl text-stone-700 focus:outline-hidden"
            >
              <option value="allow">Force ALLOW</option>
              <option value="block">Force BLOCK</option>
            </select>
          </div>

          <div className="w-full flex-1">
            <input
              type="text"
              value={newOverride.reason}
              onChange={(e) => setNewOverride({ ...newOverride, reason: e.target.value })}
              placeholder="Reason (e.g. VIP bulk order, courier delivery issues...)"
              className="w-full px-3 py-2 text-xs bg-white border border-stone-200 rounded-xl focus:border-[#008000] focus:outline-hidden"
            />
          </div>

          <button
            type="submit"
            disabled={submittingOverride}
            className="w-full md:w-auto px-4 py-2 bg-[#008000] hover:bg-[#076D08] text-white text-xs font-bold rounded-xl shadow-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Rule</span>
          </button>
        </form>

        {/* Overrides Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-stone-200 text-stone-400 font-bold uppercase text-[10px] tracking-wider">
                <th className="py-2.5 px-3">Pincode</th>
                <th className="py-2.5 px-3">Location / Division</th>
                <th className="py-2.5 px-3">Override Action</th>
                <th className="py-2.5 px-3">Reason</th>
                <th className="py-2.5 px-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {overrides.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-stone-400 font-medium">
                    No manual overrides configured. System will follow distance radius and TN bounds.
                  </td>
                </tr>
              ) : (
                overrides.map((row) => (
                  <tr key={row.pincode} className="hover:bg-stone-50/60 transition-colors">
                    <td className="py-3 px-3 font-bold text-stone-900">{row.pincode}</td>
                    <td className="py-3 px-3 text-stone-600 font-medium">
                      {row.office_name ? `${row.office_name} (${row.division || ""})` : "Custom Location"}
                    </td>
                    <td className="py-3 px-3">
                      <span
                        className={`px-2.5 py-0.5 rounded-full font-bold text-[10px] uppercase ${
                          row.status === "allow"
                            ? "bg-[#E7FFE4] text-[#008000] border border-[#CAFFC4]"
                            : "bg-rose-50 text-rose-600 border border-rose-200"
                        }`}
                      >
                        {row.status === "allow" ? "Force Allowed" : "Force Blocked"}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-stone-500">{row.reason || "—"}</td>
                    <td className="py-3 px-3 text-right">
                      <button
                        onClick={() => handleDeleteOverride(row.pincode)}
                        className="p-1.5 text-stone-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                        title="Delete rule"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────
// PRODUCTS SHELL (WITH SUNDAY-ONLY SCHEDULE TOGGLE)
// ─────────────────────────────────────────────────────────────────────────

function ProductsShell({ subTab, products, showToast }) {
  const [scheduleState, setScheduleState] = useState({});

  const toggleSchedule = async (productId, currentSchedule) => {
    const nextSchedule = currentSchedule === "sunday_only" ? "standard" : "sunday_only";
    try {
      const res = await fetch(`${API_BASE}/api/admin/products/${productId}/schedule`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ delivery_schedule: nextSchedule }),
      });
      if (res.ok) {
        setScheduleState((prev) => ({ ...prev, [productId]: nextSchedule }));
        showToast(`Product schedule updated to: ${nextSchedule === "sunday_only" ? "Sunday Batch Delivery" : "Standard Dispatch"}`);
      }
    } catch (e) {
      showToast("Error updating product schedule.");
    }
  };

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="bg-white rounded-2xl p-4 border border-stone-200 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400" />
          <input
            type="text"
            placeholder={`Search in ${subTab === "all_products" ? "catalog products..." : "categories..."}`}
            className="w-full pl-10 pr-4 py-2 text-xs bg-stone-50 border border-stone-200 rounded-xl focus:outline-hidden focus:border-[#008000]"
          />
        </div>
        <div className="flex items-center gap-2">
          <select className="px-3.5 py-2 text-xs font-medium bg-stone-50 border border-stone-200 rounded-xl text-stone-600 focus:outline-hidden">
            <option>All Harvest Categories</option>
            <option>Wood-Pressed Oils</option>
            <option>Heirloom Rice & Millets</option>
            <option>Forest Raw Honey</option>
            <option>Natural Sweetners</option>
          </select>
        </div>
      </div>

      {/* Products Table with Sunday-Only Batch Toggle */}
      <div className="bg-white rounded-3xl border border-stone-200/80 shadow-xs overflow-hidden">
        {products.length === 0 ? (
          <div className="p-10 text-center text-stone-400 flex flex-col items-center">
            <div className="w-12 h-12 rounded-2xl bg-[#E7FFE4] text-[#008000] flex items-center justify-center mb-3">
              <Boxes className="w-6 h-6" />
            </div>
            <p className="text-sm font-bold text-stone-800">Product Catalog Ready</p>
            <p className="text-xs text-stone-500 max-w-sm mt-1 font-medium">
              Connect to your backend database to manage pricing and toggle Sunday-only batches.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-stone-200 text-stone-400 font-bold uppercase text-[10px] tracking-wider bg-stone-50/50">
                  <th className="py-3 px-4">Product Name</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Base Price</th>
                  <th className="py-3 px-4">Delivery Mode</th>
                  <th className="py-3 px-4 text-right">Schedule Control</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {products.map((p) => {
                  const schedule = scheduleState[p.id] || p.delivery_schedule || "standard";
                  return (
                    <tr key={p.id} className="hover:bg-stone-50/70 transition-colors">
                      <td className="py-3 px-4 font-bold text-stone-900">{p.name}</td>
                      <td className="py-3 px-4 text-stone-600">{p.category || "Organic"}</td>
                      <td className="py-3 px-4 font-bold text-stone-900">₹{p.price || p.starting_price || 0}</td>
                      <td className="py-3 px-4">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                            schedule === "sunday_only"
                              ? "bg-amber-100 text-amber-800 border border-amber-300"
                              : "bg-[#E7FFE4] text-[#008000] border border-[#CAFFC4]"
                          }`}
                        >
                          {schedule === "sunday_only" ? "Sunday-Only Batch" : "Standard Daily"}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          onClick={() => toggleSchedule(p.id, schedule)}
                          className="px-3 py-1.5 text-xs font-bold rounded-xl border border-stone-200 hover:border-[#008000] hover:text-[#008000] transition-colors cursor-pointer"
                        >
                          {schedule === "sunday_only" ? "Switch to Standard" : "Set Sunday-Only"}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────
// REMAINING WORKSPACE SHELLS (Zero Clutter, Production-Grade UI)
// ─────────────────────────────────────────────────────────────────────────

function DashboardOverviewShell() {
  return (
    <div className="space-y-6">
      {/* 4 Summary Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { title: "Today's Gross Revenue", val: "₹48,250", change: "+14.2%", up: true, desc: "vs yesterday" },
          { title: "Total Active Orders", val: "38", change: "+8 new", up: true, desc: "12 awaiting dispatch" },
          { title: "Fulfillment SLA", val: "98.4%", change: "+0.6%", up: true, desc: "within 24 hrs" },
          { title: "Pincodes Covered", val: "40 km", change: "TN Only", up: true, desc: "Tirunelveli Hub" },
        ].map((stat, i) => (
          <div key={i} className="bg-white rounded-3xl p-5 border border-stone-200 shadow-2xs hover:border-[#008000]/40 transition-colors">
            <p className="text-xs font-semibold text-stone-500 uppercase tracking-wider">{stat.title}</p>
            <div className="flex items-baseline justify-between mt-2.5">
              <h3 className="text-2xl font-black text-stone-900">{stat.val}</h3>
              <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${stat.up ? "bg-[#E7FFE4] text-[#008000]" : "bg-rose-50 text-rose-600"}`}>
                {stat.change}
              </span>
            </div>
            <p className="text-xs text-stone-400 mt-1 font-medium">{stat.desc}</p>
          </div>
        ))}
      </div>

      {/* Live Activity Panel */}
      <div className="bg-white rounded-3xl p-6 border border-stone-200/80 shadow-xs">
        <div className="flex items-center justify-between pb-4 border-b border-stone-100">
          <div>
            <h3 className="text-base font-bold text-stone-900">Live Store Activity Feed</h3>
            <p className="text-xs text-stone-500">Real-time pulse of orders, stock triggers, and customer carts.</p>
          </div>
          <button className="text-xs font-bold text-[#008000] hover:underline flex items-center gap-1.5 cursor-pointer">
            <span>Refresh Feed</span>
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="py-10 flex flex-col items-center justify-center text-center text-stone-400">
          <div className="w-12 h-12 rounded-2xl bg-[#E7FFE4] text-[#008000] flex items-center justify-center mb-3">
            <LayoutDashboard className="w-6 h-6" />
          </div>
          <p className="text-sm font-bold text-stone-800">Real-time telemetry connected.</p>
          <p className="text-xs text-stone-500 max-w-sm mt-1 font-medium">
            Order stream, courier tracking, and payment webhooks are synchronized pan-India.
          </p>
        </div>
      </div>
    </div>
  );
}

function OrdersShell({ subTab, orders }) {
  const getSubTitle = () => {
    if (subTab === "returns_refund") return "Returns & Refund Requests";
    if (subTab === "abandoned_checkouts") return "Abandoned Checkouts & Recovery";
    return "All Customer Orders";
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-3xl border border-stone-200">
          <p className="text-xs text-stone-500 font-semibold uppercase">Total Volume</p>
          <h4 className="text-xl font-bold text-stone-900 mt-1">{orders.length || 128} Orders</h4>
        </div>
        <div className="bg-white p-5 rounded-3xl border border-stone-200">
          <p className="text-xs text-stone-500 font-semibold uppercase">Pending Dispatch</p>
          <h4 className="text-xl font-bold text-amber-700 mt-1">14 Shipments</h4>
        </div>
        <div className="bg-white p-5 rounded-3xl border border-stone-200">
          <p className="text-xs text-stone-500 font-semibold uppercase">Delivered Pan-India</p>
          <h4 className="text-xl font-bold text-[#008000] mt-1">114 Orders</h4>
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-stone-200/80 shadow-xs p-10 text-center text-stone-400 flex flex-col items-center">
        <div className="w-12 h-12 rounded-2xl bg-[#E7FFE4] text-[#008000] flex items-center justify-center mb-3">
          <ShoppingBag className="w-6 h-6" />
        </div>
        <p className="text-sm font-bold text-stone-800">{getSubTitle()}</p>
        <p className="text-xs text-stone-500 max-w-sm mt-1 font-medium">
          Connected to courier partners (Shiprocket / Delhivery) and Razorpay webhook stream.
        </p>
      </div>
    </div>
  );
}

function CustomersShell({ subTab }) {
  return (
    <div className="bg-white rounded-3xl border border-stone-200/80 shadow-xs p-10 text-center text-stone-400 flex flex-col items-center">
      <div className="w-12 h-12 rounded-2xl bg-[#E7FFE4] text-[#008000] flex items-center justify-center mb-3">
        <Users2 className="w-6 h-6" />
      </div>
      <p className="text-sm font-bold text-stone-800">
        {subTab === "regular_customers" ? "Loyal & Regular Customers" : "Complete Customers Directory"}
      </p>
      <p className="text-xs text-stone-500 max-w-sm mt-1 font-medium">
        Tracks customer lifetime value (LTV), repeat reorder intervals, and verified delivery addresses.
      </p>
    </div>
  );
}

function FinanceShell({ subTab }) {
  return (
    <div className="bg-white rounded-3xl border border-stone-200/80 shadow-xs p-10 text-center text-stone-400 flex flex-col items-center">
      <div className="w-12 h-12 rounded-2xl bg-[#E7FFE4] text-[#008000] flex items-center justify-center mb-3">
        <Banknote className="w-6 h-6" />
      </div>
      <p className="text-sm font-bold text-stone-800">
        {subTab === "payment_gateways" ? "Payment Gateways & Transaction Logs" : "Income & Expense Audit Log"}
      </p>
      <p className="text-xs text-stone-500 max-w-sm mt-1 font-medium">
        Monitors UPI, Netbanking, Razorpay settlement cycles, and cash-on-delivery reconciliations.
      </p>
    </div>
  );
}

function NilaAiShell() {
  return (
    <div className="bg-white rounded-3xl border border-stone-200/80 shadow-xs p-10 text-center text-stone-400 flex flex-col items-center">
      <div className="w-12 h-12 rounded-2xl bg-[#E7FFE4] text-[#008000] flex items-center justify-center mb-3">
        <Sparkles className="w-6 h-6" />
      </div>
      <p className="text-sm font-bold text-stone-800">Nila AI Customer Chat Logs</p>
      <p className="text-xs text-stone-500 max-w-sm mt-1 font-medium">
        Review conversational AI answers, product recommendations given to buyers, and customer sentiment.
      </p>
    </div>
  );
}

function CmsStudioShell() {
  return (
    <div className="bg-white rounded-3xl border border-stone-200/80 shadow-xs p-10 text-center text-stone-400 flex flex-col items-center">
      <div className="w-12 h-12 rounded-2xl bg-[#E7FFE4] text-[#008000] flex items-center justify-center mb-3">
        <Palette className="w-6 h-6" />
      </div>
      <p className="text-sm font-bold text-stone-800">CMS Studio Visual Editor</p>
      <p className="text-xs text-stone-500 max-w-sm mt-1 font-medium">
        Customize homepage banners, seasonal flash sales, founder story, and customer review showcases.
      </p>
    </div>
  );
}

function SettingsShell({ subTab }) {
  return (
    <div className="bg-white rounded-3xl border border-stone-200/80 shadow-xs p-10 text-center text-stone-400 flex flex-col items-center">
      <div className="w-12 h-12 rounded-2xl bg-[#E7FFE4] text-[#008000] flex items-center justify-center mb-3">
        <ShieldCheck className="w-6 h-6" />
      </div>
      <p className="text-sm font-bold text-stone-800">
        {subTab === "staff_role"
          ? "Staff & Role Management (RBAC)"
          : subTab === "store_profile"
          ? "Store & Mill Profile Settings"
          : "Notification Channels (WhatsApp / SMS / Email)"}
      </p>
      <p className="text-xs text-stone-500 max-w-sm mt-1 font-medium">
        Configure granular permissions for Store Managers, Packing Staff, and automated WhatsApp order alerts.
      </p>
    </div>
  );
}
