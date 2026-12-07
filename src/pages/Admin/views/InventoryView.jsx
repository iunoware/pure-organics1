import { useState, useMemo, useEffect } from "react";
import {
  Warehouse,
  Calendar,
  AlertTriangle,
  Clock,
  Trash2,
  Plus,
  Search,
  CheckCircle2,
  XCircle,
  Settings,
  Bell,
  Pencil,
  MessageCircle,
  Save,
  RotateCcw,
  Package,
} from "lucide-react";
import { useStore } from "../../../context/storecontext";
import PermissionGuard from "../../../components/PermissionGuard";
import {
  DEFAULT_INVENTORY_ALERT_SETUP,
  INVENTORY_CONFIG_EVENT,
  loadInventoryAlertSetup,
  saveInventoryAlertSetup,
  loadInventoryBatchConfigs,
  saveInventoryBatchConfigs,
  addMonthsToDateStr,
  buildInventoryItems,
} from "../../../utils/inventoryAlerts";

const WASTE_REASONS = [
  "Bottle Leakage during Storage",
  "Cracked Cap / Seal Compromised",
  "Transit Damage from Courier",
  "Quality Testing Discard",
  "Product Shelf-Life Expired",
  "Other Spoilage",
];

const INVENTORY_TABS = [
  { id: "expiry_dates", label: "Expiry Dates", icon: Calendar },
  { id: "low_stock_alerts", label: "Low Stock Alerts", icon: AlertTriangle },
  { id: "alert_setup", label: "Expiry & Stock Setup", icon: Settings },
  { id: "stock_waste_history", label: "Stock & Waste History", icon: Trash2 },
];

