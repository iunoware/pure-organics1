import React, { useState, useMemo } from "react";
import {
  Truck,
  MapPin,
  Calendar,
  AlertTriangle,
  RotateCcw,
  CheckCircle2,
  XCircle,
  Clock,
  Send,
  MessageCircle,
  Package,
  Layers,
  Settings,
  ShieldCheck,
  Search,
  Filter,
  Check,
  ToggleLeft,
  ToggleRight,
  ArrowRight,
} from "lucide-react";
import { useStore } from "../../../context/storecontext";
import PincodeZonesManager from "../PincodeZonesManager";

const CARRIERS = [
  { id: "shiprocket", name: "Shiprocket Smart Express", type: "Aggregator", sla: "24-48 Hours", active: true },
  { id: "delhivery", name: "Delhivery Surface & Air", type: "National Carrier", sla: "2-3 Days", active: true },
  { id: "st_courier", name: "ST Courier Express (Tamil Nadu)", type: "Regional Specialist", sla: "Same Day / Next Day", active: true },
  { id: "porter", name: "Porter Local Hub Delivery", type: "Intra-City Hyperlocal", sla: "Under 4 Hours", active: false },
  { id: "direct_fleet", name: "Valam Direct Farm Fleet", type: "Own Mill Dispatch", sla: "Same Day (Tirunelveli/Tenkasi)", active: true },
];

const WEEK_DAYS = [
  { id: "mon", label: "Monday", short: "Mon" },
  { id: "tue", label: "Tuesday", short: "Tue" },
  { id: "wed", label: "Wednesday", short: "Wed" },
  { id: "thu", label: "Thursday", short: "Thu" },
  { id: "fri", label: "Friday", short: "Fri" },
  { id: "sat", label: "Saturday", short: "Sat" },
  { id: "sun", label: "Sunday", short: "Sun" },
];

