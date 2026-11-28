import React, { useState, useMemo, useEffect } from "react";
import { Link, useLocation, useSearchParams } from "react-router-dom";
import {
  Package,
  ShoppingBag,
  RotateCcw,
  CheckCircle2,
  Clock,
  Truck,
  XCircle,
  Calendar,
  IndianRupee,
  MapPin,
  Search,
  Upload,
  ArrowLeft,
  AlertCircle,
  ShieldCheck,
  CreditCard,
  Building2,
  FileText,
  User,
  ArrowRight,
  HelpCircle,
} from "lucide-react";
import { useStore } from "../../context/storecontext";
import PhoneAuthModal from "../../components/PhoneAuthModal";

const REASONS = [
  "Damaged bottle / leakage during transit",
  "Wrong product / variant received",
  "Wrong size / weight delivered",
  "Defective / Quality issue",
  "Expired / Near expiry date",
  "Package seal broken upon arrival",
  "Other issue with harvest quality",
];

export default function OrdersHistory() {
  const {
    orders = [],
    customerSession,
    isPhoneVerified,
    submitReturnRequest,
    returnsRefundOrders = [],
  } = useStore();

  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();

  const isReturnsInitial =
    location.pathname.includes("return") || searchParams.get("tab") === "returns";
  const [activeTab, setActiveTab] = useState(isReturnsInitial ? "returns" : "orders");
  const [authModalOpen, setAuthModalOpen] = useState(false);

  useEffect(() => {
    if (location.pathname.includes("return") || searchParams.get("tab") === "returns") {
      setActiveTab("returns");
    } else {
      setActiveTab("orders");
    }
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    if (document.documentElement) document.documentElement.scrollTop = 0;
    if (document.body) document.body.scrollTop = 0;
  }, [location.pathname, searchParams]);

  // Return modal state
  const [returnModalOpen, setReturnModalOpen] = useState(false);
  const [targetOrder, setTargetOrder] = useState(null);
  const [selectedItemIds, setSelectedItemIds] = useState({});
  const [returnReason, setReturnReason] = useState(REASONS[0]);
  const [returnDescription, setReturnDescription] = useState("");
  const [returnType, setReturnType] = useState("Refund"); // "Refund" | "Replacement"
  const [proofImages, setProofImages] = useState([]);
  const [bankDetails, setBankDetails] = useState({
    account_name: "",
    account_number: "",
    ifsc_code: "",
    bank_name: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");
  const [successNotice, setSuccessNotice] = useState("");

  // Customer phone clean (last 10 digits)
  const customerPhoneClean = useMemo(() => {
    return String(customerSession?.phone || "").replace(/\D/g, "").slice(-10);
  }, [customerSession?.phone]);

  // Filter orders strictly for the logged-in customer's phone
  const customerOrders = useMemo(() => {
    if (!customerPhoneClean) return [];
    return orders.filter((o) => {
      const p = String(o.customer_phone || "").replace(/\D/g, "").slice(-10);
      return p.includes(customerPhoneClean);
    });
  }, [orders, customerPhoneClean]);

  // Filter return claims strictly for logged-in customer
  const customerReturns = useMemo(() => {
    if (!customerPhoneClean) return [];
    const orderIdSet = new Set(customerOrders.map((o) => String(o.id)));
    return (returnsRefundOrders || []).filter((r) => {
      const retPhone = String(r.customer_phone || r.phone || "").replace(/\D/g, "").slice(-10);
      const matchesPhone = Boolean(retPhone && retPhone.includes(customerPhoneClean));
      const matchesOrder = orderIdSet.has(String(r.order_id || r.orderId));
      return matchesPhone || matchesOrder;
    });
  }, [returnsRefundOrders, customerPhoneClean, customerOrders]);

  // Helper: Check return & refund eligibility
  const getEligibility = (order) => {
    if (!order) return { eligible: false, message: "Order not found." };

    const statusLower = (order.status || "").toLowerCase();
    const isDelivered = statusLower === "delivered";
    const isCancelled = ["cancelled", "refunded", "returned"].includes(statusLower);

    if (isCancelled) {
      return { eligible: false, message: `Order is already ${order.status}.` };
    }

    // Check if return is already active
    const existing = (returnsRefundOrders || []).find(
      (r) => String(r.order_id || r.orderId) === String(order.id)
    );
    if (existing) {
      return {
        eligible: false,
        existingReturn: existing,
        message: `Return claim #RET-${existing.id} is active (${existing.status}).`,
      };
    }

    const orderDate = new Date(order.created_at || Date.now());
    const daysSince = Math.floor((Date.now() - orderDate) / (1000 * 60 * 60 * 24));
    if (daysSince > 14) {
      return { eligible: false, message: `14-day policy window passed (${daysSince} days ago).` };
    }

    return {
      eligible: true,
      isDelivered,
      daysRemaining: Math.max(0, 14 - daysSince),
      label: isDelivered ? "Request Return / Replace" : "Request Return / Cancel",
    };
  };

  // Open return modal
  const handleOpenReturnModal = (order) => {
    setTargetOrder(order);
    const initialItems = {};
    const itemsList = (order.items && order.items.length > 0)
      ? order.items
      : [
          {
            id: `ord-item-${order.id}`,
            product_name: `Order Harvest #${order.tracking_id || order.id}`,
            variant_name: "Standard",
            quantity: 1,
            unit_price: Number(order.total_amount) || 0,
          },
        ];

    itemsList.forEach((item, idx) => {
      const key = item.id || `item-${idx}`;
      initialItems[key] = {
        selected: true,
        qty: item.quantity || 1,
        maxQty: item.quantity || 1,
        item,
      };
    });
    setSelectedItemIds(initialItems);
    setReturnReason(REASONS[0]);
    setReturnDescription("");
    setReturnType("Refund");
    setProofImages([]);
    setBankDetails({
      account_name: order.customer_name || "",
      account_number: "",
      ifsc_code: "",
      bank_name: "",
    });
    setFormError("");
    setSuccessNotice("");
    setReturnModalOpen(true);
  };

  // Proof image upload handler
  const handleImageUpload = (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    files.forEach((file) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        setProofImages((prev) => [...prev, reader.result]);
      };
      reader.readAsDataURL(file);
    });
  };

  const handleRemoveProofImage = (index) => {
    setProofImages((prev) => prev.filter((_, i) => i !== index));
  };

  // Submit return
  const handleSubmitReturn = async (e) => {
    e.preventDefault();
    setFormError("");

    if (!targetOrder) return;

    // Prepare items
    let returnItemsPayload = Object.values(selectedItemIds)
      .filter((sel) => sel.selected)
      .map((sel) => ({
        order_item_id: sel.item.id && !String(sel.item.id).startsWith("ord-item-") ? sel.item.id : null,
        inventory_id: sel.item.inventory_id || null,
        name: sel.item.product_name || sel.item.name || "Harvest Product",
        variant_name: sel.item.variant_name || "Standard",
        quantity: sel.qty || 1,
        unit_price: sel.item.unit_price || sel.item.price || 0,
      }));

    if (returnItemsPayload.length === 0) {
      returnItemsPayload = [
        {
          order_item_id: null,
          inventory_id: null,
          name: `Order #${targetOrder.tracking_id || targetOrder.id} Harvest`,
          variant_name: "Full Order",
          quantity: 1,
          unit_price: Number(targetOrder.total_amount) || 0,
        },
      ];
    }

    // If COD and Refund, check bank details
    const isCod =
      (targetOrder.payment_method || "").toLowerCase().includes("cod") ||
      (targetOrder.payment_method || "").toLowerCase().includes("cash");

    if (isCod && returnType === "Refund") {
      if (!bankDetails.account_number.trim() || !bankDetails.ifsc_code.trim()) {
        setFormError("For Cash on Delivery refunds, please enter your Bank Account Number and IFSC code.");
        return;
      }
    }

    setSubmitting(true);
    try {
      const res = await submitReturnRequest({
        order_id: targetOrder.id,
        customer_name: targetOrder.customer_name,
        customer_phone: targetOrder.customer_phone,
        reason: returnReason,
        description: returnDescription,
        proof_images: proofImages,
        return_type: returnType,
        items: returnItemsPayload,
        bank_details: isCod && returnType === "Refund" ? bankDetails : null,
      });

      if (res.success) {
        setSuccessNotice(`✓ Return request #RET-${res.return_id} submitted successfully! Live and reflected in Super Admin.`);
        if (fetchReturns) await fetchReturns();
        if (fetchOrders) await fetchOrders();
        setTimeout(() => {
          setReturnModalOpen(false);
          setSuccessNotice("");
          setActiveTab("returns");
          setSearchParams({ tab: "returns" });
        }, 2200);
      } else {
        setFormError(res.error || "Failed to submit return claim.");
      }
    } catch (err) {
      setFormError(err.message || "An error occurred while submitting.");
    } finally {
      setSubmitting(false);
    }
  };

  if (!isPhoneVerified || !customerSession) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center font-sans select-none min-h-[70vh] flex flex-col justify-center">
        <div className="bg-white rounded-3xl border border-stone-200 p-8 shadow-xs space-y-5">
          <div className="w-16 h-16 rounded-3xl bg-[#E7FFE4] text-[#008000] flex items-center justify-center mx-auto shadow-inner">
            <Package className="w-8 h-8" />
          </div>
          <div>
            <h2 className="text-xl font-extrabold text-stone-900">
              Sign In to View Orders & Returns
            </h2>
            <p className="text-xs text-stone-500 mt-1.5 leading-relaxed">
              Please sign in with your verified phone number to view your order history, track shipments, and request returns or refunds.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setAuthModalOpen(true)}
            className="w-full py-3.5 px-6 bg-[#008000] hover:bg-[#003403] text-white font-bold text-xs rounded-2xl shadow-md transition-all cursor-pointer"
          >
            Sign In / Register
          </button>
        </div>
        <PhoneAuthModal
          isOpen={authModalOpen}
          onClose={() => setAuthModalOpen(false)}
          onSuccess={() => setAuthModalOpen(false)}
        />
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8 font-sans select-none text-left min-h-screen">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-200 pb-6">
        <div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-mono font-bold tracking-widest uppercase bg-[#E7FFE4] text-[#008000] border border-[#CAFFC4]">
            <Package className="w-3.5 h-3.5" /> Customer Portal
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-stone-900 tracking-tight mt-1">
            {activeTab === "returns" ? "Return & Refund Portal" : "My Orders"}
          </h1>
          <p className="text-xs sm:text-sm text-stone-500 mt-0.5">
            Logged in as <strong className="text-stone-800">{customerSession?.full_name || "Valam Patron"}</strong> ({customerSession?.phone})
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="flex items-center gap-2 p-1.5 bg-stone-100 rounded-2xl border border-stone-200">
          <button
            type="button"
            onClick={() => {
              setActiveTab("orders");
              setSearchParams({});
            }}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === "orders"
                ? "bg-[#008000] text-white shadow-xs"
                : "text-stone-600 hover:text-stone-900"
            }`}
          >
            <Package className="w-4 h-4" />
            <span>My Orders</span>
            <span
              className={`text-[10px] px-1.5 py-0.5 rounded-full font-mono ${
                activeTab === "orders" ? "bg-white/20 text-white" : "bg-stone-200 text-stone-700"
              }`}
            >
              {customerOrders.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab("returns");
              setSearchParams({ tab: "returns" });
            }}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === "returns"
                ? "bg-[#008000] text-white shadow-xs"
                : "text-stone-600 hover:text-stone-900"
            }`}
          >
            <RotateCcw className="w-4 h-4" />
            <span>Return & Refund</span>
            {customerReturns.length > 0 && (
              <span
                className={`text-[10px] px-1.5 py-0.5 rounded-full font-mono ${
                  activeTab === "returns" ? "bg-white/20 text-white" : "bg-[#E7FFE4] text-[#008000]"
                }`}
              >
                {customerReturns.length}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* TAB 1: MY ORDERS */}
      {activeTab === "orders" && (
        <div className="space-y-4">
          {customerOrders.length === 0 ? (
            <div className="bg-white p-12 text-center rounded-3xl border border-stone-200 shadow-xs space-y-3">
              <ShoppingBag className="w-12 h-12 mx-auto opacity-30 text-[#008000]" />
              <h3 className="text-base font-bold text-stone-800">No Orders Placed Yet</h3>
              <p className="text-xs text-stone-500 max-w-sm mx-auto">
                You haven't placed any orders with this phone number yet. Explore our farm-fresh harvests and order today!
              </p>
              <Link
                to="/shop"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-[#008000] hover:bg-[#003403] text-white text-xs font-bold shadow-xs transition-all mt-2"
              >
                <span>Browse Shop Catalog</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          ) : (
            customerOrders.map((order, idx) => {
              const trackingId = order.tracking_id || `ORG-${order.id}`;
              const date = order.created_at
                ? new Date(order.created_at).toLocaleDateString("en-IN", {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })
                : "Recent";
              const items = order.items || [];
              const status = order.status || "Placed";
              const eligibility = getEligibility(order);
              const safeOrderKey = `cust-ord-${order.id || "oid"}-${order.tracking_id || "trk"}-${idx}`;

              return (
                <div
                  key={safeOrderKey}
                  className="bg-white rounded-3xl border border-stone-200 p-6 shadow-xs space-y-4 hover:border-stone-300 transition-all"
                >
                  {/* Order Top Bar */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-stone-100 pb-3">
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-base font-black text-[#008000]">
                        #{trackingId}
                      </span>
                      <span className="text-xs text-stone-400 flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5" />
                        {date}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <span
                        className={`text-[11px] font-bold px-3 py-1 rounded-full uppercase font-mono ${
                          status === "Delivered"
                            ? "bg-[#E7FFE4] text-[#008000] border border-[#CAFFC4]"
                            : status === "Shipped" || status === "Dispatched"
                            ? "bg-blue-50 text-blue-700 border border-blue-200"
                            : "bg-amber-50 text-amber-700 border border-amber-200"
                        }`}
                      >
                        {status}
                      </span>
                      <span className="text-xs font-mono font-extrabold text-stone-900 bg-stone-100 px-3 py-1 rounded-full">
                        ₹{Number(order.total_amount || 0).toLocaleString("en-IN")}
                      </span>
                    </div>
                  </div>

                  {/* Items & Shipping row */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                    <div>
                      <p className="font-bold text-stone-400 uppercase tracking-wider text-[10px] mb-1.5">
                        Items Ordered ({items.length})
                      </p>
                      <div className="space-y-1">
                        {items.map((it, iIdx) => (
                          <div
                            key={iIdx}
                            className="flex justify-between items-center text-stone-700"
                          >
                            <span>
                              {it.product_name || it.name}{" "}
                              <span className="text-stone-400 font-mono">
                                ({it.variant_name || "Standard"}) × {it.quantity || 1}
                              </span>
                            </span>
                            <span className="font-mono font-bold">
                              ₹
                              {(
                                (it.unit_price || it.price || 0) *
                                (it.quantity || 1)
                              ).toLocaleString("en-IN")}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div>
                      <p className="font-bold text-stone-400 uppercase tracking-wider text-[10px] mb-1.5">
                        Delivery Address
                      </p>
                      <p className="text-stone-800 leading-relaxed">
                        <span className="font-bold text-[#008000] block">
                          {order.district || "Tamil Nadu"}
                        </span>
                        {order.customer_address}
                      </p>
                      <p className="text-stone-400 mt-1">
                        Carrier: {order.delivery_partner || "ST Courier Express"}
                      </p>
                    </div>
                  </div>

                  {/* Footer Action Row */}
                  <div className="pt-3 border-t border-stone-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="text-xs">
                      {eligibility.existingReturn ? (
                        <div className="flex items-center gap-2">
                          <span className="text-blue-700 font-bold flex items-center gap-1.5 bg-blue-50 border border-blue-200 px-3 py-1 rounded-full">
                            <RotateCcw className="w-3.5 h-3.5" />
                            Return Claim #RET-{eligibility.existingReturn.id} • {eligibility.existingReturn.status}
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              setActiveTab("returns");
                              setSearchParams({ tab: "returns" });
                            }}
                            className="text-[#008000] underline font-bold hover:text-[#003403] cursor-pointer"
                          >
                            View Details
                          </button>
                        </div>
                      ) : eligibility.eligible ? (
                        <span className="text-[#008000] font-bold flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Eligible for Return or Replacement ({eligibility.daysRemaining} days remaining in 14-day policy)
                        </span>
                      ) : (
                        <span className="text-stone-400 italic">
                          {eligibility.message}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <Link
                        to={`/track?id=${encodeURIComponent(trackingId)}`}
                        className="px-4 py-2 rounded-2xl bg-stone-100 hover:bg-stone-200 text-stone-800 font-bold text-xs transition-colors"
                      >
                        Track Shipment
                      </Link>

                      {eligibility.eligible && (
                        <button
                          type="button"
                          onClick={() => handleOpenReturnModal(order)}
                          className="px-4 py-2 rounded-2xl bg-[#008000] hover:bg-[#003403] text-white font-bold text-xs flex items-center gap-1.5 transition-all shadow-xs cursor-pointer hover:scale-102"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>{eligibility.label || "Return / Replace"}</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* TAB 2: RETURN & REFUND PORTAL */}
      {activeTab === "returns" && (
        <div className="space-y-6">
          {/* Policy Guarantee Banner */}
          <div className="bg-gradient-to-r from-[#008000]/10 via-[#E7FFE4] to-[#008000]/10 border border-[#008000]/30 rounded-3xl p-6 space-y-3">
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="w-5 h-5 text-[#008000] shrink-0" />
              <h3 className="font-extrabold text-sm sm:text-base text-stone-900">
                14-Day Free Returns & 100% Purity Guarantee
              </h3>
            </div>
            <p className="text-xs text-stone-600 leading-relaxed">
              If you received damaged containers, leakage during courier transit, incorrect items, or if you are not fully satisfied with harvest freshness, you can request a <strong>full refund</strong> or a <strong>free replacement</strong> within 14 days of delivery.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
              <div className="bg-white/80 rounded-2xl p-3 border border-stone-200/60 text-xs">
                <span className="font-bold text-stone-900 block mb-0.5">14-Day Window</span>
                <span className="text-stone-500 text-[11px]">Counted from the day your shipment is marked delivered.</span>
              </div>
              <div className="bg-white/80 rounded-2xl p-3 border border-stone-200/60 text-xs">
                <span className="font-bold text-stone-900 block mb-0.5">Free Doorstep Pickup</span>
                <span className="text-stone-500 text-[11px]">Reverse pickup partner collects the box directly from you.</span>
              </div>
              <div className="bg-white/80 rounded-2xl p-3 border border-stone-200/60 text-xs">
                <span className="font-bold text-stone-900 block mb-0.5">Instant Refund</span>
                <span className="text-stone-500 text-[11px]">Refund credited to original UPI/Card or direct bank NEFT for COD.</span>
              </div>
            </div>
          </div>

          {/* Active Return Claims */}
          <div className="space-y-3">
            <h2 className="text-base font-extrabold text-stone-900 flex items-center gap-2">
              <RotateCcw className="w-4 h-4 text-[#008000]" />
              <span>Your Return & Refund Claims ({customerReturns.length})</span>
            </h2>

            {customerReturns.length === 0 ? (
              <div className="bg-white p-8 text-center rounded-3xl border border-stone-200 shadow-xs">
                <RotateCcw className="w-10 h-10 mx-auto mb-2 opacity-30 text-[#008000]" />
                <p className="text-xs font-bold text-stone-700">No return or refund claims currently active.</p>
                <p className="text-[11px] text-stone-400 mt-1">
                  Delivered orders within the 14-day window can be returned using the section below.
                </p>
              </div>
            ) : (
              customerReturns.map((ret, rIdx) => {
                const retId = ret.id || ret.return_id || rIdx + 1;
                const dateStr = ret.created_at
                  ? new Date(ret.created_at).toLocaleDateString("en-IN", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })
                  : "Recent";
                const retStatus = ret.status || "Requested";
                const items = Array.isArray(ret.items) ? ret.items : [];

                return (
                  <div
                    key={`ret-claim-${retId}-${rIdx}`}
                    className="bg-white rounded-3xl border border-stone-200 p-6 shadow-xs space-y-4 hover:border-stone-300 transition-all text-xs"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-stone-100 pb-3">
                      <div className="flex items-center gap-3">
                        <span className="font-mono text-sm font-black text-[#008000]">
                          #RET-{retId}
                        </span>
                        <span className="text-stone-400 text-[11px] flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5" />
                          {dateStr}
                        </span>
                        {ret.order_id && (
                          <span className="text-[11px] font-mono text-stone-600 bg-stone-100 px-2.5 py-0.5 rounded-full">
                            Order #{ret.order_id}
                          </span>
                        )}
                      </div>

                      <span
                        className={`text-[11px] font-bold px-3 py-1 rounded-full uppercase font-mono ${
                          retStatus.toLowerCase().includes("refund") || retStatus.toLowerCase().includes("completed")
                            ? "bg-[#E7FFE4] text-[#008000] border border-[#CAFFC4]"
                            : retStatus.toLowerCase().includes("approved") || retStatus.toLowerCase().includes("pickup")
                            ? "bg-blue-50 text-blue-700 border border-blue-200"
                            : "bg-amber-50 text-amber-700 border border-amber-200"
                        }`}
                      >
                        {retStatus}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <p className="font-bold text-stone-400 uppercase tracking-wider text-[10px] mb-1">
                          Resolution & Reason
                        </p>
                        <p className="font-bold text-stone-900">
                          {ret.return_type || ret.type || "Refund"} — <span className="text-[#008000]">{ret.reason}</span>
                        </p>
                        {ret.description && (
                          <p className="text-stone-500 text-[11px] mt-1 italic">
                            "{ret.description}"
                          </p>
                        )}
                      </div>

                      <div>
                        <p className="font-bold text-stone-400 uppercase tracking-wider text-[10px] mb-1">
                          Items Under Claim ({items.length || 1})
                        </p>
                        {items.length > 0 ? (
                          <div className="space-y-1">
                            {items.map((it, iIdx) => (
                              <div key={iIdx} className="flex justify-between items-center text-stone-700">
                                <span>
                                  {it.name || it.product_name}{" "}
                                  <span className="text-stone-400 font-mono">
                                    ({it.variant_name || "Standard"}) × {it.quantity || 1}
                                  </span>
                                </span>
                                <span className="font-mono font-bold">
                                  ₹{((it.unit_price || it.price || 0) * (it.quantity || 1)).toLocaleString("en-IN")}
                                </span>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <p className="text-stone-600">Full Order Return</p>
                        )}
                      </div>
                    </div>

                    {ret.bank_details && ret.bank_details.account_number && (
                      <div className="pt-2 border-t border-stone-100 flex items-center gap-2 text-[11px] text-stone-500">
                        <Building2 className="w-3.5 h-3.5 text-stone-400" />
                        <span>
                          Refund Destination: {ret.bank_details.bank_name || "Bank Account"} (A/C ****{String(ret.bank_details.account_number).slice(-4)})
                        </span>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>

          {/* Active Orders Eligible for Return */}
          <div className="space-y-3 pt-4 border-t border-stone-200">
            <h2 className="text-base font-extrabold text-stone-900 flex items-center gap-2">
              <Package className="w-4 h-4 text-[#008000]" />
              <span>Orders Eligible for Return / Replace (Within 14 Days)</span>
            </h2>

            {customerOrders.filter((ord) => getEligibility(ord).eligible).length === 0 ? (
              <div className="bg-white p-6 rounded-3xl border border-stone-200 text-center text-xs text-stone-500">
                No active orders currently eligible for a new return request.
              </div>
            ) : (
              customerOrders
                .filter((ord) => getEligibility(ord).eligible)
                .map((order, oIdx) => {
                  const el = getEligibility(order);
                  const trackingId = order.tracking_id || `ORG-${order.id}`;
                  const date = order.created_at
                    ? new Date(order.created_at).toLocaleDateString("en-IN", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })
                    : "Recent";

                  return (
                    <div
                      key={`el-ord-${order.id}-${oIdx}`}
                      className="bg-white rounded-3xl border border-stone-200 p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs hover:border-stone-300 transition-all"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2.5">
                          <span className="font-mono font-bold text-[#008000] text-sm">
                            #{trackingId}
                          </span>
                          <span className="text-stone-400 text-[11px]">{date}</span>
                          <span className="text-[10px] font-mono bg-[#E7FFE4] text-[#008000] px-2 py-0.5 rounded-full font-bold">
                            {el.daysRemaining} days left to return
                          </span>
                          <span className="text-[10px] font-mono bg-stone-100 text-stone-700 px-2 py-0.5 rounded-full font-bold">
                            Status: {order.status || "Placed"}
                          </span>
                        </div>
                        <p className="text-stone-600">
                          {(order.items && order.items.length > 0)
                            ? order.items.map((it) => `${it.product_name || it.name} (${it.quantity || 1})`).join(", ")
                            : `Order Total: ₹${Number(order.total_amount || 0).toLocaleString("en-IN")}`}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleOpenReturnModal(order)}
                        className="px-5 py-2.5 bg-[#008000] hover:bg-[#003403] text-white font-bold text-xs rounded-2xl shadow-xs flex items-center gap-1.5 transition-all cursor-pointer self-start sm:self-auto shrink-0"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Start Return / Replace</span>
                      </button>
                    </div>
                  );
                })
            )}
          </div>
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          RETURN & REPLACE FORM MODAL (CUSTOMER-FACING)
      ───────────────────────────────────────────────────────────── */}
      {returnModalOpen && targetOrder && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs"
          onClick={(e) => {
            if (e.target === e.currentTarget) setReturnModalOpen(false);
          }}
        >
          <div className="bg-white rounded-3xl max-w-lg w-full shadow-2xl border border-stone-200 flex flex-col max-h-[90vh] overflow-hidden">
            {/* Modal Header */}
            <div className="flex items-center justify-between p-5 border-b border-stone-100 shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-2xl bg-[#E7FFE4] text-[#008000] flex items-center justify-center font-bold">
                  <RotateCcw className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-extrabold text-stone-900 text-base">
                    Request Return / Replace
                  </h3>
                  <p className="text-xs text-stone-500 font-mono">
                    Order #{targetOrder.tracking_id || targetOrder.id}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setReturnModalOpen(false)}
                className="p-1 rounded-lg text-stone-400 hover:text-stone-700 hover:bg-stone-100 cursor-pointer"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Scrollable Body */}
            <div className="p-5 overflow-y-auto flex-1 space-y-4 text-xs overscroll-contain">
              {formError && (
                <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              {successNotice && (
                <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                  <span>{successNotice}</span>
                </div>
              )}

              {!successNotice && (
                <form onSubmit={handleSubmitReturn} className="space-y-4 text-xs">
                {/* 1. Item Selection */}
                <div>
                  <label className="block font-bold text-stone-700 mb-1.5 uppercase text-[10px] tracking-wider">
                    Select Item(s) to Return
                  </label>
                  <div className="space-y-2 border border-stone-200 rounded-2xl p-3 bg-stone-50/50">
                    {(targetOrder.items || []).map((item) => {
                      const sel = selectedItemIds[item.id] || { selected: false, qty: 1 };
                      return (
                        <div
                          key={item.id}
                          className="flex items-center justify-between py-1.5 border-b border-stone-100 last:border-none"
                        >
                          <label className="flex items-center gap-2 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={sel.selected}
                              onChange={(e) =>
                                setSelectedItemIds((prev) => ({
                                  ...prev,
                                  [item.id]: { ...prev[item.id], selected: e.target.checked },
                                }))
                              }
                              className="accent-[#008000] w-4 h-4 rounded"
                            />
                            <div>
                              <p className="font-bold text-stone-900">{item.product_name || item.name}</p>
                              <p className="text-[11px] text-stone-400">
                                {item.variant_name || "Standard"} • ₹{item.unit_price || item.price}
                              </p>
                            </div>
                          </label>

                          {sel.selected && (
                            <div className="flex items-center gap-1">
                              <span className="text-stone-400 text-[10px]">Qty:</span>
                              <input
                                type="number"
                                min={1}
                                max={item.quantity || 1}
                                value={sel.qty}
                                onChange={(e) => {
                                  const val = Math.max(1, Math.min(item.quantity || 1, Number(e.target.value) || 1));
                                  setSelectedItemIds((prev) => ({
                                    ...prev,
                                    [item.id]: { ...prev[item.id], qty: val },
                                  }));
                                }}
                                className="w-12 p-1 text-center bg-white border border-stone-200 rounded-lg text-xs font-bold"
                              />
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* 2. Preference: Refund vs Replacement */}
                <div>
                  <label className="block font-bold text-stone-700 mb-1.5 uppercase text-[10px] tracking-wider">
                    Resolution Preference *
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setReturnType("Refund")}
                      className={`p-3 rounded-2xl border text-center font-bold cursor-pointer transition-all ${
                        returnType === "Refund"
                          ? "border-[#008000] bg-[#E7FFE4] text-[#008000] ring-1 ring-[#008000]"
                          : "border-stone-200 bg-white text-stone-700 hover:bg-stone-50"
                      }`}
                    >
                      <IndianRupee className="w-4 h-4 mx-auto mb-1" />
                      Refund to Account
                    </button>
                    <button
                      type="button"
                      onClick={() => setReturnType("Replacement")}
                      className={`p-3 rounded-2xl border text-center font-bold cursor-pointer transition-all ${
                        returnType === "Replacement"
                          ? "border-[#008000] bg-[#E7FFE4] text-[#008000] ring-1 ring-[#008000]"
                          : "border-stone-200 bg-white text-stone-700 hover:bg-stone-50"
                      }`}
                    >
                      <RotateCcw className="w-4 h-4 mx-auto mb-1" />
                      Free Fresh Replacement
                    </button>
                  </div>
                </div>

                {/* 3. Reason selection */}
                <div>
                  <label className="block font-bold text-stone-700 mb-1.5 uppercase text-[10px] tracking-wider">
                    Reason for Return / Replace *
                  </label>
                  <select
                    value={returnReason}
                    onChange={(e) => setReturnReason(e.target.value)}
                    className="w-full p-2.5 bg-stone-50 border border-stone-200 rounded-xl font-bold text-stone-800 focus:outline-none focus:border-[#008000]"
                  >
                    {REASONS.map((r) => (
                      <option key={r} value={r}>{r}</option>
                    ))}
                  </select>
                </div>

                {/* 4. Comments */}
                <div>
                  <label className="block font-bold text-stone-700 mb-1.5 uppercase text-[10px] tracking-wider">
                    Comments & Description
                  </label>
                  <textarea
                    rows={2}
                    value={returnDescription}
                    onChange={(e) => setReturnDescription(e.target.value)}
                    placeholder="Describe the defect, packaging damage, or wrong product received..."
                    className="w-full p-2.5 bg-stone-50 border border-stone-200 rounded-xl font-medium text-stone-800 focus:outline-none focus:border-[#008000]"
                  />
                </div>

                {/* 5. Proof Upload (Optional) */}
                <div>
                  <div className="flex justify-between items-center mb-1.5">
                    <label className="font-bold text-stone-700 uppercase text-[10px] tracking-wider">
                      Photo / Video Proof (Optional)
                    </label>
                    <span className="text-[10px] text-[#008000] font-bold">
                      {proofImages.length} uploaded
                    </span>
                  </div>

                  <label
                    htmlFor="return-proof-file-input"
                    className="block p-4 border-2 border-dashed border-stone-200 hover:border-[#008000] rounded-2xl bg-stone-50/50 text-center transition-all cursor-pointer select-none"
                  >
                    <Upload className="w-6 h-6 mx-auto mb-1 text-stone-400" />
                    <p className="text-[11px] font-bold text-stone-700">Click to upload photos of damage</p>
                    <p className="text-[10px] text-stone-400">PNG, JPG or MP4 (Max 10MB)</p>
                    <input
                      id="return-proof-file-input"
                      type="file"
                      accept="image/*,video/*"
                      multiple
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                  </label>

                  {proofImages.length > 0 && (
                    <div className="flex items-center gap-2 mt-2 flex-wrap">
                      {proofImages.map((img, idx) => (
                        <div key={idx} className="relative w-14 h-14 rounded-xl overflow-hidden border border-stone-200 group">
                          <img src={img} alt="Proof" className="w-full h-full object-cover" />
                          <button
                            type="button"
                            onClick={() => handleRemoveProofImage(idx)}
                            className="absolute top-1 right-1 p-0.5 rounded-full bg-rose-600 text-white opacity-80 hover:opacity-100"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* 6. If Cash on Delivery and Refund, show Bank details form */}
                {returnType === "Refund" && (
                  <div className="p-3.5 bg-amber-50/70 border border-amber-200 rounded-2xl space-y-2">
                    <p className="font-bold text-amber-900 flex items-center gap-1.5">
                      <Building2 className="w-4 h-4 text-amber-700" />
                      Direct Bank Transfer Details (For Cash on Delivery Refund)
                    </p>
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        placeholder="Account Holder Name"
                        value={bankDetails.account_name}
                        onChange={(e) => setBankDetails((prev) => ({ ...prev, account_name: e.target.value }))}
                        className="p-2 bg-white border border-stone-200 rounded-xl text-xs font-medium"
                      />
                      <input
                        type="text"
                        placeholder="Bank Account Number"
                        value={bankDetails.account_number}
                        onChange={(e) => setBankDetails((prev) => ({ ...prev, account_number: e.target.value }))}
                        className="p-2 bg-white border border-stone-200 rounded-xl text-xs font-mono font-bold"
                      />
                      <input
                        type="text"
                        placeholder="IFSC Code (e.g. SBIN0001234)"
                        value={bankDetails.ifsc_code}
                        onChange={(e) => setBankDetails((prev) => ({ ...prev, ifsc_code: e.target.value.toUpperCase() }))}
                        className="p-2 bg-white border border-stone-200 rounded-xl text-xs font-mono font-bold uppercase"
                      />
                      <input
                        type="text"
                        placeholder="Bank Name"
                        value={bankDetails.bank_name}
                        onChange={(e) => setBankDetails((prev) => ({ ...prev, bank_name: e.target.value }))}
                        className="p-2 bg-white border border-stone-200 rounded-xl text-xs font-medium"
                      />
                    </div>
                  </div>
                )}

                {/* Submit button */}
                <div className="flex items-center justify-end gap-2 pt-2 border-t border-stone-100">
                  <button
                    type="button"
                    onClick={() => setReturnModalOpen(false)}
                    className="px-4 py-2 text-xs font-bold text-stone-600 hover:bg-stone-100 rounded-xl cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-6 py-2.5 bg-[#008000] hover:bg-[#003403] text-white font-bold text-xs rounded-xl shadow-xs transition-all cursor-pointer disabled:opacity-50"
                  >
                    {submitting ? "Submitting Request..." : "Submit Return Claim"}
                  </button>
                </div>
              </form>
            )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
