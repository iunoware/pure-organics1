import React, { useState, useMemo } from "react";
import {
  Warehouse,
  Calendar,
  AlertTriangle,
  Clock,
  Trash2,
  Plus,
  Search,
  Filter,
  CheckCircle2,
  XCircle,
  FileText,
  IndianRupee,
  Layers,
} from "lucide-react";
import { useStore } from "../../../context/storecontext";

const WASTE_REASONS = [
  "Bottle Leakage during Storage",
  "Cracked Cap / Seal Compromised",
  "Transit Damage from Courier",
  "Quality Testing Discard",
  "Product Shelf-Life Expired",
  "Other Spoilage",
];

export default function InventoryView({ subTab = "expiry_dates", showToast }) {
  const {
    products = [],
    wasteHistoryLogs = [],
    addWasteEntry,
    deleteWasteEntry,
  } = useStore();

  const [activeTab, setActiveTab] = useState(subTab);

  // Derive dynamic batches from live products & inventory
  const batches = useMemo(() => {
    if (!products || products.length === 0) return [];

    const list = [];
    products.forEach((p, pIdx) => {
      const vars = p.variants && p.variants.length > 0 ? p.variants : [{ variant_name: p.unit || "Standard", quantity: p.stock || 25, price: p.price }];
      vars.forEach((v) => {
        const shelfMonths = v.shelf_life_months || 6;
        const mfg = new Date(Date.now() - (pIdx * 6 + 12) * 86400000);
        const exp = new Date(mfg.getTime() + shelfMonths * 30 * 86400000);

        list.push({
          id: `BATCH-2026-${String(p.id).padStart(3, "0")}${v.id ? `-${v.id}` : ""}`,
          productId: p.id,
          productName: `${p.name} (${v.variant_name || "Standard"})`,
          mfgDate: mfg.toISOString().split("T")[0],
          expDate: exp.toISOString().split("T")[0],
          units: Number(v.quantity || p.stock || 0),
          status: "Fresh",
        });
      });
    });

    return list;
  }, [products]);

  const [searchQuery, setSearchQuery] = useState("");
  const [expiryFilter, setExpiryFilter] = useState("all");

  // Log Waste Modal
  const [wasteModalOpen, setWasteModalOpen] = useState(false);
  const [wasteProduct, setWasteProduct] = useState("");
  const [wasteBatch, setWasteBatch] = useState("BATCH-2026-001");
  const [wasteQty, setWasteQty] = useState(1);
  const [wasteReason, setWasteReason] = useState(WASTE_REASONS[0]);
  const [lossAmount, setLossAmount] = useState(250);

  React.useEffect(() => {
    if (subTab) setActiveTab(subTab);
  }, [subTab]);

  // Expiry Calculations
  const batchListWithDays = useMemo(() => {
    const today = new Date();

    return batches.map((b) => {
      const exp = new Date(b.expDate);
      const diffTime = exp.getTime() - today.getTime();
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

      let computedStatus = "Fresh";
      if (diffDays <= 0) computedStatus = "Expired";
      else if (diffDays <= 30) computedStatus = "Expiring Soon";

      return {
        ...b,
        daysRemaining: diffDays,
        status: computedStatus,
      };
    });
  }, [batches]);

  // Filtered Batches
  const filteredBatches = useMemo(() => {
    return batchListWithDays.filter((b) => {
      if (expiryFilter === "warning" && b.status !== "Expiring Soon") return false;
      if (expiryFilter === "expired" && b.status !== "Expired") return false;
      if (expiryFilter === "fresh" && b.status !== "Fresh") return false;

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        if (!String(b.productName || "").toLowerCase().includes(q) && !String(b.id || "").toLowerCase().includes(q)) {
          return false;
        }
      }
      return true;
    });
  }, [batchListWithDays, expiryFilter, searchQuery]);

  // Submit Waste Entry
  const handleLogWaste = (e) => {
    e.preventDefault();
    if (!wasteProduct) {
      if (showToast) showToast("Please select a product");
      return;
    }

    addWasteEntry({
      productName: wasteProduct,
      batchId: wasteBatch,
      quantity: Number(wasteQty),
      reason: wasteReason,
      lossAmount: Number(lossAmount),
      date: new Date().toISOString().split("T")[0],
    });

    if (showToast) showToast(`Logged ${wasteQty} unit(s) wasted for ${wasteProduct}`);
    setWasteModalOpen(false);
  };

  // Total financial loss from waste
  const totalWasteLoss = useMemo(() => {
    return wasteHistoryLogs.reduce((acc, w) => acc + (Number(w.lossAmount) || 0), 0);
  }, [wasteHistoryLogs]);

  return (
    <div className="space-y-6">
      {/* ─────────────────────────────────────────────────────────────
          2. VIEW A: PRODUCT EXPIRY DATES
      ───────────────────────────────────────────────────────────── */}
      {activeTab === "expiry_dates" && (
        <div className="space-y-5">
          {/* Filters */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-4 rounded-3xl border border-stone-200/80 shadow-xs">
            <div className="flex items-center gap-2">
              <button
                onClick={() => setExpiryFilter("all")}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  expiryFilter === "all" ? "bg-stone-900 text-white" : "bg-stone-100 text-stone-600 hover:bg-stone-200"
                }`}
              >
                All Batches ({batches.length})
              </button>
              <button
                onClick={() => setExpiryFilter("warning")}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  expiryFilter === "warning" ? "bg-amber-600 text-white" : "bg-stone-100 text-stone-600 hover:bg-stone-200"
                }`}
              >
                Expiring Soon (&le; 30 Days)
              </button>
              <button
                onClick={() => setExpiryFilter("expired")}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  expiryFilter === "expired" ? "bg-rose-600 text-white" : "bg-stone-100 text-stone-600 hover:bg-stone-200"
                }`}
              >
                Expired
              </button>
            </div>

            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search batch or product..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs font-medium text-stone-800 focus:outline-none focus:ring-2 focus:ring-[#008000]/20 focus:border-[#008000]"
              />
            </div>
          </div>

          {/* Expiry Table */}
          <div className="bg-white rounded-3xl border border-stone-200/80 shadow-xs overflow-hidden">
            <table className="w-full text-left text-xs">
              <thead className="bg-stone-50/80 text-stone-500 uppercase tracking-wider font-bold border-b border-stone-200">
                <tr>
                  <th className="py-3.5 px-4">Batch ID</th>
                  <th className="py-3.5 px-4">Product Name</th>
                  <th className="py-3.5 px-4">MFG Date</th>
                  <th className="py-3.5 px-4">Expiry Date</th>
                  <th className="py-3.5 px-4">Remaining Shelf Life</th>
                  <th className="py-3.5 px-4">Batch Units</th>
                  <th className="py-3.5 px-4 text-right">Status Pill</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 text-stone-700">
                {filteredBatches.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="py-12 text-center text-xs text-stone-400 font-medium">
                      No inventory batches match your filter.
                    </td>
                  </tr>
                ) : (
                  filteredBatches.map((b) => (
                    <tr key={b.id} className="hover:bg-stone-50/60 transition-colors">
                      <td className="py-3.5 px-4 font-mono font-bold text-stone-900">{b.id}</td>
                      <td className="py-3.5 px-4 font-bold text-stone-900">{b.productName}</td>
                      <td className="py-3.5 px-4 text-stone-500">{b.mfgDate}</td>
                      <td className="py-3.5 px-4 font-bold text-stone-800">{b.expDate}</td>
                      <td className="py-3.5 px-4">
                        {b.daysRemaining > 0 ? (
                          <span className="font-extrabold text-stone-900">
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
                      <td className="py-3.5 px-4 text-right">
                        {b.status === "Expired" ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-rose-100 text-rose-800 border border-rose-300 font-bold text-[10px]">
                            <XCircle className="w-3 h-3" />
                            Expired
                          </span>
                        ) : b.status === "Expiring Soon" ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 border border-amber-300 font-bold text-[10px]">
                            <Clock className="w-3 h-3" />
                            Expiring Soon (&le;30d)
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300 font-bold text-[10px]">
                            <CheckCircle2 className="w-3 h-3" />
                            Fresh
                          </span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          3. VIEW B: STOCKS & WASTE HISTORY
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
                  Waste & Damage Audit History
                </h3>
                <p className="text-xs text-stone-600 mt-0.5">
                  Track bottle leakages, transit damages, and expired units. Total Recorded Loss: <strong className="text-rose-700">₹{totalWasteLoss.toLocaleString("en-IN")}</strong>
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
              <span>+ Log Wastage / Damage</span>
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
                            if (showToast) showToast("Waste record removed");
                          }}
                          className="p-1.5 rounded-lg text-stone-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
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
          MODAL: LOG WASTAGE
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
                className="p-1 rounded-lg text-stone-400 hover:text-stone-700 hover:bg-stone-100"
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
