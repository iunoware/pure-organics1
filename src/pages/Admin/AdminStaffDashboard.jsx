import React, { useState, useMemo } from "react";
import {
  LayoutDashboard,
  PackageCheck,
  Receipt,
  TrendingUp,
  Users2,
  Sparkles,
  LogOut,
  ExternalLink,
  MessageCircle,
  Menu,
  X,
  Store,
  CheckCircle2,
  Tag,
} from "lucide-react";
import { useStore } from "../../context/storecontext";
import DiscountsOffersView from "./views/DiscountsOffersView";

export default function AdminStaffDashboard({ onLogout, currentUser }) {
  const storeContext = useStore() || {};
  const {
    orders = [],
    currentAdmin = {
      role: "ADMIN",
      username: "admin",
      name: "Site Administrator",
    },
    logoutAdmin,
  } = storeContext;

  const activeAdmin = currentUser ||
    currentAdmin || {
      role: "ADMIN",
      username: "admin",
      name: "Site Administrator",
    };
  const [activeTab, setActiveTab] = useState("all_orders");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState("");

  const showToast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(""), 2800);
  };

  const handleLogout = () => {
    try {
      localStorage.removeItem("pure_admin_user");
    } catch {}
    if (typeof logoutAdmin === "function") logoutAdmin();
    if (typeof onLogout === "function") onLogout();
  };

  const allOrdersList = orders || [];

  const customerList = useMemo(() => {
    const map = {};
    allOrdersList.forEach((ord) => {
      const phone = ord.customer_phone || ord.customer?.phone || "9487091074";
      const name = ord.customer_name || ord.customer?.name || "Customer";
      const amt = Number(ord.total_amount || ord.total || 0);

      if (!map[phone]) {
        map[phone] = { name, phone, orderCount: 0, totalSpend: 0 };
      }
      map[phone].orderCount += 1;
      map[phone].totalSpend += amt;
    });
    return Object.values(map).sort((a, b) => b.orderCount - a.orderCount);
  }, [allOrdersList]);

  return (
    <div className="min-h-screen bg-[#EFE9DD] text-stone-900 flex font-sans antialiased selection:bg-[#D97706] selection:text-white">
      {toastMsg && (
        <div className="fixed top-5 right-5 z-50 bg-[#1A1613] text-stone-100 px-5 py-3 rounded-2xl flex items-center gap-2.5 text-xs font-bold shadow-2xl border border-[#D97706]/40">
          <CheckCircle2 className="w-4 h-4 text-[#D97706] shrink-0" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* SIDEBAR */}
      <aside
        className={`fixed lg:static top-0 bottom-0 left-0 z-50 w-64 bg-[#1A1613] text-stone-300 flex flex-col justify-between border-r border-stone-800 transition-transform duration-200 lg:translate-x-0 ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}`}
      >
        <div className="p-5 flex-1 flex flex-col min-h-0">
          <div className="flex items-center justify-between pb-4 border-b border-stone-800">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-[#D97706]/15 border border-[#D97706]/30 flex items-center justify-center text-[#D97706] font-bold">
                <Store size={20} />
              </div>
              <div>
                <h2
                  style={{ fontFamily: "'Newsreader', Georgia, serif" }}
                  className="font-bold text-base tracking-wide text-stone-100 leading-tight"
                >
                  Pure Organics
                </h2>
                <span className="text-[10px] font-mono tracking-wider text-[#D97706] font-bold uppercase">
                  ADMIN STAFF
                </span>
              </div>
            </div>
            <button
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden p-1.5 text-stone-400 hover:text-white rounded-lg hover:bg-stone-800"
            >
              <X size={18} />
            </button>
          </div>

          <nav className="mt-5 space-y-1.5 flex-1 text-xs font-semibold">
            <button
              onClick={() => setActiveTab("all_orders")}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-2xl transition-all cursor-pointer ${activeTab === "all_orders" ? "bg-[#D97706] text-stone-950 font-bold shadow-sm" : "text-stone-300 hover:text-white hover:bg-stone-900"}`}
            >
              <PackageCheck size={16} />
              <span>All Orders History</span>
            </button>
            <button
              onClick={() => setActiveTab("customers")}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-2xl transition-all cursor-pointer ${activeTab === "customers" ? "bg-[#D97706] text-stone-950 font-bold shadow-sm" : "text-stone-300 hover:text-white hover:bg-stone-900"}`}
            >
              <Users2 size={16} />
              <span>Customer Directory</span>
            </button>
            <button
              onClick={() => setActiveTab("discounts")}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-2xl transition-all cursor-pointer ${activeTab === "discounts" ? "bg-[#D97706] text-stone-950 font-bold shadow-sm" : "text-stone-300 hover:text-white hover:bg-stone-900"}`}
            >
              <Tag size={16} />
              <span>Discounts & Offers</span>
            </button>
          </nav>
        </div>

        <div className="p-4 border-t border-stone-800 bg-[#14110E] space-y-3">
          <button
            onClick={handleLogout}
            className="w-full py-2.5 px-3 rounded-xl bg-stone-900 hover:bg-[#D97706] hover:text-stone-950 text-stone-300 border border-stone-800 text-xs font-bold flex items-center justify-center gap-2 cursor-pointer transition-all"
          >
            <LogOut size={14} className="text-[#D97706]" />
            <span>Log Out</span>
          </button>
        </div>
      </aside>

      {/* WORKSPACE */}
      <main className="flex-1 flex flex-col min-w-0 overflow-y-auto bg-[#EFE9DD]">
        <header className="sticky top-0 z-30 bg-[#EFE9DD]/95 backdrop-blur-md border-b border-stone-300/80 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-1.5 rounded-lg border border-stone-300 text-stone-700 hover:bg-stone-200 cursor-pointer"
            >
              <Menu size={18} />
            </button>
            <h1
              style={{ fontFamily: "'Newsreader', Georgia, serif" }}
              className="text-xl sm:text-2xl font-bold text-stone-900 capitalize"
            >
              {activeTab.replace("_", " ")}
            </h1>
          </div>

          <a
            href="#/"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#D97706] text-stone-950 text-xs font-bold hover:bg-amber-600 transition-colors shadow-xs"
          >
            <span>Live Storefront</span>
            <ExternalLink size={12} />
          </a>
        </header>

        <div className="p-6 max-w-7xl mx-auto w-full space-y-6">
          {activeTab === "all_orders" && (
            <div className="bg-white rounded-3xl border border-stone-200 overflow-hidden shadow-xs">
              <div className="p-5 border-b border-stone-200">
                <h3 className="font-bold text-sm text-stone-900">
                  Consignments Ledger ({allOrdersList.length} orders)
                </h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#FAF9F5] border-b border-stone-200 text-stone-500 font-bold uppercase tracking-wider text-[10px]">
                    <tr>
                      <th className="p-4">Tracking ID</th>
                      <th className="p-4">Customer &amp; Phone</th>
                      <th className="p-4">Status</th>
                      <th className="p-4 text-right">Total (₹)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100 font-medium">
                    {allOrdersList.map((ord, idx) => (
                      <tr
                        key={`staff-ord-${ord.id || "oid"}-${ord.tracking_id || "trk"}-${idx}`}
                      >
                        <td className="p-4 font-mono font-bold text-[#D97706]">
                          {ord.tracking_id || ord.id}
                        </td>
                        <td className="p-4">
                          <p className="font-bold text-stone-900">
                            {ord.customer_name || "Customer"}
                          </p>
                          <p className="text-stone-500 font-mono text-[11px]">
                            +91 {ord.customer_phone}
                          </p>
                        </td>
                        <td className="p-4">{ord.status || "Placed"}</td>
                        <td className="p-4 text-right font-mono font-bold">
                          ₹{ord.total_amount || ord.total || 0}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === "customers" && (
            <div className="bg-white rounded-3xl border border-stone-200 overflow-hidden shadow-xs">
              <div className="p-5 border-b border-stone-200">
                <h3 className="font-bold text-sm text-stone-900">
                  Customer Directory ({customerList.length})
                </h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#FAF9F5] border-b border-stone-200 text-stone-500 font-bold uppercase tracking-wider text-[10px]">
                    <tr>
                      <th className="p-4">Customer Name</th>
                      <th className="p-4">Phone Number</th>
                      <th className="p-4">Orders Placed</th>
                      <th className="p-4">Total Spent</th>
                      <th className="p-4 text-right">WhatsApp Contact</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100 font-medium">
                    {customerList.map((cust) => (
                      <tr key={cust.phone}>
                        <td className="p-4 font-bold text-stone-900 capitalize">
                          {cust.name}
                        </td>
                        <td className="p-4 font-mono text-stone-600">
                          +91 {cust.phone}
                        </td>
                        <td className="p-4">{cust.orderCount} Orders</td>
                        <td className="p-4 font-mono font-bold text-stone-900">
                          ₹{cust.totalSpend}
                        </td>
                        <td className="p-4 text-right">
                          <button
                            onClick={() =>
                              window.open(`https://wa.me/91${cust.phone}`)
                            }
                            className="px-3 py-1.5 bg-[#1A1613] hover:bg-[#D97706] hover:text-stone-950 text-white rounded-lg font-bold inline-flex items-center gap-1 cursor-pointer"
                          >
                            <MessageCircle size={13} /> Chat on WhatsApp
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === "discounts" && (
            <DiscountsOffersView showToast={showToast} />
          )}
        </div>
      </main>
    </div>
  );
}
