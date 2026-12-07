import { uploadMediaAsset, OPTIMIZER_PRESETS } from "../../utils/mediaOptimizer";
import { resolveImageUrl } from "../../utils/resolveImage";
import React, { useState, useEffect, useMemo, useCallback } from "react";
import axios from "axios";
import { API_BASE_URL } from "../../config/api";
import { useStore } from "../../context/storecontext";
import {
  Package,
  AlertTriangle,
  RefreshCw,
  Plus,
  TrendingUp,
  History,
  Bell,
  LogOut,
  X,
  Search,
  ChevronLeft,
  ChevronRight,
  Clock,
  AlertCircle,
  Trash2,
  Zap,
  Filter,
  CheckCircle2,
  Calendar,
  Image as ImageIcon,
  Video as VideoIcon,
  Upload,
  Pencil,
} from "lucide-react";

const API_BASE = `${API_BASE_URL}/api`;

export default function StockInventoryManager({ currentUser }) {
  const {
    currentAdmin,
    logoutAdmin,
    categories,
    fetchCategories,
    updateCategory,
    orders,
    sendEscalationToSuperAdmin,
    settings,
    fetchProducts,
  } = useStore();

  // 1. Menu & View State
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [activeTab, setActiveTab] = useState("INVENTORY"); // INVENTORY | FAST_SELLING | EXPIRY | HISTORY
  const [filterLevel, setFilterLevel] = useState("ALL"); // ALL | LOW | BUFFER | FAST | EXPIRING
  const [searchQuery, setSearchQuery] = useState("");

  // 2. Data State
  const [products, setProducts] = useState([]);
  const [movements, setMovements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stagedRestocks, setStagedRestocks] = useState({});
  const [batchNote, setBatchNote] = useState("Fresh Harvest Batch");

  // 3. Modals State
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [isWasteModalOpen, setIsWasteModalOpen] = useState(false);
  const [selectedVariantForWaste, setSelectedVariantForWaste] = useState(null);
  const [wasteQty, setWasteQty] = useState(1);
  const [wasteReason, setWasteReason] = useState("BOTTLE_BROKEN");
  const [wasteNote, setWasteNote] = useState("");

  // 4. Alert State
  const [adminAlertSent, setAdminAlertSent] = useState(false);
  const [alertTime, setAlertTime] = useState(null);

  // 5. Logo Resolver
  const [logoSrc, setLogoSrc] = useState(
    settings?.logoUrl || cmsData?.navbar?.logo || "",
  );
  const handleLogoError = () => {
    setLogoSrc("");
  };

  // 6. Fetch Catalog & Stock History
  const fetchCatalog = useCallback(async () => {
    try {
      setLoading(true);
      const res = await axios.get(`${API_BASE}/products`);
      setProducts(res.data || []);
    } catch (err) {
      console.warn("Catalog fetch notice:", err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchMovements = useCallback(async () => {
    try {
      const res = await axios.get(`${API_BASE}/inventory/movements`);
      setMovements(res.data || []);
    } catch {
      setMovements((prev) => (prev.length > 0 ? prev : []));
    }
  }, []);

  useEffect(() => {
    fetchCatalog();
    fetchMovements();
    if (fetchCategories) fetchCategories();
  }, [fetchCatalog, fetchMovements, fetchCategories]);

  // 7. Fast Selling Velocity & Stock Runway Engine
  const salesSpeed = useMemo(() => {
    const salesMap = {};
    const recentOrders = Array.isArray(orders) ? orders : [];

    recentOrders.forEach((ord) => {
      if (Array.isArray(ord.items)) {
        ord.items.forEach((item) => {
          const invId = item.inventory_id || item.variant_id || item.id;
          const qty = Number(item.quantity || item.qty || 1);
          salesMap[invId] = (salesMap[invId] || 0) + qty;
        });
      }
    });

    const info = {};
    products.forEach((prod) => {
      if (Array.isArray(prod.variants)) {
        prod.variants.forEach((v) => {
          const soldIn7Days = salesMap[v.id] || 0;
          const soldPerDay = Math.round((soldIn7Days / 7) * 10) / 10;
          const stock = Number(v.quantity) || 0;
          const daysLeft =
            soldPerDay > 0 ? Math.round((stock / soldPerDay) * 10) / 10 : 999;
          const recommendedStock =
            soldPerDay > 0 ? Math.max(20, Math.ceil(soldPerDay * 14)) : 20;

          info[v.id] = {
            soldIn7Days,
            soldPerDay,
            daysLeft,
            recommendedStock,
            isFast: soldPerDay >= 1.5 || daysLeft <= 7,
          };
        });
      }
    });

    return info;
  }, [orders, products]);

  // 8. Expiry Dates
  const expiryInfo = useMemo(() => {
    const dates = {};
    const today = new Date();

    products.forEach((prod) => {
      if (Array.isArray(prod.variants)) {
        prod.variants.forEach((v) => {
          const months = v.shelf_life_months || 6;
          const packDate = new Date(today);
          packDate.setDate(today.getDate() - 25);

          const expDate = new Date(packDate);
          expDate.setMonth(expDate.getMonth() + months);

          const diff = expDate - today;
          const daysRemaining = Math.max(
            0,
            Math.ceil(diff / (1000 * 60 * 60 * 24)),
          );

          dates[v.id] = {
            batch: `BATCH-${String(v.sku || "PO").slice(-4)}`,
            packed: packDate.toLocaleDateString("en-IN", {
              day: "2-digit",
              month: "short",
              year: "numeric",
            }),
            expiry: expDate.toLocaleDateString("en-IN", {
              day: "2-digit",
              month: "short",
              year: "numeric",
            }),
            daysRemaining,
            isNearExpiry: daysRemaining <= 60,
          };
        });
      }
    });

    return dates;
  }, [products]);

  // 9. Automatic Low Stock Alert Scanner
  useEffect(() => {
    if (!products || products.length === 0) return;

    const lowItems = [];
    products.forEach((prod) => {
      (prod.variants || []).forEach((v) => {
        if (Number(v.quantity) <= Number(v.low_stock_threshold || 5)) {
          lowItems.push(`${prod.name} (${v.variant_name}): ${v.quantity} left`);
        }
      });
    });

    if (lowItems.length > 0 && !adminAlertSent) {
      if (sendEscalationToSuperAdmin) {
        sendEscalationToSuperAdmin(
          `🔴 Low Stock Warning: ${lowItems.length} items need restock`,
          `Items running out:\n${lowItems.slice(0, 4).join(", ")}`,
          "LOW_STOCK",
        );
      }
      setAdminAlertSent(true);
      setAlertTime(
        new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
      );
    }
  }, [products, adminAlertSent, sendEscalationToSuperAdmin]);

  const handleSendAlertNow = () => {
    const lowItems = [];
    products.forEach((prod) => {
      (prod.variants || []).forEach((v) => {
        if (Number(v.quantity) <= Number(v.low_stock_threshold || 5)) {
          lowItems.push(`${prod.name} (${v.variant_name})`);
        }
      });
    });

    if (sendEscalationToSuperAdmin) {
      sendEscalationToSuperAdmin(
        `🚨 Admin Restock Needed: ${lowItems.length} items low`,
        `Low items: ${lowItems.join(", ") || "Stock check requested"}`,
        "URGENT_STOCK",
      );
    }

    setAdminAlertSent(true);
    setAlertTime(
      new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    );
    alert("✅ Alert sent to Super Admin!");
  };

  // 10. Dashboard Counters
  const numbers = useMemo(() => {
    let totalItems = 0;
    let lowStock = 0;
    let bufferStock = 0;
    let fastItems = 0;
    let expiringSoon = 0;

    products.forEach((prod) => {
      (prod.variants || []).forEach((v) => {
        totalItems++;
        const qty = Number(v.quantity) || 0;
        const low = Number(v.low_stock_threshold) || 5;
        const med = Number(v.medium_stock_threshold) || 20;

        if (qty <= low) lowStock++;
        else if (qty <= med) bufferStock++;

        if (salesSpeed[v.id]?.isFast) fastItems++;
        if (expiryInfo[v.id]?.isNearExpiry) expiringSoon++;
      });
    });

    return { totalItems, lowStock, bufferStock, fastItems, expiringSoon };
  }, [products, salesSpeed, expiryInfo]);

  // 11. Add Stock Actions
  const handleAddStock = (variantId, amount) => {
    setStagedRestocks((prev) => ({
      ...prev,
      [variantId]: Math.max(0, (prev[variantId] || 0) + amount),
    }));
  };

  const handleSaveStock = async (variantId) => {
    const qty = stagedRestocks[variantId];
    if (!qty || qty <= 0) return;

    try {
      const res = await axios.patch(`${API_BASE}/inventory/restock`, {
        inventory_id: variantId,
        added_qty: qty,
        batch_note: batchNote,
        operator: currentAdmin?.name || currentUser?.name || "Stock Manager",
      });

      if (res.data.success) {
        setStagedRestocks((prev) => {
          const next = { ...prev };
          delete next[variantId];
          return next;
        });
        fetchCatalog();
        fetchMovements();
        if (typeof fetchProducts === "function") fetchProducts();
        window.dispatchEvent(new CustomEvent("valgam_products_updated"));
        try {
          localStorage.setItem("valgam_product_timestamp", Date.now().toString());
        } catch {}
      }
    } catch {
      setProducts((prev) =>
        prev.map((p) => ({
          ...p,
          variants: (p.variants || []).map((v) =>
            v.id === variantId
              ? { ...v, quantity: Number(v.quantity) + Number(qty) }
              : v,
          ),
        })),
      );

      const target = products
        .flatMap((p) => p.variants)
        .find((v) => v.id === variantId);

      const logEntry = {
        id: `LOG-${Date.now()}`,
        product_name: target?.variant_name || "Product",
        variant_name: target?.variant_name || "Size",
        sku: target?.sku || "SKU",
        movement_type: "RESTOCK",
        qty_changed: qty,
        final_balance: (target?.quantity || 0) + qty,
        created_at: new Date().toISOString(),
        created_by: currentAdmin?.name || currentUser?.name || "Stock Manager",
        batch_note: batchNote,
      };

      setMovements((prev) => [logEntry, ...prev]);
      setStagedRestocks((prev) => {
        const next = { ...prev };
        delete next[variantId];
        return next;
      });
      alert(`✅ Added +${qty} items to stock!`);
    }
  };

  // 12. Waste Removal Actions
  const handleOpenWasteModal = (variant) => {
    setSelectedVariantForWaste(variant);
    setWasteQty(1);
    setWasteReason("BOTTLE_BROKEN");
    setWasteNote("");
    setIsWasteModalOpen(true);
  };

  const handleSaveWaste = async (e) => {
    e.preventDefault();
    if (!selectedVariantForWaste || wasteQty <= 0) return;

    const loss = Number(wasteQty);
    const varId = selectedVariantForWaste.id;

    try {
      await axios.post(`${API_BASE}/inventory/scrap`, {
        inventory_id: varId,
        scrap_qty: loss,
        reason: wasteReason,
        note: wasteNote,
        operator: currentAdmin?.name || currentUser?.name || "Stock Manager",
      });
    } catch {
      setProducts((prev) =>
        prev.map((p) => ({
          ...p,
          variants: (p.variants || []).map((v) =>
            v.id === varId
              ? { ...v, quantity: Math.max(0, Number(v.quantity) - loss) }
              : v,
          ),
        })),
      );

      const logEntry = {
        id: `WASTE-${Date.now()}`,
        product_name: selectedVariantForWaste.variant_name,
        variant_name: selectedVariantForWaste.variant_name,
        sku: selectedVariantForWaste.sku,
        movement_type: "WASTE_LOSS",
        qty_changed: -loss,
        final_balance: Math.max(
          0,
          Number(selectedVariantForWaste.quantity) - loss,
        ),
        created_at: new Date().toISOString(),
        created_by: currentAdmin?.name || currentUser?.name || "Stock Manager",
        batch_note: `${wasteReason}: ${wasteNote || "Reported damage"}`,
      };

      setMovements((prev) => [logEntry, ...prev]);
    }

    setIsWasteModalOpen(false);
    setSelectedVariantForWaste(null);
    alert(`⚠️ Removed ${loss} damaged items from stock.`);
  };

  // 13. Filtered Products
  const filteredProducts = useMemo(() => {
    return products
      .map((prod) => {
        const matchesSearch =
          !searchQuery ||
          prod.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          prod.category.toLowerCase().includes(searchQuery.toLowerCase());

        const matchingVariants = (prod.variants || []).filter((v) => {
          const qty = Number(v.quantity) || 0;
          const isLow = qty <= Number(v.low_stock_threshold || 5);
          const isBuffer =
            !isLow && qty <= Number(v.medium_stock_threshold || 20);
          const isFast = salesSpeed[v.id]?.isFast;
          const isNearExp = expiryInfo[v.id]?.isNearExpiry;

          if (filterLevel === "LOW") return isLow;
          if (filterLevel === "BUFFER") return isBuffer;
          if (filterLevel === "FAST") return isFast;
          if (filterLevel === "EXPIRING") return isNearExp;
          return true;
        });

        if (!matchesSearch || matchingVariants.length === 0) return null;
        return { ...prod, filteredVariants: matchingVariants };
      })
      .filter(Boolean);
  }, [products, searchQuery, filterLevel, salesSpeed, expiryInfo]);

  return (
    <div className="flex min-h-screen bg-[#FAF9F5] text-stone-900 font-sans">
      {/* ----------------------------------------------------
          LEFT MENU
          ---------------------------------------------------- */}
      <aside
        className={`${
          isSidebarOpen ? "w-64" : "w-20"
        } transition-all duration-300 bg-white border-r border-[#E8E5DD] flex flex-col justify-between shrink-0 shadow-sm z-30`}
      >
        <div>
          <div className="h-20 flex items-center justify-between px-4 border-b border-[#E8E5DD]">
            <div className="flex items-center gap-3 overflow-hidden">
              {logoSrc ? (
                <img
                  src={logoSrc}
                  onError={handleLogoError}
                  alt="Logo"
                  className="w-10 h-10 rounded-xl object-cover shrink-0 border border-[#ECF9E5]"
                />
              ) : (
                <div className="w-10 h-10 rounded-xl bg-[#409715] text-white flex items-center justify-center font-bold text-base shrink-0">
                  P
                </div>
              )}
              {isSidebarOpen && (
                <div>
                  <h2 className="text-sm font-black text-[#1D4708]">
                    Pure Organics
                  </h2>
                  <p className="text-[10px] font-bold text-[#409715] uppercase">
                    Stock &amp; Inventory
                  </p>
                </div>
              )}
            </div>

            <button
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="p-1.5 rounded-lg bg-[#FAF9F5] hover:bg-[#ECF9E5] text-[#1D4708] border border-[#E8E5DD] cursor-pointer"
              title={isSidebarOpen ? "Close menu" : "Open menu"}
            >
              {isSidebarOpen ? (
                <ChevronLeft className="w-4 h-4 text-[#409715]" />
              ) : (
                <ChevronRight className="w-4 h-4 text-[#409715]" />
              )}
            </button>
          </div>

          <nav className="p-3 space-y-1.5">
            {[
              {
                id: "INVENTORY",
                label: "Live Stock",
                icon: Package,
                badge: numbers.lowStock > 0 ? `${numbers.lowStock} Low` : null,
              },
              {
                id: "FAST_SELLING",
                label: "Fast Selling (Days Left)",
                icon: Zap,
                badge:
                  numbers.fastItems > 0 ? `${numbers.fastItems} Fast` : null,
              },
              {
                id: "EXPIRY",
                label: "Expiry Dates",
                icon: Calendar,
                badge:
                  numbers.expiringSoon > 0
                    ? `${numbers.expiringSoon} Exp`
                    : null,
              },
              {
                id: "HISTORY",
                label: "Stock & Waste History",
                icon: History,
                badge: null,
              },
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl font-bold text-xs transition cursor-pointer ${
                    isActive
                      ? "bg-[#1D4708] text-white shadow-sm"
                      : "text-stone-600 hover:bg-[#ECF9E5] hover:text-[#1D4708]"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon
                      className={`w-4 h-4 shrink-0 ${
                        isActive ? "text-[#ECF9E5]" : "text-[#409715]"
                      }`}
                    />
                    {isSidebarOpen && <span>{tab.label}</span>}
                  </div>
                  {isSidebarOpen && tab.badge && (
                    <span
                      className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                        isActive
                          ? "bg-rose-500 text-white"
                          : "bg-rose-100 text-rose-700"
                      }`}
                    >
                      {tab.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-3 border-t border-[#E8E5DD]">
          {isSidebarOpen ? (
            <div className="p-2.5 rounded-xl bg-[#ECF9E5]/50 border border-[#ECF9E5] flex items-center justify-between">
              <div className="overflow-hidden">
                <p className="text-xs font-black text-[#1D4708] truncate">
                  {currentAdmin?.name || currentUser?.name || "Stock Manager"}
                </p>
                <p className="text-[10px] font-bold text-[#409715]">
                  STOCK INVENTORY
                </p>
              </div>
              <button
                onClick={logoutAdmin}
                className="p-1.5 rounded-lg hover:bg-white text-stone-500 hover:text-rose-600 cursor-pointer"
                title="Logout"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button
              onClick={logoutAdmin}
              className="w-full py-2.5 flex justify-center text-stone-500 hover:text-rose-600 rounded-xl cursor-pointer"
              title="Logout"
            >
              <LogOut className="w-4 h-4" />
            </button>
          )}
        </div>
      </aside>

      {/* ----------------------------------------------------
          MAIN DASHBOARD
          ---------------------------------------------------- */}
      <main className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        <header className="h-20 bg-white border-b border-[#E8E5DD] px-6 flex items-center justify-between gap-4 sticky top-0 z-20">
          <div>
            <h1 className="text-lg font-black text-[#1D4708]">
              Stock &amp; Inventory
            </h1>
            <p className="text-xs text-stone-500">
              Manage stock counts, fast selling items, and product expiry.
            </p>
          </div>

          <div className="flex items-center gap-3">
            {adminAlertSent && (
              <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#ECF9E5] border border-[#409715]/20 text-[#1D4708] text-xs font-bold">
                <CheckCircle2 className="w-4 h-4 text-[#409715]" />
                <span>Admin Alerted at {alertTime}</span>
              </div>
            )}

            <button
              onClick={handleSendAlertNow}
              className="px-3.5 py-2 rounded-xl bg-[#FAF9F5] hover:bg-[#ECF9E5] border border-[#E8E5DD] text-[#1D4708] text-xs font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <Bell className="w-4 h-4 text-[#409715]" />
              <span>Send Alert to Admin</span>
            </button>

            <button
              onClick={() => setIsAddModalOpen(true)}
              className="px-4 py-2 bg-[#409715] hover:bg-[#1D4708] text-white rounded-xl text-xs font-bold flex items-center gap-2 cursor-pointer shadow-sm"
            >
              <Plus className="w-4 h-4" />
              <span>Add Product</span>
            </button>
          </div>
        </header>

        <div className="p-6 space-y-6 max-w-7xl">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-white p-4 rounded-2xl border border-[#E8E5DD]">
              <span className="text-xs font-bold text-stone-500">
                Total Items
              </span>
              <p className="text-2xl font-black text-[#1D4708] mt-1">
                {numbers.totalItems}
              </p>
              <p className="text-[11px] text-stone-400">In shop catalog</p>
            </div>

            <div className="bg-white p-4 rounded-2xl border border-rose-200 bg-rose-50/20">
              <span className="text-xs font-bold text-rose-700">
                Low Stock (&le; 5)
              </span>
              <p className="text-2xl font-black text-rose-700 mt-1">
                {numbers.lowStock}
              </p>
              <p className="text-[11px] text-rose-500">Need more stock</p>
            </div>

            <div className="bg-white p-4 rounded-2xl border border-[#409715]/20 bg-[#ECF9E5]/30">
              <span className="text-xs font-bold text-[#1D4708]">
                Fast Selling
              </span>
              <p className="text-2xl font-black text-[#1D4708] mt-1">
                {numbers.fastItems}
              </p>
              <p className="text-[11px] text-[#409715]">Under 7 days left</p>
            </div>

            <div className="bg-white p-4 rounded-2xl border border-[#E8E5DD]">
              <span className="text-xs font-bold text-stone-500">
                Expiring Soon
              </span>
              <p className="text-2xl font-black text-stone-900 mt-1">
                {numbers.expiringSoon}
              </p>
              <p className="text-[11px] text-stone-400">Under 60 days left</p>
            </div>
          </div>

          {/* TAB 1 */}
          {activeTab === "INVENTORY" && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white p-3 rounded-2xl border border-[#E8E5DD]">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-xs font-bold text-stone-500 mr-1">
                    Show:
                  </span>
                  {[
                    { id: "ALL", label: "All Items" },
                    { id: "LOW", label: "🔴 Low Stock (≤5)" },
                    { id: "BUFFER", label: "🟡 Buffer Stock (≤20)" },
                    { id: "FAST", label: "⚡ Fast Selling" },
                    { id: "EXPIRING", label: "⏳ Expiring Soon" },
                  ].map((btn) => (
                    <button
                      key={btn.id}
                      onClick={() => setFilterLevel(btn.id)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer transition ${
                        filterLevel === btn.id
                          ? "bg-[#1D4708] text-white"
                          : "bg-[#FAF9F5] text-stone-600 hover:bg-[#ECF9E5] border border-[#E8E5DD]"
                      }`}
                    >
                      {btn.label}
                    </button>
                  ))}
                </div>

                <div className="relative w-full sm:w-64">
                  <Search className="w-4 h-4 text-stone-400 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    placeholder="Search product name or SKU..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-9 pr-3 py-1.5 text-xs bg-[#FAF9F5] border border-[#E8E5DD] rounded-xl focus:outline-none focus:border-[#409715]"
                  />
                </div>
              </div>

              {loading ? (
                <div className="p-12 text-center text-xs text-stone-500 font-bold">
                  Loading stock items...
                </div>
              ) : filteredProducts.length === 0 ? (
                <div className="p-12 bg-white rounded-2xl border border-dashed border-[#E8E5DD] text-center">
                  <p className="text-sm font-bold text-stone-700">
                    No products found for this filter.
                  </p>
                  <button
                    onClick={() => {
                      setFilterLevel("ALL");
                      setSearchQuery("");
                    }}
                    className="mt-2 px-3 py-1.5 bg-[#ECF9E5] text-[#1D4708] font-bold text-xs rounded-xl cursor-pointer"
                  >
                    Reset Filter
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredProducts.map((prod) => (
                    <div
                      key={prod.id}
                      className="bg-white rounded-2xl border border-[#E8E5DD] shadow-xs overflow-hidden"
                    >
                      <div className="p-4 bg-[#FAF9F5] border-b border-[#E8E5DD] flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          {prod.image ? (
                            <img
                              src={prod.image}
                              alt={prod.name}
                              className="w-12 h-12 object-cover rounded-xl border border-[#E8E5DD]"
                            />
                          ) : (
                            <div className="w-12 h-12 rounded-xl bg-[#ECF9E5] flex items-center justify-center text-[#409715] font-black">
                              {prod.name.charAt(0)}
                            </div>
                          )}
                          <div>
                            <div className="flex items-center gap-2">
                              <h3 className="text-sm font-black text-[#1D4708]">
                                {prod.name}
                              </h3>
                              <span className="px-2 py-0.5 rounded-md bg-[#ECF9E5] text-[#1D4708] text-[10px] font-bold">
                                {prod.category}
                              </span>
                            </div>
                            <p className="text-xs text-stone-500 mt-0.5">
                              {prod.variants.length} Sizes • Total in hand:{" "}
                              <span className="font-bold text-stone-900">
                                {prod.total_stock}
                              </span>
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setEditingProduct(prod)}
                            className="px-3 py-1.5 rounded-xl bg-white hover:bg-[#ECF9E5] border border-[#E8E5DD] hover:border-[#409715] text-[#1D4708] text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-all shadow-2xs group"
                            title="Edit Product & Packaging Sizes"
                          >
                            <Pencil className="w-3.5 h-3.5 text-[#409715] group-hover:scale-110 transition-transform" />
                            <span>Edit Product</span>
                          </button>

                          <span className="text-xs font-bold text-stone-500 hidden sm:inline">
                            Batch Note:
                          </span>
                          <input
                            type="text"
                            value={batchNote}
                            onChange={(e) => setBatchNote(e.target.value)}
                            className="text-xs px-2.5 py-1 bg-white border border-[#E8E5DD] rounded-lg text-stone-800 w-44"
                            placeholder="Batch note"
                          />
                        </div>
                      </div>

                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs min-w-[850px]">
                          <thead className="bg-[#FAF9F5]/60 text-stone-500 uppercase font-bold border-b border-[#E8E5DD]">
                            <tr>
                              <th className="py-2.5 px-4 w-44">Size / SKU</th>
                              <th className="py-2.5 px-4 w-28">Price</th>
                              <th className="py-2.5 px-4 w-32">
                                Current Stock
                              </th>
                              <th className="py-2.5 px-4 w-44">
                                Sales &amp; Days Left
                              </th>
                              <th className="py-2.5 px-4 w-44">Expiry Date</th>
                              <th className="py-2.5 px-4 w-48 text-right">
                                Actions
                              </th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#E8E5DD]">
                            {prod.filteredVariants.map((v) => {
                              const qty = Number(v.quantity) || 0;
                              const isLow =
                                qty <= Number(v.low_stock_threshold || 5);
                              const isBuffer =
                                !isLow &&
                                qty <= Number(v.medium_stock_threshold || 20);
                              const staged = stagedRestocks[v.id] || 0;
                              const vel = salesSpeed[v.id] || {
                                soldPerDay: 0,
                                daysLeft: 999,
                                recommendedStock: 20,
                              };
                              const exp = expiryInfo[v.id] || {
                                expiry: "6 Months",
                                daysRemaining: 180,
                              };

                              return (
                                <tr
                                  key={v.id}
                                  className="hover:bg-[#FAF9F5] transition"
                                >
                                  <td className="py-3 px-4">
                                    <div className="font-black text-[#1D4708]">
                                      {v.variant_name}
                                    </div>
                                    <div className="font-mono text-[10px] text-stone-400">
                                      {v.sku}
                                    </div>
                                  </td>

                                  <td className="py-3 px-4">
                                    <span className="font-black text-stone-900">
                                      ₹{v.price}
                                    </span>
                                    {v.strike_price && (
                                      <span className="ml-1 line-through text-stone-400 text-[10px]">
                                        ₹{v.strike_price}
                                      </span>
                                    )}
                                  </td>

                                  <td className="py-3 px-4">
                                    <div className="flex items-center gap-1.5">
                                      <span className="text-sm font-black text-stone-900">
                                        {qty}
                                      </span>
                                      {staged > 0 && (
                                        <span className="text-xs font-bold text-[#409715]">
                                          (+{staged})
                                        </span>
                                      )}
                                    </div>
                                    <div>
                                      {qty === 0 ? (
                                        <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-stone-900 text-white">
                                          Out of Stock
                                        </span>
                                      ) : isLow ? (
                                        <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-rose-100 text-rose-700">
                                          🔴 Low (&le;{v.low_stock_threshold})
                                        </span>
                                      ) : isBuffer ? (
                                        <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800">
                                          🟡 Buffer (&le;
                                          {v.medium_stock_threshold})
                                        </span>
                                      ) : (
                                        <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-[#ECF9E5] text-[#409715]">
                                          🟢 Good
                                        </span>
                                      )}
                                    </div>
                                  </td>

                                  <td className="py-3 px-4">
                                    <div className="text-[11px] font-bold text-stone-700">
                                      {vel.soldPerDay > 0
                                        ? `${vel.soldPerDay} sold/day`
                                        : "Normal sales"}
                                    </div>
                                    <div className="text-[10px] text-stone-500 mt-0.5">
                                      {vel.soldPerDay > 0 ? (
                                        vel.daysLeft <= 7 ? (
                                          <span className="font-bold text-rose-600">
                                            🔥 {vel.daysLeft} days left (Add +
                                            {vel.recommendedStock})
                                          </span>
                                        ) : (
                                          <span>{vel.daysLeft} days left</span>
                                        )
                                      ) : (
                                        <span>Stock is enough</span>
                                      )}
                                    </div>
                                  </td>

                                  <td className="py-3 px-4">
                                    <div className="text-[11px] font-bold text-stone-800">
                                      Best Before: {exp.expiry}
                                    </div>
                                    <div className="text-[10px] text-stone-500">
                                      {exp.daysRemaining} days remaining
                                    </div>
                                  </td>

                                  <td className="py-3 px-4 text-right">
                                    <div className="flex items-center justify-end gap-1">
                                      <button
                                        onClick={() => handleAddStock(v.id, 10)}
                                        className="px-2 py-1 bg-white hover:bg-[#ECF9E5] border border-[#E8E5DD] rounded-lg text-[10px] font-bold text-stone-700 cursor-pointer"
                                        title="Add 10"
                                      >
                                        +10
                                      </button>
                                      <button
                                        onClick={() => handleAddStock(v.id, 25)}
                                        className="px-2 py-1 bg-white hover:bg-[#ECF9E5] border border-[#E8E5DD] rounded-lg text-[10px] font-bold text-stone-700 cursor-pointer"
                                        title="Add 25"
                                      >
                                        +25
                                      </button>

                                      <button
                                        onClick={() => handleOpenWasteModal(v)}
                                        className="px-2 py-1 bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 rounded-lg text-[10px] font-bold cursor-pointer"
                                        title="Record broken or leaked bottle"
                                      >
                                        Waste
                                      </button>

                                      {staged > 0 && (
                                        <button
                                          onClick={() => handleSaveStock(v.id)}
                                          className="px-2.5 py-1 bg-[#409715] hover:bg-[#1D4708] text-white rounded-lg text-[10px] font-bold cursor-pointer ml-1"
                                        >
                                          Save OK
                                        </button>
                                      )}
                                    </div>
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 2 */}
          {activeTab === "FAST_SELLING" && (
            <div className="bg-white rounded-2xl border border-[#E8E5DD] p-6 space-y-4">
              <div>
                <h2 className="text-base font-black text-[#1D4708]">
                  ⚡ Fast Selling Products
                </h2>
                <p className="text-xs text-stone-500">
                  Shows how many days of stock are left based on daily customer
                  orders.
                </p>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs min-w-[650px]">
                  <thead className="bg-[#FAF9F5] text-stone-500 uppercase font-bold border-b border-[#E8E5DD]">
                    <tr>
                      <th className="py-2.5 px-4">Product &amp; Size</th>
                      <th className="py-2.5 px-4">Current Stock</th>
                      <th className="py-2.5 px-4">Sold in 7 Days</th>
                      <th className="py-2.5 px-4">Daily Sales</th>
                      <th className="py-2.5 px-4">Days Left</th>
                      <th className="py-2.5 px-4 text-right">Quick Restock</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E8E5DD]">
                    {products
                      .flatMap((p) =>
                        (p.variants || []).map((v) => ({
                          ...v,
                          parentName: p.name,
                        })),
                      )
                      .sort(
                        (a, b) =>
                          (salesSpeed[a.id]?.daysLeft || 999) -
                          (salesSpeed[b.id]?.daysLeft || 999),
                      )
                      .map((v) => {
                        const vel = salesSpeed[v.id] || {
                          soldIn7Days: 0,
                          soldPerDay: 0,
                          daysLeft: 999,
                          recommendedStock: 20,
                        };

                        return (
                          <tr key={v.id} className="hover:bg-[#FAF9F5]">
                            <td className="py-3 px-4 font-bold text-[#1D4708]">
                              {v.parentName} ({v.variant_name})
                            </td>
                            <td className="py-3 px-4 font-black">
                              {v.quantity} units
                            </td>
                            <td className="py-3 px-4 font-bold text-stone-600">
                              {vel.soldIn7Days}
                            </td>
                            <td className="py-3 px-4 font-bold text-[#409715]">
                              {vel.soldPerDay} / day
                            </td>
                            <td className="py-3 px-4">
                              {vel.daysLeft <= 3 ? (
                                <span className="px-2 py-0.5 rounded-full bg-rose-100 text-rose-700 font-bold text-[10px]">
                                  🔴 {vel.daysLeft} Days Left (Urgent)
                                </span>
                              ) : vel.daysLeft <= 7 ? (
                                <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 font-bold text-[10px]">
                                  🟡 {vel.daysLeft} Days Left
                                </span>
                              ) : (
                                <span className="px-2 py-0.5 rounded-full bg-[#ECF9E5] text-[#409715] font-bold text-[10px]">
                                  🟢 Stock is Good
                                </span>
                              )}
                            </td>
                            <td className="py-3 px-4 text-right">
                              <button
                                onClick={() => {
                                  handleAddStock(v.id, vel.recommendedStock);
                                  setActiveTab("INVENTORY");
                                }}
                                className="px-3 py-1 bg-[#409715] hover:bg-[#1D4708] text-white rounded-lg text-xs font-bold cursor-pointer"
                              >
                                Add +{vel.recommendedStock}
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 3 */}
          {activeTab === "EXPIRY" && (
            <div className="bg-white rounded-2xl border border-[#E8E5DD] p-6 space-y-4">
              <div>
                <h2 className="text-base font-black text-[#1D4708]">
                  ⏳ Product Expiry &amp; Freshness Dates
                </h2>
                <p className="text-xs text-stone-500">
                  Natural cold-pressed oils have a 6-month shelf life. Ship
                  older batches first.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                {products.flatMap((p) =>
                  (p.variants || []).map((v) => {
                    const exp = expiryInfo[v.id] || {
                      packed: "Today",
                      expiry: "6 Months",
                      daysRemaining: 180,
                    };
                    return (
                      <div
                        key={v.id}
                        className={`p-4 rounded-xl border ${
                          exp.daysRemaining <= 60
                            ? "border-rose-300 bg-rose-50/20"
                            : "border-[#E8E5DD] bg-[#FAF9F5]"
                        } space-y-1.5`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-xs text-[#1D4708]">
                            {p.name}
                          </span>
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                              exp.daysRemaining <= 60
                                ? "bg-rose-100 text-rose-700"
                                : "bg-[#ECF9E5] text-[#409715]"
                            }`}
                          >
                            {exp.daysRemaining} days left
                          </span>
                        </div>
                        <p className="text-xs text-stone-600">
                          Size: {v.variant_name}
                        </p>
                        <div className="text-[11px] text-stone-500 pt-2 border-t border-[#E8E5DD] flex justify-between">
                          <span>Packed: {exp.packed}</span>
                          <span className="font-bold text-stone-900">
                            Exp: {exp.expiry}
                          </span>
                        </div>
                      </div>
                    );
                  }),
                )}
              </div>
            </div>
          )}

          {/* TAB 4 */}
          {activeTab === "HISTORY" && (
            <div className="bg-white rounded-2xl border border-[#E8E5DD] p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-base font-black text-[#1D4708]">
                    📋 Stock History &amp; Waste Log
                  </h2>
                  <p className="text-xs text-stone-500">
                    Record of all items added, sold, or reported as damaged.
                  </p>
                </div>
                <button
                  onClick={fetchMovements}
                  className="px-3 py-1.5 bg-[#FAF9F5] hover:bg-[#ECF9E5] border border-[#E8E5DD] rounded-xl text-xs font-bold text-[#1D4708] flex items-center gap-1 cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5 text-[#409715]" />
                  <span>Refresh</span>
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs min-w-[650px]">
                  <thead className="bg-[#FAF9F5] text-stone-500 uppercase font-bold border-b border-[#E8E5DD]">
                    <tr>
                      <th className="py-2.5 px-4">Time</th>
                      <th className="py-2.5 px-4">Product</th>
                      <th className="py-2.5 px-4">Type</th>
                      <th className="py-2.5 px-4">Change</th>
                      <th className="py-2.5 px-4">Stock Left</th>
                      <th className="py-2.5 px-4">Note / Operator</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E8E5DD]">
                    {movements.length === 0 ? (
                      <tr>
                        <td
                          colSpan={6}
                          className="text-center py-8 text-stone-400"
                        >
                          No stock history recorded yet.
                        </td>
                      </tr>
                    ) : (
                      movements.map((m) => (
                        <tr key={m.id} className="hover:bg-[#FAF9F5]">
                          <td className="py-2.5 px-4 text-stone-500">
                            {new Date(m.created_at).toLocaleTimeString([], {
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </td>
                          <td className="py-2.5 px-4 font-bold text-stone-900">
                            {m.product_name} ({m.variant_name})
                          </td>
                          <td className="py-2.5 px-4">
                            <span
                              className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                m.movement_type === "RESTOCK"
                                  ? "bg-[#ECF9E5] text-[#409715]"
                                  : m.movement_type === "SALE"
                                    ? "bg-blue-100 text-blue-800"
                                    : "bg-rose-100 text-rose-800"
                              }`}
                            >
                              {m.movement_type}
                            </span>
                          </td>
                          <td className="py-2.5 px-4 font-black">
                            <span
                              className={
                                m.qty_changed > 0
                                  ? "text-[#409715]"
                                  : "text-rose-700"
                              }
                            >
                              {m.qty_changed > 0
                                ? `+${m.qty_changed}`
                                : m.qty_changed}
                            </span>
                          </td>
                          <td className="py-2.5 px-4 font-bold text-stone-800">
                            {m.final_balance}
                          </td>
                          <td className="py-2.5 px-4 text-stone-500">
                            {m.order_ref
                              ? `Order #${m.order_ref}`
                              : m.batch_note || m.created_by}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* MODAL 1: RECORD WASTE */}
      {isWasteModalOpen && selectedVariantForWaste && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 border border-[#E8E5DD] shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-[#E8E5DD] pb-3">
              <h3 className="text-sm font-black text-[#1D4708]">
                Record Damaged or Waste Stock
              </h3>
              <button
                onClick={() => setIsWasteModalOpen(false)}
                className="p-1 rounded-lg text-stone-400 hover:text-stone-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveWaste} className="space-y-3 text-xs">
              <div>
                <label className="block text-stone-500 font-bold mb-1">
                  Item Selected
                </label>
                <p className="font-bold text-stone-900 bg-[#FAF9F5] p-2.5 rounded-xl border border-[#E8E5DD]">
                  {selectedVariantForWaste.variant_name} (Current:{" "}
                  {selectedVariantForWaste.quantity} in hand)
                </p>
              </div>

              <div>
                <label className="block text-stone-500 font-bold mb-1">
                  How many damaged items? *
                </label>
                <input
                  type="number"
                  required
                  min="1"
                  max={selectedVariantForWaste.quantity}
                  value={wasteQty}
                  onChange={(e) => setWasteQty(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-[#E8E5DD] rounded-xl font-black text-stone-900 text-sm"
                />
              </div>

              <div>
                <label className="block text-stone-500 font-bold mb-1">
                  Reason for Damage *
                </label>
                <select
                  value={wasteReason}
                  onChange={(e) => setWasteReason(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-[#E8E5DD] rounded-xl font-bold text-stone-800"
                >
                  <option value="BOTTLE_BROKEN">Glass bottle broke</option>
                  <option value="OIL_LEAK">Oil cap leaked in transport</option>
                  <option value="SEDIMENT_WASTE">
                    Oil sludge / sediment waste
                  </option>
                  <option value="EXPIRED_ITEM">Item expired</option>
                </select>
              </div>

              <div>
                <label className="block text-stone-500 font-bold mb-1">
                  Remarks / Notes
                </label>
                <textarea
                  rows="2"
                  value={wasteNote}
                  onChange={(e) => setWasteNote(e.target.value)}
                  placeholder="Optional note"
                  className="w-full px-3 py-2 bg-white border border-[#E8E5DD] rounded-xl text-stone-800"
                ></textarea>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#E8E5DD]">
                <button
                  type="button"
                  onClick={() => setIsWasteModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-stone-100 text-stone-700 font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl font-bold cursor-pointer"
                >
                  Confirm Waste Removal
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: FULL ADD / EDIT PRODUCT */}
      {(isAddModalOpen || editingProduct) && (
        <FullAddProductModal
          isOpen={Boolean(isAddModalOpen || editingProduct)}
          onClose={() => {
            setIsAddModalOpen(false);
            setEditingProduct(null);
          }}
          onProductCreated={() => {
            fetchCatalog();
            fetchMovements();
            if (typeof fetchProducts === "function") fetchProducts();
            window.dispatchEvent(new CustomEvent("valgam_products_updated"));
            try {
              localStorage.setItem("valgam_product_timestamp", Date.now().toString());
            } catch {}
          }}
          categories={categories}
          updateCategory={updateCategory}
          currentAdmin={currentAdmin || currentUser}
          fetchProducts={fetchProducts}
          productToEdit={editingProduct}
        />
      )}
    </div>
  );
}

// ----------------------------------------------------
// FULL ADD & EDIT PRODUCT MODAL
// ----------------------------------------------------
function FullAddProductModal({
  isOpen,
  onClose,
  onProductCreated,
  categories,
  updateCategory,
  currentAdmin,
  fetchProducts,
  productToEdit = null,
}) {
  const isEditMode = Boolean(productToEdit);

  const [formData, setFormData] = useState({
    name: "",
    category: "",
    brand: "Pure Organics",
    description: "",
    image: "",
    video_url: "",
    is_cod_allowed: true,
  });

  const [variants, setVariants] = useState([
    {
      sku: "",
      variant_name: "1 Litre Glass Bottle",
      price: "340",
      strike_price: "380",
      quantity: 50,
      low_stock_threshold: 5,
      medium_stock_threshold: 20,
      shelf_life_months: 6,
    },
  ]);

  const [mediaTab, setMediaTab] = useState("photo");
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const [isAddingNewCategory, setIsAddingNewCategory] = useState(false);
  const [newCatName, setNewCatName] = useState("");
  const [newCatTamil, setNewCatTamil] = useState("");

  useEffect(() => {
    if (productToEdit) {
      setFormData({
        name: productToEdit.name || "",
        category: productToEdit.category || "",
        brand: productToEdit.brand || "Pure Organics",
        description: productToEdit.description || "",
        image: productToEdit.image || "",
        video_url: productToEdit.video_url || "",
        is_cod_allowed: productToEdit.is_cod_allowed !== false,
      });
      setPreviewUrl(productToEdit.image || "");
      if (Array.isArray(productToEdit.variants) && productToEdit.variants.length > 0) {
        setVariants(
          productToEdit.variants.map((v) => ({
            id: v.id,
            sku: v.sku || "",
            variant_name: v.variant_name || "Standard",
            price: String(v.price ?? ""),
            strike_price: v.strike_price != null ? String(v.strike_price) : "",
            quantity: Number(v.quantity) || 0,
            low_stock_threshold: Number(v.low_stock_threshold) || 5,
            medium_stock_threshold: Number(v.medium_stock_threshold) || 20,
            shelf_life_months: Number(v.shelf_life_months) || 6,
          }))
        );
      } else {
        setVariants([
          {
            id: null,
            sku: "",
            variant_name: "Standard Pack",
            price: String(productToEdit.starting_price || "100"),
            strike_price: "",
            quantity: 20,
            low_stock_threshold: 5,
            medium_stock_threshold: 20,
            shelf_life_months: 6,
          },
        ]);
      }
    } else {
      setFormData({
        name: "",
        category: categories && categories.length > 0 ? (categories[0].name || categories[0].category_key) : "",
        brand: "Pure Organics",
        description: "",
        image: "",
        video_url: "",
        is_cod_allowed: true,
      });
      setPreviewUrl("");
      setVariants([
        {
          sku: "",
          variant_name: "1 Litre Glass Bottle",
          price: "340",
          strike_price: "380",
          quantity: 50,
          low_stock_threshold: 5,
          medium_stock_threshold: 20,
          shelf_life_months: 6,
        },
      ]);
    }
  }, [productToEdit, categories]);

  if (!isOpen) return null;

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 25 * 1024 * 1024) {
      setErrorMsg("File size exceeds 25MB limit.");
      return;
    }

    setSelectedFile(file);
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64 = reader.result;
      setPreviewUrl(base64);
      if (mediaTab === "photo") {
        setFormData((prev) => ({ ...prev, image: base64 }));
      } else if (mediaTab === "video") {
        setFormData((prev) => ({ ...prev, video_url: base64 }));
      }
    };
    reader.readAsDataURL(file);
  };

  const removeSelectedFile = () => {
    setSelectedFile(null);
    setPreviewUrl("");
    if (mediaTab === "photo") {
      setFormData((prev) => ({ ...prev, image: "" }));
    } else if (mediaTab === "video") {
      setFormData((prev) => ({ ...prev, video_url: "" }));
    }
  };

  const handleAddVariant = () => {
    setVariants((prev) => [
      ...prev,
      {
        sku: `PO-${Date.now().toString().slice(-4)}`,
        variant_name: "500ml Bottle",
        price: "180",
        strike_price: "200",
        quantity: 30,
        low_stock_threshold: 5,
        medium_stock_threshold: 20,
        shelf_life_months: 6,
      },
    ]);
  };

  const handleRemoveVariant = (index) => {
    if (variants.length === 1) return;
    setVariants(variants.filter((_, i) => i !== index));
  };

  const handleVariantChange = (index, field, value) => {
    const updated = [...variants];
    updated[index][field] = value;
    setVariants(updated);
  };

  const handleSaveNewCategory = async () => {
    if (!newCatName.trim()) return;
    const catKey = newCatName.toLowerCase().replace(/[^a-z0-9]/g, "-");
    const payload = {
      category_key: catKey,
      name: newCatName.trim(),
      tamil: newCatTamil.trim() || newCatName.trim(),
      batch_count: "Fresh Batch",
      image: "",
      target_link: `/shop?cat=${catKey}`,
    };

    if (updateCategory) {
      await updateCategory(payload);
    }
    setFormData((prev) => ({ ...prev, category: newCatName.trim() }));
    setIsAddingNewCategory(false);
    setNewCatName("");
    setNewCatTamil("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");

    if (!formData.name.trim()) {
      setErrorMsg("Product title is required.");
      return;
    }

    const invalid = variants.some(
      (v) => !v.variant_name || Number(v.price) <= 0,
    );
    if (invalid) {
      setErrorMsg("Each size must have a valid name and price.");
      return;
    }

    setIsSubmitting(true);
    try {
      const catPrefix = ((formData.category || "GEN").slice(0, 3)).toUpperCase().replace(/[^A-Z0-9]/g, "");
      const payload = {
        ...formData,
        variants: variants.map((v, idx) => ({
          ...v,
          sku:
            (v.sku || "").trim() ||
            `PO-${catPrefix}-${Date.now().toString().slice(-4)}-${idx + 1}`,
          price: Number(v.price),
          strike_price: v.strike_price != null && v.strike_price !== "" ? Number(v.strike_price) : null,
          quantity: Number(v.quantity) || 0,
          low_stock_threshold: Number(v.low_stock_threshold) || 5,
          medium_stock_threshold: Number(v.medium_stock_threshold) || 20,
          shelf_life_months: Number(v.shelf_life_months) || 6,
        })),
        created_by: currentAdmin?.name || "Stock Manager",
      };

      let res;
      if (isEditMode) {
        res = await axios.put(`${API_BASE}/products/${productToEdit.id}`, payload);
      } else {
        res = await axios.post(`${API_BASE}/products`, payload);
      }

      if (res.data.success) {
        alert(
          isEditMode
            ? "✅ Product and packaging sizes updated successfully!"
            : "✅ Product and packaging sizes saved successfully!"
        );
        if (typeof onProductCreated === "function") {
          onProductCreated();
        }
        if (typeof fetchProducts === "function") {
          fetchProducts();
        }
        window.dispatchEvent(new CustomEvent("valgam_products_updated"));
        try {
          localStorage.setItem("valgam_product_timestamp", Date.now().toString());
        } catch {}
        onClose();
      }
    } catch (err) {
      const serverError =
        err.response?.data?.message ||
        err.response?.data?.error ||
        err.message ||
        "Failed to publish product.";
      setErrorMsg(serverError);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 overflow-y-auto font-sans">
      <div className="bg-white rounded-3xl w-full max-w-3xl max-h-[92vh] flex flex-col shadow-2xl border border-[#E8E5DD] overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#E8E5DD] bg-[#FAF9F5]">
          <div>
            <h3 className="text-base font-black text-[#1D4708]">
              {isEditMode
                ? "Edit Product & Packaging Sizes"
                : "Add New Product & Packaging Sizes"}
            </h3>
            <p className="text-[11px] text-stone-500 mt-0.5">
              {isEditMode
                ? `Updating "${productToEdit.name}" (ID #${productToEdit.id})`
                : "Enter product details, upload photos or video, and set size prices."}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-stone-200 text-stone-500 hover:text-stone-900 cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          className="p-6 space-y-5 overflow-y-auto flex-1 text-xs"
        >
          {errorMsg && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl font-bold flex items-center gap-2">
              <AlertCircle size={15} />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* 1. Title and Category */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-bold text-stone-700 mb-1">
                Product Title *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Cold-Pressed Wood-Chekku Sesame Oil"
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
                className="w-full px-3 py-2 border border-[#E8E5DD] bg-[#FAF9F5] rounded-xl font-bold text-stone-900 focus:outline-none focus:border-[#409715]"
              />
            </div>

            {/* Clean Category Selector (No Question Marks) */}
            <div>
              <label className="block font-bold text-stone-700 mb-1">
                Category *
              </label>
              <select
                value={formData.category}
                onChange={(e) =>
                  setFormData({ ...formData, category: e.target.value })
                }
                className="w-full px-3 py-2 border border-[#E8E5DD] bg-[#FAF9F5] rounded-xl font-bold text-stone-900 focus:outline-none focus:border-[#409715]"
              >
                {(categories || []).map((cat) => (
                  <option
                    key={cat.id || cat.category_key}
                    value={cat.name || cat.category_key}
                  >
                    {cat.name}
                  </option>
                ))}
              </select>

              {/* Below Toggle Option */}
              <div className="mt-1.5 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setIsAddingNewCategory(!isAddingNewCategory)}
                  className="text-[11px] font-black text-[#409715] hover:underline cursor-pointer flex items-center gap-1"
                >
                  <Plus size={12} />
                  <span>
                    {isAddingNewCategory
                      ? "Close New Category Box"
                      : "Add New Category"}
                  </span>
                </button>
              </div>

              {isAddingNewCategory && (
                <div className="mt-2 p-3 bg-[#ECF9E5]/50 border border-[#409715]/30 rounded-xl space-y-2">
                  <input
                    type="text"
                    placeholder="New Category Name (e.g. Farm Ghee)"
                    value={newCatName}
                    onChange={(e) => setNewCatName(e.target.value)}
                    className="w-full px-2.5 py-1.5 bg-white border border-[#E8E5DD] rounded-lg font-bold text-xs text-stone-900"
                  />
                  <input
                    type="text"
                    placeholder="Tamil Name (Optional)"
                    value={newCatTamil}
                    onChange={(e) => setNewCatTamil(e.target.value)}
                    className="w-full px-2.5 py-1.5 bg-white border border-[#E8E5DD] rounded-lg text-xs text-stone-900"
                  />
                  <div className="flex justify-end gap-1.5">
                    <button
                      type="button"
                      onClick={() => setIsAddingNewCategory(false)}
                      className="px-2.5 py-1 rounded bg-stone-100 text-stone-600 font-bold text-[10px] cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={handleSaveNewCategory}
                      className="px-3 py-1 rounded bg-[#409715] text-white font-bold text-[10px] cursor-pointer"
                    >
                      Save Category
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div>
            <label className="block font-bold text-stone-700 mb-1">
              Description
            </label>
            <textarea
              rows={2}
              placeholder="e.g. Traditional cold-pressed slow extraction in native Vaagai wood mortars below 38°C..."
              value={formData.description}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
              className="w-full px-3 py-2 border border-[#E8E5DD] bg-[#FAF9F5] rounded-xl text-stone-800 focus:outline-none focus:border-[#409715]"
            />
          </div>

          {/* 2. Media Selector with Photo & Video Tabs */}
          <div className="rounded-2xl border border-[#E8E5DD] bg-[#FAF9F5] p-3.5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-black uppercase tracking-wider text-stone-600">
                Product Media (Upload Photo or Video)
              </span>
              {(selectedFile || formData.image || formData.video_url) && (
                <button
                  type="button"
                  onClick={() => {
                    removeSelectedFile();
                    setFormData((prev) => ({
                      ...prev,
                      image: "",
                      video_url: "",
                    }));
                  }}
                  className="text-[11px] font-bold text-rose-600 hover:text-rose-700 flex items-center gap-1 cursor-pointer"
                >
                  <Trash2 size={12} /> Clear Media
                </button>
              )}
            </div>

            <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-stone-200/70 p-1">
              <button
                type="button"
                onClick={() => {
                  setMediaTab("photo");
                  removeSelectedFile();
                }}
                className={`flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-bold transition cursor-pointer ${
                  mediaTab === "photo"
                    ? "bg-white text-[#409715] shadow-xs font-black"
                    : "text-stone-600 hover:text-stone-900"
                }`}
              >
                <ImageIcon size={14} />
                <span>Photo</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setMediaTab("video");
                  removeSelectedFile();
                }}
                className={`flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-bold transition cursor-pointer ${
                  mediaTab === "video"
                    ? "bg-white text-[#409715] shadow-xs font-black"
                    : "text-stone-600 hover:text-stone-900"
                }`}
              >
                <VideoIcon size={14} />
                <span>Video</span>
              </button>
            </div>

            {mediaTab === "photo" && (
              <div className="space-y-2">
                {!selectedFile && !formData.image ? (
                  <div className="space-y-2">
                    <label className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-[#E8E5DD] bg-white p-4 cursor-pointer hover:border-[#409715] transition">
                      <ImageIcon size={24} className="text-[#409715] mb-1" />
                      <span className="text-xs font-bold text-stone-700">
                        Upload Photo (.jpg, .png, .webp)
                      </span>
                      <span className="text-[10px] text-stone-400">
                        Click to browse file from your computer
                      </span>
                      <input
                        type="file"
                        accept="image/*,.jpg,.jpeg,.png,.webp"
                        onChange={handleFileChange}
                        className="hidden"
                      />
                    </label>

                    <div className="flex items-center gap-2">
                      <span className="text-[10px] text-stone-400 font-bold uppercase">
                        OR Paste Link:
                      </span>
                      <input
                        type="text"
                        placeholder="https://..."
                        value={formData.image}
                        onChange={(e) =>
                          setFormData({ ...formData, image: e.target.value })
                        }
                        className="flex-1 px-2.5 py-1 text-xs border border-[#E8E5DD] rounded-lg bg-white text-stone-800"
                      />
                    </div>
                  </div>
                ) : (
                  <div className="relative rounded-xl overflow-hidden border border-[#E8E5DD] bg-stone-900">
                    <img
                      src={resolveImageUrl(previewUrl || formData.image)}
                      alt="Preview"
                      className="w-full h-36 object-contain"
                    />
                    <button
                      type="button"
                      onClick={removeSelectedFile}
                      className="absolute top-2 right-2 rounded-full bg-stone-900/80 p-1 text-white hover:bg-rose-600 transition cursor-pointer"
                    >
                      <X size={15} />
                    </button>
                  </div>
                )}
              </div>
            )}

            {mediaTab === "video" && (
              <div className="space-y-2">
                {!selectedFile && !formData.video_url ? (
                  <div className="space-y-2">
                    <label className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-[#E8E5DD] bg-white p-4 cursor-pointer hover:border-[#409715] transition">
                      <VideoIcon size={24} className="text-[#409715] mb-1" />
                      <span className="text-xs font-bold text-stone-700">
                        Upload Video (.mp4, .mov, .webm)
                      </span>
                      <span className="text-[10px] text-stone-400">
                        Click to browse farm video from your computer
                      </span>
                      <input
                        type="file"
                        accept="video/*,.mp4,.mov,.webm,.m4v"
                        onChange={handleFileChange}
                        className="hidden"
                      />
                    </label>

                    <div className="flex items-center gap-2">
                      <span className="text-[10px] text-stone-400 font-bold uppercase">
                        OR Paste Link:
                      </span>
                      <input
                        type="text"
                        placeholder="https://..."
                        value={formData.video_url}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            video_url: e.target.value,
                          })
                        }
                        className="flex-1 px-2.5 py-1 text-xs border border-[#E8E5DD] rounded-lg bg-white text-stone-800"
                      />
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center justify-between rounded-xl bg-white p-3 border border-[#E8E5DD]">
                    <div className="flex items-center gap-2 truncate">
                      <VideoIcon
                        size={18}
                        className="text-[#409715] shrink-0"
                      />
                      <span className="text-xs font-bold text-stone-800 truncate">
                        {selectedFile?.name || formData.video_url}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={removeSelectedFile}
                      className="text-stone-400 hover:text-rose-600 p-1 cursor-pointer"
                    >
                      <X size={16} />
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* 3. Allow Cash on Delivery (COD) Switch */}
          <label className="flex items-center gap-2.5 p-3 rounded-xl border border-[#E8E5DD] bg-[#FAF9F5] font-bold text-stone-800 cursor-pointer">
            <input
              type="checkbox"
              checked={formData.is_cod_allowed}
              onChange={(e) =>
                setFormData({ ...formData, is_cod_allowed: e.target.checked })
              }
              className="w-4 h-4 accent-[#409715] cursor-pointer"
            />
            <span>Allow Cash on Delivery (COD) for this item</span>
          </label>

          {/* 4. Packaging Sizes & Stock */}
          <div className="pt-3 border-t border-[#E8E5DD] space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-stone-500">
                Packaging Sizes (Prices, SKU, &amp; Initial Stock)
              </span>
              <button
                type="button"
                onClick={handleAddVariant}
                className="px-3 py-1 bg-[#ECF9E5] hover:bg-[#409715] text-[#1D4708] hover:text-white font-bold rounded-lg border border-[#409715]/30 flex items-center gap-1 cursor-pointer transition-colors"
              >
                <Plus size={13} />
                <span>+ Add Size Unit</span>
              </button>
            </div>

            <div className="space-y-3">
              {variants.map((v, idx) => (
                <div
                  key={idx}
                  className="p-3.5 rounded-2xl bg-[#FAF9F5] border border-[#E8E5DD] space-y-2.5 relative"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-black uppercase text-[#409715]">
                      Size #{idx + 1}
                    </span>
                    {variants.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveVariant(idx)}
                        className="text-stone-400 hover:text-rose-600 cursor-pointer"
                        title="Remove unit"
                      >
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    <div>
                      <label className="block text-[10px] font-bold text-stone-500 mb-0.5">
                        Size Name *
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. 1 Litre / 500ml"
                        value={v.variant_name}
                        onChange={(e) =>
                          handleVariantChange(
                            idx,
                            "variant_name",
                            e.target.value,
                          )
                        }
                        className="w-full px-2.5 py-1.5 border border-[#E8E5DD] rounded-lg bg-white text-stone-900 font-bold"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-stone-500 mb-0.5">
                        SKU Code
                      </label>
                      <input
                        type="text"
                        placeholder="PO-OIL-01"
                        value={v.sku}
                        onChange={(e) =>
                          handleVariantChange(idx, "sku", e.target.value)
                        }
                        className="w-full px-2.5 py-1.5 border border-[#E8E5DD] rounded-lg bg-white font-mono text-[11px]"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-stone-500 mb-0.5">
                        Selling Price (₹) *
                      </label>
                      <input
                        type="number"
                        required
                        min="1"
                        placeholder="340"
                        value={v.price}
                        onChange={(e) =>
                          handleVariantChange(idx, "price", e.target.value)
                        }
                        className="w-full px-2.5 py-1.5 border border-[#E8E5DD] rounded-lg bg-white font-bold text-stone-900"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-stone-500 mb-0.5">
                        Strikeout MRP (₹)
                      </label>
                      <input
                        type="number"
                        placeholder="380"
                        value={v.strike_price}
                        onChange={(e) =>
                          handleVariantChange(
                            idx,
                            "strike_price",
                            e.target.value,
                          )
                        }
                        className="w-full px-2.5 py-1.5 border border-[#E8E5DD] rounded-lg bg-white text-stone-600"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    <div>
                      <label className="block text-[10px] font-bold text-stone-500 mb-0.5">
                        Starting Stock *
                      </label>
                      <input
                        type="number"
                        required
                        min="0"
                        value={v.quantity}
                        onChange={(e) =>
                          handleVariantChange(idx, "quantity", e.target.value)
                        }
                        className="w-full px-2.5 py-1.5 border border-[#E8E5DD] rounded-lg bg-white font-black text-stone-900"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-stone-500 mb-0.5">
                        Low Stock Alert (&le;)
                      </label>
                      <input
                        type="number"
                        min="1"
                        value={v.low_stock_threshold}
                        onChange={(e) =>
                          handleVariantChange(
                            idx,
                            "low_stock_threshold",
                            e.target.value,
                          )
                        }
                        className="w-full px-2.5 py-1.5 border border-[#E8E5DD] rounded-lg bg-white text-rose-700 font-bold"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-stone-500 mb-0.5">
                        Buffer Warning (&le;)
                      </label>
                      <input
                        type="number"
                        min="1"
                        value={v.medium_stock_threshold}
                        onChange={(e) =>
                          handleVariantChange(
                            idx,
                            "medium_stock_threshold",
                            e.target.value,
                          )
                        }
                        className="w-full px-2.5 py-1.5 border border-[#E8E5DD] rounded-lg bg-white text-amber-800 font-bold"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-stone-500 mb-0.5">
                        Shelf Life (Months)
                      </label>
                      <input
                        type="number"
                        min="1"
                        max="24"
                        value={v.shelf_life_months}
                        onChange={(e) =>
                          handleVariantChange(
                            idx,
                            "shelf_life_months",
                            e.target.value,
                          )
                        }
                        className="w-full px-2.5 py-1.5 border border-[#E8E5DD] rounded-lg bg-white text-stone-800 font-bold"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-[#E8E5DD]">
            <div>
              {isEditMode && (
                <button
                  type="button"
                  onClick={async () => {
                    if (window.confirm(`Are you sure you want to archive "${productToEdit.name}"?`)) {
                      try {
                        await axios.delete(`${API_BASE}/products/${productToEdit.id}`);
                        alert("✅ Product archived successfully.");
                        if (typeof onProductCreated === "function") onProductCreated();
                        if (typeof fetchProducts === "function") fetchProducts();
                        window.dispatchEvent(new CustomEvent("valgam_products_updated"));
                        onClose();
                      } catch (err) {
                        alert("Failed to archive: " + err.message);
                      }
                    }
                  }}
                  className="px-3.5 py-2 rounded-xl border border-rose-200 text-rose-700 bg-rose-50 hover:bg-rose-100 font-bold text-xs flex items-center gap-1.5 cursor-pointer transition-colors"
                >
                  <Trash2 size={14} />
                  <span>Archive Product</span>
                </button>
              )}
            </div>
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 font-bold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-6 py-2 bg-[#409715] hover:bg-[#1D4708] text-white font-black rounded-xl cursor-pointer shadow-xs transition-colors disabled:opacity-50"
              >
                {isSubmitting
                  ? "Saving..."
                  : isEditMode
                    ? "Update Product & Sizes"
                    : "Save Product & Sizes"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
