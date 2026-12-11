import { useState, useEffect, useMemo } from "react";
import { Navigate, Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard,
  Waves,
  Palette,
  Fish,
  CreditCard,
  ShoppingBag,
  Users,
  Truck,
  Settings,
  LogOut,
  RefreshCw,
  Menu,
  X,
  ExternalLink,
  PanelLeftClose,
  PanelLeftOpen,
  ChevronDown,
  Bell,
  Moon,
  Sun,
} from "lucide-react";
import { useSeafood } from "../../context/SeafoodContext";
import { resolveMediaUrl } from "../../utils/resolveMedia";
import DashboardOverviewView from "./views/DashboardOverviewView";
import ProductsView from "./views/ProductsView";
import OrdersView from "./views/OrdersView";
import CustomersView from "./views/CustomersView";
import FinanceView from "./views/FinanceView";
import LogisticsView from "./views/LogisticsView";
import CmsStudioView from "./views/CmsStudioView";
import SettingsRbacView from "./views/SettingsRbacView";

const QUICK_ALERTS = [
  {
    id: 1,
    title: "Morning Catch Batch",
    detail: "Fresh coastal stock synced to storefront",
    time: "4m",
  },
  {
    id: 2,
    title: "Dispatch Window",
    detail: "Tamil Nadu pincode slots verified",
    time: "18m",
  },
  {
    id: 3,
    title: "Payment & COD",
    detail: "Razorpay & order webhooks active",
    time: "1h",
  },
];

