import React, { useState, useMemo } from "react";
import {
  Truck,
  PackageCheck,
  LogOut,
  Check,
  MessageCircle,
  ExternalLink,
  X,
  Menu,
  CheckCircle2,
  Store,
} from "lucide-react";
import { useStore } from "../../context/storecontext";

export default function DispatchDashboard({ onLogout, currentUser }) {
  const storeContext = useStore() || {};
  const {
    orders = [],
    currentAdmin = {
      role: "DISPATCH",
      username: "dispatch",
      name: "Dispatch Manager",
    },
    updateOrderStatus,
    logoutAdmin,
  } = storeContext;

  const activeAdmin = currentUser || currentAdmin || { role: "DISPATCH", username: "dispatch", name: "Dispatch Manager" };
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

  const [globalDeliveryMode, setGlobalDeliveryMode] = useState("auto");
  const [activeDispatchOrder, setActiveDispatchOrder] = useState(null);
  const [stagedOrderStatuses, setStagedOrderStatuses] = useState({});
  const [orderStatusFilter, setOrderStatusFilter] = useState("all");

  const [issueQueryTopic, setIssueQueryTopic] = useState("Transit Delay");
  const [issueQueryText, setIssueQueryText] = useState("");

  const [manualDispatchForm, setManualDispatchForm] = useState({
    courierName: "ST Courier",
    trackingNo: "",
  });

  const allOrdersList = orders || [];

  const shiprocketOrdersCount = useMemo(() => {
    return allOrdersList.filter(
      (o) =>
        (o.dispatch_note || "").toLowerCase().includes("shiprocket") ||
        (o.tracking_id || "").startsWith("SR"),
    ).length;
  }, [allOrdersList]);

  const manualCourierOrdersCount = useMemo(() => {
    return allOrdersList.length - shiprocketOrdersCount;
  }, [allOrdersList, shiprocketOrdersCount]);

  const filteredOrders = useMemo(() => {
    return allOrdersList.filter((ord) => {
      const status = ord.status || "Placed";
      return (
        orderStatusFilter === "all" ||
        status.toLowerCase() === orderStatusFilter.toLowerCase()
      );
    });
  }, [allOrdersList, orderStatusFilter]);

  const handleStageOrderStatus = (orderId, newStatus) => {
    setStagedOrderStatuses((prev) => ({ ...prev, [orderId]: newStatus }));
  };

  const handleConfirmOrderStatus = (orderId, currentNote) => {
    const newStatus = stagedOrderStatuses[orderId];
    if (!newStatus) return;

    if (typeof updateOrderStatus === "function") {
      updateOrderStatus(orderId, newStatus, currentNote);
    }

    setStagedOrderStatuses((prev) => {
      const copy = { ...prev };
      delete copy[orderId];
      return copy;
    });
    showToast(`Order status updated to: ${newStatus}`);
  };

  return (
    <div className="min-h-screen bg-[#EFE9DD] text-stone-900 flex font-sans antialiased selection:bg-[#D97706] selection:text-white">
      {toastMsg && (
        <div className="fixed top-5 right-5 z-50 bg-[#1A1613] text-stone-100 px-5 py-3 rounded-2xl flex items-center gap-2.5 text-xs font-bold shadow-2xl border border-[#D97706]/40">
          <CheckCircle2 className="w-4 h-4 text-[#D97706] shrink-0" />
          <span>{toastMsg}</span>
        </div>
      )}

      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-xs lg:hidden"
        />
      )}

      {/* SIDEBAR */}
      <aside
        className={`fixed lg:static top-0 bottom-0 left-0 z-50 w-64 bg-[#1A1613] text-stone-300 flex flex-col justify-between border-r border-stone-800 transition-transform duration-200 lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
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
                  DISPATCH LEAD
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
              onClick={() => {
                setActiveTab("all_orders");
                setSidebarOpen(false);
              }}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-2xl transition-all cursor-pointer ${
                activeTab === "all_orders"
                  ? "bg-[#D97706] text-stone-950 font-bold shadow-sm"
                  : "text-stone-300 hover:text-white hover:bg-stone-900"
              }`}
            >
              <PackageCheck size={16} />
              <span>Consignment Ledger</span>
            </button>

            <button
              onClick={() => {
                setActiveTab("delivery_partner");
                setSidebarOpen(false);
              }}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-2xl transition-all cursor-pointer ${
                activeTab === "delivery_partner"
                  ? "bg-[#D97706] text-stone-950 font-bold shadow-sm"
                  : "text-stone-300 hover:text-white hover:bg-stone-900"
              }`}
            >
              <div className="flex items-center gap-3">
                <Truck size={16} />
                <span>Delivery Partner Engine</span>
              </div>
              <span className="w-2 h-2 rounded-full bg-[#D97706] animate-pulse" />
            </button>
          </nav>
        </div>

        <div className="p-4 border-t border-stone-800 bg-[#14110E] space-y-3">
          <div className="flex items-center gap-3 px-1 pt-1">
            <div className="w-9 h-9 rounded-xl bg-stone-800 text-amber-200 border border-stone-700 flex items-center justify-center font-bold text-xs uppercase font-mono">
              DP
            </div>
            <div className="min-w-0 flex-1 text-left">
              <p className="text-xs font-bold text-stone-100 truncate">
                {activeAdmin.name || "Dispatch Lead"}
              </p>
              <p className="text-[10px] text-stone-400 font-mono">DISPATCH</p>
            </div>
          </div>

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
              {activeTab === "delivery_partner"
                ? "Delivery Partner Logistics"
                : "Consignments Ledger"}
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden sm:inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#1A1613] text-stone-200 text-xs font-mono border border-stone-700 shadow-xs">
              <span className="w-2 h-2 rounded-full bg-[#D97706] animate-pulse" />
              <span className="text-[11px] text-stone-400">Mode:</span>
              <span className="font-bold text-amber-300 uppercase">
                {globalDeliveryMode === "auto"
                  ? "Shiprocket Engine"
                  : "Manual Courier"}
              </span>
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
          </div>
        </header>

        <div className="p-6 max-w-7xl mx-auto w-full space-y-6">
          {activeTab === "all_orders" && (
            <div className="bg-white rounded-3xl border border-stone-200 overflow-hidden shadow-xs">
              <div className="p-5 border-b border-stone-200 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                <div>
                  <h3 className="font-bold text-sm text-stone-900">
                    Consignments Ledger ({filteredOrders.length} orders)
                  </h3>
                  <p className="text-xs text-stone-500">
                    Select a new status and confirm with the 'OK' button to
                    commit changes.
                  </p>
                </div>

                <select
                  value={orderStatusFilter}
                  onChange={(e) => setOrderStatusFilter(e.target.value)}
                  className="px-3 py-1.5 rounded-xl border border-stone-200 bg-[#FAF9F5] text-xs font-bold text-stone-800"
                >
                  <option value="all">All Statuses</option>
                  <option value="Placed">Placed</option>
                  <option value="Packed">Packed</option>
                  <option value="Shipped">Shipped</option>
                  <option value="Delivered">Delivered</option>
                </select>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#FAF9F5] border-b border-stone-200 text-stone-500 font-bold uppercase tracking-wider text-[10px]">
                    <tr>
                      <th className="p-4">Tracking ID</th>
                      <th className="p-4">Customer &amp; Phone</th>
                      <th className="p-4">Status &amp; Confirm Action</th>
                      <th className="p-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100 font-medium">
                    {filteredOrders.map((ord) => {
                      const trackingId = ord.tracking_id || ord.id;
                      const staged = stagedOrderStatuses[trackingId];
                      const currentStatus = ord.status || "Placed";
                      const phone = (ord.customer_phone || "").replace(
                        /\D/g,
                        "",
                      );

                      return (
                        <tr key={trackingId} className="hover:bg-amber-50/20">
                          <td className="p-4 font-mono font-bold text-[#D97706]">
                            {trackingId}
                          </td>
                          <td className="p-4">
                            <p className="font-bold text-stone-900">
                              {ord.customer_name || "Customer"}
                            </p>
                            <p className="text-stone-500 font-mono text-[11px]">
                              +91 {phone}
                            </p>
                          </td>
                          <td className="p-4">
                            <div className="flex items-center gap-2">
                              <select
                                value={
                                  staged !== undefined ? staged : currentStatus
                                }
                                onChange={(e) =>
                                  handleStageOrderStatus(
                                    trackingId,
                                    e.target.value,
                                  )
                                }
                                className="px-2.5 py-1.5 rounded-lg border border-stone-200 bg-white font-semibold text-xs text-stone-900"
                              >
                                <option value="Placed">Placed</option>
                                <option value="Packed">Packed</option>
                                <option value="Shipped">Shipped</option>
                                <option value="Delivered">Delivered</option>
                              </select>

                              {staged !== undefined &&
                                staged !== currentStatus && (
                                  <button
                                    onClick={() =>
                                      handleConfirmOrderStatus(
                                        trackingId,
                                        ord.dispatch_note,
                                      )
                                    }
                                    className="px-3 py-1.5 bg-[#D97706] text-stone-950 rounded-lg text-xs font-extrabold hover:bg-amber-400 flex items-center gap-1 cursor-pointer"
                                  >
                                    <Check size={13} /> OK
                                  </button>
                                )}
                            </div>
                          </td>
                          <td className="p-4 text-right">
                            <button
                              onClick={() => {
                                window.open(
                                  `https://wa.me/91${phone}?text=Hello,%20your%20Pure%20Organics%20order%20(${trackingId})%20status%20is%20now:%20${currentStatus}`,
                                );
                              }}
                              className="px-3 py-1.5 bg-[#1A1613] text-stone-200 rounded-lg font-bold inline-flex items-center gap-1 cursor-pointer hover:bg-[#D97706] hover:text-stone-950 transition-colors"
                            >
                              <MessageCircle size={13} /> WhatsApp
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

          {activeTab === "delivery_partner" && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <label
                  className={`p-6 rounded-3xl border-2 cursor-pointer transition-all flex flex-col justify-between ${
                    globalDeliveryMode === "auto"
                      ? "border-[#D97706] bg-amber-50/40 shadow-xs"
                      : "border-stone-200 bg-white hover:border-stone-300"
                  }`}
                >
                  <div className="flex items-start gap-4">
                    <input
                      type="radio"
                      name="delivery_mode"
                      value="auto"
                      checked={globalDeliveryMode === "auto"}
                      onChange={() => setGlobalDeliveryMode("auto")}
                      className="mt-1 w-4 h-4 accent-[#D97706] cursor-pointer"
                    />
                    <div>
                      <strong className="text-sm font-bold text-stone-900 block">
                        Automated Partner (Shiprocket Engine)
                      </strong>
                      <span className="text-[10px] font-mono text-[#D97706] font-bold uppercase tracking-wider block">
                        Auto AWB • Doorstep Mill Pickup • Live GPS
                      </span>
                    </div>
                  </div>
                  <div className="mt-4 pt-3 border-t border-stone-200 flex justify-between text-xs">
                    <span className="text-stone-500">Orders Handled:</span>
                    <span className="font-mono font-bold text-stone-900">
                      {shiprocketOrdersCount}
                    </span>
                  </div>
                </label>

                <label
                  className={`p-6 rounded-3xl border-2 cursor-pointer transition-all flex flex-col justify-between ${
                    globalDeliveryMode === "manual"
                      ? "border-[#1A1613] bg-stone-100 shadow-xs"
                      : "border-stone-200 bg-white hover:border-stone-300"
                  }`}
                >
                  <div className="flex items-start gap-4">
                    <input
                      type="radio"
                      name="delivery_mode"
                      value="manual"
                      checked={globalDeliveryMode === "manual"}
                      onChange={() => setGlobalDeliveryMode("manual")}
                      className="mt-1 w-4 h-4 accent-[#1A1613] cursor-pointer"
                    />
                    <div>
                      <strong className="text-sm font-bold text-stone-900 block">
                        Manual Local Courier Network
                      </strong>
                      <span className="text-[10px] font-mono text-stone-500 font-bold uppercase tracking-wider block">
                        ST Courier • Professional • Speed Post
                      </span>
                    </div>
                  </div>
                  <div className="mt-4 pt-3 border-t border-stone-200 flex justify-between text-xs">
                    <span className="text-stone-500">Orders Handled:</span>
                    <span className="font-mono font-bold text-stone-900">
                      {manualCourierOrdersCount}
                    </span>
                  </div>
                </label>
              </div>

              {/* REPORT ESCALATION FORM */}
              <div className="p-6 rounded-3xl bg-white border border-stone-200 shadow-xs space-y-4">
                <h3 className="font-bold text-sm text-stone-900">
                  Report Dispatch Issue / Route Delay to Super Admin
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  <select
                    value={issueQueryTopic}
                    onChange={(e) => setIssueQueryTopic(e.target.value)}
                    className="p-2.5 rounded-xl border border-stone-200 bg-[#FAF9F5] text-stone-900 font-bold"
                  >
                    <option value="Transit Delay">Transit Delay</option>
                    <option value="Bottle Breakage">
                      Bottle Breakage Report
                    </option>
                    <option value="Pin-code Lockout">
                      Pin-code Service Lockout
                    </option>
                    <option value="Address Unreachable">
                      Address Unreachable
                    </option>
                  </select>
                  <input
                    type="text"
                    placeholder="Describe issue (e.g. Courier parcel held at hub)"
                    value={issueQueryText}
                    onChange={(e) => setIssueQueryText(e.target.value)}
                    className="sm:col-span-2 p-2.5 rounded-xl border border-stone-200 bg-[#FAF9F5] text-stone-900"
                  />
                </div>
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      if (!issueQueryText.trim()) return;
                      showToast("Dispatch issue escalated to Super Admin");
                      setIssueQueryText("");
                    }}
                    className="px-5 py-2.5 bg-[#1A1613] hover:bg-[#D97706] hover:text-stone-950 text-white font-bold rounded-xl text-xs cursor-pointer"
                  >
                    Send Escalation to Super Admin
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
