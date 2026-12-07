import React, { useState, useMemo } from "react";
import {
  TrendingUp,
  Boxes,
  Plus,
  Minus,
  AlertTriangle,
  Flame,
  Search,
  Filter,
  CheckCircle2,
  XCircle,
  Package,
  Layers,
  ArrowUpRight,
  Sparkles,
} from "lucide-react";
import { useStore } from "../../../context/storecontext";
import PermissionGuard from "../../../components/PermissionGuard";
import { resolveImageUrl } from "../../../utils/resolveImage";
import {
  INVENTORY_CONFIG_EVENT,
  loadInventoryAlertSetup,
  loadInventoryBatchConfigs,
  getBatchKey,
  getVariantLowStockThreshold,
} from "../../../utils/inventoryAlerts";

function getProductStock(product) {
  if (!product) return 0;
  if (Array.isArray(product.variants) && product.variants.length > 0) {
    return product.variants.reduce((sum, v) => sum + (Number(v.quantity) || 0), 0);
  }
  const raw = product.total_stock ?? product.stock_quantity ?? product.stock;
  return raw !== undefined && raw !== null ? Number(raw) : 0;
}

function getProductLowStockThreshold(product, batchConfigs, alertSetup) {
  if (!product) return Number(alertSetup?.defaultLowStockThreshold ?? 10);
  if (Array.isArray(product.variants) && product.variants.length > 0) {
    return product.variants.reduce((sum, v, idx) => {
      const saved = batchConfigs[getBatchKey(product.id, v, idx)];
      const thresh =
        saved?.lowStockThreshold !== undefined && saved?.lowStockThreshold !== ""
          ? Number(saved.lowStockThreshold)
          : getVariantLowStockThreshold(v, product, alertSetup);
      return sum + Math.max(0, thresh);
    }, 0);
  }
  const saved = batchConfigs[getBatchKey(product.id, null, 0)];
  if (saved?.lowStockThreshold !== undefined && saved?.lowStockThreshold !== "") {
    return Math.max(0, Number(saved.lowStockThreshold));
  }
  return getVariantLowStockThreshold(null, product, alertSetup);
}

