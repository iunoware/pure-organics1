import { useState, useMemo } from "react";
import {
  ShoppingBag,
  IndianRupee,
  Users,
  Fish,
  ArrowUpRight,
  Truck,
  Palette,
  FileText,
  Plus,
} from "lucide-react";
import { useSeafood } from "../../../context/SeafoodContext";
import { resolveMediaUrl } from "../../../utils/resolveMedia";

export default function DashboardOverviewView({ onNavigate }) {
  const {
    adminOrders = [],
    products = [],
    adminCustomers = [],
  } = useSeafood();

  const [salesTimeframe, setSalesTimeframe] = useState("7_days");
  const [hoveredPoint, setHoveredPoint] = useState(null);

  const displayOrders = useMemo(() => {
    const seen = new Set();
    const list = [];
    (adminOrders || []).forEach((o, index) => {
      if (!o) return;
      const key = String(o.id || o.order_code || `order-${index}`);
      if (!seen.has(key)) {
        seen.add(key);
        list.push({
          ...o,
          id: String(o.id ?? key),
          order_code: o.order_code || `#${o.id || index + 1}`,
        });
      }
    });
    return list;
  }, [adminOrders]);

  const totalOrdersCount = displayOrders.length;
  const totalRevenue = useMemo(
    () => displayOrders.reduce((acc, o) => acc + Number(o.total_amount || 0), 0),
    [displayOrders]
  );

  const uniqueCustomersCount = useMemo(() => {
    if (adminCustomers.length > 0) return adminCustomers.length;
    const phones = new Set(
      displayOrders.map((o) => o.customer_phone || o.customer_name).filter(Boolean)
    );
    return phones.size;
  }, [adminCustomers, displayOrders]);

  const growthStats = useMemo(() => {
    const now = Date.now();
    const d30 = now - 30 * 24 * 60 * 60 * 1000;
    const d60 = now - 60 * 24 * 60 * 60 * 1000;
    const cur = displayOrders.filter((o) => o.created_at && new Date(o.created_at).getTime() >= d30);
    const prev = displayOrders.filter(
      (o) =>
        o.created_at &&
        new Date(o.created_at).getTime() >= d60 &&
        new Date(o.created_at).getTime() < d30
    );
    const curRev = cur.reduce((s, o) => s + Number(o.total_amount || 0), 0);
    const prevRev = prev.reduce((s, o) => s + Number(o.total_amount || 0), 0);
    const pct = (a, b) => (b === 0 ? (a > 0 ? 100 : 0) : Math.round(((a - b) / b) * 100));
    return {
      orders: pct(cur.length, prev.length),
      revenue: pct(curRev, prevRev),
      customers: pct(cur.length, prev.length),
    };
  }, [displayOrders]);

  const statusStats = useMemo(() => {
    let delivered = 0;
    let pending = 0;
    let dispatched = 0;
    let cancelled = 0;
    displayOrders.forEach((o) => {
      const s = String(o.order_status || "").toUpperCase();
      if (s.includes("DELIVER")) delivered++;
      else if (s.includes("OUT") || s.includes("DISPATCH") || s.includes("SHIP")) dispatched++;
      else if (s.includes("CANCEL")) cancelled++;
      else pending++;
    });
    const total = totalOrdersCount || 1;
    const pct = (n) => Math.round((n / total) * 100);
    return {
      delivered: { count: delivered, pct: pct(delivered) },
      pending: { count: pending, pct: pct(pending) },
      dispatched: { count: dispatched, pct: pct(dispatched) },
      cancelled: { count: cancelled, pct: pct(cancelled) },
    };
  }, [displayOrders, totalOrdersCount]);

  // Daily Revenue Chart Series (Last 7 or 30 Days condensed to 7 points)
  const { chartPoints, maxChartRev, linePath, areaPath } = useMemo(() => {
    const daysCount = salesTimeframe === "30_days" ? 30 : 7;
    const buckets = [];
    for (let i = daysCount - 1; i >= 0; i--) {
      const d = new Date();
      d.setHours(0, 0, 0, 0);
      d.setDate(d.getDate() - i);
      buckets.push({
        key: d.toISOString().slice(0, 10),
        label: d.toLocaleDateString("en-IN", { day: "2-digit", month: "short" }),
        rev: 0,
      });
    }
    const bucketMap = new Map(buckets.map((b) => [b.key, b]));
    displayOrders.forEach((o) => {
      if (!o.created_at) return;
      const k = new Date(o.created_at).toISOString().slice(0, 10);
      if (bucketMap.has(k)) {
        bucketMap.get(k).rev += Number(o.total_amount || 0);
      }
    });

    const sampled =
      buckets.length > 7
        ? [0, 5, 10, 15, 20, 25, 29].map((idx) => buckets[idx] || buckets[buckets.length - 1])
        : buckets;

    const maxVal = Math.max(1000, ...sampled.map((b) => b.rev));
    const pts = sampled.map((b, i) => {
      const x = 30 + (i * 325) / Math.max(1, sampled.length - 1);
      const y = 195 - (b.rev / maxVal) * 150;
      return { ...b, x, y };
    });

    const lPath = pts
      .map((pt, i) => `${i === 0 ? "M" : "L"} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`)
      .join(" ");
    const aPath =
      pts.length > 0
        ? `${lPath} L ${pts[pts.length - 1].x.toFixed(1)} 195 L ${pts[0].x.toFixed(1)} 195 Z`
        : "";

    return { chartPoints: pts, maxChartRev: maxVal, linePath: lPath, areaPath: aPath };
  }, [displayOrders, salesTimeframe]);

  return (
    <div className="space-y-6">
      {/* 1. 4-Column Executive KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl p-5 border border-[#063B8D]/15 shadow-2xs hover:shadow-md transition-shadow">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-[#F0F5FC] text-[#063B8D] flex items-center justify-center shrink-0">
              <ShoppingBag className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs font-bold text-[#475569]">Total Orders</p>
              <h3 className="text-2xl font-heading font-extrabold text-[#0F172A]">
                {totalOrdersCount.toLocaleString("en-IN")}
              </h3>
            </div>
          </div>
          <div className="mt-3 pt-3 border-t border-[#F0F5FC] flex items-center justify-between text-[11px]">
            <span className="inline-flex items-center gap-0.5 font-bold text-[#063B8D]">
              <ArrowUpRight className="w-3.5 h-3.5" />{" "}
              {growthStats.orders >= 0 ? `+${growthStats.orders}%` : `${growthStats.orders}%`}
            </span>
            <span className="text-[#475569]">vs last 30 days</span>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-[#063B8D]/15 shadow-2xs hover:shadow-md transition-shadow">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-[#F0F5FC] text-[#063B8D] flex items-center justify-center shrink-0">
              <IndianRupee className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs font-bold text-[#475569]">Total Revenue</p>
              <h3 className="text-2xl font-heading font-extrabold text-[#0F172A]">
                ₹{totalRevenue.toLocaleString("en-IN")}
              </h3>
            </div>
          </div>
          <div className="mt-3 pt-3 border-t border-[#F0F5FC] flex items-center justify-between text-[11px]">
            <span className="inline-flex items-center gap-0.5 font-bold text-[#063B8D]">
              <ArrowUpRight className="w-3.5 h-3.5" />{" "}
              {growthStats.revenue >= 0 ? `+${growthStats.revenue}%` : `${growthStats.revenue}%`}
            </span>
            <span className="text-[#475569]">vs last 30 days</span>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-[#063B8D]/15 shadow-2xs hover:shadow-md transition-shadow">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-[#F0F5FC] text-[#063B8D] flex items-center justify-center shrink-0">
              <Users className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs font-bold text-[#475569]">Customers</p>
              <h3 className="text-2xl font-heading font-extrabold text-[#0F172A]">
                {uniqueCustomersCount.toLocaleString("en-IN")}
              </h3>
            </div>
          </div>
          <div className="mt-3 pt-3 border-t border-[#F0F5FC] flex items-center justify-between text-[11px]">
            <span className="inline-flex items-center gap-0.5 font-bold text-[#063B8D]">
              <ArrowUpRight className="w-3.5 h-3.5" /> Active
            </span>
            <span className="text-[#475569]">seafood buyers</span>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-[#063B8D]/15 shadow-2xs hover:shadow-md transition-shadow">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-[#F0F5FC] text-[#063B8D] flex items-center justify-center shrink-0">
              <Fish className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs font-bold text-[#475569]">Catalog Items</p>
              <h3 className="text-2xl font-heading font-extrabold text-[#0F172A]">
                {products.length}
              </h3>
            </div>
          </div>
          <div className="mt-3 pt-3 border-t border-[#F0F5FC] flex items-center justify-between text-[11px]">
            <span className="inline-flex items-center gap-0.5 font-bold text-[#063B8D]">
              <ArrowUpRight className="w-3.5 h-3.5" /> Live
            </span>
            <span className="text-[#475569]">on Valam Seafoods</span>
          </div>
        </div>
      </div>

      {/* 2. Two-Column Dashboard Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left 8 Cols */}
        <div className="lg:col-span-8 space-y-6">
          {/* Sales Overview Chart */}
          <div className="bg-white rounded-3xl p-6 border border-[#063B8D]/15 shadow-xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
              <div>
                <h3 className="font-heading text-base font-extrabold text-[#0F172A]">
                  Sales Overview
                </h3>
                <p className="text-xs text-[#475569]">Daily seafood orders and gross revenue</p>
              </div>
              <select
                value={salesTimeframe}
                onChange={(e) => setSalesTimeframe(e.target.value)}
                className="px-3.5 py-1.5 text-xs font-bold bg-[#F0F5FC] border border-[#063B8D]/20 rounded-xl text-[#063B8D] cursor-pointer"
              >
                <option value="7_days">Last 7 Days</option>
                <option value="30_days">Last 30 Days</option>
              </select>
            </div>

            <div className="w-full h-60 relative">
              <svg className="w-full h-full overflow-visible" viewBox="0 0 380 220" preserveAspectRatio="none">
                <defs>
                  <linearGradient id="seafoodSalesGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#063B8D" stopOpacity="0.28" />
                    <stop offset="100%" stopColor="#063B8D" stopOpacity="0.0" />
                  </linearGradient>
                </defs>

                {[45, 95, 145, 195].map((yVal, idx) => {
                  const stepVal = Math.round((maxChartRev * (3 - idx)) / 3);
                  const lbl = stepVal >= 1000 ? `${Math.round(stepVal / 1000)}K` : `${stepVal}`;
                  return (
                    <g key={idx}>
                      <line x1="20" y1={yVal} x2="370" y2={yVal} stroke="#E2ECF9" strokeDasharray="3 3" />
                      <text x="0" y={yVal + 3} fontSize="9" fill="#64748B" fontWeight="600">
                        {lbl}
                      </text>
                    </g>
                  );
                })}

                {areaPath && <path d={areaPath} fill="url(#seafoodSalesGrad)" />}
                {linePath && <path d={linePath} fill="none" stroke="#063B8D" strokeWidth="2.5" strokeLinecap="round" />}

                {chartPoints.map((pt, idx) => (
                  <g key={idx}>
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r="4.5"
                      fill="#063B8D"
                      stroke="#FFFFFF"
                      strokeWidth="2"
                      className="cursor-pointer"
                      onMouseEnter={() => setHoveredPoint(pt)}
                      onMouseLeave={() => setHoveredPoint(null)}
                    />
                    <text x={pt.x} y="216" fontSize="9" fill="#475569" textAnchor="middle" fontWeight="600">
                      {pt.label}
                    </text>
                  </g>
                ))}
              </svg>

              {hoveredPoint && (
                <div
                  className="absolute bg-[#042A66] text-white text-xs font-bold px-3 py-1.5 rounded-xl shadow-lg pointer-events-none -translate-x-1/2 -translate-y-full z-20"
                  style={{
                    left: `${(hoveredPoint.x / 380) * 100}%`,
                    top: `${(hoveredPoint.y / 220) * 100}%`,
                  }}
                >
                  <p className="text-[10px] text-[#BFDBFE]">{hoveredPoint.label}</p>
                  <p>₹{hoveredPoint.rev.toLocaleString("en-IN")}</p>
                </div>
              )}
            </div>
          </div>

          {/* Latest Orders Table */}
          <div className="bg-white rounded-3xl p-6 border border-[#063B8D]/15 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-heading text-base font-extrabold text-[#0F172A]">Latest Orders</h3>
              <button
                type="button"
                onClick={() => onNavigate?.("orders")}
                className="text-xs font-bold text-[#063B8D] hover:underline cursor-pointer"
              >
                View All &rarr;
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#F0F5FC] text-[#475569] uppercase text-[10px] font-bold">
                    <th className="py-2.5 px-3">Order</th>
                    <th className="py-2.5 px-3">Customer</th>
                    <th className="py-2.5 px-3">Amount</th>
                    <th className="py-2.5 px-3">Status</th>
                    <th className="py-2.5 px-3 text-right">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F0F5FC]">
                  {displayOrders.length === 0 ? (
                    <tr>
                      <td colSpan="5" className="py-8 text-center text-[#475569]">
                        No seafood orders yet. Live orders appear here automatically.
                      </td>
                    </tr>
                  ) : (
                    displayOrders.slice(0, 5).map((o, idx) => (
                      <tr key={o.id || idx} className="hover:bg-[#F0F5FC]/50">
                        <td className="py-3 px-3 font-mono font-bold text-[#063B8D]">{o.order_code}</td>
                        <td className="py-3 px-3 font-semibold text-[#0F172A]">
                          {o.customer_name || "Customer"}
                        </td>
                        <td className="py-3 px-3 font-bold">
                          ₹{Number(o.total_amount || 0).toLocaleString("en-IN")}
                        </td>
                        <td className="py-3 px-3">
                          <span className="px-2.5 py-0.5 rounded-full bg-[#F0F5FC] text-[#063B8D] font-bold text-[10px]">
                            {o.order_status || "PLACED"}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-right text-[#475569]">
                          {o.created_at
                            ? new Date(o.created_at).toLocaleDateString("en-IN", {
                                day: "2-digit",
                                month: "short",
                              })
                            : "Today"}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Quick Actions Grid */}
          <div className="bg-white rounded-3xl p-6 border border-[#063B8D]/15 shadow-xs">
            <h3 className="font-heading text-base font-extrabold text-[#0F172A] mb-4">Quick Actions</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {[
                { title: "Manage Products", icon: Plus, tab: "products" },
                { title: "Manage Orders", icon: ShoppingBag, tab: "orders" },
                { title: "View Customers", icon: Users, tab: "customers" },
                { title: "Finance & Gateways", icon: FileText, tab: "finance" },
                { title: "Logistics & Zones", icon: Truck, tab: "logistics" },
                { title: "CMS Studio", icon: Palette, tab: "cms" },
              ].map((act) => {
                const Icon = act.icon;
                return (
                  <button
                    key={act.tab}
                    type="button"
                    onClick={() => onNavigate?.(act.tab)}
                    className="p-4 rounded-2xl border border-[#063B8D]/15 hover:border-[#063B8D] hover:bg-[#F0F5FC] transition-all flex flex-col items-center justify-center gap-2 text-center cursor-pointer group"
                  >
                    <div className="w-10 h-10 rounded-xl bg-[#F0F5FC] group-hover:bg-[#063B8D] text-[#063B8D] group-hover:text-white flex items-center justify-center transition-colors">
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-xs font-bold text-[#0F172A] group-hover:text-[#063B8D]">
                      {act.title}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right 4 Cols */}
        <div className="lg:col-span-4 space-y-6">
          {/* Order Status Donut */}
          <div className="bg-white rounded-3xl p-6 border border-[#063B8D]/15 shadow-xs">
            <h3 className="font-heading text-base font-extrabold text-[#0F172A] mb-4">Order Status</h3>
            <div className="relative w-40 h-40 mx-auto flex items-center justify-center">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="38" fill="none" stroke="#F0F5FC" strokeWidth="12" />
                <circle
                  cx="50"
                  cy="50"
                  r="38"
                  fill="none"
                  stroke="#063B8D"
                  strokeWidth="12"
                  strokeDasharray={`${(statusStats.delivered.pct * 238) / 100} 238`}
                />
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
                <circle
                  cx="50"
                  cy="50"
                  r="38"
                  fill="none"
                  stroke="#0EA5E9"
                  strokeWidth="12"
                  strokeDasharray={`${(statusStats.dispatched.pct * 238) / 100} 238`}
                  strokeDashoffset={`-${((statusStats.delivered.pct + statusStats.pending.pct) * 238) / 100}`}
                />
                <circle
                  cx="50"
                  cy="50"
                  r="38"
                  fill="none"
                  stroke="#EF4444"
                  strokeWidth="12"
                  strokeDasharray={`${(statusStats.cancelled.pct * 238) / 100} 238`}
                  strokeDashoffset={`-${((statusStats.delivered.pct + statusStats.pending.pct + statusStats.dispatched.pct) * 238) / 100}`}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-xl font-heading font-extrabold text-[#0F172A]">
                  {totalOrdersCount}
                </span>
                <span className="text-[10px] font-bold uppercase text-[#475569]">Orders</span>
              </div>
            </div>

            <div className="mt-5 pt-4 border-t border-[#F0F5FC] space-y-2 text-xs">
              {[
                { label: "Delivered", color: "bg-[#063B8D]", stat: statusStats.delivered },
                { label: "Placed / Packed", color: "bg-amber-500", stat: statusStats.pending },
                { label: "Out For Delivery", color: "bg-sky-500", stat: statusStats.dispatched },
                { label: "Cancelled", color: "bg-rose-500", stat: statusStats.cancelled },
              ].map((row) => (
                <div key={row.label} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className={`w-2.5 h-2.5 rounded-full ${row.color}`} />
                    <span className="font-semibold text-[#475569]">{row.label}</span>
                  </div>
                  <span className="font-bold text-[#0F172A]">
                    {row.stat.count} ({row.stat.pct}%)
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Catalog Highlights */}
          <div className="bg-white rounded-3xl p-6 border border-[#063B8D]/15 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-heading text-base font-extrabold text-[#0F172A]">Catalog Highlights</h3>
              <button
                type="button"
                onClick={() => onNavigate?.("products")}
                className="text-xs font-bold text-[#063B8D] hover:underline cursor-pointer"
              >
                Manage
              </button>
            </div>
            {products.length === 0 ? (
              <p className="text-xs text-[#475569]">Add seafood products to preview your catalog here.</p>
            ) : (
              <div className="space-y-2.5">
                {products.slice(0, 4).map((p) => (
                  <div key={p.id} className="flex items-center gap-3 p-2 rounded-2xl bg-[#F0F5FC]/70">
                    {p.photo_url ? (
                      <img
                        src={resolveMediaUrl(p.photo_url)}
                        alt={p.name}
                        className="w-10 h-10 rounded-xl object-cover shrink-0 bg-white"
                      />
                    ) : (
                      <div className="w-10 h-10 rounded-xl bg-white border flex items-center justify-center text-[10px] font-bold text-[#063B8D]">
                        Fish
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold text-[#0F172A] truncate">{p.name}</p>
                      <p className="text-[11px] text-[#475569] truncate">
                        {p.category_name || "Seafood"} • ₹{p.price}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