export default function LogisticsView({ subTab = "delivery_partners", showToast }) {
  const {
    products = [],
    updateProduct,
    deliveryPartnerSettings = {},
    updateDeliveryPartnerSettings,
    orders = [],
  } = useStore();

  const [activeTab, setActiveTab] = useState(subTab);
  const [selectedGlobalCarrier, setSelectedGlobalCarrier] = useState(
    deliveryPartnerSettings.globalCarrier || "st_courier"
  );

  // 7-Day Dispatch Schedule State
  const [dispatchDays, setDispatchDays] = useState(
    deliveryPartnerSettings.dispatchDays || {
      mon: true,
      tue: true,
      wed: true,
      thu: true,
      fri: true,
      sat: true,
      sun: false, // Sunday closed by default
    }
  );
  const [cutoffTime, setCutoffTime] = useState(deliveryPartnerSettings.cutoffTime || "14:00");

  // NDR & RTO state
  const [ndrOrders, setNdrOrders] = useState([
    {
      id: "NDR-401",
      orderId: "ORD10245",
      customerName: "Lakshmi Narayanan",
      phone: "9940256789",
      address: "No. 14, Gandhi Road, R.S. Puram, Coimbatore - 641002",
      carrier: "ST Courier",
      attemptCount: 2,
      lastAttemptDate: "2026-11-13",
      failureReason: "Customer phone unreachable after 3 rings",
      status: "Action Required",
    },
    {
      id: "NDR-402",
      orderId: "ORD10243",
      customerName: "Venkatesan R",
      phone: "9841234567",
      address: "Plot 89, Old Bus Stand Backside, Salem - 636001",
      carrier: "Delhivery",
      attemptCount: 1,
      lastAttemptDate: "2026-11-14",
      failureReason: "Premises locked / Customer out of town",
      status: "Rescheduled",
    },
  ]);

  const [rtoOrders, setRtoOrders] = useState([
    {
      id: "RTO-801",
      orderId: "ORD10239",
      customerName: "Rajesh S",
      phone: "9789012345",
      items: "Wood Pressed Sesame Oil (1L)",
      amount: 480,
      rtoReason: "3 unsuccessful delivery attempts / Refused at doorstep",
      trackingStatus: "In Transit Back to Ambasamudram Mill",
      expectedReturnDate: "2026-11-16",
    },
  ]);

  React.useEffect(() => {
    if (subTab) setActiveTab(subTab);
  }, [subTab]);

  // Toggle day in dispatch schedule
  const handleToggleDay = (dayId) => {
    const updated = { ...dispatchDays, [dayId]: !dispatchDays[dayId] };
    setDispatchDays(updated);
    updateDeliveryPartnerSettings({ dispatchDays: updated });
    if (showToast) showToast(`Dispatch on ${dayId.toUpperCase()} set to ${updated[dayId] ? "ACTIVE" : "OFF"}`);
  };

  // Change per-product courier override
  const handleProductCourierChange = (productId, courierId) => {
    updateProduct(productId, { courier_override: courierId });
    if (showToast) showToast("Product courier override saved");
  };

  // Trigger NDR re-attempt
  const handleTriggerReattempt = (ndrId) => {
    setNdrOrders((prev) =>
      prev.map((n) => (n.id === ndrId ? { ...n, status: "Re-attempt Dispatched" } : n))
    );
    if (showToast) showToast("Delivery re-attempt scheduled with courier partner");
  };

  // Send WhatsApp address verification
  const handleSendNdrWhatsApp = (ndr) => {
    const cleanPhone = String(ndr.phone || "").replace(/\D/g, "").slice(-10);
    const msg = `Vanakkam ${ndr.customerName}! 🌿 Your Valam Pure Organics delivery for Order #${ndr.orderId} was attempted today by ${ndr.carrier}, but could not be delivered due to: "${ndr.failureReason}".

Could you please confirm your complete address or share your Google Maps location pin? We will immediately re-attempt delivery!

Delivery Address on File:
${ndr.address}`;

    window.open(`https://wa.me/91${cleanPhone}?text=${encodeURIComponent(msg)}`, "_blank");
    if (showToast) showToast(`Address verification WhatsApp opened for ${ndr.customerName}`);
  };

  return (
    <div className="space-y-6">
      {/* ─────────────────────────────────────────────────────────────
          2. VIEW A: DELIVERY PARTNERS (Global & Per-Product)
      ───────────────────────────────────────────────────────────── */}
      {activeTab === "delivery_partners" && (
        <div className="space-y-6">
          {/* LEVEL 1: GLOBAL MASTER CARRIER SELECTION */}
          <div className="bg-white p-6 rounded-3xl border border-stone-200/80 shadow-xs space-y-4">
            <div>
              <span className="text-xs font-extrabold text-[#008000] uppercase tracking-wider">
                Option 1: Global Store-Wide Carrier
              </span>
              <h3 className="text-lg font-black text-stone-900 mt-0.5">
                Default Logistics Partner
              </h3>
              <p className="text-xs text-stone-500 font-medium">
                All standard store orders will automatically route to this courier unless overridden at the individual product level.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
              {CARRIERS.map((c) => {
                const isSelected = selectedGlobalCarrier === c.id;

                return (
                  <div
                    key={c.id}
                    onClick={() => {
                      setSelectedGlobalCarrier(c.id);
                      updateDeliveryPartnerSettings({ globalCarrier: c.id });
                      if (showToast) showToast(`Global courier updated to ${c.name}`);
                    }}
                    className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                      isSelected
                        ? "bg-emerald-50/70 border-emerald-500 ring-2 ring-emerald-500/30 shadow-sm"
                        : "bg-stone-50 border-stone-200 hover:bg-stone-100"
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-2.5">
                        <div
                          className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold text-white ${
                            isSelected ? "bg-[#008000]" : "bg-stone-400"
                          }`}
                        >
                          <Truck className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="font-extrabold text-stone-900 text-xs">{c.name}</p>
                          <span className="text-[10px] text-stone-400 font-medium">{c.type}</span>
                        </div>
                      </div>

                      {isSelected && (
                        <span className="w-5 h-5 rounded-full bg-[#008000] text-white flex items-center justify-center text-xs">
                          <Check className="w-3.5 h-3.5 stroke-[3]" />
                        </span>
                      )}
                    </div>

                    <div className="mt-3 pt-2.5 border-t border-stone-200/60 flex items-center justify-between text-[11px]">
                      <span className="text-stone-500 font-medium">Delivery SLA:</span>
                      <strong className="text-stone-800">{c.sla}</strong>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* LEVEL 2: PER-PRODUCT COURIER OVERRIDES */}
          <div className="bg-white p-6 rounded-3xl border border-stone-200/80 shadow-xs space-y-4">
            <div>
              <span className="text-xs font-extrabold text-[#008000] uppercase tracking-wider">
                Option 2: Per-Product Courier Allocation
              </span>
              <h3 className="text-lg font-black text-stone-900 mt-0.5">
                Specialized Shipping Rules by Product
              </h3>
              <p className="text-xs text-stone-500 font-medium">
                Route fragile cold-pressed glass bottles, heavy 5L bulk tins, or heirloom rice bags to specialized carriers for maximum transit safety.
              </p>
            </div>

            <div className="border border-stone-200 rounded-2xl overflow-hidden">
              <table className="w-full text-left text-xs">
                <thead className="bg-stone-50/80 text-stone-500 uppercase tracking-wider font-bold border-b border-stone-200">
                  <tr>
                    <th className="py-3 px-4">Product Name</th>
                    <th className="py-3 px-4">Category & Packaging</th>
                    <th className="py-3 px-4">Assigned Delivery Carrier</th>
                    <th className="py-3 px-4 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100 text-stone-700">
                  {products.map((p) => {
                    const currentCourier = p.courier_override || "default";

                    return (
                      <tr key={p.id} className="hover:bg-stone-50/60 transition-colors">
                        <td className="py-3 px-4 font-bold text-stone-900">
                          {p.name || p.title}
                        </td>
                        <td className="py-3 px-4 text-stone-500">
                          {p.category || "Organic Oil"}
                        </td>
                        <td className="py-3 px-4">
                          <select
                            value={currentCourier}
                            onChange={(e) => handleProductCourierChange(p.id, e.target.value)}
                            className="px-3 py-1.5 bg-stone-50 border border-stone-200 rounded-xl text-xs font-bold text-stone-800 cursor-pointer focus:outline-none"
                          >
                            <option value="default">Use Global Default ({CARRIERS.find(c => c.id === selectedGlobalCarrier)?.name})</option>
                            <option value="st_courier">ST Courier Express (Tamil Nadu Priority)</option>
                            <option value="delhivery">Delhivery Fragile Glass Protection</option>
                            <option value="shiprocket">Shiprocket Multi-Carrier Surface</option>
                            <option value="direct_fleet">Valam Direct Farm Fleet (Same-day)</option>
                          </select>
                        </td>
                        <td className="py-3 px-4 text-right">
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${currentCourier === "default" ? "bg-stone-100 text-stone-600" : "bg-emerald-100 text-emerald-800 border border-emerald-300"}`}>
                            {currentCourier === "default" ? "Inheriting Global" : "Custom Override"}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          2. VIEW B: PINCODE SERVICEABILITY & 7-DAY DISPATCH SCHEDULE
      ───────────────────────────────────────────────────────────── */}
      {activeTab === "pincode_zones" && (
        <div className="space-y-6">
          {/* 7-Day Dispatch Schedule Strip */}
          <div className="bg-white p-6 rounded-3xl border border-stone-200/80 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="text-xs font-extrabold text-[#008000] uppercase tracking-wider flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 text-[#008000]" />
                  Weekly Dispatch Schedule (7 Days a Week)
                </span>
                <h3 className="text-lg font-black text-stone-900 mt-0.5">
                  Weekly Dispatch Calendar & Operational Days
                </h3>
                <p className="text-xs text-stone-500 font-medium">
                  Toggle which days your mill dispatches orders. Orders placed on inactive days will dispatch on the next active slot.
                </p>
              </div>

              {/* Cut-off time selector */}
              <div className="flex items-center gap-2 bg-stone-50 px-3.5 py-2 rounded-2xl border border-stone-200 text-xs">
                <Clock className="w-4 h-4 text-stone-500" />
                <span className="font-bold text-stone-700">Same-Day Cutoff:</span>
                <input
                  type="time"
                  value={cutoffTime}
                  onChange={(e) => {
                    setCutoffTime(e.target.value);
                    updateDeliveryPartnerSettings({ cutoffTime: e.target.value });
                  }}
                  className="bg-white px-2 py-1 border border-stone-300 rounded-lg text-xs font-bold text-stone-900 focus:outline-none"
                />
              </div>
            </div>

            {/* 7-Days Pill Toggle Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-3 pt-2">
              {WEEK_DAYS.map((day) => {
                const isActive = dispatchDays[day.id] === true;

                return (
                  <button
                    key={day.id}
                    onClick={() => handleToggleDay(day.id)}
                    className={`p-3.5 rounded-2xl border text-center transition-all cursor-pointer ${
                      isActive
                        ? "bg-[#008000] text-white border-[#008000] shadow-md shadow-[#008000]/25 ring-2 ring-[#5BFF50]/40"
                        : "bg-stone-50 text-stone-500 border-stone-200 hover:bg-stone-100"
                    }`}
                  >
                    <span className="text-[11px] font-bold uppercase tracking-wider block opacity-80">
                      {day.short}
                    </span>
                    <span className="text-sm font-black block mt-0.5">
                      {day.label}
                    </span>
                    <span
                      className={`inline-block mt-2 px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                        isActive ? "bg-white/20 text-white" : "bg-stone-200 text-stone-600"
                      }`}
                    >
                      {isActive ? "Active Slot" : "No Dispatch"}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Mount full PincodeZonesManager */}
          <PincodeZonesManager showToast={showToast} />
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          2. VIEW C: NDR & RTO MANAGEMENT
      ───────────────────────────────────────────────────────────── */}
      {activeTab === "ndr_rto_management" && (
        <div className="space-y-6">
          {/* NDR Section */}
          <div className="bg-white p-6 rounded-3xl border border-stone-200/80 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-xs font-extrabold text-amber-600 uppercase tracking-wider">
                  Non-Delivery Reports (NDR)
                </span>
                <h3 className="text-lg font-black text-stone-900 mt-0.5">
                  Action Required: Failed Delivery Attempts
                </h3>
                <p className="text-xs text-stone-500 font-medium">
                  Review courier delivery exceptions before parcels are converted to return-to-origin. Re-attempt delivery or verify customer address via WhatsApp.
                </p>
              </div>

              <span className="px-3 py-1 rounded-full bg-amber-100 text-amber-800 text-xs font-bold border border-amber-300">
                {ndrOrders.length} Pending Exceptions
              </span>
            </div>

            <div className="border border-stone-200 rounded-2xl overflow-hidden">
              <table className="w-full text-left text-xs">
                <thead className="bg-stone-50/80 text-stone-500 uppercase tracking-wider font-bold border-b border-stone-200">
                  <tr>
                    <th className="py-3 px-4">NDR ID & Order</th>
                    <th className="py-3 px-4">Customer Contact</th>
                    <th className="py-3 px-4">Carrier & Attempts</th>
                    <th className="py-3 px-4">Failure Reason</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Resolution Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100 text-stone-700">
                  {ndrOrders.map((ndr) => (
                    <tr key={ndr.id} className="hover:bg-stone-50/60 transition-colors">
                      <td className="py-3 px-4">
                        <span className="font-bold text-stone-900 block">{ndr.id}</span>
                        <span className="font-extrabold text-[#008000] text-[11px]">#{ndr.orderId}</span>
                      </td>
                      <td className="py-3 px-4">
                        <p className="font-bold text-stone-900">{ndr.customerName}</p>
                        <p className="text-[11px] text-stone-500">{ndr.phone}</p>
                      </td>
                      <td className="py-3 px-4">
                        <span className="font-bold text-stone-800">{ndr.carrier}</span>
                        <p className="text-[11px] text-stone-400">Attempt #{ndr.attemptCount} on {ndr.lastAttemptDate}</p>
                      </td>
                      <td className="py-3 px-4 font-medium text-rose-700 max-w-xs">
                        {ndr.failureReason}
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`text-[10px] font-bold px-2.5 py-1 rounded-full ${
                            ndr.status === "Re-attempt Dispatched"
                              ? "bg-blue-100 text-blue-800 border border-blue-300"
                              : "bg-amber-100 text-amber-800 border border-amber-300"
                          }`}
                        >
                          {ndr.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => handleTriggerReattempt(ndr.id)}
                            className="px-3 py-1.5 rounded-xl bg-[#008000] hover:bg-[#076D08] text-white font-bold text-xs cursor-pointer shadow-2xs"
                          >
                            Re-Attempt
                          </button>
                          <button
                            onClick={() => handleSendNdrWhatsApp(ndr)}
                            className="p-1.5 rounded-xl bg-emerald-50 text-emerald-700 hover:bg-emerald-600 hover:text-white border border-emerald-300 cursor-pointer"
                            title="Verify Address via WhatsApp"
                          >
                            <MessageCircle className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* RTO Section */}
          <div className="bg-white p-6 rounded-3xl border border-stone-200/80 shadow-xs space-y-4">
            <div>
              <span className="text-xs font-extrabold text-rose-600 uppercase tracking-wider">
                Return to Origin (RTO) Tracking
              </span>
              <h3 className="text-lg font-black text-stone-900 mt-0.5">
                Reverse Transit Parcels
              </h3>
              <p className="text-xs text-stone-500 font-medium">
                Shipments being returned to the warehouse. Once received, inspect seal condition and restock into inventory.
              </p>
            </div>

            <div className="border border-stone-200 rounded-2xl overflow-hidden">
              <table className="w-full text-left text-xs">
                <thead className="bg-stone-50/80 text-stone-500 uppercase tracking-wider font-bold border-b border-stone-200">
                  <tr>
                    <th className="py-3 px-4">RTO ID & Order</th>
                    <th className="py-3 px-4">Customer</th>
                    <th className="py-3 px-4">Item & Value</th>
                    <th className="py-3 px-4">RTO Root Cause</th>
                    <th className="py-3 px-4">Reverse Tracking Status</th>
                    <th className="py-3 px-4 text-right">Warehouse Inward</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100 text-stone-700">
                  {rtoOrders.map((rto) => (
                    <tr key={rto.id} className="hover:bg-stone-50/60 transition-colors">
                      <td className="py-3 px-4">
                        <span className="font-bold text-stone-900 block">{rto.id}</span>
                        <span className="font-extrabold text-[#008000] text-[11px]">#{rto.orderId}</span>
                      </td>
                      <td className="py-3 px-4 font-bold text-stone-900">{rto.customerName}</td>
                      <td className="py-3 px-4">
                        <p className="font-bold text-stone-800">{rto.items}</p>
                        <p className="text-[11px] text-[#008000] font-extrabold">₹{rto.amount}</p>
                      </td>
                      <td className="py-3 px-4 text-rose-700 font-medium">{rto.rtoReason}</td>
                      <td className="py-3 px-4">
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-rose-50 text-rose-800 border border-rose-300 font-bold text-[10px]">
                          <Truck className="w-3 h-3 text-rose-600" />
                          {rto.trackingStatus}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          onClick={() => {
                            if (showToast) showToast(`Order #${rto.orderId} inwarded & stock restored`);
                          }}
                          className="px-3 py-1.5 rounded-xl bg-stone-900 hover:bg-stone-800 text-white font-bold text-xs cursor-pointer shadow-2xs"
                        >
                          Restock Goods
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
    </div>
  );
}
