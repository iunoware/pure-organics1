import { useState, useMemo } from "react";
import {
  Truck,
  MapPin,
  Calendar,
  AlertTriangle,
  CheckCircle2,
  MessageCircle,
  Search,
  Save,
  Plus,
  Trash2,
  UserCheck,
  PackageCheck,
} from "lucide-react";
import { useSeafood } from "../../../context/SeafoodContext";

const DISPATCH_STAGES = ["Unassigned", "Assigned", "Collected", "Delivered"];

export default function LogisticsView({ showToast }) {
  const {
    deliverySettings,
    adminPincodes,
    adminOrders,
    storeSettings,
    adminRequest,
    fetchAdminAll,
  } = useSeafood();

  const [subTab, setSubTab] = useState("partners"); // partners | pincodes | ndr
  const [delivForm, setDelivForm] = useState(null);
  const [pinSearch, setPinSearch] = useState("");
  const [newPartner, setNewPartner] = useState({
    name: "",
    phone: "",
    zone: "",
  });
  const [newPin, setNewPin] = useState({
    pincode: "",
    area_name: "",
    district: "",
    delivery_fee: 40,
  });

  const activeDeliv = delivForm || deliverySettings || {};
  const partners = useMemo(
    () => (Array.isArray(storeSettings?.delivery_partners) ? storeSettings.delivery_partners : []),
    [storeSettings]
  );

  // Per-partner live load stats derived directly from MySQL seafood_orders
  const partnerStatsMap = useMemo(() => {
    const map = new Map();
    (adminOrders || []).forEach((o) => {
      const pid = o.assigned_partner_id;
      if (!pid) return;
      const cur = map.get(pid) || { assigned: 0, collected: 0, delivered: 0 };
      const st = String(o.partner_dispatch_status || (String(o.order_status).includes("DELIVER") ? "Delivered" : "Assigned"));
      if (st === "Delivered" || String(o.order_status).toUpperCase().includes("DELIVER")) {
        cur.delivered += 1;
      } else if (st === "Collected") {
        cur.collected += 1;
      } else {
        cur.assigned += 1;
      }
      map.set(pid, cur);
    });
    return map;
  }, [adminOrders]);

  const serviceablePins = useMemo(() => {
    const list = Array.isArray(adminPincodes?.serviceable) ? adminPincodes.serviceable : [];
    if (!pinSearch.trim()) return list;
    const q = pinSearch.toLowerCase();
    return list.filter(
      (p) =>
        String(p.pincode || "").toLowerCase().includes(q) ||
        String(p.area_name || "").toLowerCase().includes(q) ||
        String(p.district || "").toLowerCase().includes(q)
    );
  }, [adminPincodes, pinSearch]);

  const activeDispatchOrders = useMemo(() => {
    return (adminOrders || []).filter((o) => {
      const s = String(o.order_status || "").toUpperCase();
      return !s.includes("DELIVER") && !s.includes("CANCEL");
    });
  }, [adminOrders]);

  const savePartnersList = async (nextPartners, msg) => {
    try {
      await adminRequest("/store-settings", {
        method: "PUT",
        body: JSON.stringify({
          ...(storeSettings || {}),
          delivery_partners: nextPartners,
        }),
      });
      await fetchAdminAll();
      showToast?.(msg);
    } catch (err) {
      showToast?.(err.message, "error");
    }
  };

  const handleAddPartner = async (e) => {
    e.preventDefault();
    if (!newPartner.name.trim() || !newPartner.phone.trim()) return;
    const item = {
      id: `dp_${Date.now()}`,
      name: newPartner.name.trim(),
      phone: newPartner.phone.trim(),
      zone: newPartner.zone.trim() || "All Zones",
      isActive: true,
    };
    await savePartnersList([...partners, item], `Added delivery partner ${item.name}`);
    setNewPartner({ name: "", phone: "", zone: "" });
  };

  const handleTogglePartnerActive = async (id) => {
    const next = partners.map((p) => (p.id === id ? { ...p, isActive: p.isActive === false } : p));
    await savePartnersList(next, "Updated partner availability");
  };

  const handleDeletePartner = async (id) => {
    const next = partners.filter((p) => p.id !== id);
    await savePartnersList(next, "Removed delivery partner");
  };

  const handleAssignPartner = async (orderId, partnerId) => {
    const partner = partners.find((p) => p.id === partnerId) || null;
    try {
      await adminRequest(`/orders/${orderId}/partner`, {
        method: "PATCH",
        body: JSON.stringify({
          assigned_partner_id: partner ? partner.id : "",
          assigned_partner_name: partner ? partner.name : "",
          assigned_partner_phone: partner ? partner.phone : "",
          partner_dispatch_status: partner ? "Assigned" : "Unassigned",
        }),
      });
      await fetchAdminAll();
      showToast?.(partner ? `Assigned order to ${partner.name}` : "Cleared partner assignment");
    } catch (err) {
      showToast?.(err.message, "error");
    }
  };

  const handleUpdateDispatchStage = async (orderId, stage) => {
    try {
      await adminRequest(`/orders/${orderId}/partner`, {
        method: "PATCH",
        body: JSON.stringify({ partner_dispatch_status: stage }),
      });
      await fetchAdminAll();
      showToast?.(`Order marked as ${stage}`);
    } catch (err) {
      showToast?.(err.message, "error");
    }
  };

  const handleSaveSchedule = async () => {
    try {
      await adminRequest("/delivery-settings", {
        method: "PUT",
        body: JSON.stringify(activeDeliv),
      });
      await fetchAdminAll();
      showToast?.("7-day ordering schedule updated");
    } catch (err) {
      showToast?.(err.message, "error");
    }
  };

  const handleAddPincode = async (e) => {
    e.preventDefault();
    if (!newPin.pincode.trim()) return;
    try {
      await adminRequest("/pincodes", {
        method: "POST",
        body: JSON.stringify(newPin),
      });
      setNewPin({ pincode: "", area_name: "", district: "", delivery_fee: 40 });
      await fetchAdminAll();
      showToast?.("Serviceable pincode added");
    } catch (err) {
      showToast?.(err.message, "error");
    }
  };

  return (
    <div className="space-y-5 text-xs">
      {/* Sub-Tabs */}
      <div className="bg-white p-2 rounded-full border border-[#063B8D]/15 inline-flex flex-wrap gap-1">
        {[
          { id: "partners", label: `Delivery Partners & 7-Day Schedule (${partners.length})` },
          { id: "pincodes", label: `Pincode Serviceability (${(adminPincodes?.serviceable || []).length})` },
          { id: "ndr", label: `Active Dispatch Queue (${activeDispatchOrders.length})` },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setSubTab(t.id)}
            className={`px-4 py-2 rounded-full font-bold cursor-pointer transition-colors ${
              subTab === t.id ? "bg-[#063B8D] text-white" : "text-[#475569] hover:text-[#063B8D]"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* 1. DELIVERY PARTNERS ROSTER, ORDER ASSIGNMENT & 7-DAY SCHEDULE */}
      {subTab === "partners" && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* In-House Delivery Partners Roster */}
            <div className="lg:col-span-7 bg-white p-5 rounded-3xl border border-[#063B8D]/15 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="font-heading font-bold text-base text-[#0F172A] flex items-center gap-2">
                    <Truck className="w-4 h-4 text-[#063B8D]" />
                    <span>Delivery Partners ({partners.length})</span>
                  </h3>
                  <p className="text-[11px] text-[#475569] mt-0.5">
                    Manage your fleet partners: assign orders, track collection from hub, and mark delivered.
                  </p>
                </div>
              </div>

              {/* Add Delivery Partner Form */}
              <form
                onSubmit={handleAddPartner}
                className="p-3 rounded-2xl bg-[#F0F5FC] border border-[#063B8D]/15 grid grid-cols-1 sm:grid-cols-4 gap-2"
              >
                <input
                  type="text"
                  required
                  placeholder="Partner Name *"
                  value={newPartner.name}
                  onChange={(e) => setNewPartner((p) => ({ ...p, name: e.target.value }))}
                  className="px-3 py-2 rounded-xl bg-white border border-[#063B8D]/15 font-bold"
                />
                <input
                  type="text"
                  required
                  placeholder="Mobile No *"
                  value={newPartner.phone}
                  onChange={(e) => setNewPartner((p) => ({ ...p, phone: e.target.value }))}
                  className="px-3 py-2 rounded-xl bg-white border border-[#063B8D]/15 font-mono"
                />
                <input
                  type="text"
                  placeholder="Route / Vehicle (e.g. Van #2)"
                  value={newPartner.zone}
                  onChange={(e) => setNewPartner((p) => ({ ...p, zone: e.target.value }))}
                  className="px-3 py-2 rounded-xl bg-white border border-[#063B8D]/15"
                />
                <button
                  type="submit"
                  className="py-2 px-3 rounded-xl bg-[#063B8D] hover:bg-[#042A66] text-white font-bold inline-flex items-center justify-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Partner</span>
                </button>
              </form>

              {partners.length === 0 ? (
                <p className="p-6 text-center text-[#475569] bg-[#F0F5FC]/50 rounded-2xl">
                  No delivery partners added yet. Add your delivery riders/vans above to start assigning orders.
                </p>
              ) : (
                <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
                  {partners.map((partner, idx) => {
                    const st = partnerStatsMap.get(partner.id) || {
                      assigned: 0,
                      collected: 0,
                      delivered: 0,
                    };
                    const active = partner.isActive !== false;
                    return (
                      <div
                        key={partner.id}
                        className={`p-3.5 rounded-2xl border flex flex-wrap items-center justify-between gap-3 ${
                          active
                            ? "bg-[#F0F5FC]/70 border-[#063B8D]/25"
                            : "bg-slate-50 border-slate-200 opacity-75"
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="px-2 py-0.5 rounded-full bg-[#063B8D] text-white text-[10px] font-bold">
                              #{idx + 1}
                            </span>
                            <h4 className="font-heading font-bold text-sm text-[#0F172A]">
                              {partner.name}
                            </h4>
                            <span className="font-mono text-[11px] text-[#475569]">{partner.phone}</span>
                          </div>
                          <p className="text-[11px] text-[#475569] mt-1">
                            Zone: <strong>{partner.zone || "All Zones"}</strong> &bull; Assigned:{" "}
                            <strong className="text-[#063B8D]">{st.assigned}</strong> &bull; Collected:{" "}
                            <strong className="text-sky-700">{st.collected}</strong> &bull; Delivered:{" "}
                            <strong className="text-emerald-700">{st.delivered}</strong>
                          </p>
                        </div>

                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleTogglePartnerActive(partner.id)}
                            className={`px-3 py-1.5 rounded-full font-bold cursor-pointer ${
                              active
                                ? "bg-white text-[#063B8D] border border-[#063B8D]/25"
                                : "bg-slate-200 text-slate-700"
                            }`}
                          >
                            {active ? "On Duty" : "Off Duty"}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeletePartner(partner.id)}
                            className="p-2 rounded-xl bg-rose-50 text-rose-600 hover:bg-rose-600 hover:text-white cursor-pointer"
                            title="Delete Partner"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* 7-Day Storefront Ordering Schedule (Preserved Unchanged) */}
            <div className="lg:col-span-5 bg-white p-5 rounded-3xl border border-[#063B8D]/15 space-y-4 h-fit">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-heading font-bold text-base text-[#0F172A] flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-[#063B8D]" />
                  <span>7-Day Ordering Schedule</span>
                </h3>
                <label className="inline-flex items-center gap-2 font-bold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(activeDeliv.is_ordering_enabled)}
                    onChange={(e) =>
                      setDelivForm({ ...activeDeliv, is_ordering_enabled: e.target.checked })
                    }
                    className="w-4 h-4 accent-[#063B8D]"
                  />
                  <span>Ordering Open</span>
                </label>
              </div>

              <div className="flex flex-wrap gap-2">
                {["SUNDAY", "MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY"].map(
                  (day) => {
                    const days = Array.isArray(activeDeliv.enabled_order_days)
                      ? activeDeliv.enabled_order_days
                      : [];
                    const active = days.includes(day);
                    return (
                      <button
                        key={day}
                        type="button"
                        onClick={() =>
                          setDelivForm({
                            ...activeDeliv,
                            enabled_order_days: active
                              ? days.filter((d) => d !== day)
                              : [...days, day],
                          })
                        }
                        className={`px-3 py-1.5 rounded-full font-bold cursor-pointer border ${
                          active
                            ? "bg-[#063B8D] text-white border-[#063B8D]"
                            : "bg-[#F0F5FC] text-[#475569] border-[#063B8D]/15"
                        }`}
                      >
                        {day}
                      </button>
                    );
                  }
                )}
              </div>

              <button
                type="button"
                onClick={handleSaveSchedule}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#063B8D] hover:bg-[#042A66] text-white font-bold cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Save 7-Day Schedule</span>
              </button>
            </div>
          </div>

          {/* Order Assignment & Collection -> Delivery Desk */}
          <div className="bg-white rounded-3xl border border-[#063B8D]/15 overflow-hidden">
            <div className="p-5 border-b border-[#F0F5FC] flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="font-heading font-bold text-base text-[#0F172A] flex items-center gap-2">
                  <PackageCheck className="w-4 h-4 text-[#063B8D]" />
                  <span>Assign Orders to Partners &amp; Track Collection → Delivery</span>
                </h3>
                <p className="text-[11px] text-[#475569]">
                  Assign each order to a partner, mark when collected, and mark when delivered.
                </p>
              </div>
            </div>

            {adminOrders.length === 0 ? (
              <p className="p-8 text-center text-[#475569]">
                No orders yet. Incoming customer orders will appear here for partner assignment.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#F0F5FC] text-[#475569] uppercase font-bold">
                    <tr>
                      <th className="py-3 px-4">Order &amp; Address</th>
                      <th className="py-3 px-4">Assign Partner</th>
                      <th className="py-3 px-4">Collection &rarr; Delivery Step</th>
                      <th className="py-3 px-4 text-right">Notify Partner</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F0F5FC]">
                    {adminOrders.map((o) => {
                      const stage =
                        o.partner_dispatch_status ||
                        (String(o.order_status).toUpperCase().includes("DELIVER")
                          ? "Delivered"
                          : "Unassigned");
                      const partnerPhone = String(o.assigned_partner_phone || "")
                        .replace(/\D/g, "")
                        .slice(-10);
                      const itemsSummary = (o.items || [])
                        .map((it) => `${it.product_name} (${it.selected_weight}) x${it.quantity}`)
                        .join(", ");

                      return (
                        <tr key={o.id} className="hover:bg-[#F0F5FC]/45">
                          <td className="py-3 px-4">
                            <p className="font-mono font-bold text-[#063B8D]">{o.order_code}</p>
                            <p className="font-bold text-[#0F172A]">{o.customer_name}</p>
                            <p className="text-[11px] text-[#475569]">
                              {o.delivery_address}, {o.pincode} &bull; ₹{o.total_amount}
                            </p>
                          </td>

                          <td className="py-3 px-4">
                            <div className="flex items-center gap-1.5">
                              <UserCheck className="w-4 h-4 text-[#063B8D] shrink-0" />
                              <select
                                value={o.assigned_partner_id || ""}
                                onChange={(e) => handleAssignPartner(o.id, e.target.value)}
                                className="px-3 py-1.5 rounded-xl bg-[#F0F5FC] border border-[#063B8D]/20 font-bold text-[#0F172A] cursor-pointer"
                              >
                                <option value="">-- Unassigned --</option>
                                {partners
                                  .filter((pt) => pt.isActive !== false || pt.id === o.assigned_partner_id)
                                  .map((pt) => (
                                    <option key={pt.id} value={pt.id}>
                                      {pt.name} ({pt.zone || "All"})
                                    </option>
                                  ))}
                              </select>
                            </div>
                          </td>

                          <td className="py-3 px-4">
                            <div className="inline-flex flex-wrap gap-1">
                              {DISPATCH_STAGES.filter((s) => s !== "Unassigned").map((step) => {
                                const active = stage === step;
                                return (
                                  <button
                                    key={step}
                                    type="button"
                                    disabled={!o.assigned_partner_id}
                                    onClick={() => handleUpdateDispatchStage(o.id, step)}
                                    className={`px-2.5 py-1 rounded-full font-bold text-[10px] border transition-colors cursor-pointer disabled:opacity-40 ${
                                      active
                                        ? "bg-[#063B8D] text-white border-[#063B8D]"
                                        : "bg-[#F0F5FC] text-[#475569] border-[#063B8D]/15 hover:border-[#063B8D]"
                                    }`}
                                  >
                                    {step}
                                  </button>
                                );
                              })}
                            </div>
                          </td>

                          <td className="py-3 px-4 text-right">
                            {partnerPhone.length === 10 ? (
                              <a
                                href={`https://wa.me/91${partnerPhone}?text=${encodeURIComponent(
                                  `Valam Seafoods Dispatch:\nOrder: ${o.order_code}\nCustomer: ${o.customer_name} (${o.customer_phone})\nAddress: ${o.delivery_address}, ${o.city} - ${o.pincode}\nItems: ${itemsSummary}\nCollect & deliver (${o.payment_method}: ₹${o.total_amount}).`
                                )}`}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#063B8D] text-white font-bold hover:bg-[#042A66]"
                              >
                                <MessageCircle className="w-3.5 h-3.5" />
                                <span>Send Job</span>
                              </a>
                            ) : (
                              <span className="text-[11px] text-[#475569]">Assign partner first</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 2. PINCODE SERVICEABILITY & DELIVERY ZONES (Unchanged) */}
      {subTab === "pincodes" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <form
            onSubmit={handleAddPincode}
            className="lg:col-span-5 bg-white p-5 rounded-3xl border border-[#063B8D]/15 space-y-3 h-fit"
          >
            <h3 className="font-heading font-bold text-base text-[#0F172A] flex items-center gap-2">
              <MapPin className="w-4 h-4 text-[#063B8D]" />
              <span>Add Serviceable Pincode</span>
            </h3>
            <div className="grid grid-cols-2 gap-2.5">
              <input
                type="text"
                required
                placeholder="Pincode *"
                value={newPin.pincode}
                onChange={(e) => setNewPin((p) => ({ ...p, pincode: e.target.value }))}
                className="px-3 py-2 rounded-xl bg-[#F0F5FC] border border-[#063B8D]/15 font-mono font-bold"
              />
              <input
                type="text"
                placeholder="Area / Harbour Zone"
                value={newPin.area_name}
                onChange={(e) => setNewPin((p) => ({ ...p, area_name: e.target.value }))}
                className="px-3 py-2 rounded-xl bg-[#F0F5FC] border border-[#063B8D]/15"
              />
              <input
                type="text"
                placeholder="District"
                value={newPin.district}
                onChange={(e) => setNewPin((p) => ({ ...p, district: e.target.value }))}
                className="px-3 py-2 rounded-xl bg-[#F0F5FC] border border-[#063B8D]/15"
              />
              <input
                type="number"
                placeholder="Fee (₹)"
                value={newPin.delivery_fee}
                onChange={(e) => setNewPin((p) => ({ ...p, delivery_fee: e.target.value }))}
                className="px-3 py-2 rounded-xl bg-[#F0F5FC] border border-[#063B8D]/15 font-mono"
              />
            </div>
            <button
              type="submit"
              className="w-full py-2.5 rounded-full bg-[#063B8D] hover:bg-[#042A66] text-white font-bold cursor-pointer"
            >
              + Add Serviceable Pincode
            </button>
          </form>

          <div className="lg:col-span-7 bg-white p-5 rounded-3xl border border-[#063B8D]/15 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-heading font-bold text-base text-[#0F172A]">
                Active Zones ({serviceablePins.length})
              </h3>
              <div className="relative w-52">
                <Search className="w-3.5 h-3.5 text-[#475569] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search pincode / district..."
                  value={pinSearch}
                  onChange={(e) => setPinSearch(e.target.value)}
                  className="w-full pl-8 pr-3 py-1.5 rounded-full bg-[#F0F5FC] border border-[#063B8D]/15"
                />
              </div>
            </div>

            {serviceablePins.length === 0 ? (
              <p className="p-8 text-center text-[#475569]">No serviceable pincodes found.</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-80 overflow-y-auto">
                {serviceablePins.map((p) => (
                  <div
                    key={p.pincode}
                    className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-[#F0F5FC] border border-[#063B8D]/10"
                  >
                    <div className="min-w-0">
                      <span className="font-mono font-bold text-[#063B8D]">{p.pincode}</span>
                      {(p.area_name || p.district) && (
                        <p className="text-[11px] text-[#475569] truncate">
                          {[p.area_name, p.district].filter(Boolean).join(", ")}
                        </p>
                      )}
                    </div>
                    <span className="font-mono font-bold text-[#0F172A] shrink-0">
                      ₹{p.delivery_fee}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* 3. ACTIVE DISPATCH & NDR MONITORING (Unchanged) */}
      {subTab === "ndr" && (
        <div className="bg-white rounded-3xl border border-[#063B8D]/15 overflow-hidden">
          <div className="p-4 border-b border-[#F0F5FC] flex items-center justify-between">
            <h3 className="font-heading font-bold text-base text-[#0F172A] flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-[#063B8D]" />
              <span>In-Transit &amp; Active Dispatches ({activeDispatchOrders.length})</span>
            </h3>
          </div>
          {activeDispatchOrders.length === 0 ? (
            <div className="p-10 text-center text-[#475569] space-y-2">
              <CheckCircle2 className="w-8 h-8 text-[#063B8D] mx-auto" />
              <p className="font-bold">All deliveries up to date — no pending dispatches or NDR flags.</p>
            </div>
          ) : (
            <div className="divide-y divide-[#F0F5FC]">
              {activeDispatchOrders.map((o) => {
                const cleanPhone = String(o.customer_phone || "").replace(/\D/g, "").slice(-10);
                return (
                  <div key={o.id} className="p-4 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="font-bold text-[#0F172A]">
                        <span className="font-mono text-[#063B8D] mr-2">{o.order_code}</span>
                        {o.customer_name}
                      </p>
                      <p className="text-[11px] text-[#475569]">
                        {o.delivery_address}, {o.city} - {o.pincode} &bull; Partner:{" "}
                        <strong className="text-[#063B8D]">{o.assigned_partner_name || "Unassigned"}</strong>{" "}
                        &bull; Status: <strong>{o.order_status}</strong>
                      </p>
                    </div>
                    {cleanPhone.length === 10 && (
                      <a
                        href={`https://wa.me/91${cleanPhone}?text=${encodeURIComponent(
                          `Hi ${o.customer_name}, checking on delivery for your Valam Seafoods order ${o.order_code}.`
                        )}`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#063B8D] text-white font-bold hover:bg-[#042A66]"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        <span>Ping Customer</span>
                      </a>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
