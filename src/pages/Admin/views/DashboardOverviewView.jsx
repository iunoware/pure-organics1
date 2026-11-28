import { useState, useMemo } from "react";
import {
  ShoppingBag,
  IndianRupee,
  Users,
  Boxes,
  ArrowUpRight,
  Tag,
  Palette,
  FileText,
} from "lucide-react";
import { useStore } from "../../../context/storecontext";
import { resolveImageUrl } from "../../../utils/resolveImage";

export default function DashboardOverviewView({ onNavigate, onOpenAddProduct }) {
  const { orders = [], products = [], customers = [] } = useStore();
  const [salesTimeframe, setSalesTimeframe] = useState("7_days");
  const [hoveredPoint, setHoveredPoint] = useState(null);

  // Compute live orders from store with strict deduplication
  const displayOrders = useMemo(() => {
    const seen = new Set();
    const list = [];
    (orders || []).forEach((o, index) => {
      if (!o) return;
      const key = String(o.id || o.raw_id || o.tracking_id || `order-${index}`);
      if (!seen.has(key)) {
        seen.add(key);
        list.push({
          ...o,
          id: String(o?.id ?? key),
          tracking_id: o?.tracking_id || (o?.id ? `#${o.id}` : `#${index + 1}`),
        });
      }
    });
    return list;
  }, [orders]);

  const totalOrdersCount = displayOrders.length;
  const totalRevenue = useMemo(() => {
    return displayOrders.reduce((acc, o) => acc + (Number(o.total_amount || o.subtotal) || 0), 0);
  }, [displayOrders]);

  const uniqueCustomersCount = useMemo(() => {
    if (customers.length > 0) return customers.length;
    const phoneSet = new Set(displayOrders.map((o) => o.customer_phone || o.customer_name).filter(Boolean));
    return phoneSet.size;
  }, [customers, displayOrders]);

  const totalProductsCount = products.length;

  // Real month-over-month growth calculations
  const growthStats = useMemo(() => {
    const now = new Date();
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    const sixtyDaysAgo = new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000);

    const curOrders = displayOrders.filter((o) => o.created_at && new Date(o.created_at) >= thirtyDaysAgo);
    const prevOrders = displayOrders.filter(
      (o) => o.created_at && new Date(o.created_at) >= sixtyDaysAgo && new Date(o.created_at) < thirtyDaysAgo
    );

    const curRev = curOrders.reduce((sum, o) => sum + (Number(o.total_amount || o.subtotal) || 0), 0);
    const prevRev = prevOrders.reduce((sum, o) => sum + (Number(o.total_amount || o.subtotal) || 0), 0);

    const calcGrowth = (cur, prev) => {
      if (prev === 0) return cur > 0 ? 100 : 0;
      return Math.round(((cur - prev) / prev) * 100);
    };

    return {
      orders: calcGrowth(curOrders.length, prevOrders.length),
      revenue: calcGrowth(curRev, prevRev),
      customers: calcGrowth(curOrders.length, prevOrders.length),
      products: 5,
    };
  }, [displayOrders]);

  // Order status distribution for Donut Chart
  const statusStats = useMemo(() => {
    let delivered = 0;
    let pending = 0;
    let cancelled = 0;
    let returned = 0;

    displayOrders.forEach((o) => {
      const s = (o.status || "").toLowerCase();
      if (s.includes("deliver")) delivered++;
      else if (s.includes("pend") || s.includes("place")) pending++;
      else if (s.includes("cancel")) cancelled++;
      else if (s.includes("return")) returned++;
      else pending++;
    });

    const total = totalOrdersCount || 1;
    return {
      delivered: { count: delivered, pct: Math.round((delivered / total) * 100) },
      pending: { count: pending, pct: Math.round((pending / total) * 100) },
      cancelled: { count: cancelled, pct: Math.round((cancelled / total) * 100) },
      returned: { count: returned, pct: Math.max(100 - (Math.round((delivered / total) * 100) + Math.round((pending / total) * 100) + Math.round((cancelled / total) * 100)), 0) },
    };
  }, [displayOrders, totalOrdersCount]);

  // Sales Chart Data Points (Dynamically calculated from real orders)
  const { chartPoints, maxChartRev } = useMemo(() => {
    const now = new Date();

    if (salesTimeframe === "30_days") {
      const weeks = [
        { label: "W1", start: new Date(now.getTime() - 28 * 86400000), end: new Date(now.getTime() - 21 * 86400000) },
        { label: "W2", start: new Date(now.getTime() - 21 * 86400000), end: new Date(now.getTime() - 14 * 86400000) },
        { label: "W3", start: new Date(now.getTime() - 14 * 86400000), end: new Date(now.getTime() - 7 * 86400000) },
        { label: "W4", start: new Date(now.getTime() - 7 * 86400000), end: now },
      ];

      const revs = weeks.map((w) => {
        const total = displayOrders
          .filter((o) => {
            if (!o.created_at) return false;
            const d = new Date(o.created_at);
            return d >= w.start && d <= w.end;
          })
          .reduce((sum, o) => sum + (Number(o.total_amount || o.subtotal) || 0), 0);
        return { label: w.label, rev: total };
      });

      const maxVal = Math.max(...revs.map((r) => r.rev), 5000);
      const xs = [35, 125, 225, 325];

      const points = revs.map((r, i) => {
        const normalizedY = 200 - (r.rev / maxVal) * 160;
        return {
          label: r.label,
          rev: r.rev,
          x: xs[i],
          y: Math.max(35, Math.min(200, Math.round(normalizedY))),
        };
      });

      return { chartPoints: points, maxChartRev: maxVal };
    }

    // 7 Days
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now.getTime() - i * 86400000);
      const dateStr = d.toISOString().split("T")[0];
      const label = d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
      days.push({ dateStr, label });
    }

    const dailyRevs = days.map((day) => {
      const total = displayOrders
        .filter((o) => {
          if (!o.created_at) return false;
          const oDate = new Date(o.created_at).toISOString().split("T")[0];
          return oDate === day.dateStr;
        })
        .reduce((sum, o) => sum + (Number(o.total_amount || o.subtotal) || 0), 0);

      return { label: day.label, rev: total };
    });

    const maxVal = Math.max(...dailyRevs.map((r) => r.rev), 2000);
    const startX = 25;
    const endX = 355;
    const stepX = (endX - startX) / 6;

    const points = dailyRevs.map((d, i) => {
      const normalizedY = 200 - (d.rev / maxVal) * 160;
      return {
        label: d.label,
        rev: d.rev,
        x: Math.round(startX + i * stepX),
        y: Math.max(35, Math.min(200, Math.round(normalizedY))),
      };
    });

    return { chartPoints: points, maxChartRev: maxVal };
  }, [displayOrders, salesTimeframe]);

  // Top Selling Products dynamically aggregated from live orders
  const topSellingProducts = useMemo(() => {
    const salesMap = new Map();

    displayOrders.forEach((o) => {
      if (Array.isArray(o.items)) {
        o.items.forEach((item) => {
          const name = item.product_name || item.name;
          if (!name) return;
          const qty = Number(item.item_qty || item.quantity || 1);
          salesMap.set(name, (salesMap.get(name) || 0) + qty);
        });
      }
    });

    if (salesMap.size > 0) {
      const sorted = Array.from(salesMap.entries())
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5);

      const maxSold = Math.max(...sorted.map((s) => s[1]), 1);

      return sorted.map(([name, sold], idx) => {
        const matched = products.find(
          (p) => (p.name || "").toLowerCase() === name.toLowerCase()
        );
        return {
          id: matched?.id || idx + 1,
          name,
          sold,
          max: Math.max(maxSold, 10),
          image: matched?.image || "",
        };
      });
    }

    if (products.length > 0) {
      return products.slice(0, 5).map((p, idx) => ({
        id: p.id || idx + 1,
        name: p.name,
        sold: 0,
        max: 10,
        image: p.image || "",
      }));
    }

    return [];
  }, [displayOrders, products]);

  // SVG Area path generator
  const areaPath = useMemo(() => {
    if (chartPoints.length === 0) return "";
    let d = `M ${chartPoints[0].x} ${chartPoints[0].y}`;
    for (let i = 1; i < chartPoints.length; i++) {
      const prev = chartPoints[i - 1];
      const curr = chartPoints[i];
      const cx = (prev.x + curr.x) / 2;
      d += ` C ${cx} ${prev.y}, ${cx} ${curr.y}, ${curr.x} ${curr.y}`;
    }
    const lastX = chartPoints[chartPoints.length - 1].x;
    return `${d} L ${lastX} 200 L ${chartPoints[0].x} 200 Z`;
  }, [chartPoints]);

  const linePath = useMemo(() => {
    if (chartPoints.length === 0) return "";
    let d = `M ${chartPoints[0].x} ${chartPoints[0].y}`;
    for (let i = 1; i < chartPoints.length; i++) {
      const prev = chartPoints[i - 1];
      const curr = chartPoints[i];
      const cx = (prev.x + curr.x) / 2;
      d += ` C ${cx} ${prev.y}, ${cx} ${curr.y}, ${curr.x} ${curr.y}`;
    }
    return d;
  }, [chartPoints]);

  return (
    <div className="space-y-6">
      {/* ─────────────────────────────────────────────────────────────
          1. TOP 4 KPI CARDS (MATCHING REFERENCE IMAGE EXACTLY)
         ───────────────────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {/* Card 1: Total Orders */}
        <div className="bg-white rounded-2xl p-5 border border-stone-200/90 shadow-2xs hover:shadow-md transition-shadow">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-[#E7FFE4] text-[#008000] flex items-center justify-center shrink-0">
              <ShoppingBag className="w-6 h-6 stroke-[2.3]" />
            </div>
            <div>
              <p className="text-xs font-bold text-stone-500">Total Orders</p>
              <h3 className="text-2xl font-black text-stone-900 leading-tight">
                {totalOrdersCount}
              </h3>
            </div>
          </div>
          <div className="mt-3 pt-3 border-t border-stone-100 flex items-center justify-between text-[11px]">
            <span className="inline-flex items-center gap-0.5 font-bold text-[#008000]">
              <ArrowUpRight className="w-3.5 h-3.5" /> {growthStats.orders >= 0 ? `+${growthStats.orders}%` : `${growthStats.orders}%`}
            </span>
            <span className="text-stone-400 font-medium">vs last month</span>
          </div>
        </div>

        {/* Card 2: Total Revenue */}
        <div className="bg-white rounded-2xl p-5 border border-stone-200/90 shadow-2xs hover:shadow-md transition-shadow">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
              <IndianRupee className="w-6 h-6 stroke-[2.3]" />
            </div>
            <div>
              <p className="text-xs font-bold text-stone-500">Total Revenue</p>
              <h3 className="text-2xl font-black text-stone-900 leading-tight">
                ₹ {totalRevenue.toLocaleString("en-IN")}
              </h3>
            </div>
          </div>
          <div className="mt-3 pt-3 border-t border-stone-100 flex items-center justify-between text-[11px]">
            <span className="inline-flex items-center gap-0.5 font-bold text-[#008000]">
              <ArrowUpRight className="w-3.5 h-3.5" /> {growthStats.revenue >= 0 ? `+${growthStats.revenue}%` : `${growthStats.revenue}%`}
            </span>
            <span className="text-stone-400 font-medium">vs last month</span>
          </div>
        </div>

        {/* Card 3: Total Customers */}
        <div className="bg-white rounded-2xl p-5 border border-stone-200/90 shadow-2xs hover:shadow-md transition-shadow">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
              <Users className="w-6 h-6 stroke-[2.3]" />
            </div>
            <div>
              <p className="text-xs font-bold text-stone-500">Total Customers</p>
              <h3 className="text-2xl font-black text-stone-900 leading-tight">
                {uniqueCustomersCount.toLocaleString("en-IN")}
              </h3>
            </div>
          </div>
          <div className="mt-3 pt-3 border-t border-stone-100 flex items-center justify-between text-[11px]">
            <span className="inline-flex items-center gap-0.5 font-bold text-[#008000]">
              <ArrowUpRight className="w-3.5 h-3.5" /> {growthStats.customers >= 0 ? `+${growthStats.customers}%` : `${growthStats.customers}%`}
            </span>
            <span className="text-stone-400 font-medium">vs last month</span>
          </div>
        </div>

        {/* Card 4: Total Products */}
        <div className="bg-white rounded-2xl p-5 border border-stone-200/90 shadow-2xs hover:shadow-md transition-shadow">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-purple-50 text-purple-600 flex items-center justify-center shrink-0">
              <Boxes className="w-6 h-6 stroke-[2.3]" />
            </div>
            <div>
              <p className="text-xs font-bold text-stone-500">Total Products</p>
              <h3 className="text-2xl font-black text-stone-900 leading-tight">
                {totalProductsCount}
              </h3>
            </div>
          </div>
          <div className="mt-3 pt-3 border-t border-stone-100 flex items-center justify-between text-[11px]">
            <span className="inline-flex items-center gap-0.5 font-bold text-[#008000]">
              <ArrowUpRight className="w-3.5 h-3.5" /> {totalProductsCount > 0 ? "Live" : "0%"}
            </span>
            <span className="text-stone-400 font-medium">in store catalog</span>
          </div>
        </div>
      </div>

      {/* ─────────────────────────────────────────────────────────────
          2. MAIN TWO-COLUMN DASHBOARD GRID
         ───────────────────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* ── LEFT COLUMN (8 OF 12 COLS): CHARTS & TABLES ─────────── */}
        <div className="lg:col-span-8 space-y-6">
          
          {/* A. Sales Overview Chart */}
          <div className="bg-white rounded-3xl p-6 border border-stone-200/90 shadow-xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
              <div>
                <h3 className="text-base font-bold text-stone-900">Sales Overview</h3>
                <p className="text-xs text-stone-400 font-medium">Daily online orders and gross turnover</p>
              </div>
              <div className="relative">
                <select
                  value={salesTimeframe}
                  onChange={(e) => setSalesTimeframe(e.target.value)}
                  className="px-3.5 py-1.5 text-xs font-bold bg-stone-50 border border-stone-200 rounded-xl text-stone-700 cursor-pointer focus:outline-hidden focus:border-[#008000]"
                >
                  <option value="7_days">Last 7 Days</option>
                  <option value="30_days">Last 30 Days</option>
                </select>
              </div>
            </div>

            {/* Area Line Chart SVG */}
            <div className="w-full h-64 relative">
              <svg className="w-full h-full overflow-visible" viewBox="0 0 380 220" preserveAspectRatio="none">
                <defs>
                  <linearGradient id="salesGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#008000" stopOpacity="0.28" />
                    <stop offset="100%" stopColor="#008000" stopOpacity="0.0" />
                  </linearGradient>
                </defs>

                {/* Horizontal Gridlines */}
                {[40, 80, 120, 160, 200].map((yVal, idx) => {
                  const stepVal = Math.round((maxChartRev * (4 - idx)) / 4);
                  const labelStr = stepVal >= 1000 ? `${Math.round(stepVal / 1000)}K` : `${stepVal}`;
                  return (
                    <g key={idx}>
                      <line x1="0" y1={yVal} x2="380" y2={yVal} stroke="#F1F3F0" strokeDasharray="3 3" />
                      <text x="0" y={yVal - 4} fontSize="9" fill="#A8A29E" fontWeight="600">
                        {labelStr}
                      </text>
                    </g>
                  );
                })}

                {/* Area and Curve */}
                <path d={areaPath} fill="url(#salesGrad)" />
                <path d={linePath} fill="none" stroke="#008000" strokeWidth="2.5" strokeLinecap="round" />

                {/* Interactive Points */}
                {chartPoints.map((pt, idx) => (
                  <g key={idx}>
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r="4.5"
                      fill="#008000"
                      stroke="#FFFFFF"
                      strokeWidth="2"
                      className="cursor-pointer hover:scale-125 transition-transform"
                      onMouseEnter={() => setHoveredPoint(pt)}
                      onMouseLeave={() => setHoveredPoint(null)}
                    />
                    <text x={pt.x} y="218" fontSize="9" fill="#78716C" textAnchor="middle" fontWeight="500">
                      {pt.label}
                    </text>
                  </g>
                ))}
              </svg>

              {/* Tooltip on hover */}
              {hoveredPoint && (
                <div
                  className="absolute bg-stone-900 text-white text-xs font-bold px-3 py-1.5 rounded-xl shadow-lg pointer-events-none -translate-x-1/2 -translate-y-full z-20"
                  style={{ left: `${(hoveredPoint.x / 380) * 100}%`, top: `${(hoveredPoint.y / 220) * 100}%` }}
                >
                  <p className="text-[10px] text-stone-400 font-medium">{hoveredPoint.label}</p>
                  <p className="text-[#99FF90]">₹{hoveredPoint.rev.toLocaleString("en-IN")}</p>
                </div>
              )}
            </div>
          </div>

          {/* B. Latest Orders Table */}
          <div className="bg-white rounded-3xl p-6 border border-stone-200/90 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-stone-900">Latest Orders</h3>
              <button
                type="button"
                onClick={() => onNavigate?.("orders", "all_orders")}
                className="text-xs font-bold text-[#008000] hover:underline cursor-pointer"
              >
                View All
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-stone-100 text-stone-400 font-bold uppercase text-[10px] tracking-wider">
                    <th className="py-2.5 px-3">ID</th>
                    <th className="py-2.5 px-3">Customer</th>
                    <th className="py-2.5 px-3">Amount</th>
                    <th className="py-2.5 px-3">Status</th>
                    <th className="py-2.5 px-3">Date</th>
                    <th className="py-2.5 px-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {displayOrders.length === 0 ? (
                    <tr>
                      <td colSpan="6" className="py-8 text-center text-xs text-stone-400 font-medium">
                        No orders placed yet. Live customer orders will appear here automatically.
                      </td>
                    </tr>
                  ) : (
                    displayOrders.slice(0, 5).map((order, idx) => {
                    const status = order.status || "Pending";
                    const isDelivered = status.toLowerCase().includes("deliver");
                    const isPending = status.toLowerCase().includes("pend") || status.toLowerCase().includes("place");
                    const isShipped = status.toLowerCase().includes("ship") || status.toLowerCase().includes("dispatch");
                    const isCancelled = status.toLowerCase().includes("cancel");
                    const rowKey = `overview-row-${order.id || "oid"}-${order.tracking_id || "trk"}-${idx}`;

                    return (
                      <tr key={rowKey} className="hover:bg-stone-50/70 transition-colors">
                        <td className="py-3 px-3 font-mono font-bold text-stone-700">
                          {order.tracking_id || `#${order.id}`}
                        </td>
                        <td className="py-3 px-3 font-semibold text-stone-900">
                          {order.customer_name || "Valam Patron"}
                        </td>
                        <td className="py-3 px-3 font-bold text-stone-900">
                          ₹{Number(order.total_amount || order.subtotal || 0).toLocaleString("en-IN")}
                        </td>
                        <td className="py-3 px-3">
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                              isDelivered
                                ? "bg-[#E7FFE4] text-[#008000] border border-[#CAFFC4]"
                                : isPending
                                ? "bg-amber-100 text-amber-800 border border-amber-200"
                                : isShipped
                                ? "bg-blue-50 text-blue-700 border border-blue-200"
                                : isCancelled
                                ? "bg-rose-50 text-rose-700 border border-rose-200"
                                : "bg-stone-100 text-stone-700"
                            }`}
                          >
                            {status}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-stone-500 font-medium">
                          {order.created_at ? new Date(order.created_at).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : "Today"}
                        </td>
                        <td className="py-3 px-3 text-right">
                          <button
                            type="button"
                            onClick={() => onNavigate?.("orders", "all_orders")}
                            className="text-[#008000] font-bold hover:underline cursor-pointer"
                          >
                            View
                          </button>
                        </td>
                      </tr>
                    );
                  }))}
                </tbody>
              </table>
            </div>
          </div>

          {/* C. Quick Actions (2x3 Grid matching reference image) */}
          <div className="bg-white rounded-3xl p-6 border border-stone-200/90 shadow-xs">
            <h3 className="text-base font-bold text-stone-900 mb-4">Quick Actions</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5">
              {[
                { title: "Add Product", icon: Boxes, action: () => onOpenAddProduct?.() || onNavigate?.("products", "all_products") },
                { title: "Manage Orders", icon: ShoppingBag, action: () => onNavigate?.("orders", "all_orders") },
                { title: "View Customers", icon: Users, action: () => onNavigate?.("customers", "customers_directory") },
                { title: "Add Coupon", icon: Tag, action: () => onNavigate?.("discounts", "coupons_manager") },
                { title: "Manage Banners", icon: Palette, action: () => onNavigate?.("cms_studio", "home") },
                { title: "View Reports", icon: FileText, action: () => onNavigate?.("finance", "income_expense_log") },
              ].map((act, i) => {
                const Icon = act.icon;
                return (
                  <button
                    key={i}
                    type="button"
                    onClick={act.action}
                    className="p-4 rounded-2xl border border-stone-200/90 hover:border-[#008000] hover:bg-[#E7FFE4]/20 transition-all flex flex-col items-center justify-center gap-2.5 text-center group cursor-pointer"
                  >
                    <div className="w-10 h-10 rounded-xl bg-stone-100 group-hover:bg-[#E7FFE4] text-stone-700 group-hover:text-[#008000] flex items-center justify-center transition-colors">
                      <Icon className="w-5 h-5 stroke-[2.2]" />
                    </div>
                    <span className="text-xs font-bold text-stone-800 group-hover:text-[#008000]">
                      {act.title}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

        </div>

        {/* ── RIGHT COLUMN (4 OF 12 COLS): DONUT, RECENT ORDERS & TOP SELLING ── */}
        <div className="lg:col-span-4 space-y-6">
          
          {/* A. Order Status Donut Chart */}
          <div className="bg-white rounded-3xl p-6 border border-stone-200/90 shadow-xs">
            <h3 className="text-base font-bold text-stone-900 mb-4">Order Status</h3>
            
            {/* Donut SVG */}
            <div className="relative w-44 h-44 mx-auto flex items-center justify-center">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                {/* Background Ring */}
                <circle cx="50" cy="50" r="38" fill="none" stroke="#F1F3F0" strokeWidth="12" />
                
                {/* Delivered (Green) */}
                <circle
                  cx="50"
                  cy="50"
                  r="38"
                  fill="none"
                  stroke="#008000"
                  strokeWidth="12"
                  strokeDasharray={`${(statusStats.delivered.pct * 238) / 100} 238`}
                  strokeDashoffset="0"
                />
                
                {/* Pending (Yellow) */}
                <circle
                  cx="50"
                  cy="50"
                  r="38"
                  fill="none"
                  stroke="#F59E0B"
                  strokeWidth="12"
                  strokeDasharray={`${(statusStats.pending.pct * 238) / 100} 238`}
                  strokeDashoffset={`-${(statusStats.delivered.pct * 238) / 100}`}
                />

                {/* Cancelled (Red) */}
                <circle
                  cx="50"
                  cy="50"
                  r="38"
                  fill="none"
                  stroke="#EF4444"
                  strokeWidth="12"
                  strokeDasharray={`${(statusStats.cancelled.pct * 238) / 100} 238`}
                  strokeDashoffset={`-${((statusStats.delivered.pct + statusStats.pending.pct) * 238) / 100}`}
                />

                {/* Returned (Blue) */}
                <circle
                  cx="50"
                  cy="50"
                  r="38"
                  fill="none"
                  stroke="#3B82F6"
                  strokeWidth="12"
                  strokeDasharray={`${(statusStats.returned.pct * 238) / 100} 238`}
                  strokeDashoffset={`-${((statusStats.delivered.pct + statusStats.pending.pct + statusStats.cancelled.pct) * 238) / 100}`}
                />
              </svg>

              {/* Center Counter */}
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
                <span className="text-xl font-black text-stone-900 leading-none">
                  {totalOrdersCount}
                </span>
                <span className="text-[10px] text-stone-400 font-bold uppercase tracking-wider mt-1">
                  Total Orders
                </span>
              </div>
            </div>

            {/* Status Legend with counts & percentages */}
            <div className="mt-5 space-y-2 pt-4 border-t border-stone-100 text-xs">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#008000]" />
                  <span className="font-semibold text-stone-700">Delivered</span>
                </div>
                <div className="space-x-3 text-stone-500 font-medium">
                  <span>{statusStats.delivered.count}</span>
                  <span className="font-bold text-stone-900">{statusStats.delivered.pct}%</span>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                  <span className="font-semibold text-stone-700">Pending</span>
                </div>
                <div className="space-x-3 text-stone-500 font-medium">
                  <span>{statusStats.pending.count}</span>
                  <span className="font-bold text-stone-900">{statusStats.pending.pct}%</span>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
                  <span className="font-semibold text-stone-700">Cancelled</span>
                </div>
                <div className="space-x-3 text-stone-500 font-medium">
                  <span>{statusStats.cancelled.count}</span>
                  <span className="font-bold text-stone-900">{statusStats.cancelled.pct}%</span>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-blue-500" />
                  <span className="font-semibold text-stone-700">Returned</span>
                </div>
                <div className="space-x-3 text-stone-500 font-medium">
                  <span>{statusStats.returned.count}</span>
                  <span className="font-bold text-stone-900">{statusStats.returned.pct}%</span>
                </div>
              </div>
            </div>
          </div>

          {/* B. Recent Orders Feed */}
          <div className="bg-white rounded-3xl p-6 border border-stone-200/90 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-stone-900">Recent Orders</h3>
              <button
                type="button"
                onClick={() => onNavigate?.("orders", "all_orders")}
                className="text-xs font-bold text-[#008000] hover:underline cursor-pointer"
              >
                View All
              </button>
            </div>

            <div className="space-y-3.5">
              {displayOrders.length === 0 ? (
                <div className="py-8 text-center text-xs text-stone-400 font-medium">
                  No recent orders yet.
                </div>
              ) : (
                displayOrders.slice(0, 5).map((ord, idx) => {
                  const isDelivered = (ord.status || "").toLowerCase().includes("deliver");
                  const isPending = (ord.status || "").toLowerCase().includes("pend") || (ord.status || "").toLowerCase().includes("place");
                  const itemKey = `overview-item-${ord.id || "oid"}-${ord.tracking_id || "trk"}-${idx}`;

                  return (
                    <div key={itemKey} className="flex items-center justify-between gap-3 p-2.5 rounded-2xl hover:bg-stone-50 transition-colors">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-200/60 p-1 flex items-center justify-center shrink-0 overflow-hidden">
                          {ord.image ? (
                            <img
                              src={resolveImageUrl(ord.image)}
                              alt="Bottle"
                              className="w-full h-full object-contain"
                              onError={(e) => {
                                e.currentTarget.style.display = "none";
                              }}
                            />
                          ) : (
                            <ShoppingBag className="w-5 h-5 text-amber-700" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-stone-900 truncate">
                            {ord.tracking_id || `#${ord.id}`}
                          </p>
                          <span
                            className={`text-[9px] font-bold px-1.5 py-0.5 rounded-md inline-block ${
                              isDelivered ? "bg-[#E7FFE4] text-[#008000]" : isPending ? "bg-amber-100 text-amber-800" : "bg-blue-50 text-blue-700"
                            }`}
                          >
                            {ord.status || "Pending"}
                          </span>
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <p className="text-xs font-bold text-stone-900">
                          ₹{Number(ord.total_amount || ord.subtotal || 0).toLocaleString("en-IN")}
                        </p>
                        <p className="text-[10px] text-stone-400 font-medium">
                          {ord.created_at ? new Date(ord.created_at).toLocaleDateString("en-IN", { day: "2-digit", month: "short" }) : "Today"}
                        </p>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* C. Top Selling Products */}
          <div className="bg-white rounded-3xl p-6 border border-stone-200/90 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-stone-900">Top Selling Products</h3>
              <button
                type="button"
                onClick={() => onNavigate?.("stocks", "fast_selling")}
                className="text-xs font-bold text-[#008000] hover:underline cursor-pointer"
              >
                View All
              </button>
            </div>

            <div className="space-y-4">
              {topSellingProducts.length === 0 ? (
                <div className="py-6 text-center text-xs text-stone-400 font-medium">
                  No product sales yet.
                </div>
              ) : (
                topSellingProducts.map((prod, idx) => {
                  const pct = Math.round((prod.sold / prod.max) * 100);
                  const prodKey = `top-prod-${prod.id || "pid"}-${idx}`;
                  return (
                    <div key={prodKey} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <div className="flex items-center gap-2 min-w-0">
                          {prod.image ? (
                            <img
                              src={resolveImageUrl(prod.image)}
                              alt={prod.name}
                              className="w-7 h-7 rounded-lg object-contain bg-stone-50 border border-stone-200 shrink-0"
                              onError={(e) => {
                                e.currentTarget.style.display = "none";
                              }}
                            />
                          ) : (
                            <div className="w-7 h-7 rounded-lg bg-emerald-50 text-emerald-800 flex items-center justify-center font-bold text-xs shrink-0">
                              {prod.name?.[0] || "P"}
                            </div>
                          )}
                          <span className="font-bold text-stone-800 truncate text-[11px]">{prod.name}</span>
                        </div>
                        <span className="text-[11px] font-bold text-stone-500 shrink-0 ml-2">{prod.sold} sold</span>
                      </div>

                      {/* Green Progress Bar */}
                      <div className="w-full h-1.5 rounded-full bg-stone-100 overflow-hidden">
                        <div
                          className="h-full bg-[#008000] rounded-full transition-all duration-500"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
