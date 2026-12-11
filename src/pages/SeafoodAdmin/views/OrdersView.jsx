import { useState, useMemo } from "react";
import { Search, Eye, MessageCircle, X, RotateCcw } from "lucide-react";
import { useSeafood } from "../../../context/SeafoodContext";

const ORDER_STATUSES = ["ALL", "PLACED", "CLEANED & PACKED", "OUT FOR DELIVERY", "DELIVERED", "CANCELLED"];

export default function OrdersView({ showToast }) {
  const {
    adminOrders,
    adminAbandonedCarts,
    adminRequest,
    fetchAdminAll,
  } = useSeafood();

  const [subTab, setSubTab] = useState("orders"); // orders | returns | abandoned
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedOrder, setSelectedOrder] = useState(null);

  const filteredOrders = useMemo(() => {
    return adminOrders.filter((o) => {
      if (statusFilter !== "ALL" && String(o.order_status || "").toUpperCase() !== statusFilter) {
        return false;
      }
      if (searchTerm.trim()) {
        const q = searchTerm.toLowerCase();
        const hit =
          String(o.order_code || o.id || "").toLowerCase().includes(q) ||
          String(o.customer_name || "").toLowerCase().includes(q) ||
          String(o.customer_phone || "").toLowerCase().includes(q) ||
          String(o.pincode || "").toLowerCase().includes(q);
        if (!hit) return false;
      }
      return true;
    });
  }, [adminOrders, statusFilter, searchTerm]);

  const handleStatusChange = async (orderId, nextStatus) => {
    try {
      await adminRequest(`/orders/${orderId}/status`, {
        method: "PATCH",
        body: JSON.stringify({ order_status: nextStatus }),
      });
      await fetchAdminAll();
      showToast?.(`Order updated to ${nextStatus}`);
    } catch (err) {
      showToast?.(err.message, "error");
    }
  };

  const handleWhatsAppRemind = async (cartItem) => {
    const phone = String(cartItem.customer_phone || "").replace(/\D/g, "").slice(-10);
    if (phone.length === 10) {
      const msg = `Hi ${cartItem.customer_name || "Customer"}, you left items worth ₹${cartItem.subtotal} in your Valam Seafoods cart. Complete your checkout anytime!`;
      window.open(`https://wa.me/91${phone}?text=${encodeURIComponent(msg)}`, "_blank");
    }
    try {
      await adminRequest(`/abandoned-carts/${cartItem.id}/remind`, { method: "POST" });
      await fetchAdminAll();
    } catch {}
  };

  const returnOrders = useMemo(() => {
    return (adminOrders || []).filter((o) => {
      const s = String(o.order_status || "").toUpperCase();
      return s.includes("CANCEL") || s.includes("RETURN") || s.includes("REFUND");
    });
  }, [adminOrders]);

  return (
    <div className="space-y-5 text-xs">
      <div className="bg-white p-2 rounded-full border border-[#063B8D]/15 inline-flex flex-wrap gap-1">
        <button
          type="button"
          onClick={() => setSubTab("orders")}
          className={`px-4 py-2 rounded-full font-bold cursor-pointer ${
            subTab === "orders" ? "bg-[#063B8D] text-white" : "text-[#475569]"
          }`}
        >
          All Orders ({adminOrders.length})
        </button>
        <button
          type="button"
          onClick={() => setSubTab("returns")}
          className={`px-4 py-2 rounded-full font-bold cursor-pointer ${
            subTab === "returns" ? "bg-[#063B8D] text-white" : "text-[#475569]"
          }`}
        >
          Returns &amp; Cancelled ({returnOrders.length})
        </button>
        <button
          type="button"
          onClick={() => setSubTab("abandoned")}
          className={`px-4 py-2 rounded-full font-bold cursor-pointer ${
            subTab === "abandoned" ? "bg-[#063B8D] text-white" : "text-[#475569]"
          }`}
        >
          Abandoned Checkouts ({adminAbandonedCarts.length})
        </button>
      </div>

      {/* ALL ORDERS */}
      {subTab === "orders" && (
        <div className="space-y-4">
          <div className="bg-white p-4 rounded-3xl border border-[#063B8D]/15 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5">
              {ORDER_STATUSES.map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`px-3.5 py-1.5 rounded-full font-bold cursor-pointer ${
                    statusFilter === st ? "bg-[#063B8D] text-white" : "bg-[#F0F5FC] text-[#475569]"
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>

            <div className="relative w-full lg:w-72">
              <Search className="w-4 h-4 text-[#475569] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search order ID, name, phone, pincode..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-4 py-2 rounded-full bg-[#F0F5FC] border border-[#063B8D]/15"
              />
            </div>
          </div>

          <div className="bg-white rounded-3xl border border-[#063B8D]/15 overflow-hidden">
            {filteredOrders.length === 0 ? (
              <p className="p-10 text-center text-[#475569]">No orders match your filter.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="bg-[#F0F5FC] text-[#475569] uppercase font-bold">
                    <tr>
                      <th className="py-3 px-4">Order ID</th>
                      <th className="py-3 px-4">Customer</th>
                      <th className="py-3 px-4">Items (Weight / Cut / Pieces)</th>
                      <th className="py-3 px-4">Payment</th>
                      <th className="py-3 px-4">Total</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4 text-right">Details</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F0F5FC]">
                    {filteredOrders.map((o) => (
                      <tr key={o.id} className="hover:bg-[#F0F5FC]/50">
                        <td className="py-3 px-4 font-mono font-bold text-[#063B8D]">{o.order_code}</td>
                        <td className="py-3 px-4">
                          <p className="font-bold text-[#0F172A]">{o.customer_name}</p>
                          <p className="text-[11px] text-[#475569]">
                            {o.customer_phone} &bull; {o.pincode}
                          </p>
                        </td>
                        <td className="py-3 px-4 space-y-1">
                          {(o.items || []).map((it) => (
                            <div key={it.id} className="text-[11px]">
                              <strong>{it.product_name}</strong> ({it.selected_weight} | {it.selected_cut}) &times;{" "}
                              {it.quantity}
                            </div>
                          ))}
                        </td>
                        <td className="py-3 px-4">
                          <span className="px-2.5 py-1 rounded-full bg-[#F0F5FC] text-[#063B8D] font-bold text-[10px]">
                            {o.payment_method} &bull; {o.payment_status}
                          </span>
                        </td>
                        <td className="py-3 px-4 font-mono font-extrabold">₹{o.total_amount}</td>
                        <td className="py-3 px-4">
                          <select
                            value={o.order_status}
                            onChange={(e) => handleStatusChange(o.id, e.target.value)}
                            className="px-2.5 py-1.5 rounded-xl bg-[#F0F5FC] border border-[#063B8D]/20 font-bold cursor-pointer"
                          >
                            {ORDER_STATUSES.filter((s) => s !== "ALL").map((st) => (
                              <option key={st} value={st}>
                                {st}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="py-3 px-4 text-right">
                          <button
                            type="button"
                            onClick={() => setSelectedOrder(o)}
                            className="p-2 rounded-xl bg-[#F0F5FC] text-[#063B8D] hover:bg-[#063B8D] hover:text-white cursor-pointer"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ABANDONED CHECKOUTS */}
      {subTab === "abandoned" && (
        <div className="bg-white rounded-3xl border border-[#063B8D]/15 overflow-hidden">
          {adminAbandonedCarts.length === 0 ? (
            <p className="p-10 text-center text-[#475569]">No abandoned checkouts captured yet.</p>
          ) : (
            <table className="w-full text-left">
              <thead className="bg-[#F0F5FC] text-[#475569] uppercase font-bold">
                <tr>
                  <th className="py-3 px-4">Customer</th>
                  <th className="py-3 px-4">Cart Items</th>
                  <th className="py-3 px-4">Value</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Recover</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0F5FC]">
                {adminAbandonedCarts.map((c) => (
                  <tr key={c.id}>
                    <td className="py-3 px-4">
                      <p className="font-bold text-[#0F172A]">{c.customer_name || "Guest"}</p>
                      <p className="font-mono text-[#475569]">{c.customer_phone}</p>
                    </td>
                    <td className="py-3 px-4">
                      {(c.items || []).map((it, idx) => (
                        <div key={idx}>
                          {it.product_name} ({it.selected_weight}, {it.selected_cut}) &times; {it.quantity}
                        </div>
                      ))}
                    </td>
                    <td className="py-3 px-4 font-mono font-bold">₹{c.subtotal}</td>
                    <td className="py-3 px-4">
                      <span className="px-2.5 py-1 rounded-full bg-[#F0F5FC] text-[#063B8D] font-bold">
                        {c.status} (Reminders: {c.reminder_count || 0})
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => handleWhatsAppRemind(c)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#063B8D] text-white font-bold cursor-pointer"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        <span>Remind</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* RETURNS & CANCELLED */}
      {subTab === "returns" && (
        <div className="bg-white rounded-3xl border border-[#063B8D]/15 overflow-hidden">
          {returnOrders.length === 0 ? (
            <div className="p-10 text-center text-[#475569] space-y-2">
              <RotateCcw className="w-7 h-7 text-[#063B8D] mx-auto" />
              <p className="font-bold">No returns or cancelled orders right now.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-[#F0F5FC] text-[#475569] uppercase font-bold">
                  <tr>
                    <th className="py-3 px-4">Order ID</th>
                    <th className="py-3 px-4">Customer</th>
                    <th className="py-3 px-4">Amount</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F0F5FC]">
                  {returnOrders.map((o) => (
                    <tr key={o.id} className="hover:bg-[#F0F5FC]/50">
                      <td className="py-3 px-4 font-mono font-bold text-[#063B8D]">{o.order_code}</td>
                      <td className="py-3 px-4">
                        <p className="font-bold text-[#0F172A]">{o.customer_name}</p>
                        <p className="text-[11px] text-[#475569]">{o.customer_phone}</p>
                      </td>
                      <td className="py-3 px-4 font-mono font-extrabold">₹{o.total_amount}</td>
                      <td className="py-3 px-4">
                        <span className="px-2.5 py-1 rounded-full bg-rose-50 text-rose-600 font-bold text-[10px]">
                          {o.order_status}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => setSelectedOrder(o)}
                          className="p-2 rounded-xl bg-[#F0F5FC] text-[#063B8D] hover:bg-[#063B8D] hover:text-white cursor-pointer"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Order Invoice / Details Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0F172A]/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-[#063B8D]/20 space-y-4">
            <div className="flex items-center justify-between border-b border-[#F0F5FC] pb-3">
              <h3 className="font-heading font-extrabold text-base text-[#063B8D]">
                Invoice • {selectedOrder.order_code}
              </h3>
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="p-1 rounded-full bg-[#F0F5FC] text-[#063B8D] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-1">
              <p className="font-bold text-[#0F172A]">{selectedOrder.customer_name}</p>
              <p className="text-[#475569]">{selectedOrder.customer_phone}</p>
              <p className="text-[#475569]">
                {selectedOrder.delivery_address}, {selectedOrder.city} - {selectedOrder.pincode}
              </p>
            </div>
            <div className="space-y-2">
              {(selectedOrder.items || []).map((it) => (
                <div key={it.id} className="p-3 rounded-xl bg-[#F0F5FC] flex justify-between">
                  <div>
                    <p className="font-bold text-[#0F172A]">{it.product_name}</p>
                    <p className="text-[11px] text-[#475569]">
                      Weight: {it.selected_weight} &bull; Cut: {it.selected_cut} &bull; Qty: {it.quantity}
                    </p>
                    {(it.approx_pieces_before || it.approx_pieces_after) && (
                      <p className="text-[10px] text-[#063B8D]">
                        Approx. Pieces: {it.approx_pieces_before || it.approx_pieces_after}
                      </p>
                    )}
                  </div>
                  <span className="font-mono font-bold">₹{it.line_total}</span>
                </div>
              ))}
            </div>
            <div className="flex justify-between font-heading font-extrabold text-base pt-2 border-t border-[#F0F5FC]">
              <span>Grand Total</span>
              <span>₹{selectedOrder.total_amount}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
