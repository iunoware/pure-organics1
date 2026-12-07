import React, { useState, useEffect } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  Search,
  ArrowLeft,
  Truck,
  AlertCircle,
  MapPin,
  Package,
  RotateCcw,
  CheckCircle2,
  Upload,
  XCircle,
  IndianRupee,
  Building2,
  User,
} from "lucide-react";
import { useStore } from "../../context/storecontext";
import TrackingStepper from "../../components/TrackingStepper";
import PhoneAuthModal from "../../components/PhoneAuthModal";

const RETURN_REASONS = [
  "Damaged bottle / leakage during transit",
  "Wrong product / variant received",
  "Wrong size / weight delivered",
  "Defective / Quality issue",
  "Expired / Near expiry date",
  "Package seal broken upon arrival",
  "Other issue with harvest quality",
];

export default function TrackOrder() {
  const {
    orders = [],
    cmsData,
    submitReturnRequest,
    returnsRefundOrders = [],
    isPhoneVerified,
    customerSession,
  } = useStore();
  const [searchParams] = useSearchParams();
  const [query, setQuery] = useState("");
  const [searchedOrder, setSearchedOrder] = useState(null);
  const [errorMsg, setErrorMsg] = useState("");
  const [authModalOpen, setAuthModalOpen] = useState(false);

  // Customer phone clean (last 10 digits)
  const customerPhoneClean = String(customerSession?.phone || "").replace(/\D/g, "").slice(-10);
  const customerOrders = (orders || []).filter((ord) => {
    if (!customerPhoneClean) return false;
    const p = String(ord.customer_phone || "").replace(/\D/g, "").slice(-10);
    return p.includes(customerPhoneClean);
  });

  // Auto-select latest order for logged-in user if no query provided
  useEffect(() => {
    if (!searchedOrder && !query && customerOrders.length > 0) {
      setSearchedOrder(customerOrders[0]);
      setQuery(customerOrders[0].tracking_id || customerOrders[0].trackingId || `ORG-${customerOrders[0].id}`);
    }
  }, [customerOrders, searchedOrder, query]);

  // Auto-search if ?id= or ?tracking= parameter is in URL
  useEffect(() => {
    const param = searchParams.get("id") || searchParams.get("tracking") || searchParams.get("track");
    if (param) {
      setQuery(param);
      const cleanSearch = param.trim().toUpperCase().replace(/^#/, "");
      const cleanPhone = param.trim().replace(/\D/g, "");

      const found = (orders || []).find((ord) => {
        const track = String(ord.trackingId || ord.tracking_id || "").toUpperCase();
        const id = String(ord.id || ord.raw_id || "").toUpperCase().replace(/^#/, "");
        const phone = String(ord.customer_phone || "").replace(/\D/g, "");

        if (track === cleanSearch || id === cleanSearch) return true;
        if (cleanPhone.length >= 10 && phone.includes(cleanPhone.slice(-10))) return true;
        return track.includes(cleanSearch) || id.includes(cleanSearch);
      });

      if (found) {
        setSearchedOrder(found);
        setErrorMsg("");
      }
    }
  }, [searchParams, orders]);

  // Real-time sync: when orders updates in store, update active searchedOrder
  useEffect(() => {
    if (searchedOrder) {
      const currentTrack = String(searchedOrder.trackingId || searchedOrder.tracking_id || "").toUpperCase();
      const currentId = String(searchedOrder.id || searchedOrder.raw_id || "").toUpperCase();

      const updated = (orders || []).find((ord) => {
        const track = String(ord.trackingId || ord.tracking_id || "").toUpperCase();
        const id = String(ord.id || ord.raw_id || "").toUpperCase();
        return (currentTrack && track === currentTrack) || (currentId && id === currentId);
      });

      if (updated && (
        updated.status !== searchedOrder.status ||
        updated.dispatch_note !== searchedOrder.dispatch_note ||
        updated.delivery_partner !== searchedOrder.delivery_partner
      )) {
        setSearchedOrder(updated);
      }
    }
  }, [orders, searchedOrder]);

  // Return modal state
  const [returnModalOpen, setReturnModalOpen] = useState(false);
  const [returnReason, setReturnReason] = useState(RETURN_REASONS[0]);
  const [returnDescription, setReturnDescription] = useState("");
  const [returnType, setReturnType] = useState("Refund");
  const [proofImages, setProofImages] = useState([]);
  const [bankDetails, setBankDetails] = useState({
    account_name: "",
    account_number: "",
    ifsc_code: "",
    bank_name: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [returnFormError, setReturnFormError] = useState("");
  const [returnSuccessMsg, setReturnSuccessMsg] = useState("");

  const title = cmsData?.trackOrder?.title || "Track Your Delivery";
  const subtitle =
    cmsData?.trackOrder?.subtitle ||
    "Enter your Tracking ID to view real-time packing and shipping updates.";
  const helpline = cmsData?.trackOrder?.helplinePhone || "+91 94870 91074";
  const dispatchNotice =
    cmsData?.trackOrder?.dispatchNotice ||
    "Orders are processed within 24 hours of batch extraction.";

  const handleSearch = (e) => {
    if (e) e.preventDefault();
    if (!query.trim()) return;

    const raw = query.trim();
    const cleanSearch = raw.toUpperCase().replace(/^#/, "");
    const cleanPhone = raw.replace(/\D/g, "");

    const found = (orders || []).find((ord) => {
      const track = String(ord.trackingId || ord.tracking_id || "").toUpperCase();
      const id = String(ord.id || ord.raw_id || "").toUpperCase().replace(/^#/, "");
      const phone = String(ord.customer_phone || "").replace(/\D/g, "");

      if (track === cleanSearch) return true;
      if (id === cleanSearch) return true;
      if (cleanPhone.length >= 10 && phone.includes(cleanPhone.slice(-10))) return true;
      if (track.includes(cleanSearch) || id.includes(cleanSearch)) return true;
      return false;
    });

    if (found) {
      setSearchedOrder(found);
      setErrorMsg("");
    } else {
      setSearchedOrder(null);
      setErrorMsg(
        `No order found matching "${query.trim()}". Please verify your Tracking ID, Order ID, or Phone Number.`,
      );
    }
  };

  const orderItems = Array.isArray(searchedOrder?.items)
    ? searchedOrder.items
    : [];

  if (!isPhoneVerified || !customerSession) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center font-sans select-none min-h-[70vh] flex flex-col justify-center">
        <div className="bg-white rounded-3xl border border-stone-200 p-8 shadow-xs space-y-5">
          <div className="w-16 h-16 rounded-3xl bg-[#ECF9E5] text-[#409715] flex items-center justify-center mx-auto shadow-inner">
            <Truck className="w-8 h-8" />
          </div>
          <div>
            <h2 className="text-xl font-extrabold text-stone-900">
              Sign In to Track Orders
            </h2>
            <p className="text-xs text-stone-500 mt-1.5 leading-relaxed">
              Please sign in with your verified phone number to view live parcel updates and delivery tracking.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setAuthModalOpen(true)}
            className="w-full py-3.5 px-6 bg-[#409715] hover:bg-[#1D4708] text-white font-bold text-xs rounded-2xl shadow-md transition-all cursor-pointer"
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
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8 font-sans select-none text-left bg-white text-stone-900 min-h-screen">
      {/* Header */}
      <div className="text-center space-y-2 max-w-xl mx-auto">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-mono font-bold tracking-widest uppercase bg-[#ECF9E5] text-[#409715] border border-[#D8F2CA]">
          <Truck className="w-3.5 h-3.5" /> Order Status
        </span>
        <h1 className="text-2xl sm:text-4xl font-extrabold text-stone-900 tracking-tight">
          {title}
        </h1>
        <p className="text-xs sm:text-sm text-stone-600 font-medium">
          {subtitle}
        </p>
        {dispatchNotice && (
          <p className="text-[11px] text-[#409715] font-mono font-medium pt-1">
            ⚡ {dispatchNotice}
          </p>
        )}
      </div>

      {/* Quick Select for Logged-In Customer's Orders */}
      {customerOrders.length > 0 && (
        <div className="max-w-2xl mx-auto space-y-2">
          <p className="text-[11px] font-bold text-stone-500 uppercase tracking-wider">
            Your Orders ({customerOrders.length}):
          </p>
          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
            {customerOrders.map((ord) => {
              const trk = ord.tracking_id || ord.trackingId || `ORG-${ord.id}`;
              const isSelected = searchedOrder && (searchedOrder.id === ord.id || searchedOrder.tracking_id === trk);
              return (
                <button
                  key={ord.id}
                  type="button"
                  onClick={() => {
                    setSearchedOrder(ord);
                    setQuery(trk);
                    setErrorMsg("");
                  }}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-mono font-bold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                    isSelected
                      ? "bg-[#409715] text-white shadow-xs"
                      : "bg-stone-50 text-stone-700 border border-stone-200 hover:border-[#409715]"
                  }`}
                >
                  #{trk} • {ord.status || "Placed"}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Search Bar */}
      <div className="bg-white p-5 sm:p-7 rounded-3xl border border-stone-200 shadow-xs max-w-2xl mx-auto">
        <form
          onSubmit={handleSearch}
          className="flex flex-col sm:flex-row gap-3"
        >
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-stone-400" />
            <input
              type="text"
              required
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Enter Tracking ID (e.g., PO-123456)"
              className="w-full pl-11 pr-4 py-3 text-xs sm:text-sm bg-stone-50 border border-stone-200 rounded-2xl text-stone-900 placeholder-stone-400 focus:outline-none focus:border-[#409715] font-mono transition-all"
            />
          </div>
          <button
            type="submit"
            className="px-6 py-3 bg-[#409715] hover:bg-[#1D4708] text-white text-xs font-bold uppercase tracking-wider rounded-2xl shadow-xs transition-all cursor-pointer shrink-0"
          >
            Track Order
          </button>
        </form>

        {errorMsg && (
          <div className="mt-4 p-3 bg-stone-100 border border-stone-300 text-stone-900 text-xs rounded-xl flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}
      </div>

      {/* Searched Order Output */}
      {searchedOrder && (
        <div className="space-y-6">
          <div className="bg-white border border-stone-200 rounded-3xl p-6 sm:p-8 shadow-xs space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-stone-100 pb-4">
              <div>
                <span className="text-[10px] uppercase font-mono font-bold tracking-wider text-stone-400 block">
                  Tracking ID
                </span>
                <span className="font-mono text-xl font-bold text-stone-900 tracking-wider">
                  {searchedOrder.trackingId || searchedOrder.tracking_id}
                </span>
              </div>
              <span className="self-start sm:self-auto px-3.5 py-1 rounded-full text-xs font-mono font-bold uppercase tracking-wider bg-[#ECF9E5] text-[#409715] border border-[#D8F2CA]">
                Status: {searchedOrder.status || "Placed"}
              </span>
            </div>

            <TrackingStepper currentStatus={searchedOrder.status || "Placed"} />

            {/* Checkpoint / Dispatch Note */}
            {(searchedOrder.dispatchNote || searchedOrder.dispatch_note) && (
              <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200 flex items-center gap-3">
                <MapPin className="w-4 h-4 text-[#409715] shrink-0" />
                <div className="text-xs text-stone-700">
                  <span className="font-bold text-stone-900">
                    Dispatch Note:{" "}
                  </span>
                  {searchedOrder.dispatchNote || searchedOrder.dispatch_note}
                </div>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Order Items */}
            <div className="bg-white border border-stone-200 rounded-3xl p-6 shadow-xs space-y-4">
              <h3 className="text-xs uppercase font-mono tracking-widest font-bold text-stone-400">
                Order Items
              </h3>

              {orderItems.length > 0 ? (
                <div className="divide-y divide-stone-100">
                  {orderItems.map((item, index) => (
                    <div
                      key={item.id || index}
                      className="py-2.5 flex justify-between items-center text-xs"
                    >
                      <span className="text-stone-900 font-medium">
                        {item.name}{" "}
                        <span className="text-stone-400 font-mono">
                          ({item.unit || "Pack"}) × {item.qty || 1}
                        </span>
                      </span>
                      <span className="font-mono font-bold text-stone-900">
                        ₹{Number(item.price || 0) * Number(item.qty || 1)}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-4 text-xs text-stone-500 flex items-center gap-2">
                  <Package className="w-4 h-4 text-[#409715]" />
                  <span>Items confirmed and recorded in packing manifest.</span>
                </div>
              )}

              <div className="pt-2 border-t border-stone-100 flex justify-between items-center text-sm font-bold">
                <span className="text-stone-500">Total Amount:</span>
                <span className="text-lg font-black text-stone-900 font-mono">
                  ₹{searchedOrder.total || searchedOrder.total_amount || 0}
                </span>
              </div>
            </div>

            {/* Delivery Details */}
            <div className="bg-white border border-stone-200 rounded-3xl p-6 shadow-xs space-y-3">
              <h3 className="text-xs uppercase font-mono tracking-widest font-bold text-stone-400">
                Delivery Details
              </h3>
              <div className="text-xs space-y-2 text-stone-700">
                <p>
                  <span className="text-stone-400">Recipient:</span>{" "}
                  <span className="font-semibold text-stone-900">
                    {searchedOrder.customer?.name ||
                      searchedOrder.customer_name ||
                      "Customer"}
                  </span>
                </p>
                <p>
                  <span className="text-stone-400">Phone:</span>{" "}
                  <span className="font-semibold text-stone-900">
                    {searchedOrder.customer?.phone ||
                      searchedOrder.customer_phone ||
                      "On File"}
                  </span>
                </p>
                <p>
                  <span className="text-stone-400">Address:</span>{" "}
                  <span className="font-semibold text-stone-900">
                    {searchedOrder.customer?.address ||
                      searchedOrder.customer_address ||
                      "Registered Address"}
                  </span>
                </p>
                <p className="text-[#409715] font-bold pt-1">
                  Payment:{" "}
                  {searchedOrder.paymentMethod ||
                    searchedOrder.payment_method ||
                    "Cash on Delivery"}
                </p>
              </div>
            </div>
          </div>

          {/* Return & Replace Eligibility Banner */}
          {(() => {
            const status = (searchedOrder.status || "").toLowerCase();
            const isCancelled = ["cancelled", "returned", "failed"].includes(status);
            if (isCancelled) return null;

            const orderDate = new Date(searchedOrder.created_at || Date.now());
            const daysSince = Math.floor((Date.now() - orderDate) / (1000 * 60 * 60 * 24));
            const isWindowActive = daysSince <= 14;
            const existingClaim = returnsRefundOrders.find(
              (r) => String(r.order_id || r.orderId) === String(searchedOrder.id)
            );

            return (
              <div className="bg-white border border-stone-200 rounded-3xl p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-[#ECF9E5] text-[#409715] flex items-center justify-center font-bold shrink-0">
                    <RotateCcw className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-stone-900">
                      {existingClaim
                        ? `Return Request #RET-${existingClaim.id} In Progress`
                        : "Return & Replacement Policy"}
                    </h4>
                    <p className="text-xs text-stone-500 mt-0.5">
                      {existingClaim
                        ? `Status: ${existingClaim.status}. Pickup Courier: ${existingClaim.pickup_partner || "ST Courier Express"}`
                        : isWindowActive
                        ? `This order is eligible for Return or Free Replacement (${14 - daysSince} days remaining in 14-day policy window).`
                        : `14-day return window closed (${daysSince} days since delivery).`}
                    </p>
                  </div>
                </div>

                {isWindowActive && !existingClaim && (
                  <button
                    onClick={() => {
                      setReturnModalOpen(true);
                      setReturnFormError("");
                      setReturnSuccessMsg("");
                      setProofImages([]);
                    }}
                    className="px-5 py-2.5 bg-[#409715] hover:bg-[#1D4708] text-white text-xs font-bold rounded-2xl shadow-xs transition-all flex items-center gap-2 cursor-pointer shrink-0"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Request Return / Replace</span>
                  </button>
                )}
              </div>
            );
          })()}
        </div>
      )}

      {/* Return Request Modal for Track Order */}
      {returnModalOpen && searchedOrder && (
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
                <div className="w-9 h-9 rounded-2xl bg-[#ECF9E5] text-[#409715] flex items-center justify-center font-bold">
                  <RotateCcw className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-extrabold text-stone-900 text-base">Request Return / Replace</h3>
                  <p className="text-xs text-stone-500 font-mono">
                    Order #{searchedOrder.trackingId || searchedOrder.tracking_id}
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
              {returnFormError && (
                <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{returnFormError}</span>
                </div>
              )}

              {returnSuccessMsg && (
                <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                  <span>{returnSuccessMsg}</span>
                </div>
              )}

              {!returnSuccessMsg && (
                <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  setReturnFormError("");

                  const isCod =
                    (searchedOrder.payment_method || searchedOrder.paymentMethod || "").toLowerCase().includes("cod") ||
                    (searchedOrder.payment_method || searchedOrder.paymentMethod || "").toLowerCase().includes("cash");

                  if (isCod && returnType === "Refund") {
                    if (!bankDetails.account_number.trim() || !bankDetails.ifsc_code.trim()) {
                      setReturnFormError("Please provide Bank Account Number and IFSC code for COD refund transfer.");
                      return;
                    }
                  }

                  setSubmitting(true);
                  try {
                    const rawItems = searchedOrder.items && searchedOrder.items.length > 0
                      ? searchedOrder.items
                      : [
                          {
                            id: 1,
                            name: searchedOrder.tracking_id ? `Order #${searchedOrder.tracking_id}` : "Order Package",
                            quantity: 1,
                            price: searchedOrder.total_amount || 0,
                          },
                        ];

                    const itemsPayload = rawItems.map((it) => ({
                      order_item_id: it.id,
                      inventory_id: it.inventory_id || null,
                      name: it.name || it.product_name,
                      quantity: it.qty || it.quantity || 1,
                      price: it.price || it.unit_price || 0,
                    }));

                    const res = await submitReturnRequest({
                      order_id: searchedOrder.id,
                      customer_name: searchedOrder.customer_name || searchedOrder.customer?.name,
                      customer_phone: searchedOrder.customer_phone || searchedOrder.customer?.phone,
                      reason: returnReason,
                      description: returnDescription,
                      proof_images: proofImages,
                      return_type: returnType,
                      items: itemsPayload,
                      bank_details: isCod && returnType === "Refund" ? bankDetails : null,
                    });

                    if (res.success) {
                      setReturnSuccessMsg(`Return request #RET-${res.return_id} submitted! Mill reverse logistics will schedule pickup.`);
                      setTimeout(() => {
                        setReturnModalOpen(false);
                        setReturnSuccessMsg("");
                      }, 2500);
                    } else {
                      setReturnFormError(res.error || "Submission rejected.");
                    }
                  } catch (err) {
                    setReturnFormError(err.message || "Failed to submit request.");
                  } finally {
                    setSubmitting(false);
                  }
                }}
                className="space-y-4 text-xs"
              >
                {/* Preference: Refund vs Replacement */}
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
                          ? "border-[#409715] bg-[#ECF9E5] text-[#409715] ring-1 ring-[#409715]"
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
                          ? "border-[#409715] bg-[#ECF9E5] text-[#409715] ring-1 ring-[#409715]"
                          : "border-stone-200 bg-white text-stone-700 hover:bg-stone-50"
                      }`}
                    >
                      <RotateCcw className="w-4 h-4 mx-auto mb-1" />
                      Free Fresh Replacement
                    </button>
                  </div>
                </div>

                {/* Reason */}
                <div>
                  <label className="block font-bold text-stone-700 mb-1.5 uppercase text-[10px] tracking-wider">
                    Reason for Return / Replace *
                  </label>
                  <select
                    value={returnReason}
                    onChange={(e) => setReturnReason(e.target.value)}
                    className="w-full p-2.5 bg-stone-50 border border-stone-200 rounded-xl font-bold text-stone-800 focus:outline-none focus:border-[#409715]"
                  >
                    {RETURN_REASONS.map((r) => (
                      <option key={r} value={r}>{r}</option>
                    ))}
                  </select>
                </div>

                {/* Comments */}
                <div>
                  <label className="block font-bold text-stone-700 mb-1.5 uppercase text-[10px] tracking-wider">
                    Comments / Details
                  </label>
                  <textarea
                    rows={2}
                    value={returnDescription}
                    onChange={(e) => setReturnDescription(e.target.value)}
                    placeholder="Describe the issue with the delivered item..."
                    className="w-full p-2.5 bg-stone-50 border border-stone-200 rounded-xl font-medium text-stone-800 focus:outline-none focus:border-[#409715]"
                  />
                </div>

                {/* Mandatory Proof Upload */}
                <div>
                  <div className="flex justify-between items-center mb-1.5">
                    <label className="font-bold text-stone-700 uppercase text-[10px] tracking-wider">
                      Photo / Video Proof (Optional)
                    </label>
                    <span className="text-[10px] text-[#409715] font-bold">
                      {proofImages.length} uploaded
                    </span>
                  </div>

                  <label
                    htmlFor="track-proof-file-input"
                    className="block p-4 border-2 border-dashed border-stone-200 hover:border-[#409715] rounded-2xl bg-stone-50/50 text-center transition-all cursor-pointer select-none"
                  >
                    <Upload className="w-6 h-6 mx-auto mb-1 text-stone-400" />
                    <p className="text-[11px] font-bold text-stone-700">Click or Drag damage proof photos</p>
                    <p className="text-[10px] text-stone-400">PNG, JPG, MP4 supported</p>
                    <input
                      id="track-proof-file-input"
                      type="file"
                      accept="image/*,video/*"
                      multiple
                      onChange={(e) => {
                        const files = Array.from(e.target.files || []);
                        files.forEach((file) => {
                          const reader = new FileReader();
                          reader.onloadend = () => {
                            setProofImages((prev) => [...prev, reader.result]);
                          };
                          reader.readAsDataURL(file);
                        });
                      }}
                      className="hidden"
                    />
                  </label>

                  {proofImages.length > 0 && (
                    <div className="flex items-center gap-2 mt-2 flex-wrap">
                      {proofImages.map((img, idx) => (
                        <div key={idx} className="relative w-14 h-14 rounded-xl overflow-hidden border border-stone-200">
                          <img src={img} alt="Proof" className="w-full h-full object-cover" />
                          <button
                            type="button"
                            onClick={() => setProofImages((prev) => prev.filter((_, i) => i !== idx))}
                            className="absolute top-1 right-1 p-0.5 rounded-full bg-rose-600 text-white"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Bank details for COD */}
                {returnType === "Refund" && (
                  <div className="p-3 bg-amber-50/70 border border-amber-200 rounded-2xl space-y-2">
                    <p className="font-bold text-amber-900 flex items-center gap-1.5">
                      <Building2 className="w-4 h-4 text-amber-700" />
                      Bank Account Details for Refund
                    </p>
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        placeholder="Account Holder"
                        value={bankDetails.account_name}
                        onChange={(e) => setBankDetails((p) => ({ ...p, account_name: e.target.value }))}
                        className="p-2 bg-white border border-stone-200 rounded-xl text-xs font-medium"
                      />
                      <input
                        type="text"
                        placeholder="Account Number"
                        value={bankDetails.account_number}
                        onChange={(e) => setBankDetails((p) => ({ ...p, account_number: e.target.value }))}
                        className="p-2 bg-white border border-stone-200 rounded-xl text-xs font-mono font-bold"
                      />
                      <input
                        type="text"
                        placeholder="IFSC Code"
                        value={bankDetails.ifsc_code}
                        onChange={(e) => setBankDetails((p) => ({ ...p, ifsc_code: e.target.value.toUpperCase() }))}
                        className="p-2 bg-white border border-stone-200 rounded-xl text-xs font-mono font-bold uppercase"
                      />
                      <input
                        type="text"
                        placeholder="Bank Name"
                        value={bankDetails.bank_name}
                        onChange={(e) => setBankDetails((p) => ({ ...p, bank_name: e.target.value }))}
                        className="p-2 bg-white border border-stone-200 rounded-xl text-xs font-medium"
                      />
                    </div>
                  </div>
                )}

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
                    className="px-6 py-2.5 bg-[#409715] hover:bg-[#1D4708] text-white font-bold text-xs rounded-xl shadow-xs transition-all cursor-pointer disabled:opacity-50"
                  >
                    {submitting ? "Submitting..." : "Submit Return Claim"}
                  </button>
                </div>
              </form>
            )}
            </div>
          </div>
        </div>
      )}

      {/* Support helpline callout */}
      <div className="p-4 bg-stone-50 rounded-2xl border border-stone-200/80 text-center max-w-md mx-auto space-y-1">
        <p className="text-xs text-stone-500 font-medium">Need immediate assistance with your dispatch?</p>
        <p className="text-xs font-bold text-stone-800">
          Direct Mill Helpline: <span className="text-[#409715] font-mono">{helpline}</span>
        </p>
      </div>

      {/* Return Link */}
      <div className="text-center pt-2">
        <Link
          to="/shop"
          className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-stone-800 hover:text-[#409715] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Catalog
        </Link>
      </div>
    </div>
  );
}