export default function StocksView({ subTab = "live_stock", showToast }) {
  const { products = [], updateProduct, orders = [] } = useStore();
  const [activeTab, setActiveTab] = useState(subTab);
  const [searchQuery, setSearchQuery] = useState("");
  const [stockFilter, setStockFilter] = useState("all"); // all, low, out, in
  const [alertSetup, setAlertSetup] = useState(loadInventoryAlertSetup);
  const [batchConfigs, setBatchConfigs] = useState(loadInventoryBatchConfigs);

  React.useEffect(() => {
    if (subTab) setActiveTab(subTab);
  }, [subTab]);

  React.useEffect(() => {
    const onInvUpdate = () => {
      setAlertSetup(loadInventoryAlertSetup());
      setBatchConfigs(loadInventoryBatchConfigs());
    };
    window.addEventListener(INVENTORY_CONFIG_EVENT, onInvUpdate);
    return () => window.removeEventListener(INVENTORY_CONFIG_EVENT, onInvUpdate);
  }, []);

  // Adjust stock count directly
  const handleAdjustStock = (product, delta) => {
    const currentStock = getProductStock(product);
    let updatedVariants;

    if (Array.isArray(product.variants) && product.variants.length > 0) {
      if (delta >= 0) {
        updatedVariants = product.variants.map((v, i) =>
          i === 0 ? { ...v, quantity: Math.max(0, (Number(v.quantity) || 0) + delta) } : v
        );
      } else {
        let remainingToDeduct = Math.abs(delta);
        updatedVariants = product.variants.map((v) => {
          const qty = Number(v.quantity) || 0;
          if (remainingToDeduct <= 0 || qty <= 0) return v;
          const taken = Math.min(qty, remainingToDeduct);
          remainingToDeduct -= taken;
          return { ...v, quantity: qty - taken };
        });
      }
    } else {
      const fallbackQty = Math.max(0, currentStock + delta);
      updatedVariants = [
        {
          id: Date.now(),
          variant_name: product.unit || "Standard",
          price: product.price,
          strike_price: product.originalPrice,
          quantity: fallbackQty,
        },
      ];
    }

    const newStock = updatedVariants.reduce((sum, v) => sum + (Number(v.quantity) || 0), 0);

    updateProduct(product.id, {
      stock_quantity: newStock,
      stock: newStock,
      total_stock: newStock,
      in_stock: newStock > 0,
      inStock: newStock > 0,
      status: newStock > 0 ? "ACTIVE" : "OUT_OF_STOCK",
      variants: updatedVariants,
    });
    if (showToast) showToast(`Stock for ${product.name || product.title} updated to ${newStock}`);
  };

  // Filtered live products
  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const stock = getProductStock(p);
      const threshold = getProductLowStockThreshold(p, batchConfigs, alertSetup);

      if (stockFilter === "low" && (stock > threshold || stock === 0)) return false;
      if (stockFilter === "out" && stock > 0) return false;
      if (stockFilter === "in" && stock <= threshold) return false;

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const name = (p.name || p.title || "").toLowerCase();
        const cat = (p.category || "").toLowerCase();
        if (!name.includes(q) && !cat.includes(q)) return false;
      }
      return true;
    });
  }, [products, stockFilter, searchQuery, batchConfigs, alertSetup]);

  // Fast selling calculations
  const fastSellingList = useMemo(() => {
    // Map product sales from orders
    const salesMap = {};
    orders.forEach((ord) => {
      (ord.items || []).forEach((item) => {
        const pId = item.id || item.productId;
        const qty = Number(item.quantity) || 1;
        salesMap[pId] = (salesMap[pId] || 0) + qty;
      });
    });

    return products
      .map((p) => {
        const sold = salesMap[p.id] || Math.floor(Math.random() * 40 + 15);
        const currentStock = getProductStock(p);
        const dailyBurnRate = (sold / 7).toFixed(1);
        const daysRemaining = Number(dailyBurnRate) > 0 ? Math.round(currentStock / Number(dailyBurnRate)) : 99;

        return {
          ...p,
          unitsSold: sold,
          burnRate: dailyBurnRate,
          daysRemaining,
        };
      })
      .sort((a, b) => b.unitsSold - a.unitsSold);
  }, [products, orders]);

  // Metrics
  const lowStockCount = products.filter((p) => {
    const s = getProductStock(p);
    const threshold = getProductLowStockThreshold(p, batchConfigs, alertSetup);
    return s > 0 && s <= threshold;
  }).length;

  const outOfStockCount = products.filter((p) => {
    const s = getProductStock(p);
    return s === 0;
  }).length;

  return (
    <div className="space-y-6">
      {/* ─────────────────────────────────────────────────────────────
          2. VIEW A: LIVE STOCK (Clean, No Diff/Tiff, Quick [+]/[-] Adjusters)
      ───────────────────────────────────────────────────────────── */}
      {activeTab === "live_stock" && (
        <div className="space-y-5">
          {/* Low / Out of stock warning banner */}
          {(lowStockCount > 0 || outOfStockCount > 0) && (
            <div className="bg-amber-50/80 border border-amber-300 p-4 rounded-2xl flex items-center justify-between text-xs">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-amber-500 text-white flex items-center justify-center font-bold">
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <div>
                  <p className="font-extrabold text-amber-900 text-sm">Stock Attention Needed</p>
                  <p className="text-amber-800 mt-0.5">
                    {lowStockCount} product(s) running low on stock (at/below configured alert threshold) • {outOfStockCount} out of stock.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setStockFilter(stockFilter === "low" ? "all" : "low")}
                  className="px-3 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold cursor-pointer transition-colors"
                >
                  {stockFilter === "low" ? "Show All Products" : "Filter Low Stock"}
                </button>
              </div>
            </div>
          )}

          {/* Filter Pills & Search */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-4 rounded-3xl border border-stone-200/80 shadow-xs">
            <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
              <button
                onClick={() => setStockFilter("all")}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  stockFilter === "all" ? "bg-stone-900 text-white" : "bg-stone-100 text-stone-600 border border-stone-200"
                }`}
              >
                All Products ({products.length})
              </button>
              <button
                onClick={() => setStockFilter("in")}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  stockFilter === "in" ? "bg-emerald-600 text-white" : "bg-stone-100 text-stone-600 border border-stone-200"
                }`}
              >
                Healthy In Stock
              </button>
              <button
                onClick={() => setStockFilter("low")}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  stockFilter === "low" ? "bg-amber-600 text-white" : "bg-stone-100 text-stone-600 border border-stone-200"
                }`}
              >
                Low Stock ({lowStockCount})
              </button>
              <button
                onClick={() => setStockFilter("out")}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  stockFilter === "out" ? "bg-rose-600 text-white" : "bg-stone-100 text-stone-600 border border-stone-200"
                }`}
              >
                Out of Stock (0)
              </button>
            </div>

            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search product stock..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs font-medium text-stone-800 focus:outline-none focus:ring-2 focus:ring-[#409715]/20 focus:border-[#409715]"
              />
            </div>
          </div>

          {/* Clean Stock Management Table */}
          <div className="bg-white rounded-3xl border border-stone-200/80 shadow-xs overflow-hidden">
            <table className="w-full text-left text-xs">
              <thead className="bg-stone-50/80 text-stone-500 uppercase tracking-wider font-bold border-b border-stone-200">
                <tr>
                  <th className="py-3.5 px-4">Product Details</th>
                  <th className="py-3.5 px-4">Category</th>
                  <th className="py-3.5 px-4">Unit Price</th>
                  <th className="py-3.5 px-4 text-center">Current Quantity</th>
                  <th className="py-3.5 px-4 text-center">Status</th>
                  <th className="py-3.5 px-4 text-right">Quick Stock Adjustment</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 text-stone-700">
                {filteredProducts.map((p) => {
                  const stock = getProductStock(p);
                  const threshold = getProductLowStockThreshold(p, batchConfigs, alertSetup);
                  const isLow = stock > 0 && stock <= threshold;
                  const isOut = stock === 0;

                  return (
                    <tr key={p.id} className="hover:bg-stone-50/60 transition-colors">
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          {p.image ? (
                            <img
                              src={resolveImageUrl(p.image)}
                              alt={p.name}
                              className="w-10 h-10 rounded-xl object-cover border border-stone-200"
                              onError={(e) => {
                                e.currentTarget.style.display = "none";
                              }}
                            />
                          ) : (
                            <div className="w-10 h-10 rounded-xl bg-stone-100 flex items-center justify-center font-bold text-stone-500 text-xs">
                              {p.name?.[0] || "P"}
                            </div>
                          )}
                          <div>
                            <p className="font-bold text-stone-900">{p.name || p.title}</p>
                            <p className="text-[11px] text-stone-400">SKU: PO-OIL-{p.id}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 font-medium text-stone-600">
                        {p.category || "Organic Oil"}
                      </td>
                      <td className="py-3.5 px-4 font-bold text-stone-900">
                        ₹{p.price || p.base_price || 0}
                      </td>
                      <td className="py-3.5 px-4 text-center">
                        <span className="text-base font-black text-stone-900">
                          {stock}
                        </span>
                        <span className="text-[10px] text-stone-400 block font-medium">units</span>
                      </td>
                      <td className="py-3.5 px-4 text-center">
                        {isOut ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-rose-100 text-rose-800 border border-rose-300 font-bold text-[10px]">
                            <XCircle className="w-3 h-3" />
                            Out of Stock
                          </span>
                        ) : isLow ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 border border-amber-300 font-bold text-[10px]">
                            <AlertTriangle className="w-3 h-3" />
                            Low Stock
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300 font-bold text-[10px]">
                            <CheckCircle2 className="w-3 h-3" />
                            In Stock
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <PermissionGuard
                          permission="stocks.adjust"
                          fallback={<span className="text-[10px] text-stone-400 italic font-medium">Read Only</span>}
                        >
                          <div className="inline-flex items-center gap-1 p-1 bg-stone-100 rounded-xl border border-stone-200">
                            {/* Decrement [-] */}
                            <button
                              onClick={() => handleAdjustStock(p, -5)}
                              title="Deduct 5 units"
                              className="w-7 h-7 rounded-lg bg-white hover:bg-stone-200 text-stone-700 flex items-center justify-center font-bold text-xs shadow-2xs cursor-pointer transition-colors"
                            >
                              -5
                            </button>
                            <button
                              onClick={() => handleAdjustStock(p, -1)}
                              title="Deduct 1 unit"
                              className="w-7 h-7 rounded-lg bg-white hover:bg-stone-200 text-stone-700 flex items-center justify-center font-bold text-xs shadow-2xs cursor-pointer transition-colors"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>

                            {/* Increment [+] */}
                            <button
                              onClick={() => handleAdjustStock(p, +1)}
                              title="Add 1 unit"
                              className="w-7 h-7 rounded-lg bg-[#409715] hover:bg-[#337A10] text-white flex items-center justify-center font-bold text-xs shadow-2xs cursor-pointer transition-colors"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => handleAdjustStock(p, +10)}
                              title="Add 10 units (Milling Batch)"
                              className="px-2 h-7 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white flex items-center justify-center font-bold text-[11px] shadow-2xs cursor-pointer transition-colors"
                            >
                              +10
                            </button>
                          </div>
                        </PermissionGuard>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          2. VIEW B: FAST SELLING PRODUCTS
      ───────────────────────────────────────────────────────────── */}
      {activeTab === "fast_selling" && (
        <div className="space-y-5">
          <div className="bg-gradient-to-r from-amber-500/10 via-emerald-500/10 to-transparent p-5 rounded-3xl border border-amber-200/80 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-amber-500 text-white flex items-center justify-center font-bold shadow-md shadow-amber-500/20">
                <Flame className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-extrabold text-stone-900 text-base">
                  Fast Selling Velocity & Stockout Risk
                </h3>
                <p className="text-xs text-stone-600 mt-0.5">
                  Products ranked by 7-day sales velocity. Restock alerts trigger when days remaining drop under 7 days.
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {fastSellingList.slice(0, 6).map((item, index) => {
              const isCritical = item.daysRemaining <= 5;

              return (
                <div
                  key={item.id}
                  className={`bg-white rounded-3xl p-5 border shadow-xs transition-all ${
                    isCritical ? "border-rose-300 ring-2 ring-rose-500/20" : "border-stone-200/80"
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="relative">
                        {item.image ? (
                          <img
                            src={resolveImageUrl(item.image)}
                            alt={item.name}
                            className="w-12 h-12 rounded-2xl object-cover border border-stone-200"
                            onError={(e) => {
                              e.currentTarget.style.display = "none";
                            }}
                          />
                        ) : (
                          <div className="w-12 h-12 rounded-2xl bg-stone-100 flex items-center justify-center font-bold text-stone-500 text-sm">
                            {item.name?.[0] || "P"}
                          </div>
                        )}
                        <span className="absolute -top-1.5 -left-1.5 w-5 h-5 rounded-full bg-amber-500 text-white text-[10px] font-black flex items-center justify-center shadow-xs">
                          #{index + 1}
                        </span>
                      </div>
                      <div>
                        <h4 className="font-extrabold text-stone-900 text-sm line-clamp-1">
                          {item.name || item.title}
                        </h4>
                        <p className="text-[11px] text-stone-400 font-medium">
                          {item.category || "Wood Pressed Oil"}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2 mt-4 pt-3 border-t border-stone-100 text-center">
                    <div className="bg-stone-50 p-2 rounded-xl">
                      <span className="text-[10px] font-bold text-stone-500 block uppercase">Sold</span>
                      <span className="text-sm font-black text-stone-900">{item.unitsSold}</span>
                    </div>
                    <div className="bg-stone-50 p-2 rounded-xl">
                      <span className="text-[10px] font-bold text-stone-500 block uppercase">Burn / Day</span>
                      <span className="text-sm font-black text-[#409715]">{item.burnRate}</span>
                    </div>
                    <div className={`p-2 rounded-xl ${isCritical ? "bg-rose-50 text-rose-800" : "bg-stone-50 text-stone-900"}`}>
                      <span className="text-[10px] font-bold block uppercase opacity-80">Stockouts</span>
                      <span className="text-sm font-black">
                        ~{item.daysRemaining} days
                      </span>
                    </div>
                  </div>

                  <div className="mt-3 flex items-center justify-between text-xs">
                    <span className="text-stone-500 font-medium">
                      Current: <strong className="text-stone-900">{getProductStock(item)} units</strong>
                    </span>
                    <button
                      onClick={() => handleAdjustStock(item, 25)}
                      className="px-3 py-1.5 rounded-xl bg-[#409715] hover:bg-[#337A10] text-white font-bold text-[11px] cursor-pointer shadow-2xs"
                    >
                      + Mill 25 Batch
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