export default function InventoryView({
  subTab = "expiry_dates",
  onTabChange,
  showToast,
}) {
  const {
    products = [],
    updateProduct,
    wasteHistoryLogs = [],
    addWasteEntry,
    deleteWasteEntry,
  } = useStore();

  const [localTab, setLocalTab] = useState(subTab || "expiry_dates");
  const activeTab = onTabChange ? subTab || "expiry_dates" : localTab;

  const handleSwitchTab = (tabId) => {
    setLocalTab(tabId);
    onTabChange?.(tabId);
  };

  // Persistent Alert Setup & Per-Batch Expiry Configs
  const [alertSetup, setAlertSetup] = useState(loadInventoryAlertSetup);
  const [setupDraft, setSetupDraft] = useState(loadInventoryAlertSetup);
  const [batchConfigs, setBatchConfigs] = useState(loadInventoryBatchConfigs);

  // Listen for external updates (e.g. from StocksView)
  useEffect(() => {
    const syncConfigs = () => {
      const nextSetup = loadInventoryAlertSetup();
      setAlertSetup(nextSetup);
      setSetupDraft(nextSetup);
      setBatchConfigs(loadInventoryBatchConfigs());
    };
    window.addEventListener(INVENTORY_CONFIG_EVENT, syncConfigs);
    return () => window.removeEventListener(INVENTORY_CONFIG_EVENT, syncConfigs);
  }, []);

  // Build live inventory items from real products + saved batch/alert config (no fake/random dates)
  const inventoryItems = useMemo(() => {
    return buildInventoryItems(products, batchConfigs, alertSetup);
  }, [products, batchConfigs, alertSetup]);

  // Filters & search
  const [searchQuery, setSearchQuery] = useState("");
  const [expiryFilter, setExpiryFilter] = useState("all"); // all | warning | expired | fresh | unconfigured
  const [stockAlertFilter, setStockAlertFilter] = useState("alerts"); // alerts | out | low | healthy | all

  // Batch / Expiry Setup Modal
  const [batchModalItem, setBatchModalItem] = useState(null);
  const [batchForm, setBatchForm] = useState({
    batchId: "",
    mfgDate: "",
    shelfLifeMonths: 6,
    expDate: "",
    lowStockThreshold: 10,
    notes: "",
  });

  // Inline threshold editing state for Low Stock & Setup views
  const [thresholdEdits, setThresholdEdits] = useState({});

  // Log Waste Modal
  const [wasteModalOpen, setWasteModalOpen] = useState(false);
  const [wasteProduct, setWasteProduct] = useState("");
  const [wasteBatch, setWasteBatch] = useState("");
  const [wasteQty, setWasteQty] = useState(1);
  const [wasteReason, setWasteReason] = useState(WASTE_REASONS[0]);
  const [lossAmount, setLossAmount] = useState(250);

  // Summary metrics
  const expiryStats = useMemo(() => {
    const expired = inventoryItems.filter((i) => i.expiryStatus === "Expired").length;
    const critical = inventoryItems.filter((i) => i.expiryStatus === "Critical").length;
    const expiringSoon = inventoryItems.filter(
      (i) => i.expiryStatus === "Expiring Soon" || i.expiryStatus === "Critical"
    ).length;
    const fresh = inventoryItems.filter((i) => i.expiryStatus === "Fresh").length;
    const unconfigured = inventoryItems.filter((i) => i.expiryStatus === "Unconfigured").length;
    return {
      total: inventoryItems.length,
      expired,
      critical,
      expiringSoon,
      fresh,
      unconfigured,
      alertTotal: expired + expiringSoon,
    };
  }, [inventoryItems]);

  const stockStats = useMemo(() => {
    const outOfStock = inventoryItems.filter((i) => i.stockStatus === "Out of Stock").length;
    const lowStock = inventoryItems.filter((i) => i.stockStatus === "Low Stock").length;
    const healthy = inventoryItems.filter((i) => i.stockStatus === "Healthy").length;
    return {
      total: inventoryItems.length,
      outOfStock,
      lowStock,
      healthy,
      alertTotal: outOfStock + lowStock,
    };
  }, [inventoryItems]);

  // Filtered Expiry Items
  const filteredExpiryItems = useMemo(() => {
    return inventoryItems.filter((item) => {
      if (expiryFilter === "warning" && item.expiryStatus !== "Expiring Soon" && item.expiryStatus !== "Critical") {
        return false;
      }
      if (expiryFilter === "expired" && item.expiryStatus !== "Expired") return false;
      if (expiryFilter === "fresh" && item.expiryStatus !== "Fresh") return false;
      if (expiryFilter === "unconfigured" && item.expiryStatus !== "Unconfigured") return false;

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        if (
          !String(item.productName || "").toLowerCase().includes(q) &&
          !String(item.batchId || "").toLowerCase().includes(q) &&
          !String(item.category || "").toLowerCase().includes(q)
        ) {
          return false;
        }
      }
      return true;
    });
  }, [inventoryItems, expiryFilter, searchQuery]);

  // Filtered Low Stock Items
  const filteredStockItems = useMemo(() => {
    return inventoryItems
      .filter((item) => {
        if (stockAlertFilter === "alerts" && item.stockStatus === "Healthy") return false;
        if (stockAlertFilter === "out" && item.stockStatus !== "Out of Stock") return false;
        if (stockAlertFilter === "low" && item.stockStatus !== "Low Stock") return false;
        if (stockAlertFilter === "healthy" && item.stockStatus !== "Healthy") return false;

        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          if (
            !String(item.productName || "").toLowerCase().includes(q) &&
            !String(item.batchId || "").toLowerCase().includes(q) &&
            !String(item.category || "").toLowerCase().includes(q)
          ) {
            return false;
          }
        }
        return true;
      })
      .sort((a, b) => a.units - b.units);
  }, [inventoryItems, stockAlertFilter, searchQuery]);

  // Open Batch / Expiry Modal
  const handleOpenBatchModal = (item) => {
    setBatchModalItem(item);
    setBatchForm({
      batchId: item.batchId || "",
      mfgDate: item.mfgDate || "",
      shelfLifeMonths: item.shelfLifeMonths || alertSetup.defaultShelfLifeMonths || 6,
      expDate: item.expDate || "",
      lowStockThreshold: item.lowStockThreshold ?? alertSetup.defaultLowStockThreshold,
      notes: item.notes || "",
    });
  };

  // Persist Variant Updates (batch + expiry + low_stock_threshold) to localStorage AND product store
  const persistVariantConfig = async (item, updates) => {
    const nextConfigs = {
      ...batchConfigs,
      [item.batchKey]: {
        ...(batchConfigs[item.batchKey] || {}),
        ...updates,
        updatedAt: new Date().toISOString(),
      },
    };
    setBatchConfigs(nextConfigs);
    saveInventoryBatchConfigs(nextConfigs);

    // Also sync onto the product/variant object in storecontext if updateProduct is available
    if (updateProduct && item.product) {
      const prod = item.product;
      const thresholdVal =
        updates.lowStockThreshold !== undefined
          ? Math.max(0, Number(updates.lowStockThreshold))
          : item.lowStockThreshold;

      if (Array.isArray(prod.variants) && prod.variants.length > 0) {
        const updatedVariants = prod.variants.map((v, idx) =>
          idx === item.variantIndex
            ? {
                ...v,
                batch_id: updates.batchId ?? v.batch_id,
                mfg_date: updates.mfgDate ?? v.mfg_date,
                expiry_date: updates.expDate ?? v.expiry_date,
                shelf_life_months: updates.shelfLifeMonths ?? v.shelf_life_months,
                low_stock_threshold: thresholdVal,
              }
            : v
        );
        await updateProduct(prod.id, { variants: updatedVariants });
      } else {
        await updateProduct(prod.id, {
          batch_id: updates.batchId ?? prod.batch_id,
          mfg_date: updates.mfgDate ?? prod.mfg_date,
          expiry_date: updates.expDate ?? prod.expiry_date,
          shelf_life_months: updates.shelfLifeMonths ?? prod.shelf_life_months,
          low_stock_threshold: thresholdVal,
        });
      }
    }
  };

  const handleSaveBatchModal = async (e) => {
    e.preventDefault();
    if (!batchModalItem) return;

    const computedExp =
      batchForm.expDate ||
      (batchForm.mfgDate
        ? addMonthsToDateStr(batchForm.mfgDate, batchForm.shelfLifeMonths)
        : "");

    await persistVariantConfig(batchModalItem, {
      batchId: batchForm.batchId.trim() || batchModalItem.batchId,
      mfgDate: batchForm.mfgDate,
      shelfLifeMonths: Math.max(1, Number(batchForm.shelfLifeMonths || 6)),
      expDate: computedExp,
      lowStockThreshold: Math.max(0, Number(batchForm.lowStockThreshold ?? 0)),
      notes: batchForm.notes.trim(),
    });

    showToast?.(`Saved expiry & alert setup for ${batchModalItem.productName}`);
    setBatchModalItem(null);
  };

  const handleClearBatchExpiry = async () => {
    if (!batchModalItem) return;
    await persistVariantConfig(batchModalItem, {
      mfgDate: "",
      expDate: "",
      notes: "",
    });
    showToast?.(`Cleared expiry dates for ${batchModalItem.productName}`);
    setBatchModalItem(null);
  };

  // Quick stock adjustment directly from Low Stock Alerts tab
  const handleQuickRestock = async (item, delta) => {
    if (!updateProduct || !item.product) return;
    const prod = item.product;

    if (Array.isArray(prod.variants) && prod.variants.length > 0) {
      const updatedVariants = prod.variants.map((v, idx) =>
        idx === item.variantIndex
          ? { ...v, quantity: Math.max(0, (Number(v.quantity) || 0) + delta) }
          : v
      );
      const newTotal = updatedVariants.reduce((sum, v) => sum + (Number(v.quantity) || 0), 0);
      await updateProduct(prod.id, {
        variants: updatedVariants,
        stock_quantity: newTotal,
        stock: newTotal,
        total_stock: newTotal,
        in_stock: newTotal > 0,
        inStock: newTotal > 0,
        status: newTotal > 0 ? "ACTIVE" : "OUT_OF_STOCK",
      });
    } else {
      const nextStock = Math.max(0, item.units + delta);
      await updateProduct(prod.id, {
        stock_quantity: nextStock,
        stock: nextStock,
        total_stock: nextStock,
        in_stock: nextStock > 0,
        inStock: nextStock > 0,
        status: nextStock > 0 ? "ACTIVE" : "OUT_OF_STOCK",
      });
    }

    showToast?.(`Updated stock for ${item.productName} (+${delta} units)`);
  };

  // Save inline low-stock threshold
  const handleSaveInlineThreshold = async (item) => {
    const rawVal = thresholdEdits[item.batchKey];
    if (rawVal === undefined || rawVal === "") return;
    const nextThreshold = Math.max(0, Number(rawVal));
    await persistVariantConfig(item, { lowStockThreshold: nextThreshold });
    setThresholdEdits((prev) => {
      const next = { ...prev };
      delete next[item.batchKey];
      return next;
    });
    showToast?.(`Low-stock alert threshold set to ≤ ${nextThreshold} for ${item.productName}`);
  };

  // Save Global Alert Setup
  const handleSaveSetup = (e) => {
    e.preventDefault();
    const saved = saveInventoryAlertSetup(setupDraft);
    setAlertSetup(saved);
    setSetupDraft(saved);
    showToast?.("Inventory expiry & low-stock alert setup saved!");
  };

  const handleResetSetup = () => {
    const reset = saveInventoryAlertSetup(DEFAULT_INVENTORY_ALERT_SETUP);
    setAlertSetup(reset);
    setSetupDraft(reset);
    showToast?.("Inventory alert setup restored to defaults.");
  };

  // Send WhatsApp Low-Stock / Expiry Alert Summary
  const handleSendWhatsAppStockAlert = () => {
    const alertItems = inventoryItems.filter((i) => i.stockStatus !== "Healthy");
    const expiryItems = inventoryItems.filter(
      (i) => i.expiryStatus === "Expired" || i.expiryStatus === "Critical" || i.expiryStatus === "Expiring Soon"
    );

    const lines = [
      "*Pure Organics — Inventory Alert Summary*",
      alertItems.length > 0
        ? `\n*Low / Out of Stock (${alertItems.length}):*\n` +
          alertItems
            .slice(0, 12)
            .map((i) => `• ${i.productName}: ${i.units} left (Alert ≤ ${i.lowStockThreshold})`)
            .join("\n")
        : "\n• All stock levels healthy",
      expiryItems.length > 0
        ? `\n*Expiry Warnings (${expiryItems.length}):*\n` +
          expiryItems
            .slice(0, 10)
            .map((i) =>
              i.daysRemaining <= 0
                ? `• ${i.productName} (${i.batchId}): EXPIRED (${i.expDate})`
                : `• ${i.productName} (${i.batchId}): ${i.daysRemaining}d left (${i.expDate})`
            )
            .join("\n")
        : "",
      alertSetup.restockLeadNote ? `\nNote: ${alertSetup.restockLeadNote}` : "",
    ]
      .filter(Boolean)
      .join("\n");

    const cleanPhone = String(alertSetup.alertRecipientPhone || "").replace(/\D/g, "").slice(-10);
    if (cleanPhone.length === 10) {
      window.open(`https://wa.me/91${cleanPhone}?text=${encodeURIComponent(lines)}`, "_blank");
      showToast?.("Opened WhatsApp with inventory alert summary.");
    } else {
      navigator.clipboard?.writeText(lines);
      showToast?.("Alert summary copied! Add a 10-digit WhatsApp number in Setup to open directly.");
    }
  };

  // Submit Waste Entry
  const handleLogWaste = (e) => {
    e.preventDefault();
    if (!wasteProduct) {
      showToast?.("Please select a product");
      return;
    }

    addWasteEntry({
      productName: wasteProduct,
      batchId: wasteBatch || "BATCH-MANUAL",
      quantity: Number(wasteQty),
      reason: wasteReason,
      lossAmount: Number(lossAmount),
      date: new Date().toISOString().split("T")[0],
    });

    showToast?.(`Logged ${wasteQty} unit(s) wasted for ${wasteProduct}`);
    setWasteModalOpen(false);
  };

  // Total financial loss from waste
  const totalWasteLoss = useMemo(() => {
    return wasteHistoryLogs.reduce((acc, w) => acc + (Number(w.lossAmount) || 0), 0);
  }, [wasteHistoryLogs]);

  return (
    <div className="space-y-6">
      {/* ─────────────────────────────────────────────────────────────
          INVENTORY CONTROL HEADER & SECTION TABS
      ───────────────────────────────────────────────────────────── */}
      <div className="bg-white p-4 rounded-3xl border border-stone-200/90 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-[#1D4708] text-[#86D957] flex items-center justify-center shrink-0">
            <Warehouse className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-black text-stone-900 tracking-tight">
              Inventory Expiry, Low Stock Alerts &amp; Setup
            </h2>
            <p className="text-xs text-stone-500">
              Configure real batch expiry dates, track low-stock thresholds, and manage wastage audits
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 flex-wrap bg-stone-100 p-1 rounded-2xl border border-stone-200">
          {INVENTORY_TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            const badgeCount =
              tab.id === "expiry_dates"
                ? expiryStats.alertTotal
                : tab.id === "low_stock_alerts"
                ? stockStats.alertTotal
                : null;

            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleSwitchTab(tab.id)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                  isActive
                    ? "bg-stone-900 text-white shadow-2xs"
                    : "text-stone-600 hover:text-stone-900"
                }`}
              >
                <Icon
                  className={`w-3.5 h-3.5 ${
                    isActive
                      ? "text-[#86D957]"
                      : tab.id === "low_stock_alerts" && stockStats.alertTotal > 0
                      ? "text-amber-600"
                      : ""
                  }`}
                />
                <span>{tab.label}</span>
                {badgeCount !== null && badgeCount > 0 && (
                  <span
                    className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono font-bold ${
                      isActive
                        ? "bg-amber-400 text-stone-950"
                        : "bg-amber-100 text-amber-800"
                    }`}
                  >
                    {badgeCount}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* ─────────────────────────────────────────────────────────────
          VIEW A: PRODUCT EXPIRY DATES & BATCH SETUP
      ───────────────────────────────────────────────────────────── */}
      {activeTab === "expiry_dates" && (
        <div className="space-y-5">
          {/* Summary Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            <div className="bg-white border border-stone-200 rounded-2xl p-4 shadow-2xs">
              <p className="text-[11px] font-bold uppercase tracking-wider text-stone-500">Total SKUs</p>
              <p className="text-2xl font-black text-stone-900 font-mono mt-1">{expiryStats.total}</p>
            </div>
            <div className="bg-rose-50 border border-rose-200 rounded-2xl p-4 shadow-2xs">
              <p className="text-[11px] font-bold uppercase tracking-wider text-rose-700">Expired</p>
              <p className="text-2xl font-black text-rose-900 font-mono mt-1">{expiryStats.expired}</p>
            </div>
            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 shadow-2xs">
              <p className="text-[11px] font-bold uppercase tracking-wider text-amber-700">
                Expiring (&le;{alertSetup.expiryWarningDays}d)
              </p>
              <p className="text-2xl font-black text-amber-900 font-mono mt-1">{expiryStats.expiringSoon}</p>
            </div>
            <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 shadow-2xs">
              <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">Fresh</p>
              <p className="text-2xl font-black text-emerald-900 font-mono mt-1">{expiryStats.fresh}</p>
            </div>
            <div className="bg-stone-50 border border-stone-200 rounded-2xl p-4 shadow-2xs">
              <p className="text-[11px] font-bold uppercase tracking-wider text-stone-600">Needs Setup</p>
              <p className="text-2xl font-black text-stone-900 font-mono mt-1">{expiryStats.unconfigured}</p>
            </div>
          </div>

          {/* Active Expiry Alert Banner */}
          {alertSetup.expiryAlertEnabled && expiryStats.alertTotal > 0 && (
            <div className="bg-amber-50/90 border border-amber-300 p-4 rounded-3xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-amber-600 text-white flex items-center justify-center shrink-0">
                  <Bell className="w-4 h-4" />
                </div>
                <div>
                  <p className="font-extrabold text-amber-950 text-sm">Expiry Date Attention Required</p>
                  <p className="text-amber-800 mt-0.5">
                    {expiryStats.expired} batch(es) expired &bull; {expiryStats.expiringSoon} batch(es) expiring within {alertSetup.expiryWarningDays} days.
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setExpiryFilter(expiryFilter === "warning" ? "all" : "warning")}
                  className="px-3 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold cursor-pointer"
                >
                  {expiryFilter === "warning" ? "Show All" : "Filter Expiring Soon"}
                </button>
                <button
                  type="button"
                  onClick={() => handleSwitchTab("alert_setup")}
                  className="px-3 py-1.5 rounded-xl bg-white border border-amber-300 text-amber-900 font-bold hover:bg-amber-100 cursor-pointer"
                >
                  Alert Rules
                </button>
              </div>
            </div>
          )}

          {/* Filters */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-white p-4 rounded-3xl border border-stone-200/80 shadow-xs">
            <div className="flex items-center gap-2 flex-wrap">
              {[
                { id: "all", label: `All Batches (${expiryStats.total})` },
                { id: "warning", label: `Expiring Soon (≤${alertSetup.expiryWarningDays}d)` },
                { id: "expired", label: `Expired (${expiryStats.expired})` },
                { id: "fresh", label: `Fresh (${expiryStats.fresh})` },
                { id: "unconfigured", label: `Needs Setup (${expiryStats.unconfigured})` },
              ].map((pill) => (
                <button
                  key={pill.id}
                  type="button"
                  onClick={() => setExpiryFilter(pill.id)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    expiryFilter === pill.id
                      ? pill.id === "expired"
                        ? "bg-rose-600 text-white"
                        : pill.id === "warning"
                        ? "bg-amber-600 text-white"
                        : "bg-stone-900 text-white"
                      : "bg-stone-100 text-stone-600 hover:bg-stone-200"
                  }`}
                >
                  {pill.label}
                </button>
              ))}
            </div>

            <div className="relative w-full lg:w-72">
              <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search batch, product, category..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs font-medium text-stone-800 focus:outline-none focus:ring-2 focus:ring-[#409715]/20 focus:border-[#409715]"
              />
            </div>
          </div>

          {/* Expiry Table */}
          <div className="bg-white rounded-3xl border border-stone-200/80 shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-stone-50/80 text-stone-500 uppercase tracking-wider font-bold border-b border-stone-200">
                  <tr>
                    <th className="py-3.5 px-4">Batch ID</th>
                    <th className="py-3.5 px-4">Product &amp; Variant</th>
                    <th className="py-3.5 px-4">MFG Date</th>
                    <th className="py-3.5 px-4">Expiry Date</th>
                    <th className="py-3.5 px-4">Remaining Shelf Life</th>
                    <th className="py-3.5 px-4">Stock Units</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-4 text-right">Setup</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100 text-stone-700">
                  {filteredExpiryItems.length === 0 ? (
                    <tr>
                      <td colSpan="8" className="py-12 text-center text-xs text-stone-400 font-medium">
                        No inventory batches match your filter.
                      </td>
                    </tr>
                  ) : (
                    filteredExpiryItems.map((b) => (
                      <tr key={b.batchKey} className="hover:bg-stone-50/60 transition-colors">
                        <td className="py-3.5 px-4 font-mono font-bold text-stone-900">{b.batchId}</td>
                        <td className="py-3.5 px-4">
                          <span className="font-bold text-stone-900 block">{b.productName}</span>
                          <span className="text-[10px] text-stone-400">{b.category}</span>
                        </td>
                        <td className="py-3.5 px-4 text-stone-600 font-mono">
                          {b.mfgDate || <span className="text-stone-400 italic">Not set</span>}
                        </td>
                        <td className="py-3.5 px-4 font-bold text-stone-800 font-mono">
                          {b.expDate || <span className="text-stone-400 font-normal italic">Not set</span>}
                        </td>
                        <td className="py-3.5 px-4">
                          {b.daysRemaining === null ? (
                            <span className="text-stone-400 italic">Configure expiry date</span>
                          ) : b.daysRemaining > 0 ? (
                            <span
                              className={`font-extrabold ${
                                b.daysRemaining <= alertSetup.criticalExpiryDays
                                  ? "text-rose-600"
                                  : b.daysRemaining <= alertSetup.expiryWarningDays
                                  ? "text-amber-700"
                                  : "text-stone-900"
                              }`}
                            >
                              {b.daysRemaining} days left
                            </span>
                          ) : (
                            <span className="font-extrabold text-rose-600">
                              Expired {Math.abs(b.daysRemaining)} days ago
                            </span>
                          )}
                        </td>
                        <td className="py-3.5 px-4 font-extrabold text-stone-900">
                          {b.units} units
                        </td>
                        <td className="py-3.5 px-4">
                          {b.expiryStatus === "Expired" ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-rose-100 text-rose-800 border border-rose-300 font-bold text-[10px]">
                              <XCircle className="w-3 h-3" />
                              Expired
                            </span>
                          ) : b.expiryStatus === "Critical" ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-rose-100 text-rose-800 border border-rose-300 font-bold text-[10px]">
                              <AlertTriangle className="w-3 h-3" />
                              Critical (&le;{alertSetup.criticalExpiryDays}d)
                            </span>
                          ) : b.expiryStatus === "Expiring Soon" ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 border border-amber-300 font-bold text-[10px]">
                              <Clock className="w-3 h-3" />
                              Expiring Soon
                            </span>
                          ) : b.expiryStatus === "Fresh" ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300 font-bold text-[10px]">
                              <CheckCircle2 className="w-3 h-3" />
                              Fresh
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-stone-100 text-stone-600 border border-stone-200 font-bold text-[10px]">
                              Setup Needed
                            </span>
                          )}
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <button
                            type="button"
                            onClick={() => handleOpenBatchModal(b)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-stone-100 hover:bg-stone-900 hover:text-white text-stone-700 font-bold text-[11px] transition-colors cursor-pointer"
                          >
                            <Pencil className="w-3 h-3" />
                            <span>{b.expDate ? "Edit" : "Set Expiry"}</span>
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
      )}

      {/* ─────────────────────────────────────────────────────────────
          VIEW B: LOW STOCK & OUT-OF-STOCK ALERTS
      ───────────────────────────────────────────────────────────── */}
      {activeTab === "low_stock_alerts" && (
        <div className="space-y-5">
          {/* Alert Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-rose-50 border border-rose-200 rounded-3xl p-4 shadow-2xs">
              <p className="text-[11px] font-bold uppercase tracking-wider text-rose-700">Out of Stock (0)</p>
              <p className="text-2xl font-black text-rose-950 font-mono mt-1">{stockStats.outOfStock}</p>
              <p className="text-[10px] text-rose-600 mt-0.5">Immediate restock needed</p>
            </div>
            <div className="bg-amber-50 border border-amber-200 rounded-3xl p-4 shadow-2xs">
              <p className="text-[11px] font-bold uppercase tracking-wider text-amber-700">Low Stock Warning</p>
              <p className="text-2xl font-black text-amber-950 font-mono mt-1">{stockStats.lowStock}</p>
              <p className="text-[10px] text-amber-700 mt-0.5">At or below alert threshold</p>
            </div>
            <div className="bg-emerald-50 border border-emerald-200 rounded-3xl p-4 shadow-2xs">
              <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">Healthy Stock</p>
              <p className="text-2xl font-black text-emerald-950 font-mono mt-1">{stockStats.healthy}</p>
              <p className="text-[10px] text-emerald-600 mt-0.5">Above configured threshold</p>
            </div>
            <div className="bg-white border border-stone-200 rounded-3xl p-4 shadow-2xs flex flex-col justify-between">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-stone-500">Default Threshold</p>
                <p className="text-2xl font-black text-stone-900 font-mono mt-1">
                  &le; {alertSetup.defaultLowStockThreshold} units
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleSwitchTab("alert_setup")}
                className="mt-2 text-[11px] font-bold text-[#409715] hover:underline text-left cursor-pointer"
              >
                Configure Alert Setup &rarr;
              </button>
            </div>
          </div>

          {/* Alert Action Banner */}
          <div className="bg-white border border-stone-200 p-4 rounded-3xl shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div
                className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                  stockStats.alertTotal > 0
                    ? "bg-amber-100 text-amber-700"
                    : "bg-emerald-100 text-emerald-700"
                }`}
              >
                <Bell className="w-4 h-4" />
              </div>
              <div className="text-xs">
                <p className="font-extrabold text-stone-900">
                  {stockStats.alertTotal > 0
                    ? `${stockStats.alertTotal} SKU(s) require restock attention`
                    : "All SKU stock levels are healthy"}
                </p>
                <p className="text-stone-500">
                  Adjust per-SKU alert thresholds inline or restock directly with +5 / +10 / +25 quick buttons.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleSendWhatsAppStockAlert}
                className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-2xs"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span>Send Alert Summary</span>
              </button>
              <button
                type="button"
                onClick={() => handleSwitchTab("alert_setup")}
                className="px-3.5 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <Settings className="w-3.5 h-3.5" />
                <span>Setup</span>
              </button>
            </div>
          </div>

          {/* Filters & Search */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-white p-4 rounded-3xl border border-stone-200/80 shadow-xs">
            <div className="flex items-center gap-2 flex-wrap">
              {[
                { id: "alerts", label: `All Alerts (${stockStats.alertTotal})` },
                { id: "out", label: `Out of Stock (${stockStats.outOfStock})` },
                { id: "low", label: `Low Stock (${stockStats.lowStock})` },
                { id: "healthy", label: `Healthy (${stockStats.healthy})` },
                { id: "all", label: `All SKUs (${stockStats.total})` },
              ].map((pill) => (
                <button
                  key={pill.id}
                  type="button"
                  onClick={() => setStockAlertFilter(pill.id)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    stockAlertFilter === pill.id
                      ? pill.id === "out"
                        ? "bg-rose-600 text-white"
                        : pill.id === "low" || pill.id === "alerts"
                        ? "bg-amber-600 text-white"
                        : "bg-stone-900 text-white"
                      : "bg-stone-100 text-stone-600 hover:bg-stone-200"
                  }`}
                >
                  {pill.label}
                </button>
              ))}
            </div>

            <div className="relative w-full lg:w-72">
              <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search SKU, product, category..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs font-medium text-stone-800 focus:outline-none focus:ring-2 focus:ring-[#409715]/20 focus:border-[#409715]"
              />
            </div>
          </div>

          {/* Low Stock Alerts Table */}
          <div className="bg-white rounded-3xl border border-stone-200/80 shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-stone-50/80 text-stone-500 uppercase tracking-wider font-bold border-b border-stone-200">
                  <tr>
                    <th className="py-3.5 px-4">Product &amp; Variant</th>
                    <th className="py-3.5 px-4 text-center">Current Stock</th>
                    <th className="py-3.5 px-4">Alert Threshold (&le;)</th>
                    <th className="py-3.5 px-4">Gap / Buffer</th>
                    <th className="py-3.5 px-4">Alert Status</th>
                    <th className="py-3.5 px-4 text-right">Quick Restock</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100 text-stone-700">
                  {filteredStockItems.length === 0 ? (
                    <tr>
                      <td colSpan="6" className="py-12 text-center text-xs text-stone-400 font-medium">
                        {stockAlertFilter === "alerts"
                          ? "No low-stock or out-of-stock alerts right now!"
                          : "No products match your filter."}
                      </td>
                    </tr>
                  ) : (
                    filteredStockItems.map((item) => {
                      const draftThreshold =
                        thresholdEdits[item.batchKey] !== undefined
                          ? thresholdEdits[item.batchKey]
                          : String(item.lowStockThreshold);
                      const isThresholdDirty =
                        thresholdEdits[item.batchKey] !== undefined &&
                        Number(thresholdEdits[item.batchKey]) !== item.lowStockThreshold;
                      const diff = item.units - item.lowStockThreshold;

                      return (
                        <tr key={item.batchKey} className="hover:bg-stone-50/60 transition-colors">
                          <td className="py-3.5 px-4">
                            <span className="font-bold text-stone-900 block">{item.productName}</span>
                            <span className="text-[10px] text-stone-400 font-mono">
                              {item.batchId} &bull; {item.category}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 text-center">
                            <span
                              className={`text-base font-black font-mono ${
                                item.units <= 0
                                  ? "text-rose-600"
                                  : item.units <= item.lowStockThreshold
                                  ? "text-amber-700"
                                  : "text-stone-900"
                              }`}
                            >
                              {item.units}
                            </span>
                            <span className="text-[10px] text-stone-400 block">units</span>
                          </td>
                          <td className="py-3.5 px-4">
                            <div className="flex items-center gap-1.5">
                              <input
                                type="number"
                                min="0"
                                value={draftThreshold}
                                onChange={(e) =>
                                  setThresholdEdits((prev) => ({
                                    ...prev,
                                    [item.batchKey]: e.target.value,
                                  }))
                                }
                                className="w-16 px-2 py-1 bg-stone-50 border border-stone-200 rounded-lg text-xs font-mono font-bold text-stone-900 focus:outline-none focus:border-[#409715]"
                                aria-label={`Alert threshold for ${item.productName}`}
                              />
                              {isThresholdDirty && (
                                <button
                                  type="button"
                                  onClick={() => handleSaveInlineThreshold(item)}
                                  className="px-2 py-1 rounded-lg bg-[#409715] text-white text-[10px] font-bold cursor-pointer"
                                >
                                  Save
                                </button>
                              )}
                            </div>
                          </td>
                          <td className="py-3.5 px-4 font-bold">
                            {item.units <= 0 ? (
                              <span className="text-rose-600">Out of stock</span>
                            ) : diff <= 0 ? (
                              <span className="text-amber-700">
                                {Math.abs(diff)} below/at limit
                              </span>
                            ) : (
                              <span className="text-emerald-700">+{diff} buffer</span>
                            )}
                          </td>
                          <td className="py-3.5 px-4">
                            {item.stockStatus === "Out of Stock" ? (
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-rose-100 text-rose-800 border border-rose-300 font-bold text-[10px]">
                                <XCircle className="w-3 h-3" />
                                Out of Stock
                              </span>
                            ) : item.stockStatus === "Low Stock" ? (
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 border border-amber-300 font-bold text-[10px]">
                                <AlertTriangle className="w-3 h-3" />
                                Low Stock
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300 font-bold text-[10px]">
                                <CheckCircle2 className="w-3 h-3" />
                                Healthy
                              </span>
                            )}
                          </td>
                          <td className="py-3.5 px-4 text-right">
                            <PermissionGuard
                              permission="stocks.adjust"
                              fallback={
                                <span className="text-[10px] text-stone-400 italic">View Only</span>
                              }
                            >
                              <div className="inline-flex items-center gap-1">
                                {[5, 10, 25].map((amt) => (
                                  <button
                                    key={amt}
                                    type="button"
                                    onClick={() => handleQuickRestock(item, amt)}
                                    className="px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-[#409715] text-[#409715] hover:text-white border border-emerald-200 font-bold text-[11px] transition-colors cursor-pointer"
                                  >
                                    +{amt}
                                  </button>
                                ))}
                              </div>
                            </PermissionGuard>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          VIEW C: EXPIRY & LOW STOCK ALERT SETUP
      ───────────────────────────────────────────────────────────── */}
      {activeTab === "alert_setup" && (
        <div className="space-y-6">
          <form onSubmit={handleSaveSetup} className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* Expiry Date Alert Setup Card */}
            <div className="bg-white p-5 rounded-3xl border border-stone-200 shadow-xs space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-stone-100">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center">
                    <Calendar className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="font-extrabold text-stone-900 text-sm">Expiry Date Alert Setup</h3>
                    <p className="text-[11px] text-stone-500">Define when batches trigger expiring-soon warnings</p>
                  </div>
                </div>
                <label className="inline-flex items-center gap-2 text-xs font-bold text-stone-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(setupDraft.expiryAlertEnabled)}
                    onChange={(e) =>
                      setSetupDraft((prev) => ({ ...prev, expiryAlertEnabled: e.target.checked }))
                    }
                    className="w-4 h-4 accent-[#409715] rounded cursor-pointer"
                  />
                  <span>Enabled</span>
                </label>
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1.5">
                  Expiring Soon Warning Window (Days Before Expiry)
                </label>
                <div className="flex flex-wrap items-center gap-2">
                  {[15, 30, 45, 60, 90].map((d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() =>
                        setSetupDraft((prev) => ({ ...prev, expiryWarningDays: d }))
                      }
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                        Number(setupDraft.expiryWarningDays) === d
                          ? "bg-[#409715] text-white"
                          : "bg-stone-100 text-stone-700 hover:bg-stone-200"
                      }`}
                    >
                      {d} Days
                    </button>
                  ))}
                  <input
                    type="number"
                    min="1"
                    value={setupDraft.expiryWarningDays}
                    onChange={(e) =>
                      setSetupDraft((prev) => ({
                        ...prev,
                        expiryWarningDays: Math.max(1, Number(e.target.value || 1)),
                      }))
                    }
                    className="w-20 px-3 py-1.5 bg-stone-50 border border-stone-200 rounded-xl text-xs font-mono font-bold text-stone-900"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">
                    Critical Expiry Alert (Days)
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={setupDraft.criticalExpiryDays}
                    onChange={(e) =>
                      setSetupDraft((prev) => ({
                        ...prev,
                        criticalExpiryDays: Math.max(1, Number(e.target.value || 1)),
                      }))
                    }
                    className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs font-mono font-bold text-stone-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">
                    Default Shelf Life (Months)
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={setupDraft.defaultShelfLifeMonths}
                    onChange={(e) =>
                      setSetupDraft((prev) => ({
                        ...prev,
                        defaultShelfLifeMonths: Math.max(1, Number(e.target.value || 1)),
                      }))
                    }
                    className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs font-mono font-bold text-stone-900"
                  />
                </div>
              </div>
            </div>

            {/* Low Stock Alert Setup Card */}
            <div className="bg-white p-5 rounded-3xl border border-stone-200 shadow-xs space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-stone-100">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-emerald-100 text-[#409715] flex items-center justify-center">
                    <Package className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="font-extrabold text-stone-900 text-sm">Low Stock Alert Setup</h3>
                    <p className="text-[11px] text-stone-500">Global default threshold &amp; WhatsApp escalation</p>
                  </div>
                </div>
                <label className="inline-flex items-center gap-2 text-xs font-bold text-stone-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(setupDraft.lowStockAlertEnabled)}
                    onChange={(e) =>
                      setSetupDraft((prev) => ({ ...prev, lowStockAlertEnabled: e.target.checked }))
                    }
                    className="w-4 h-4 accent-[#409715] rounded cursor-pointer"
                  />
                  <span>Enabled</span>
                </label>
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1.5">
                  Default Low Stock Threshold (Units)
                </label>
                <div className="flex flex-wrap items-center gap-2">
                  {[5, 10, 15, 20, 25].map((qty) => (
                    <button
                      key={qty}
                      type="button"
                      onClick={() =>
                        setSetupDraft((prev) => ({ ...prev, defaultLowStockThreshold: qty }))
                      }
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                        Number(setupDraft.defaultLowStockThreshold) === qty
                          ? "bg-[#409715] text-white"
                          : "bg-stone-100 text-stone-700 hover:bg-stone-200"
                      }`}
                    >
                      &le; {qty}
                    </button>
                  ))}
                  <input
                    type="number"
                    min="0"
                    value={setupDraft.defaultLowStockThreshold}
                    onChange={(e) =>
                      setSetupDraft((prev) => ({
                        ...prev,
                        defaultLowStockThreshold: Math.max(0, Number(e.target.value || 0)),
                      }))
                    }
                    className="w-20 px-3 py-1.5 bg-stone-50 border border-stone-200 rounded-xl text-xs font-mono font-bold text-stone-900"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">
                    Alert WhatsApp Number (10-digit)
                  </label>
                  <input
                    type="tel"
                    placeholder="e.g. 9876543210"
                    value={setupDraft.alertRecipientPhone}
                    onChange={(e) =>
                      setSetupDraft((prev) => ({ ...prev, alertRecipientPhone: e.target.value }))
                    }
                    className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs font-mono font-bold text-stone-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">
                    Restock Note / Supplier Remark
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Dispatch fresh mill batch on priority"
                    value={setupDraft.restockLeadNote}
                    onChange={(e) =>
                      setSetupDraft((prev) => ({ ...prev, restockLeadNote: e.target.value }))
                    }
                    className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs font-medium text-stone-900"
                  />
                </div>
              </div>
            </div>

            {/* Save / Reset Bar */}
            <div className="lg:col-span-2 bg-white p-4 rounded-3xl border border-stone-200 shadow-xs flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-stone-500">
                Changes apply immediately across Inventory Expiry Dates, Low Stock Alerts, and Live Stock dashboards.
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleResetSetup}
                  className="px-4 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset Defaults</span>
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#409715] hover:bg-[#337A10] text-white text-xs font-bold flex items-center gap-1.5 shadow-sm cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Save Alert Setup</span>
                </button>
              </div>
            </div>
          </form>

          {/* Per-Product Batch Expiry & Threshold Quick Setup Table */}
          <div className="bg-white rounded-3xl border border-stone-200 shadow-xs overflow-hidden">
            <div className="p-4 border-b border-stone-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-extrabold text-stone-900">
                  Product &amp; Variant Batch Setup
                </h3>
                <p className="text-xs text-stone-500">
                  Configure individual MFG dates, Expiry dates, and Low Stock alert thresholds per SKU
                </p>
              </div>
              <div className="relative w-full sm:w-64">
                <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Filter products..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs font-medium text-stone-800 focus:outline-none focus:border-[#409715]"
                />
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-stone-50/80 text-stone-500 uppercase tracking-wider font-bold border-b border-stone-200">
                  <tr>
                    <th className="py-3 px-4">Product &amp; Variant</th>
                    <th className="py-3 px-4">Batch ID</th>
                    <th className="py-3 px-4">MFG Date</th>
                    <th className="py-3 px-4">Expiry Date</th>
                    <th className="py-3 px-4">Stock</th>
                    <th className="py-3 px-4">Low Stock Alert (&le;)</th>
                    <th className="py-3 px-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100 text-stone-700">
                  {inventoryItems
                    .filter((item) => {
                      if (!searchQuery.trim()) return true;
                      const q = searchQuery.toLowerCase();
                      return (
                        item.productName.toLowerCase().includes(q) ||
                        item.batchId.toLowerCase().includes(q)
                      );
                    })
                    .map((item) => (
                      <tr key={item.batchKey} className="hover:bg-stone-50/60">
                        <td className="py-3 px-4 font-bold text-stone-900">{item.productName}</td>
                        <td className="py-3 px-4 font-mono text-stone-600">{item.batchId}</td>
                        <td className="py-3 px-4 font-mono text-stone-500">
                          {item.mfgDate || "—"}
                        </td>
                        <td className="py-3 px-4 font-mono font-bold text-stone-800">
                          {item.expDate || "Not Set"}
                        </td>
                        <td className="py-3 px-4 font-mono font-bold text-stone-900">
                          {item.units}
                        </td>
                        <td className="py-3 px-4 font-mono font-bold text-amber-700">
                          &le; {item.lowStockThreshold}
                        </td>
                        <td className="py-3 px-4 text-right">
                          <button
                            type="button"
                            onClick={() => handleOpenBatchModal(item)}
                            className="px-3 py-1.5 rounded-xl bg-stone-900 hover:bg-[#409715] text-white text-[11px] font-bold transition-colors cursor-pointer"
                          >
                            Configure
                          </button>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          VIEW D: STOCKS & WASTE HISTORY
      ───────────────────────────────────────────────────────────── */}
      {activeTab === "stock_waste_history" && (
        <div className="space-y-5">
          <div className="bg-rose-50/70 border border-rose-200/80 p-5 rounded-3xl flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-rose-600 text-white flex items-center justify-center font-bold shadow-md shadow-rose-600/20">
                <Trash2 className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-extrabold text-stone-900 text-base">
                  Waste &amp; Damage Audit History
                </h3>
                <p className="text-xs text-stone-600 mt-0.5">
                  Track bottle leakages, transit damages, and expired units. Total Recorded Loss:{" "}
                  <strong className="text-rose-700">₹{totalWasteLoss.toLocaleString("en-IN")}</strong>
                </p>
              </div>
            </div>

            <button
              onClick={() => {
                if (products.length > 0) setWasteProduct(products[0].name || products[0].title);
                setWasteModalOpen(true);
              }}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shadow-md shadow-rose-600/25 cursor-pointer transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>Log Wastage / Damage</span>
            </button>
          </div>

          <div className="bg-white rounded-3xl border border-stone-200/80 shadow-xs overflow-hidden">
            {wasteHistoryLogs.length === 0 ? (
              <div className="p-12 text-center text-stone-400">
                <CheckCircle2 className="w-12 h-12 mx-auto mb-3 opacity-30 text-emerald-600" />
                <p className="text-base font-bold text-stone-700">No Wastage Logged</p>
                <p className="text-xs text-stone-500 mt-1">Zero bottle leakages or damages recorded!</p>
              </div>
            ) : (
              <table className="w-full text-left text-xs">
                <thead className="bg-stone-50/80 text-stone-500 uppercase tracking-wider font-bold border-b border-stone-200">
                  <tr>
                    <th className="py-3.5 px-4">Date</th>
                    <th className="py-3.5 px-4">Product Name</th>
                    <th className="py-3.5 px-4">Batch ID</th>
                    <th className="py-3.5 px-4">Wasted Qty</th>
                    <th className="py-3.5 px-4">Reason / Root Cause</th>
                    <th className="py-3.5 px-4">Financial Loss</th>
                    <th className="py-3.5 px-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100 text-stone-700">
                  {wasteHistoryLogs.map((item) => (
                    <tr key={item.id} className="hover:bg-stone-50/60 transition-colors">
                      <td className="py-3.5 px-4 font-bold text-stone-800">{item.date}</td>
                      <td className="py-3.5 px-4 font-bold text-stone-900">{item.productName}</td>
                      <td className="py-3.5 px-4 font-mono text-[11px] text-stone-500">{item.batchId}</td>
                      <td className="py-3.5 px-4 font-extrabold text-stone-900">{item.quantity} units</td>
                      <td className="py-3.5 px-4 text-rose-700 font-medium">{item.reason}</td>
                      <td className="py-3.5 px-4 font-extrabold text-rose-600">
                        ₹{item.lossAmount}
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <button
                          onClick={() => {
                            deleteWasteEntry(item.id);
                            showToast?.("Waste record removed");
                          }}
                          className="p-1.5 rounded-lg text-stone-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          MODAL 1: BATCH EXPIRY & LOW STOCK SETUP MODAL
      ───────────────────────────────────────────────────────────── */}
      {batchModalItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-stone-200 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-stone-100">
              <div>
                <h3 className="font-extrabold text-stone-900 text-base">
                  Set Batch Expiry &amp; Alert Threshold
                </h3>
                <p className="text-xs text-stone-500 mt-0.5">{batchModalItem.productName}</p>
              </div>
              <button
                type="button"
                onClick={() => setBatchModalItem(null)}
                className="p-1 rounded-lg text-stone-400 hover:text-stone-700 hover:bg-stone-100 cursor-pointer"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveBatchModal} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">Batch ID</label>
                <input
                  type="text"
                  value={batchForm.batchId}
                  onChange={(e) => setBatchForm((p) => ({ ...p, batchId: e.target.value }))}
                  placeholder="e.g. BATCH-2026-001"
                  className="w-full px-3.5 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs font-mono font-bold text-stone-900"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">MFG Date</label>
                  <input
                    type="date"
                    value={batchForm.mfgDate}
                    onChange={(e) => {
                      const nextMfg = e.target.value;
                      setBatchForm((p) => ({
                        ...p,
                        mfgDate: nextMfg,
                        expDate: nextMfg
                          ? addMonthsToDateStr(nextMfg, p.shelfLifeMonths)
                          : p.expDate,
                      }));
                    }}
                    className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs font-bold text-stone-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">
                    Shelf Life (Months)
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={batchForm.shelfLifeMonths}
                    onChange={(e) => {
                      const months = Math.max(1, Number(e.target.value || 1));
                      setBatchForm((p) => ({
                        ...p,
                        shelfLifeMonths: months,
                        expDate: p.mfgDate ? addMonthsToDateStr(p.mfgDate, months) : p.expDate,
                      }));
                    }}
                    className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs font-mono font-bold text-stone-900"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">
                    Expiry Date
                  </label>
                  <input
                    type="date"
                    value={batchForm.expDate}
                    onChange={(e) => setBatchForm((p) => ({ ...p, expDate: e.target.value }))}
                    className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs font-bold text-stone-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">
                    Low Stock Alert (&le; Units)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={batchForm.lowStockThreshold}
                    onChange={(e) =>
                      setBatchForm((p) => ({
                        ...p,
                        lowStockThreshold: Math.max(0, Number(e.target.value || 0)),
                      }))
                    }
                    className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs font-mono font-bold text-stone-900"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">
                  Batch / Storage Notes (Optional)
                </label>
                <input
                  type="text"
                  value={batchForm.notes}
                  onChange={(e) => setBatchForm((p) => ({ ...p, notes: e.target.value }))}
                  placeholder="e.g. Cold-pressed lot #4, store away from sunlight"
                  className="w-full px-3.5 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs font-medium text-stone-900"
                />
              </div>

              <div className="flex items-center justify-between gap-2 pt-2 border-t border-stone-100">
                <button
                  type="button"
                  onClick={handleClearBatchExpiry}
                  className="px-3 py-2 text-xs font-bold text-rose-600 hover:bg-rose-50 rounded-xl cursor-pointer"
                >
                  Clear Expiry
                </button>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setBatchModalItem(null)}
                    className="px-4 py-2 text-xs font-bold text-stone-600 hover:bg-stone-100 rounded-xl cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-[#409715] hover:bg-[#337A10] text-white text-xs font-bold rounded-xl shadow-md cursor-pointer"
                  >
                    Save Setup
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          MODAL 2: LOG WASTAGE
      ───────────────────────────────────────────────────────────── */}
      {wasteModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-stone-200 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-stone-100">
              <h3 className="font-extrabold text-stone-900 text-base">
                Log Stock Wastage / Damage
              </h3>
              <button
                onClick={() => setWasteModalOpen(false)}
                className="p-1 rounded-lg text-stone-400 hover:text-stone-700 hover:bg-stone-100 cursor-pointer"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleLogWaste} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">
                  Product *
                </label>
                <select
                  value={wasteProduct}
                  onChange={(e) => setWasteProduct(e.target.value)}
                  className="w-full px-3.5 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs font-bold text-stone-900"
                >
                  {products.map((p) => (
                    <option key={p.id} value={p.name || p.title}>
                      {p.name || p.title}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">
                    Batch ID
                  </label>
                  <input
                    type="text"
                    value={wasteBatch}
                    onChange={(e) => setWasteBatch(e.target.value)}
                    placeholder="e.g. BATCH-001"
                    className="w-full px-3.5 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs font-medium"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">
                    Quantity Wasted
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={wasteQty}
                    onChange={(e) => setWasteQty(e.target.value)}
                    className="w-full px-3.5 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs font-bold"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">
                  Reason for Wastage
                </label>
                <select
                  value={wasteReason}
                  onChange={(e) => setWasteReason(e.target.value)}
                  className="w-full px-3.5 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs font-medium"
                >
                  {WASTE_REASONS.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">
                  Estimated Loss (₹)
                </label>
                <input
                  type="number"
                  value={lossAmount}
                  onChange={(e) => setLossAmount(e.target.value)}
                  className="w-full px-3.5 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs font-bold text-rose-600"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setWasteModalOpen(false)}
                  className="px-4 py-2 text-xs font-bold text-stone-600 hover:bg-stone-100 rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-xl shadow-md cursor-pointer"
                >
                  Record Waste
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