export default function AdminDashboardLayout({
  onExternalLogout,
  externalStorefrontUrl,
} = {}) {
  const {
    currentAdmin,
    logoutAdmin,
    hasAnyPermission,
    fetchAdminAll,
    cmsData,
  } = useSeafood();
  const logoSrc = resolveMediaUrl(cmsData?.navbar?.logoUrl || "");
  const brandTitle = cmsData?.navbar?.brandName?.trim() || "Valam Seafoods";

  const [activeTab, setActiveTab] = useState("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [storeGroupOpen, setStoreGroupOpen] = useState(true);
  const [alertsOpen, setAlertsOpen] = useState(false);
  const [focusWipe, setFocusWipe] = useState(false);
  const [toast, setToast] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3200);
  };

  useEffect(() => {
    if (currentAdmin) {
      fetchAdminAll();
    }
  }, [currentAdmin, fetchAdminAll]);

  const navItems = useMemo(() => {
    const all = [
      {
        id: "dashboard",
        label: "Dashboard",
        group: "core",
        icon: LayoutDashboard,
        perms: [],
      },
      {
        id: "products",
        label: "Products",
        group: "core",
        icon: Fish,
        perms: ["seafood.products.view", "seafood.products.manage"],
      },
      {
        id: "orders",
        label: "Orders",
        group: "core",
        icon: ShoppingBag,
        perms: ["seafood.orders.view", "seafood.orders.status_update"],
      },
      {
        id: "customers",
        label: "Customers",
        group: "core",
        icon: Users,
        perms: ["seafood.customers.view"],
      },
      {
        id: "finance",
        label: "Finance & Payments",
        group: "ops",
        icon: CreditCard,
        perms: ["seafood.finance.view", "seafood.finance.manage"],
      },
      {
        id: "logistics",
        label: "Logistics & Shipping",
        group: "ops",
        icon: Truck,
        perms: ["seafood.orders.view", "seafood.orders.status_update"],
      },
      {
        id: "cms",
        label: "CMS Studio",
        group: "ops",
        icon: Palette,
        perms: ["seafood.cms.manage"],
      },
      {
        id: "settings",
        label: "Settings",
        group: "ops",
        icon: Settings,
        perms: ["seafood.settings.manage"],
      },
    ];
    return all.filter(
      (item) => item.perms.length === 0 || hasAnyPermission(item.perms),
    );
  }, [hasAnyPermission]);

  if (!currentAdmin) {
    return <Navigate to="/admin" replace />;
  }

  const currentTab = navItems.some((i) => i.id === activeTab)
    ? activeTab
    : navItems[0]?.id || "dashboard";

  const coreNav = navItems.filter((i) => i.group === "core");
  const opsNav = navItems.filter((i) => i.group === "ops");

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchAdminAll();
    setRefreshing(false);
    showToast("Refreshed live data");
  };

  const renderNavButton = (item) => {
    const Icon = item.icon;
    const active = currentTab === item.id;
    return (
      <div key={item.id} className="relative group">
        <button
          type="button"
          onClick={() => {
            setActiveTab(item.id);
            setSidebarOpen(false);
          }}
          className={`w-full flex items-center ${
            collapsed ? "justify-center px-0" : "justify-start gap-3 px-3.5"
          } py-2.5 rounded-2xl text-xs font-bold transition-colors cursor-pointer ${
            active
              ? "bg-white text-[#063B8D] shadow-sm"
              : "text-white/85 hover:bg-white/15 hover:text-white"
          }`}
        >
          <Icon className="w-4 h-4 shrink-0" />
          {!collapsed && <span className="truncate">{item.label}</span>}
        </button>

        {collapsed && (
          <span className="pointer-events-none hidden lg:block absolute left-full ml-2.5 top-1/2 -translate-y-1/2 whitespace-nowrap rounded-xl bg-[#042A66] text-white text-[11px] font-bold px-2.5 py-1 opacity-0 group-hover:opacity-100 transition shadow-lg border border-white/15 z-50">
            {item.label}
          </span>
        )}
      </div>
    );
  };

  const sidebarWidthClass = collapsed ? "lg:w-20" : "lg:w-68";
  const contentOffsetClass = collapsed ? "lg:pl-20" : "lg:pl-68";

  return (
    <div className="relative min-h-screen bg-gradient-to-br from-[#EBF2FC] via-[#F4F8FD] to-[#DCE9FA] flex text-[#0F172A] overflow-x-clip">
      {/* Subtle ocean ambient glow */}
      <div className="pointer-events-none fixed -top-24 left-32 h-80 w-80 rounded-full bg-[#063B8D]/10 blur-3xl" />
      <div className="pointer-events-none fixed bottom-10 right-12 h-80 w-80 rounded-full bg-sky-400/15 blur-3xl" />

      {/* Circular Focus Wipe Overlay */}
      <AnimatePresence>
        {focusWipe && (
          <motion.div
            initial={{ clipPath: "circle(0% at 93% 6%)" }}
            animate={{ clipPath: "circle(150% at 93% 6%)" }}
            exit={{ clipPath: "circle(0% at 93% 6%)" }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-0 z-50 bg-[#04214E] text-white flex flex-col items-center justify-center p-6"
          >
            <p className="text-[11px] font-extrabold uppercase tracking-widest text-sky-200/80 mb-2">
              {brandTitle}
            </p>
            <h2 className="text-2xl font-extrabold mb-2">Ocean Focus Mode</h2>
            <p className="text-xs text-white/75 mb-6 text-center max-w-md">
              Distraction-free view for {currentAdmin.name} ({currentAdmin.role}
              ).
            </p>
            <button
              type="button"
              onClick={() => setFocusWipe(false)}
              className="px-5 py-2.5 rounded-full bg-white text-[#063B8D] text-xs font-extrabold flex items-center gap-2 hover:bg-sky-50 transition cursor-pointer shadow-lg"
            >
              <Sun className="w-4 h-4" />
              <span>Exit Focus Mode</span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.96 }}
            className={`fixed top-5 right-5 z-50 px-4 py-3 rounded-2xl text-xs font-bold shadow-xl border backdrop-blur-md ${
              toast.type === "error"
                ? "bg-rose-600/95 text-white border-rose-700"
                : "bg-[#063B8D]/95 text-white border-white/20"
            }`}
          >
            {toast.msg}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile Backdrop */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-30 bg-slate-950/40 backdrop-blur-xs lg:hidden"
        />
      )}

      {/* Frosted Deep Ocean Sidebar */}
      <motion.aside
        layout
        transition={{ type: "spring", stiffness: 340, damping: 32 }}
        className={`fixed inset-y-0 left-0 z-40 w-68 ${sidebarWidthClass} bg-[#063B8D]/92 backdrop-blur-xl border-r border-white/15 text-white flex flex-col transition-transform duration-200 lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="p-4 border-b border-white/15 flex items-center justify-between gap-2">
          <div
            className={`flex items-center gap-3 min-w-0 ${collapsed ? "lg:mx-auto" : ""}`}
          >
            {logoSrc ? (
              <div className="rounded-2xl bg-white p-1.5 shadow-sm shrink-0 flex items-center justify-center">
                <img
                  src={logoSrc}
                  alt={brandTitle}
                  className="h-9 w-auto max-w-[92px] object-contain"
                />
              </div>
            ) : (
              <div className="w-10 h-10 rounded-2xl bg-white text-[#063B8D] flex items-center justify-center shrink-0 shadow-sm">
                <Waves className="w-5 h-5" />
              </div>
            )}
            {!collapsed && (
              <div className="min-w-0">
                <h1 className="font-heading font-extrabold text-sm sm:text-base text-white leading-tight truncate">
                  {brandTitle}
                </h1>
                <p className="text-[10px] font-bold uppercase tracking-wider text-white/75">
                  Super Admin
                </p>
              </div>
            )}
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setCollapsed((c) => !c)}
              title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              className="hidden lg:flex p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white/90 transition cursor-pointer"
            >
              {collapsed ? (
                <PanelLeftOpen className="w-4 h-4" />
              ) : (
                <PanelLeftClose className="w-4 h-4" />
              )}
            </button>
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden p-1.5 text-white/80 hover:text-white cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <nav className="flex-1 p-3 space-y-2 overflow-y-auto">
          <div className="space-y-1">{coreNav.map(renderNavButton)}</div>

          {opsNav.length > 0 && (
            <div className="pt-2 border-t border-white/15">
              {!collapsed ? (
                <button
                  type="button"
                  onClick={() => setStoreGroupOpen((o) => !o)}
                  className="w-full flex items-center justify-between px-2.5 py-1.5 text-[10px] font-extrabold uppercase tracking-wider text-white/65 hover:text-white transition cursor-pointer"
                >
                  <span>Operations &amp; Store</span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform ${
                      storeGroupOpen ? "rotate-0" : "-rotate-90"
                    }`}
                  />
                </button>
              ) : null}

              <AnimatePresence initial={false}>
                {(collapsed || storeGroupOpen) && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="overflow-hidden space-y-1 mt-1"
                  >
                    {opsNav.map(renderNavButton)}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}
        </nav>

        <div className="p-3.5 border-t border-white/15 space-y-2 bg-[#042A66]/45">
          {!collapsed &&
            (externalStorefrontUrl ? (
              <a
                href={externalStorefrontUrl}
                target="_blank"
                rel="noreferrer"
                className="w-full py-2 px-3 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition"
              >
                <span>View Live Storefront</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            ) : (
              <Link
                to="/"
                className="w-full py-2 px-3 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition"
              >
                <span>View Live Storefront</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </Link>
            ))}

          <div
            className={`flex items-center ${
              collapsed ? "justify-center p-2" : "justify-between p-3"
            } rounded-2xl bg-[#042A66] border border-white/10`}
          >
            {!collapsed && (
              <div className="min-w-0">
                <p className="text-xs font-extrabold truncate">
                  {currentAdmin.name}
                </p>
                <p className="text-[10px] text-white/75 truncate">
                  {currentAdmin.role}
                </p>
              </div>
            )}
            <button
              type="button"
              onClick={() => {
                logoutAdmin();
                onExternalLogout?.();
              }}
              title="Logout"
              className="p-2 rounded-xl bg-white/10 hover:bg-rose-600 text-white transition cursor-pointer shrink-0"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </motion.aside>

      {/* Slide-Out Live Alerts Sub-Panel */}
      <AnimatePresence>
        {alertsOpen && (
          <motion.div
            initial={{ opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -16 }}
            transition={{ duration: 0.2 }}
            className={`fixed top-18 ${
              collapsed ? "lg:left-22" : "lg:left-70"
            } left-4 right-4 sm:left-auto sm:right-6 sm:w-80 z-40 rounded-3xl bg-white/85 backdrop-blur-xl border border-[#063B8D]/15 shadow-2xl p-4`}
          >
            <div className="flex items-center justify-between pb-2.5 border-b border-slate-200/80">
              <span className="text-xs font-extrabold text-[#063B8D]">
                Storefront &amp; Dispatch Feed
              </span>
              <button
                type="button"
                onClick={() => setAlertsOpen(false)}
                className="p-1 rounded-lg hover:bg-slate-200/70 text-slate-600 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="mt-3 space-y-2">
              {QUICK_ALERTS.map((alert) => (
                <div
                  key={alert.id}
                  className="p-2.5 rounded-2xl bg-[#F0F5FC]/80 border border-[#063B8D]/10 flex items-start justify-between gap-2"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[#0F172A] truncate">
                      {alert.title}
                    </p>
                    <p className="text-[11px] text-slate-600 truncate">
                      {alert.detail}
                    </p>
                  </div>
                  <span className="text-[10px] font-bold text-[#063B8D] shrink-0">
                    {alert.time}
                  </span>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <div
        className={`flex-1 ${contentOffsetClass} flex flex-col min-w-0 transition-all duration-200`}
      >
        <header className="bg-white/80 backdrop-blur-xl border-b border-[#063B8D]/10 px-5 py-3.5 flex items-center justify-between sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-xl bg-[#F0F5FC] text-[#063B8D] cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <h2 className="font-heading text-lg font-extrabold text-[#0F172A]">
              {navItems.find((i) => i.id === currentTab)?.label || "Admin"}
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setAlertsOpen((o) => !o)}
              title="Storefront & Dispatch Feed"
              className="relative p-2 rounded-full bg-[#F0F5FC] hover:bg-[#063B8D] text-[#063B8D] hover:text-white transition-colors cursor-pointer"
            >
              <Bell className="w-4 h-4" />
              <span className="w-2 h-2 rounded-full bg-emerald-500 absolute top-1.5 right-1.5" />
            </button>

            <button
              type="button"
              onClick={() => setFocusWipe(true)}
              title="Focus Wipe"
              className="px-3 py-2 rounded-full bg-[#F0F5FC] hover:bg-[#063B8D] text-[#063B8D] hover:text-white text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Moon className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Focus</span>
            </button>

            <button
              type="button"
              onClick={handleRefresh}
              className="px-4 py-2 rounded-full bg-[#F0F5FC] hover:bg-[#063B8D] text-[#063B8D] hover:text-white text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${refreshing ? "animate-spin" : ""}`}
              />
              <span>Refresh</span>
            </button>
          </div>
        </header>

        <main className="p-5 max-w-7xl w-full mx-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            >
              {currentTab === "dashboard" && (
                <DashboardOverviewView onNavigate={setActiveTab} />
              )}
              {currentTab === "products" && (
                <ProductsView showToast={showToast} />
              )}
              {currentTab === "orders" && <OrdersView showToast={showToast} />}
              {currentTab === "customers" && <CustomersView />}
              {currentTab === "finance" && (
                <FinanceView showToast={showToast} />
              )}
              {currentTab === "logistics" && (
                <LogisticsView showToast={showToast} />
              )}
              {currentTab === "cms" && <CmsStudioView showToast={showToast} />}
              {currentTab === "settings" && (
                <SettingsRbacView showToast={showToast} />
              )}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}
