import React, { useState, useMemo, useEffect } from "react";
import {
  ShoppingBag,
  Search,
  Filter,
  CheckCircle2,
  Clock,
  Truck,
  Package,
  XCircle,
  MessageCircle,
  Eye,
  ChevronDown,
  RotateCcw,
  AlertTriangle,
  Send,
  MapPin,
  Calendar,
  IndianRupee,
  User,
  Phone,
  Check,
  RefreshCw,
  ExternalLink,
  ShieldCheck,
  ArrowRight,
  Upload,
  Image as ImageIcon,
  FileText,
  Mail,
  Plus,
  Tag,
  Boxes,
  DollarSign,
  Building2,
  ChevronRight,
  ChevronUp,
  TrendingUp,
} from "lucide-react";
import { useStore } from "../../../context/storecontext";
import PermissionGuard from "../../../components/PermissionGuard";
import { API_BASE_URL } from "../../../config/api";

const toLocalDateKey = (dateInput) => {
  if (!dateInput) return "";
  const d = dateInput instanceof Date ? dateInput : new Date(dateInput);
  if (Number.isNaN(d.getTime())) return "";
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const getOrderDateObj = (order) => {
  const raw =
    order?.created_at ||
    order?.order_date ||
    order?.createdAt ||
    order?.date ||
    order?.timestamp;
  if (!raw) return null;
  const d = new Date(raw);
  return Number.isNaN(d.getTime()) ? null : d;
};

const shiftLocalDateKey = (daysOffset) => {
  const d = new Date();
  d.setDate(d.getDate() + daysOffset);
  return toLocalDateKey(d);
};

// Complete 38 Tamil Nadu Districts
const ALL_TN_DISTRICTS = [
  "Ariyalur", "Chengalpattu", "Chennai", "Coimbatore", "Cuddalore",
  "Dharmapuri", "Dindigul", "Erode", "Kallakurichi", "Kanchipuram",
  "Kanyakumari", "Karur", "Krishnagiri", "Madurai", "Mayiladuthurai",
  "Nagapattinam", "Namakkal", "Nilgiris", "Perambalur", "Pudukkottai",
  "Ramanathapuram", "Ranipet", "Salem", "Sivaganga", "Tenkasi",
  "Thanjavur", "Theni", "Thoothukudi", "Tiruchirappalli", "Tirunelveli",
  "Tirupathur", "Tiruppur", "Tiruvallur", "Tiruvannamalai", "Tiruvarur",
  "Vellore", "Viluppuram", "Virudhunagar"
];

const ORDER_STATUSES = [
  { id: "all", label: "All Statuses", icon: ShoppingBag },
  { id: "placed", label: "Placed", icon: Clock },
  { id: "packed", label: "Packed", icon: Package },
  { id: "dispatched", label: "Dispatched", icon: Truck },
  { id: "shipped", label: "Shipped", icon: Truck },
  { id: "delivered", label: "Delivered", icon: CheckCircle2 },
  { id: "cancelled", label: "Cancelled", icon: XCircle },
];

const DELIVERY_PARTNERS = [
  "Shiprocket Express",
  "ST Courier Express",
  "Delhivery Surface",
  "The Professional Couriers",
  "India Post Speed Post",
  "Direct Mill Hub Rider",
];

const RETURN_STATUSES = [
  "All",
  "Requested",
  "Approved",
  "Pickup Scheduled",
  "Item Received",
  "Inspection Passed",
  "Inspection Failed",
  "Refund Processed",
  "Rejected",
];

export default function OrdersView({ subTab = "all_orders", onTabChange, showToast }) {
  const {
    orders = [],
    fetchOrders,
    updateOrderStatus,
    updateOrderPartner,
    returnsRefundOrders = [],
    returnsMetrics = {},
    fetchReturns,
    updateReturnRefundStatus,
    abandonedCarts = [],
    abandonedMetrics = {},
    fetchAbandonedCarts,
    markAbandonedCartReminded,
    updateAbandonedCartNotes,
    whatsappTemplates = {},
  } = useStore();

  const [activeTab, setActiveTab] = useState(subTab || "all_orders");

  // Sync activeTab with parent subTab navigation
  useEffect(() => {
    if (subTab) setActiveTab(subTab);
  }, [subTab]);

  const handleSwitchTab = (tab) => {
    setActiveTab(tab);
    onTabChange?.(tab);
  };

  // Sub-separation within "All Orders":
  // "all" | "cod" | "district" | "delivery_partner"
  const [orderSegment, setOrderSegment] = useState("all");

  // Filters for All Orders
  const [selectedDistrict, setSelectedDistrict] = useState("All Districts");
  const [districtSearchQuery, setDistrictSearchQuery] = useState("");
  const [districtViewFilter, setDistrictViewFilter] = useState("all"); // "all" | "active"
  const [districtDropdownOpen, setDistrictDropdownOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedPartnerFilter, setSelectedPartnerFilter] = useState("all");
  const [paymentFilter, setPaymentFilter] = useState("all"); // "all" | "cod" | "online"
  const [datePreset, setDatePreset] = useState("all"); // "all" | "today" | "yesterday" | "7days" | "month" | "custom"
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [showTodayOrdersPanel, setShowTodayOrdersPanel] = useState(true);

  const handleApplyDatePreset = (preset) => {
    setDatePreset(preset);
    const today = toLocalDateKey(new Date());
    if (preset === "all") {
      setDateFrom("");
      setDateTo("");
    } else if (preset === "today") {
      setDateFrom(today);
      setDateTo(today);
    } else if (preset === "yesterday") {
      const yKey = shiftLocalDateKey(-1);
      setDateFrom(yKey);
      setDateTo(yKey);
    } else if (preset === "7days") {
      setDateFrom(shiftLocalDateKey(-6));
      setDateTo(today);
    } else if (preset === "month") {
      const now = new Date();
      setDateFrom(toLocalDateKey(new Date(now.getFullYear(), now.getMonth(), 1)));
      setDateTo(today);
    }
  };

  const handleDateFromChange = (val) => {
    setDateFrom(val);
    setDatePreset(val || dateTo ? "custom" : "all");
  };

  const handleDateToChange = (val) => {
    setDateTo(val);
    setDatePreset(dateFrom || val ? "custom" : "all");
  };

  const handleClearAllFilters = () => {
    setStatusFilter("all");
    setSelectedDistrict("All Districts");
    setSelectedPartnerFilter("all");
    setPaymentFilter("all");
    setDatePreset("all");
    setDateFrom("");
    setDateTo("");
    setSearchQuery("");
  };

  // Modals state
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [detailsModalOpen, setDetailsModalOpen] = useState(false);
  const [waModalOpen, setWaModalOpen] = useState(false);
  const [waTarget, setWaTarget] = useState(null);
  const [waCustomMessage, setWaCustomMessage] = useState("");
  const [syncingShiprocket, setSyncingShiprocket] = useState(false);
  const [shiprocketNotice, setShiprocketNotice] = useState("");
  const [shiprocketStatus, setShiprocketStatus] = useState(null);
  const [checkingShiprocket, setCheckingShiprocket] = useState(false);

  const checkShiprocketConnection = async () => {
    setCheckingShiprocket(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/shiprocket/status`);
      const data = await res.json();
      setShiprocketStatus(data);
      if (data.connected) {
        if (showToast) showToast("Shiprocket API is connected and ready!");
      } else {
        if (showToast) showToast(data.error || "Shiprocket needs API User configured", "error");
      }
    } catch (err) {
      setShiprocketStatus({ connected: false, error: err.message });
    } finally {
      setCheckingShiprocket(false);
    }
  };

  useEffect(() => {
    checkShiprocketConnection();
  }, []);

  const handleSyncShiprocket = async (order) => {
    setSyncingShiprocket(true);
    setShiprocketNotice("");
    try {
      const res = await fetch(`${API_BASE_URL}/api/shiprocket/create-order`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ order_id: order.id }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        if (showToast) showToast(`Synced to Shiprocket! AWB: ${data.awb_code || "Generated"}`);
        setShiprocketNotice(`Synced! AWB: ${data.awb_code || "Generated"} (${data.courier_name || "Shiprocket Express"})`);
        if (fetchOrders) await fetchOrders();
      } else {
        const errMsg = data.error || "Shiprocket sync failed.";
        setShiprocketNotice(errMsg);
        if (showToast) showToast(errMsg, "error");
      }
    } catch (err) {
      setShiprocketNotice(err.message || "Failed to reach Shiprocket API.");
    } finally {
      setSyncingShiprocket(false);
    }
  };

  // Returns & Refund management states
  const [returnStatusFilter, setReturnStatusFilter] = useState("All");
  const [returnSearchQuery, setReturnSearchQuery] = useState("");
  const [selectedReturn, setSelectedReturn] = useState(null);
  const [proofLightboxImage, setProofLightboxImage] = useState(null);
  const [approveRejectModal, setApproveRejectModal] = useState({ open: false, returnItem: null, action: "approve" });
  const [rejectionReasonText, setRejectionReasonText] = useState("");
  const [assignedPickupCourier, setAssignedPickupCourier] = useState("ST Courier Express");
  const [qcModalOpen, setQcModalOpen] = useState(false);
  const [qcTargetReturn, setQcTargetReturn] = useState(null);
  const [qcNotesInput, setQcNotesInput] = useState("");
  const [refundModalOpen, setRefundModalOpen] = useState(false);
  const [refundTargetReturn, setRefundTargetReturn] = useState(null);
  const [refundMethodSelected, setRefundMethodSelected] = useState("Store Credit");
  const [refundRefInput, setRefundRefInput] = useState("");

  // Abandoned Checkouts management states
  const [abandonedSearchQuery, setAbandonedSearchQuery] = useState("");
  const [abandonedStatusFilter, setAbandonedStatusFilter] = useState("all");
  const [notesModalOpen, setNotesModalOpen] = useState(false);
  const [notesTargetCart, setNotesTargetCart] = useState(null);
  const [cartNotesInput, setCartNotesInput] = useState("");

  // Auto-refresh orders, returns, and abandoned carts on mount
  useEffect(() => {
    if (fetchOrders) fetchOrders();
    if (fetchReturns) fetchReturns();
    if (fetchAbandonedCarts) fetchAbandonedCarts();
  }, [fetchOrders, fetchReturns, fetchAbandonedCarts]);

  // District order counts map
  const districtCounts = useMemo(() => {
    const counts = { "All Districts": orders.length };
    orders.forEach((o) => {
      const dist = o.district || o.shipping_address?.district || o.city || "Other";
      counts[dist] = (counts[dist] || 0) + 1;
    });
    return counts;
  }, [orders]);

  // List of all districts with orders placed + all 38 TN districts
  const allDistrictsList = useMemo(() => {
    const foundDistricts = new Set(ALL_TN_DISTRICTS);
    orders.forEach((o) => {
      const d = o.district || o.shipping_address?.district || o.city;
      if (d) foundDistricts.add(d);
    });
    return Array.from(foundDistricts).sort();
  }, [orders]);

  // Filtered districts matching search in district dropdown
  const filteredDistrictsList = useMemo(() => {
    if (!districtSearchQuery.trim()) return allDistrictsList;
    const q = districtSearchQuery.toLowerCase();
    return allDistrictsList.filter((d) => d.toLowerCase().includes(q));
  }, [allDistrictsList, districtSearchQuery]);

  // Full map of all 38 TN districts with live aggregated metrics
  const allDistrictsData = useMemo(() => {
    const map = {};
    ALL_TN_DISTRICTS.forEach((d) => {
      map[d] = { district: d, orders: [], totalAmount: 0 };
    });
    orders.forEach((o) => {
      const rawD = (o.district || o.shipping_address?.district || o.city || "").trim();
      const match = ALL_TN_DISTRICTS.find((d) => d.toLowerCase() === rawD.toLowerCase()) || rawD || "Chennai";
      if (!map[match]) {
        map[match] = { district: match, orders: [], totalAmount: 0 };
      }
      map[match].orders.push(o);
      map[match].totalAmount += Number(o.total_amount || o.subtotal || 0);
    });
    return map;
  }, [orders]);

  const activeDistrictsCount = useMemo(() => {
    return Object.values(allDistrictsData).filter((d) => d.orders.length > 0).length;
  }, [allDistrictsData]);

  // Filtered districts matching live search and view toggle
  const displayedDistricts = useMemo(() => {
    let list = ALL_TN_DISTRICTS;
    if (districtSearchQuery.trim()) {
      const q = districtSearchQuery.toLowerCase();
      list = list.filter((d) => d.toLowerCase().includes(q));
    }
    if (districtViewFilter === "active") {
      list = list.filter((d) => (allDistrictsData[d]?.orders?.length || 0) > 0);
    }
    return list;
  }, [districtSearchQuery, districtViewFilter, allDistrictsData]);

  const todayDateKey = toLocalDateKey(new Date());

  // Dynamic Today's Orders (computed live from real orders, never hardcoded)
  const todaysOrders = useMemo(() => {
    return orders.filter((order) => {
      const d = getOrderDateObj(order);
      return d ? toLocalDateKey(d) === todayDateKey : false;
    });
  }, [orders, todayDateKey]);

  const todaysStats = useMemo(() => {
    const totalRevenue = todaysOrders.reduce(
      (sum, o) => sum + Number(o.total_amount || o.subtotal || 0),
      0
    );
    const codCount = todaysOrders.filter((o) => {
      const pm = (o.payment_method || "").toLowerCase();
      return pm.includes("cod") || pm.includes("cash");
    }).length;
    const activeCount = todaysOrders.filter((o) => {
      const st = (o.status || "placed").toLowerCase();
      return st !== "delivered" && st !== "cancelled";
    }).length;
    return {
      count: todaysOrders.length,
      totalRevenue,
      codCount,
      activeCount,
    };
  }, [todaysOrders]);

  const hasActiveFilters =
    statusFilter !== "all" ||
    selectedDistrict !== "All Districts" ||
    selectedPartnerFilter !== "all" ||
    paymentFilter !== "all" ||
    Boolean(dateFrom) ||
    Boolean(dateTo) ||
    Boolean(searchQuery.trim());

  // Filtered orders list based on segment, status, district, partner, payment, date-wise, and ID/search query
  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const isCod =
        (order.payment_method || "").toLowerCase().includes("cod") ||
        (order.payment_method || "").toLowerCase().includes("cash");

      // Sub-segmentation
      if (orderSegment === "cod" && !isCod) return false;

      // Payment filter
      if (paymentFilter === "cod" && !isCod) return false;
      if (paymentFilter === "online" && isCod) return false;

      // Status filter
      if (statusFilter !== "all") {
        const rawStatus = (order.status || "placed").toLowerCase();
        const normalizedStatus = rawStatus === "order confirmed" ? "placed" : rawStatus;
        if (normalizedStatus !== statusFilter.toLowerCase()) return false;
      }

      // District filter
      if (selectedDistrict !== "All Districts") {
        const dist = (order.district || order.shipping_address?.district || order.customer_address || "").toLowerCase();
        if (!dist.includes(selectedDistrict.toLowerCase())) return false;
      }

      // Delivery Partner filter
      if (selectedPartnerFilter !== "all") {
        const partner = (order.delivery_partner || "ST Courier Express").toLowerCase();
        if (partner !== selectedPartnerFilter.toLowerCase()) return false;
      }

      // Date-wise filter
      if (dateFrom || dateTo) {
        const orderDateObj = getOrderDateObj(order);
        if (!orderDateObj) return false;
        const orderDateKey = toLocalDateKey(orderDateObj);
        if (dateFrom && orderDateKey < dateFrom) return false;
        if (dateTo && orderDateKey > dateTo) return false;
      }

      // Search Query (Order ID, Tracking ID, ORG-ID, customer name, phone, district)
      if (searchQuery.trim()) {
        const rawQ = searchQuery.trim().toLowerCase();
        const q = rawQ.startsWith("#") ? rawQ.slice(1) : rawQ;
        const id = String(order.id || "").toLowerCase();
        const rawId = String(order.raw_id || "").toLowerCase();
        const trk = String(order.tracking_id || order.trackingId || `org-${order.id || ""}`).toLowerCase();
        const fallbackOrg = `org-${id}`;
        const name = String(order.customer_name || order.shipping_address?.full_name || "").toLowerCase();
        const phone = String(order.customer_phone || order.shipping_address?.phone || "").toLowerCase();
        const dist = String(order.district || order.shipping_address?.district || order.customer_address || "").toLowerCase();
        if (
          !id.includes(q) &&
          !rawId.includes(q) &&
          !trk.includes(q) &&
          !fallbackOrg.includes(q) &&
          !name.includes(q) &&
          !phone.includes(q) &&
          !dist.includes(q)
        ) {
          return false;
        }
      }

      return true;
    });
  }, [
    orders,
    orderSegment,
    paymentFilter,
    statusFilter,
    selectedDistrict,
    selectedPartnerFilter,
    dateFrom,
    dateTo,
    searchQuery,
  ]);

  // Grouped orders by district for "district wise orders"
  const districtWiseGroups = useMemo(() => {
    const map = new Map();
    orders.forEach((o) => {
      const d = o.district || o.shipping_address?.district || "Tirunelveli";
      if (!map.has(d)) {
        map.set(d, { district: d, orders: [], totalAmount: 0 });
      }
      const entry = map.get(d);
      entry.orders.push(o);
      entry.totalAmount += Number(o.total_amount || 0);
    });
    return Array.from(map.values()).sort((a, b) => b.orders.length - a.orders.length);
  }, [orders]);

  // Grouped orders by delivery partner for "delivery partner orders"
  const deliveryPartnerGroups = useMemo(() => {
    const map = new Map();
    DELIVERY_PARTNERS.forEach((p) => {
      map.set(p, { partner: p, orders: [], totalAmount: 0 });
    });
    orders.forEach((o) => {
      const p = o.delivery_partner || "ST Courier Express";
      if (!map.has(p)) {
        map.set(p, { partner: p, orders: [], totalAmount: 0 });
      }
      const entry = map.get(p);
      entry.orders.push(o);
      entry.totalAmount += Number(o.total_amount || 0);
    });
    return Array.from(map.values());
  }, [orders]);

  // COD specific metrics
  const codStats = useMemo(() => {
    const codOrders = orders.filter((o) =>
      (o.payment_method || "").toLowerCase().includes("cod") ||
      (o.payment_method || "").toLowerCase().includes("cash")
    );
    const totalCodAmount = codOrders.reduce((sum, o) => sum + (Number(o.total_amount) || 0), 0);
    const pendingCod = codOrders.filter((o) => (o.status || "").toLowerCase() !== "delivered").length;
    const collectedCod = codOrders.filter((o) => (o.status || "").toLowerCase() === "delivered").length;
    return {
      totalOrders: codOrders.length,
      totalAmount: totalCodAmount,
      pendingCount: pendingCod,
      collectedCount: collectedCod,
    };
  }, [orders]);

  // Filtered Returns & Refund list
  const filteredReturns = useMemo(() => {
    return returnsRefundOrders.filter((ret) => {
      if (returnStatusFilter !== "All") {
        if ((ret.status || "").toLowerCase() !== returnStatusFilter.toLowerCase()) return false;
      }
      if (returnSearchQuery.trim()) {
        const q = returnSearchQuery.toLowerCase();
        const id = String(ret.id || "").toLowerCase();
        const oid = String(ret.order_id || ret.orderId || "").toLowerCase();
        const name = String(ret.customer_name || ret.customerName || "").toLowerCase();
        const phone = String(ret.customer_phone || ret.phone || "").toLowerCase();
        const reason = String(ret.reason || "").toLowerCase();
        if (!id.includes(q) && !oid.includes(q) && !name.includes(q) && !phone.includes(q) && !reason.includes(q)) {
          return false;
        }
      }
      return true;
    });
  }, [returnsRefundOrders, returnStatusFilter, returnSearchQuery]);

  // Filtered Abandoned Carts list
  const filteredAbandonedCarts = useMemo(() => {
    return (abandonedCarts || []).filter((cart) => {
      if (!cart) return false;
      if (abandonedStatusFilter !== "all") {
        if (String(cart.status || "").toLowerCase() !== abandonedStatusFilter.toLowerCase()) return false;
      }
      if (abandonedSearchQuery.trim()) {
        const q = abandonedSearchQuery.toLowerCase();
        const name = String(cart.guest_name || cart.customerName || "").toLowerCase();
        const phone = String(cart.guest_phone || cart.customerPhone || "").toLowerCase();
        const email = String(cart.guest_email || "").toLowerCase();
        if (!name.includes(q) && !phone.includes(q) && !email.includes(q)) return false;
      }
      return true;
    });
  }, [abandonedCarts, abandonedStatusFilter, abandonedSearchQuery]);

  // WhatsApp dialog trigger
  const handleOpenWhatsApp = (order) => {
    const customerName = order.customer_name || order.shipping_address?.full_name || "Valued Patron";
    const phone = String(order.customer_phone || order.shipping_address?.phone || "").replace(/\D/g, "").slice(-10);
    const orderId = order.id || "ORD";
    const status = (order.status || "Placed").toLowerCase();
    const total = order.total_amount || 0;
    const itemsSummary = (order.items || []).map((i) => `${i.product_name || i.name} (x${i.quantity || 1})`).join(", ") || "Mara Chekku Harvests";
    const courier = order.delivery_partner || "ST Courier Express";
    const trackingId = order.tracking_id || `ORG-${orderId}`;
    const trackingLink = `https://pureorganics.in/#/track?id=${trackingId}`;

    let rawTemplate = whatsappTemplates.order_placed?.template ||
      "Vanakkam {customer_name}! 🌿 Your order #{order_id} (₹{amount}) for {items_summary} status: *{status}*. Courier: {courier}. Tracking: {tracking_link}";

    const populatedMsg = rawTemplate
      .replace(/\{customer_name\}/g, customerName)
      .replace(/\{order_id\}/g, String(orderId))
      .replace(/\{amount\}/g, total.toLocaleString("en-IN"))
      .replace(/\{items_summary\}/g, itemsSummary)
      .replace(/\{courier\}/g, courier)
      .replace(/\{tracking_id\}/g, trackingId)
      .replace(/\{tracking_link\}/g, trackingLink)
      .replace(/\{status\}/g, order.status || "Placed");

    setWaTarget({ customerName, phone, orderId, order });
    setWaCustomMessage(populatedMsg);
    setWaModalOpen(true);
  };

  const handleSendWhatsAppNow = () => {
    if (!waTarget?.phone) {
      if (showToast) showToast("Customer phone number not available.");
      return;
    }
    const cleanPhone = `91${waTarget.phone}`;
    window.open(`https://wa.me/${cleanPhone}?text=${encodeURIComponent(waCustomMessage)}`, "_blank");
    setWaModalOpen(false);
    if (showToast) showToast(`WhatsApp message opened for ${waTarget.customerName}`);
  };

  // Status Change Handler for Orders
  const handleOrderStatusChange = async (orderId, newStatus) => {
    await updateOrderStatus(orderId, newStatus);
    if (showToast) showToast(`Order #${orderId} status updated to ${newStatus}`);
  };

  // Partner Change Handler for Orders
  const handlePartnerChange = async (orderId, newPartner) => {
    if (updateOrderPartner) {
      await updateOrderPartner(orderId, newPartner);
      if (showToast) showToast(`Order #${orderId} assigned to ${newPartner}`);
    }
  };

  // Returns actions
  const handleApproveReturn = (ret) => {
    setApproveRejectModal({ open: true, returnItem: ret, action: "approve" });
    setAssignedPickupCourier(ret.pickup_partner || "ST Courier Express");
  };

  const handleRejectReturn = (ret) => {
    setApproveRejectModal({ open: true, returnItem: ret, action: "reject" });
    setRejectionReasonText("");
  };

  const handleConfirmApproveReject = async () => {
    const { returnItem, action } = approveRejectModal;
    if (!returnItem) return;

    if (action === "approve") {
      const generatedTracking = `RET-${assignedPickupCourier.slice(0, 3).toUpperCase()}-${Math.floor(100000 + Math.random() * 900000)}`;
      await updateReturnRefundStatus(returnItem.id, {
        status: "Pickup Scheduled",
        pickup_partner: assignedPickupCourier,
        pickup_tracking_id: generatedTracking,
      });
      if (showToast) showToast(`Return #${returnItem.id} approved! Pickup scheduled via ${assignedPickupCourier}`);
    } else {
      if (!rejectionReasonText.trim()) {
        if (showToast) showToast("Please provide a mandatory rejection reason for the customer.");
        return;
      }
      await updateReturnRefundStatus(returnItem.id, {
        status: "Rejected",
        rejection_reason: rejectionReasonText.trim(),
      });
      if (showToast) showToast(`Return #${returnItem.id} marked as Rejected.`);
    }
    setApproveRejectModal({ open: false, returnItem: null, action: "approve" });
  };

  const handleOpenQCModal = (ret) => {
    setQcTargetReturn(ret);
    setQcNotesInput(ret.qc_notes || "");
    setQcModalOpen(true);
  };

  const handleExecuteQC = async (passed) => {
    if (!qcTargetReturn) return;
    const newStatus = passed ? "Inspection Passed" : "Inspection Failed";
    await updateReturnRefundStatus(qcTargetReturn.id, {
      status: newStatus,
      qc_passed: passed,
      qc_notes: qcNotesInput || (passed ? "Inspection Passed: Item returned in matching condition." : "Inspection Failed: Damage condition did not match claim."),
    });
    setQcModalOpen(false);
    if (showToast) {
      showToast(passed ? `QC Passed for Return #${qcTargetReturn.id}. Restocked in warehouse.` : `QC Failed for Return #${qcTargetReturn.id}. Item returning to customer.`);
    }
  };

  const handleOpenRefundModal = (ret) => {
    setRefundTargetReturn(ret);
    setRefundMethodSelected(ret.refund_method || (ret.payment_method?.includes("Cash") ? "Bank Transfer" : "Payment Gateway"));
    setRefundRefInput(ret.refund_ref || `REF-${Date.now().toString().slice(-6)}`);
    setRefundModalOpen(true);
  };

  const handleExecuteRefund = async () => {
    if (!refundTargetReturn) return;
    await updateReturnRefundStatus(refundTargetReturn.id, {
      status: "Refund Processed",
      refund_method: refundMethodSelected,
      refund_ref: refundRefInput,
      refund_amount: refundTargetReturn.refund_amount,
    });
    setRefundModalOpen(false);
    if (showToast) showToast(`₹${refundTargetReturn.refund_amount} refund settled via ${refundMethodSelected}!`);
  };

  // Abandoned recovery actions
  const handleSendWhatsAppAbandoned = async (cart) => {
    const rawPhone = String(cart?.guest_phone || cart?.customerPhone || "");
    const phone = rawPhone.replace(/\D/g, "").slice(-10);
    if (!phone) {
      if (showToast) showToast("Customer phone number not available.");
      return;
    }
    const customerName = cart.guest_name || cart.customerName || "Friend";
    const cartItemsList = Array.isArray(cart.items) ? cart.items : [];
    const itemsCount = cartItemsList.length || 1;
    const itemsSummary = cartItemsList.map((i) => i.name || i.product_name).filter(Boolean).join(", ") || "Pure Wood-Pressed Harvests";
    const recoverLink = `https://pureorganics.in/#/cart?recover=${cart.session_id || cart.id}`;

    const msg = `Vanakkam ${customerName}! 🌿 You left ${itemsCount} items (${itemsSummary}) in your harvest cart. Complete your order today with coupon *HARVEST10* for extra savings: ${recoverLink}`;
    window.open(`https://wa.me/91${phone}?text=${encodeURIComponent(msg)}`, "_blank");

    if (markAbandonedCartReminded) {
      await markAbandonedCartReminded(cart.id, "WhatsApp");
    }
    if (showToast) showToast(`WhatsApp recovery opened for ${customerName}`);
  };

  const handleSendEmailAbandoned = async (cart) => {
    if (markAbandonedCartReminded) {
      await markAbandonedCartReminded(cart.id, "Email");
    }
    if (showToast) showToast(`Recovery reminder email queued for ${cart.guest_name || "Customer"}`);
  };

  const handleSaveCartNotes = async () => {
    if (!notesTargetCart) return;
    if (updateAbandonedCartNotes) {
      await updateAbandonedCartNotes(notesTargetCart.id, cartNotesInput);
      if (showToast) showToast("Admin follow-up notes updated.");
    }
    setNotesModalOpen(false);
  };

  return (
    <div className="space-y-6">

      {/* ─────────────────────────────────────────────────────────────
          STREAMLINED ORDERS CONTROL HEADER & SECTION SELECTOR
      ───────────────────────────────────────────────────────────── */}
      <div className="bg-white p-4 rounded-3xl border border-stone-200/90 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 ${
            activeTab === "all_orders"
              ? "bg-[#1D4708] text-[#86D957]"
              : activeTab === "returns_refund"
              ? "bg-amber-900 text-amber-400"
              : "bg-rose-900 text-rose-400"
          }`}>
            {activeTab === "all_orders" ? (
              <ShoppingBag className="w-5 h-5" />
            ) : activeTab === "returns_refund" ? (
              <RotateCcw className="w-5 h-5" />
            ) : (
              <AlertTriangle className="w-5 h-5" />
            )}
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-black text-stone-900 tracking-tight">
              {activeTab === "all_orders"
                ? "All Customer Orders & Dispatch Hub"
                : activeTab === "returns_refund"
                ? "Returns & Refund Management"
                : "Abandoned Cart Tracking & Recovery"}
            </h2>
            <p className="text-xs text-stone-500">
              {activeTab === "all_orders"
                ? "Track COD, 38 Tamil Nadu districts & courier partner dispatches"
                : activeTab === "returns_refund"
                ? "Customer claims, reverse pickup approval, warehouse QC & instant refund closures"
                : "Capture guest checkouts, review lost revenue & trigger 1-click recovery reminders"}
            </p>
          </div>
        </div>

        {/* Action Switcher & Live Refresh */}
        <div className="flex items-center gap-2 flex-wrap">
          <div className="inline-flex items-center p-1 rounded-2xl bg-stone-100 border border-stone-200 gap-1 text-xs font-bold">
            <button
              type="button"
              onClick={() => handleSwitchTab("all_orders")}
              className={`px-3.5 py-1.5 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 ${
                activeTab === "all_orders"
                  ? "bg-stone-900 text-white shadow-2xs"
                  : "text-stone-600 hover:text-stone-900"
              }`}
            >
              <ShoppingBag className="w-3.5 h-3.5 text-[#86D957]" />
              <span>All Orders</span>
              <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-white/20">
                {orders.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => handleSwitchTab("returns_refund")}
              className={`px-3.5 py-1.5 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 ${
                activeTab === "returns_refund"
                  ? "bg-amber-900 text-white shadow-2xs"
                  : "text-stone-600 hover:text-stone-900"
              }`}
            >
              <RotateCcw className="w-3.5 h-3.5 text-amber-400" />
              <span>Returns</span>
              <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-amber-200 text-amber-950 font-mono">
                {returnsRefundOrders.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => handleSwitchTab("abandoned_checkouts")}
              className={`px-3.5 py-1.5 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 ${
                activeTab === "abandoned_checkouts"
                  ? "bg-rose-900 text-white shadow-2xs"
                  : "text-stone-600 hover:text-stone-900"
              }`}
            >
              <AlertTriangle className="w-3.5 h-3.5 text-rose-400" />
              <span>Abandoned</span>
              <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-rose-200 text-rose-950 font-mono">
                {abandonedCarts.filter((c) => c.status === "Abandoned").length || abandonedCarts.length}
              </span>
            </button>
          </div>

          <button
            type="button"
            onClick={checkShiprocketConnection}
            disabled={checkingShiprocket}
            className={`px-3 py-1.5 rounded-2xl border text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 shadow-2xs ${
              shiprocketStatus?.connected
                ? "bg-emerald-50 border-emerald-300 text-emerald-800"
                : shiprocketStatus?.connected === false
                ? "bg-rose-50 border-rose-300 text-rose-800"
                : "bg-indigo-50 border-indigo-200 text-indigo-700 hover:bg-indigo-100"
            }`}
            title="Check Shiprocket API Connection Status"
          >
            <Truck className={`w-3.5 h-3.5 ${checkingShiprocket ? "animate-spin" : ""}`} />
            <span>
              {checkingShiprocket
                ? "Checking..."
                : shiprocketStatus?.connected
                ? "Shiprocket: Active"
                : shiprocketStatus?.connected === false
                ? "Shiprocket: Check Auth"
                : "Test Shiprocket API"}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              fetchOrders?.();
              fetchReturns?.();
              fetchAbandonedCarts?.();
              showToast?.("Refreshed all orders, returns, and abandoned carts.");
            }}
            className="p-2 rounded-2xl bg-stone-50 hover:bg-stone-100 border border-stone-200 text-stone-600 hover:text-stone-900 transition-colors cursor-pointer"
            title="Refresh All Orders Data"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Shiprocket Setup Notice (If not connected) */}
      {shiprocketStatus && !shiprocketStatus.connected && (
        <div className="p-4 rounded-3xl bg-indigo-50/80 border border-indigo-200 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xs">
          <div className="flex items-start sm:items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center shrink-0">
              <Truck className="w-4 h-4" />
            </div>
            <div>
              <p className="font-extrabold text-indigo-950">Shiprocket API Connection Notice</p>
              <p className="text-stone-600 text-[11px] mt-0.5">
                Shiprocket API rejected login with your primary email. To connect: Go to <strong>Shiprocket Dashboard ➔ Settings ➔ API ➔ Configure ➔ Create API User</strong>, and paste the API email &amp; password in <code className="bg-indigo-100/60 px-1 py-0.5 rounded font-mono">pure-organics-server/.env</code>.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={checkShiprocketConnection}
            className="px-4 py-2 bg-indigo-700 hover:bg-indigo-800 text-white font-bold rounded-xl text-xs shrink-0 cursor-pointer shadow-xs"
          >
            Re-test Connection
          </button>
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          1. VIEW A: ALL ORDERS (COD / DISTRICT-WISE / DELIVERY PARTNER)
      ───────────────────────────────────────────────────────────── */}
      {activeTab === "all_orders" && (
        <div className="space-y-5">

          {/* Sub-Segmentation Switcher Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-3.5 rounded-3xl border border-stone-200 shadow-xs">
            <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none w-full sm:w-auto">
              <button
                onClick={() => setOrderSegment("all")}
                className={`px-4 py-2 rounded-2xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
                  orderSegment === "all"
                    ? "bg-stone-900 text-white shadow-xs"
                    : "bg-stone-50 text-stone-600 hover:bg-stone-100 hover:text-stone-900 border border-stone-200"
                }`}
              >
                <ShoppingBag className="w-4 h-4 text-[#409715]" />
                <span>All Orders</span>
                <span className="text-[10px] px-1.5 py-0.5 rounded-full font-bold bg-white/20 text-white">
                  {orders.length}
                </span>
              </button>

              <button
                onClick={() => setOrderSegment("cod")}
                className={`px-4 py-2 rounded-2xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
                  orderSegment === "cod"
                    ? "bg-[#409715] text-white shadow-sm ring-2 ring-[#86D957]/30"
                    : "bg-stone-50 text-stone-600 hover:bg-stone-100 hover:text-stone-900 border border-stone-200"
                }`}
              >
                <DollarSign className="w-4 h-4 text-amber-300" />
                <span>1. COD Orders</span>
                <span className="text-[10px] px-1.5 py-0.5 rounded-full font-bold bg-black/20 text-white">
                  {codStats.totalOrders}
                </span>
              </button>

              <button
                onClick={() => setOrderSegment("district")}
                className={`px-4 py-2 rounded-2xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
                  orderSegment === "district"
                    ? "bg-[#409715] text-white shadow-sm ring-2 ring-[#86D957]/30"
                    : "bg-stone-50 text-stone-600 hover:bg-stone-100 hover:text-stone-900 border border-stone-200"
                }`}
              >
                <MapPin className="w-4 h-4 text-emerald-200" />
                <span>2. District-Wise Orders</span>
                <span className="text-[10px] px-1.5 py-0.5 rounded-full font-bold bg-black/20 text-white">
                  38 Districts ({activeDistrictsCount} active)
                </span>
              </button>

              <button
                onClick={() => setOrderSegment("delivery_partner")}
                className={`px-4 py-2 rounded-2xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
                  orderSegment === "delivery_partner"
                    ? "bg-[#409715] text-white shadow-sm ring-2 ring-[#86D957]/30"
                    : "bg-stone-50 text-stone-600 hover:bg-stone-100 hover:text-stone-900 border border-stone-200"
                }`}
              >
                <Truck className="w-4 h-4 text-indigo-200" />
                <span>3. Delivery Partner Orders</span>
                <span className="text-[10px] px-1.5 py-0.5 rounded-full font-bold bg-black/20 text-white">
                  {DELIVERY_PARTNERS.length} Partners
                </span>
              </button>
            </div>

            <div className="text-xs text-stone-500 font-medium px-2">
              Viewing: <strong className="text-stone-900 uppercase font-mono">{orderSegment.replace("_", " ")}</strong>
            </div>
          </div>

          {/* COD Summary Banner when COD tab is active */}
          {orderSegment === "cod" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-amber-50 border border-amber-200 rounded-3xl p-4 shadow-2xs">
                <p className="text-[11px] font-bold uppercase tracking-wider text-amber-700">Total COD Orders</p>
                <p className="text-2xl font-black text-amber-950 mt-1 font-mono">{codStats.totalOrders}</p>
                <p className="text-[10px] text-amber-600 mt-0.5">Pay-on-delivery parcels</p>
              </div>
              <div className="bg-emerald-50 border border-emerald-200 rounded-3xl p-4 shadow-2xs">
                <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">Cash To Collect</p>
                <p className="text-2xl font-black text-emerald-950 mt-1 font-mono">₹{codStats.totalAmount.toLocaleString("en-IN")}</p>
                <p className="text-[10px] text-emerald-600 mt-0.5">Total COD cash receivables</p>
              </div>
              <div className="bg-blue-50 border border-blue-200 rounded-3xl p-4 shadow-2xs">
                <p className="text-[11px] font-bold uppercase tracking-wider text-blue-700">Pending Dispatch / Delivery</p>
                <p className="text-2xl font-black text-blue-950 mt-1 font-mono">{codStats.pendingCount}</p>
                <p className="text-[10px] text-blue-600 mt-0.5">In packing / transit queue</p>
              </div>
              <div className="bg-stone-50 border border-stone-200 rounded-3xl p-4 shadow-2xs">
                <p className="text-[11px] font-bold uppercase tracking-wider text-stone-600">Collected & Handed Over</p>
                <p className="text-2xl font-black text-stone-900 mt-1 font-mono">{codStats.collectedCount}</p>
                <p className="text-[10px] text-stone-500 mt-0.5">Delivered safely</p>
              </div>
            </div>
          )}

          {/* Delivery Partner Overview Cards when delivery_partner tab is active */}
          {orderSegment === "delivery_partner" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {deliveryPartnerGroups.map((grp) => (
                <div
                  key={grp.partner}
                  onClick={() => setSelectedPartnerFilter(selectedPartnerFilter === grp.partner ? "all" : grp.partner)}
                  className={`p-4 rounded-3xl border transition-all cursor-pointer shadow-2xs ${
                    selectedPartnerFilter === grp.partner
                      ? "bg-stone-900 text-white border-stone-900 ring-2 ring-[#86D957]/40"
                      : "bg-white text-stone-800 border-stone-200 hover:border-stone-400"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <Truck className={`w-4 h-4 ${selectedPartnerFilter === grp.partner ? "text-[#86D957]" : "text-[#409715]"}`} />
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded-full font-bold bg-stone-100 text-stone-700">
                      {grp.orders.length} orders
                    </span>
                  </div>
                  <p className="text-xs font-extrabold mt-2 truncate">{grp.partner}</p>
                  <p className={`text-[11px] font-mono font-bold mt-1 ${selectedPartnerFilter === grp.partner ? "text-[#86D957]" : "text-[#409715]"}`}>
                    ₹{grp.totalAmount.toLocaleString("en-IN")}
                  </p>
                </div>
              ))}
            </div>
          )}

          {/* Comprehensive 38-District Dispatch Hub when district tab is active */}
          {orderSegment === "district" && (
            <div className="space-y-4">
              <div className="bg-white p-5 rounded-3xl border border-stone-200 shadow-xs space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-2xl bg-emerald-100 text-[#409715] flex items-center justify-center">
                      <MapPin className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-sm font-extrabold text-stone-900">
                        Tamil Nadu 38-District Dispatch Hub
                      </h3>
                      <p className="text-xs text-stone-500">
                        {activeDistrictsCount} of 38 Districts have active customer shipments • Click any district card to filter
                      </p>
                    </div>
                  </div>

                  {selectedDistrict !== "All Districts" ? (
                    <div className="flex items-center gap-2">
                      <span className="px-3 py-1 rounded-full bg-[#ECF9E5] text-[#409715] text-xs font-bold border border-[#D8F2CA] flex items-center gap-1.5">
                        <span>Viewing: {selectedDistrict}</span>
                        <button
                          onClick={() => setSelectedDistrict("All Districts")}
                          className="hover:text-rose-600 cursor-pointer ml-1"
                          title="Clear district filter"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                        </button>
                      </span>
                    </div>
                  ) : (
                    <span className="text-xs font-bold text-stone-500 bg-stone-100 px-3 py-1 rounded-full">
                      All Districts Selected
                    </span>
                  )}
                </div>

                {/* Search Bar & View Mode Toggle */}
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-1">
                  <div className="relative flex-1">
                    <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      placeholder="Search among all 38 TN Districts (e.g., Chennai, Madurai, Tiruchirappalli, Salem, Coimbatore)..."
                      value={districtSearchQuery}
                      onChange={(e) => setDistrictSearchQuery(e.target.value)}
                      className="w-full pl-9 pr-8 py-2.5 bg-stone-50 border border-stone-200 rounded-2xl text-xs font-medium text-stone-800 focus:outline-none focus:border-[#409715] focus:bg-white transition-all"
                    />
                    {districtSearchQuery && (
                      <button
                        onClick={() => setDistrictSearchQuery("")}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-700 cursor-pointer"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => setDistrictViewFilter("all")}
                      className={`px-3.5 py-2 rounded-2xl text-xs font-bold transition-all cursor-pointer ${
                        districtViewFilter === "all"
                          ? "bg-stone-900 text-white shadow-2xs"
                          : "bg-stone-100 text-stone-600 hover:bg-stone-200"
                      }`}
                    >
                      All 38 Districts ({displayedDistricts.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setDistrictViewFilter("active")}
                      className={`px-3.5 py-2 rounded-2xl text-xs font-bold transition-all cursor-pointer ${
                        districtViewFilter === "active"
                          ? "bg-[#409715] text-white shadow-2xs"
                          : "bg-stone-100 text-stone-600 hover:bg-stone-200"
                      }`}
                    >
                      With Active Orders ({activeDistrictsCount})
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedDistrict("All Districts");
                        setDistrictSearchQuery("");
                      }}
                      className="px-3 py-2 rounded-2xl text-xs font-bold text-stone-600 bg-stone-100 hover:bg-stone-200 transition-all cursor-pointer"
                    >
                      Reset All
                    </button>
                  </div>
                </div>

                {/* 38-District Interactive Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2.5 max-h-96 overflow-y-auto p-1 scrollbar-thin">
                  {displayedDistricts.map((dist) => {
                    const data = allDistrictsData[dist] || { orders: [], totalAmount: 0 };
                    const count = data.orders.length;
                    const isSelected = selectedDistrict === dist;
                    const hasOrders = count > 0;

                    return (
                      <button
                        key={dist}
                        type="button"
                        onClick={() => setSelectedDistrict(isSelected ? "All Districts" : dist)}
                        className={`p-3 rounded-2xl border text-left transition-all duration-150 cursor-pointer relative group ${
                          isSelected
                            ? "bg-[#409715] text-white border-[#409715] shadow-md ring-2 ring-[#86D957]/50"
                            : hasOrders
                            ? "bg-emerald-50/70 border-emerald-200 text-stone-900 hover:border-emerald-400 hover:bg-emerald-100/60 shadow-2xs"
                            : "bg-stone-50/80 border-stone-200/80 text-stone-600 hover:border-stone-300 hover:bg-stone-100/70 opacity-75"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span className={`text-xs font-extrabold truncate ${isSelected ? "text-white" : "text-stone-900"}`}>
                            {dist}
                          </span>
                          <span
                            className={`text-[10px] font-mono font-bold px-1.5 py-0.2 rounded-full shrink-0 ${
                              isSelected
                                ? "bg-white/25 text-white"
                                : hasOrders
                                ? "bg-[#409715] text-white"
                                : "bg-stone-200 text-stone-500"
                            }`}
                          >
                            {count}
                          </span>
                        </div>
                        <p
                          className={`text-[11px] font-mono font-bold mt-1 ${
                            isSelected
                              ? "text-[#D8F2CA]"
                              : hasOrders
                              ? "text-[#409715]"
                              : "text-stone-400"
                          }`}
                        >
                          {hasOrders ? `₹${data.totalAmount.toLocaleString("en-IN")}` : "0 Orders"}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* Quick District Filter Strip when not in full district segment */}
          {orderSegment !== "district" && (
            <div className="bg-white p-3.5 rounded-3xl border border-stone-200 shadow-xs flex items-center justify-between gap-3 overflow-x-auto scrollbar-none">
              <div className="flex items-center gap-2 shrink-0">
                <MapPin className="w-4 h-4 text-[#409715]" />
                <span className="text-xs font-bold text-stone-800">Quick District Filter:</span>
              </div>
              <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none">
                <button
                  type="button"
                  onClick={() => setSelectedDistrict("All Districts")}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                    selectedDistrict === "All Districts"
                      ? "bg-stone-900 text-white shadow-2xs"
                      : "bg-stone-50 text-stone-600 hover:bg-stone-100 border border-stone-200"
                  }`}
                >
                  All Districts ({orders.length})
                </button>
                {ALL_TN_DISTRICTS.filter((d) => (allDistrictsData[d]?.orders?.length || 0) > 0).map((dist) => {
                  const count = allDistrictsData[dist]?.orders?.length || 0;
                  const isSelected = selectedDistrict === dist;
                  return (
                    <button
                      key={dist}
                      type="button"
                      onClick={() => setSelectedDistrict(dist)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap flex items-center gap-1.5 cursor-pointer ${
                        isSelected
                          ? "bg-[#409715] text-white shadow-2xs ring-1 ring-[#86D957]/40"
                          : "bg-stone-50 text-stone-600 hover:bg-stone-100 hover:text-stone-900 border border-stone-200"
                      }`}
                    >
                      <span>{dist}</span>
                      <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                        isSelected ? "bg-white/20 text-white" : "bg-emerald-100 text-[#409715]"
                      }`}>
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* ─────────────────────────────────────────────────────────────
              TODAY'S ORDERS LIVE SPACE (BEFORE ALL STATUSES - NO HARDCODED DATA)
          ───────────────────────────────────────────────────────────── */}
          <div className="bg-white p-4 sm:p-5 rounded-3xl border border-stone-200 shadow-xs space-y-4">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-[#ECF9E5] text-[#409715] border border-[#D8F2CA] flex items-center justify-center shrink-0">
                  <Calendar className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-sm sm:text-base font-extrabold text-stone-900">
                      Today&apos;s Orders
                    </h3>
                    <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-stone-100 text-stone-600 border border-stone-200">
                      {new Date().toLocaleDateString("en-IN", {
                        weekday: "short",
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </span>
                    <span
                      className={`text-[11px] font-mono font-bold px-2.5 py-0.5 rounded-full ${
                        todaysStats.count > 0
                          ? "bg-[#409715] text-white"
                          : "bg-stone-100 text-stone-500 border border-stone-200"
                      }`}
                    >
                      {todaysStats.count} {todaysStats.count === 1 ? "Order" : "Orders"}
                    </span>
                  </div>
                  <p className="text-xs text-stone-500 mt-0.5">
                    Live orders placed today appear here automatically — ready for real-time order testing
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-2xl bg-stone-50 border border-stone-200 text-xs">
                  <span className="text-stone-500 font-medium">Revenue:</span>
                  <span className="font-mono font-extrabold text-[#409715]">
                    ₹{todaysStats.totalRevenue.toLocaleString("en-IN")}
                  </span>
                  <span className="text-stone-300">|</span>
                  <span className="text-stone-500 font-medium">COD:</span>
                  <span className="font-mono font-bold text-stone-800">{todaysStats.codCount}</span>
                  <span className="text-stone-300">|</span>
                  <span className="text-stone-500 font-medium">Active:</span>
                  <span className="font-mono font-bold text-stone-800">{todaysStats.activeCount}</span>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    handleApplyDatePreset(datePreset === "today" ? "all" : "today")
                  }
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 border ${
                    datePreset === "today"
                      ? "bg-[#409715] text-white border-[#409715] shadow-2xs"
                      : "bg-stone-50 text-stone-700 border-stone-200 hover:bg-stone-100"
                  }`}
                  title="Filter main table to show only today's orders"
                >
                  <Filter className="w-3.5 h-3.5" />
                  <span>{datePreset === "today" ? "Showing Today in Table" : "Filter Table: Today"}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    fetchOrders?.();
                    showToast?.("Checked for new orders placed today.");
                  }}
                  className="p-2 rounded-xl bg-stone-50 hover:bg-stone-100 border border-stone-200 text-stone-600 hover:text-stone-900 transition-colors cursor-pointer"
                  title="Refresh Today's Orders"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                </button>

                <button
                  type="button"
                  onClick={() => setShowTodayOrdersPanel((prev) => !prev)}
                  className="p-2 rounded-xl bg-stone-50 hover:bg-stone-100 border border-stone-200 text-stone-600 hover:text-stone-900 transition-colors cursor-pointer"
                  title={showTodayOrdersPanel ? "Collapse Today's Orders" : "Expand Today's Orders"}
                >
                  {showTodayOrdersPanel ? (
                    <ChevronUp className="w-3.5 h-3.5" />
                  ) : (
                    <ChevronDown className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>
            </div>

            {showTodayOrdersPanel && (
              todaysOrders.length === 0 ? (
                <div className="border-2 border-dashed border-stone-200 rounded-2xl p-6 text-center bg-stone-50/60">
                  <Clock className="w-8 h-8 mx-auto mb-2 text-stone-300" />
                  <p className="text-xs sm:text-sm font-bold text-stone-700">
                    No orders placed today yet
                  </p>
                  <p className="text-[11px] text-stone-500 mt-1 max-w-md mx-auto">
                    This space is reserved for live orders placed today. Place a test order from the storefront and it will show up right here automatically.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3 max-h-80 overflow-y-auto pr-1">
                  {todaysOrders.map((order, idx) => {
                    const orderId = order.id;
                    const trackingId = order.tracking_id || `ORG-${orderId}`;
                    const customerName =
                      order.customer_name || order.shipping_address?.full_name || "Valued Patron";
                    const phone =
                      order.customer_phone || order.shipping_address?.phone || "N/A";
                    const district =
                      order.district || order.shipping_address?.district || "Tamil Nadu";
                    const paymentMethod = order.payment_method || "Cash on Delivery";
                    const isCod =
                      paymentMethod.toLowerCase().includes("cod") ||
                      paymentMethod.toLowerCase().includes("cash");
                    const totalAmount = Number(order.total_amount || order.subtotal || 0);
                    const statusLabel = order.status || "Placed";
                    const orderDateObj = getOrderDateObj(order);
                    const timeStr = orderDateObj
                      ? orderDateObj.toLocaleTimeString("en-IN", {
                          hour: "2-digit",
                          minute: "2-digit",
                        })
                      : "";

                    return (
                      <div
                        key={`today-order-${orderId || "oid"}-${trackingId}-${idx}`}
                        className="p-3.5 rounded-2xl border border-stone-200 bg-stone-50/70 hover:bg-white hover:border-[#409715]/50 transition-all flex flex-col justify-between gap-2.5"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="font-mono font-extrabold text-xs text-[#409715]">
                                {trackingId}
                              </span>
                              {orderId && String(orderId) !== String(trackingId) && (
                                <span className="text-[10px] font-mono text-stone-400">
                                  #{orderId}
                                </span>
                              )}
                            </div>
                            <p className="text-xs font-bold text-stone-900 mt-0.5">
                              {customerName}
                            </p>
                            <p className="text-[11px] text-stone-500 flex items-center gap-1">
                              <Phone className="w-3 h-3 text-stone-400" />
                              {phone}
                              {timeStr && (
                                <span className="text-stone-400 ml-1">• {timeStr}</span>
                              )}
                            </p>
                          </div>

                          <div className="text-right shrink-0">
                            <p className="font-mono font-black text-sm text-stone-900">
                              ₹{totalAmount.toLocaleString("en-IN")}
                            </p>
                            <span
                              className={`inline-block mt-1 text-[10px] font-bold px-2 py-0.5 rounded-full capitalize ${
                                statusLabel.toLowerCase() === "delivered"
                                  ? "bg-emerald-100 text-emerald-800"
                                  : statusLabel.toLowerCase() === "cancelled"
                                  ? "bg-rose-100 text-rose-800"
                                  : "bg-amber-100 text-amber-800"
                              }`}
                            >
                              {statusLabel}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center justify-between gap-2 pt-2 border-t border-stone-200/80">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-emerald-50 text-emerald-800 font-bold text-[10px] border border-emerald-200">
                              <MapPin className="w-2.5 h-2.5" />
                              {district}
                            </span>
                            <span
                              className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                                isCod
                                  ? "bg-amber-100 text-amber-800"
                                  : "bg-blue-100 text-blue-800"
                              }`}
                            >
                              {isCod ? "COD" : "Online"}
                            </span>
                          </div>

                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => setSearchQuery(String(trackingId || orderId))}
                              title="Find this order in the table below"
                              className="px-2 py-1 rounded-lg bg-white border border-stone-200 text-[10px] font-bold text-stone-700 hover:border-stone-400 cursor-pointer"
                            >
                              Locate
                            </button>
                            <button
                              type="button"
                              onClick={() => handleOpenWhatsApp(order)}
                              title="Send WhatsApp Notification"
                              className="p-1.5 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-600 hover:text-white border border-emerald-200 transition-colors cursor-pointer"
                            >
                              <MessageCircle className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedOrder(order);
                                setDetailsModalOpen(true);
                              }}
                              title="View Order Details"
                              className="p-1.5 rounded-lg bg-stone-100 text-stone-700 hover:bg-stone-900 hover:text-white transition-colors cursor-pointer"
                            >
                              <Eye className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )
            )}
          </div>

          {/* ─────────────────────────────────────────────────────────────
              ORDER STATUS, DATE-WISE & ID FILTER SECTION
          ───────────────────────────────────────────────────────────── */}
          <div className="bg-white p-4 rounded-3xl border border-stone-200 shadow-xs space-y-4">
            {/* Status Filter & Order ID / Keyword Search */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
                {ORDER_STATUSES.map((st) => {
                  const isCurrent = statusFilter === st.id;
                  const IconComponent = st.icon;
                  return (
                    <button
                      key={st.id}
                      onClick={() => setStatusFilter(st.id)}
                      className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                        isCurrent
                          ? "bg-stone-900 text-white shadow-2xs"
                          : "bg-stone-50 text-stone-600 hover:bg-stone-100 border border-stone-200"
                      }`}
                    >
                      <IconComponent className="w-3.5 h-3.5" />
                      <span>{st.label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="relative w-full md:w-96">
                <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search by Order ID (PO-..., ORG-...), Tracking ID, name, phone..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-8 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs font-medium text-stone-800 focus:outline-none focus:border-[#409715] focus:bg-white transition-all"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    title="Clear search"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-700 cursor-pointer"
                  >
                    <XCircle className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            {/* Date-Wise & Payment Filter Bar */}
            <div className="pt-3 border-t border-stone-100 flex flex-col xl:flex-row xl:items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <div className="flex items-center gap-1.5 text-xs font-bold text-stone-700 mr-1">
                  <Filter className="w-3.5 h-3.5 text-[#409715]" />
                  <span>Date-Wise Filter:</span>
                </div>

                {[
                  { id: "all", label: "All Dates" },
                  { id: "today", label: "Today" },
                  { id: "yesterday", label: "Yesterday" },
                  { id: "7days", label: "Last 7 Days" },
                  { id: "month", label: "This Month" },
                ].map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => handleApplyDatePreset(preset.id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      datePreset === preset.id
                        ? "bg-[#409715] text-white shadow-2xs"
                        : "bg-stone-50 text-stone-600 hover:bg-stone-100 border border-stone-200"
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <div className="flex items-center gap-1.5 bg-stone-50 border border-stone-200 rounded-xl px-2.5 py-1">
                  <span className="text-[11px] font-bold text-stone-500">From:</span>
                  <input
                    type="date"
                    value={dateFrom}
                    onChange={(e) => handleDateFromChange(e.target.value)}
                    className="bg-transparent text-xs font-bold text-stone-800 focus:outline-none cursor-pointer"
                    aria-label="Filter orders from date"
                  />
                </div>

                <div className="flex items-center gap-1.5 bg-stone-50 border border-stone-200 rounded-xl px-2.5 py-1">
                  <span className="text-[11px] font-bold text-stone-500">To:</span>
                  <input
                    type="date"
                    value={dateTo}
                    onChange={(e) => handleDateToChange(e.target.value)}
                    className="bg-transparent text-xs font-bold text-stone-800 focus:outline-none cursor-pointer"
                    aria-label="Filter orders to date"
                  />
                </div>

                <select
                  value={paymentFilter}
                  onChange={(e) => setPaymentFilter(e.target.value)}
                  className="px-3 py-1.5 bg-stone-50 border border-stone-200 rounded-xl text-xs font-bold text-stone-700 focus:outline-none focus:border-[#409715] cursor-pointer"
                  aria-label="Filter by payment method"
                >
                  <option value="all">All Payments</option>
                  <option value="cod">COD Only</option>
                  <option value="online">Online Paid</option>
                </select>

                <span className="text-[11px] font-bold text-stone-500 px-2">
                  Showing <strong className="text-stone-900 font-mono">{filteredOrders.length}</strong> of{" "}
                  <strong className="text-stone-900 font-mono">{orders.length}</strong>
                </span>

                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={handleClearAllFilters}
                    className="px-3 py-1.5 rounded-xl text-xs font-bold bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-200 transition-colors cursor-pointer flex items-center gap-1"
                  >
                    <XCircle className="w-3.5 h-3.5" />
                    <span>Reset Filters</span>
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Orders Master Table */}
          <div className="bg-white rounded-3xl border border-stone-200 shadow-xs overflow-hidden">
            {filteredOrders.length === 0 ? (
              <div className="p-12 text-center text-stone-400">
                <ShoppingBag className="w-12 h-12 mx-auto mb-3 opacity-30 text-[#409715]" />
                <p className="text-base font-bold text-stone-700">No Orders Match Filter Criteria</p>
                <p className="text-xs text-stone-500 mt-1">
                  Try adjusting the date filter, Order ID search, status, district, or payment filter.
                </p>
                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={handleClearAllFilters}
                    className="mt-4 px-4 py-2 rounded-xl text-xs font-bold bg-stone-900 text-white hover:bg-stone-800 transition-colors cursor-pointer"
                  >
                    Clear All Filters
                  </button>
                )}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-stone-50/80 text-stone-500 uppercase tracking-wider font-bold border-b border-stone-200">
                    <tr>
                      <th className="py-3.5 px-4">Order ID & Date</th>
                      <th className="py-3.5 px-4">Customer</th>
                      <th className="py-3.5 px-4">District / Address</th>
                      <th className="py-3.5 px-4">Delivery Partner</th>
                      <th className="py-3.5 px-4">Payment</th>
                      <th className="py-3.5 px-4">Total Amount</th>
                      <th className="py-3.5 px-4">Status</th>
                      <th className="py-3.5 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100 text-stone-700">
                    {filteredOrders.map((order, idx) => {
                      const orderId = order.id;
                      const trackingId = order.tracking_id || `ORG-${orderId}`;
                      const customerName = order.customer_name || order.shipping_address?.full_name || "Valued Patron";
                      const phone = order.customer_phone || order.shipping_address?.phone || "N/A";
                      const district = order.district || order.shipping_address?.district || "Tirunelveli";
                      const partner = order.delivery_partner || "ST Courier Express";
                      const totalAmount = order.total_amount || 0;
                      const paymentMethod = order.payment_method || "Cash on Delivery";
                      const isCod = paymentMethod.toLowerCase().includes("cod") || paymentMethod.toLowerCase().includes("cash");
                      const rawStatus = (order.status || "Placed").toLowerCase();
                      const status = rawStatus === "order confirmed" ? "placed" : rawStatus;
                      const orderDateObj = getOrderDateObj(order);
                      const isTodayOrder = orderDateObj
                        ? toLocalDateKey(orderDateObj) === todayDateKey
                        : false;
                      const date = orderDateObj
                        ? orderDateObj.toLocaleDateString("en-IN", { month: "short", day: "numeric", year: "numeric" })
                        : "Date N/A";
                      const safeRowKey = `order-row-${orderId || "oid"}-${order.tracking_id || "trk"}-${idx}`;

                      return (
                        <tr key={safeRowKey} className="hover:bg-stone-50/60 transition-colors">
                          <td className="py-3.5 px-4">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="font-extrabold text-[#409715] font-mono">{trackingId}</span>
                              {isTodayOrder && (
                                <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-[#ECF9E5] text-[#409715] border border-[#D8F2CA]">
                                  Today
                                </span>
                              )}
                            </div>
                            {orderId && String(orderId) !== String(trackingId) && (
                              <p className="text-[10px] text-stone-400 font-mono">ID: #{orderId}</p>
                            )}
                            <p className="text-[11px] text-stone-400 mt-0.5 flex items-center gap-1">
                              <Calendar className="w-3 h-3" />
                              {date}
                            </p>
                          </td>

                          <td className="py-3.5 px-4">
                            <span className="font-bold text-stone-900 block">{customerName}</span>
                            <span className="text-[11px] text-stone-500 font-medium flex items-center gap-1 mt-0.5">
                              <Phone className="w-3 h-3 text-stone-400" />
                              {phone}
                            </span>
                          </td>

                          <td className="py-3.5 px-4">
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-800 font-bold text-[11px] border border-emerald-200">
                              <MapPin className="w-3 h-3 text-emerald-600 shrink-0" />
                              {district}
                            </span>
                            <p className="text-[10px] text-stone-400 truncate max-w-[160px] mt-0.5">
                              {order.customer_address || "Tamil Nadu"}
                            </p>
                          </td>

                          {/* Delivery Partner selector directly in table */}
                          <td className="py-3.5 px-4">
                            <select
                              value={partner}
                              onChange={(e) => handlePartnerChange(order.id, e.target.value)}
                              className="text-xs font-bold px-2.5 py-1 rounded-xl bg-stone-50 border border-stone-200 text-stone-800 cursor-pointer focus:outline-none focus:border-[#409715]"
                            >
                              {DELIVERY_PARTNERS.map((p) => (
                                <option key={p} value={p}>{p}</option>
                              ))}
                            </select>
                          </td>

                          {/* Payment method */}
                          <td className="py-3.5 px-4">
                            <span
                              className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                                isCod
                                  ? "bg-amber-100 text-amber-800 border border-amber-200"
                                  : "bg-blue-100 text-blue-800 border border-blue-200"
                              }`}
                            >
                              {paymentMethod}
                            </span>
                          </td>

                          <td className="py-3.5 px-4 font-mono font-extrabold text-stone-900 text-sm">
                            ₹{totalAmount.toLocaleString("en-IN")}
                          </td>

                          {/* Order Status Selector */}
                          <td className="py-3.5 px-4">
                            <PermissionGuard
                              permission="orders.status_update"
                              fallback={
                                <span
                                  className={`text-xs font-bold px-3 py-1.5 rounded-xl border capitalize inline-block ${
                                    status === "delivered"
                                      ? "bg-emerald-50 text-emerald-700 border-emerald-300"
                                      : status === "shipped"
                                      ? "bg-indigo-50 text-indigo-700 border-indigo-300"
                                      : status === "dispatched"
                                      ? "bg-blue-50 text-blue-700 border-blue-300"
                                      : status === "packed"
                                      ? "bg-purple-50 text-purple-700 border-purple-300"
                                      : status === "cancelled"
                                      ? "bg-rose-50 text-rose-700 border-rose-300"
                                      : "bg-amber-50 text-amber-700 border-amber-300"
                                  }`}
                                >
                                  {status}
                                </span>
                              }
                            >
                              <select
                                value={status}
                                onChange={(e) => handleOrderStatusChange(order.id, e.target.value)}
                                className={`text-xs font-bold px-3 py-1.5 rounded-xl border cursor-pointer focus:outline-none transition-colors ${
                                  status === "delivered"
                                    ? "bg-emerald-50 text-emerald-700 border-emerald-300"
                                    : status === "shipped"
                                    ? "bg-indigo-50 text-indigo-700 border-indigo-300"
                                    : status === "dispatched"
                                    ? "bg-blue-50 text-blue-700 border-blue-300"
                                    : status === "packed"
                                    ? "bg-purple-50 text-purple-700 border-purple-300"
                                    : status === "cancelled"
                                    ? "bg-rose-50 text-rose-700 border-rose-300"
                                    : "bg-amber-50 text-amber-700 border-amber-300"
                                }`}
                              >
                                <option value="placed">Placed</option>
                                <option value="packed">Packed</option>
                                <option value="dispatched">Dispatched</option>
                                <option value="shipped">Shipped</option>
                                <option value="delivered">Delivered</option>
                                <option value="cancelled">Cancelled</option>
                              </select>
                            </PermissionGuard>
                          </td>

                          {/* Action Buttons */}
                          <td className="py-3.5 px-4 text-right">
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                onClick={() => handleOpenWhatsApp(order)}
                                title="Send WhatsApp Notification"
                                className="p-2 rounded-xl bg-emerald-50 text-emerald-700 hover:bg-emerald-600 hover:text-white transition-all cursor-pointer border border-emerald-200"
                              >
                                <MessageCircle className="w-4 h-4" />
                              </button>

                              <button
                                onClick={() => {
                                  setSelectedOrder(order);
                                  setDetailsModalOpen(true);
                                }}
                                title="View Details"
                                className="p-2 rounded-xl bg-stone-100 text-stone-700 hover:bg-stone-900 hover:text-white transition-all cursor-pointer"
                              >
                                <Eye className="w-4 h-4" />
                              </button>
                            </div>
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

      {/* ─────────────────────────────────────────────────────────────
          2. VIEW B: RETURNS & REFUND MANAGEMENT SYSTEM
      ───────────────────────────────────────────────────────────── */}
      {activeTab === "returns_refund" && (
        <div className="space-y-5">

          {/* Top Bar Summary Metrics (4 Required KPIs) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-amber-50 border border-amber-200 rounded-3xl p-5 shadow-2xs">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-amber-700">Pending Requests</span>
                <Clock className="w-5 h-5 text-amber-600" />
              </div>
              <p className="text-3xl font-black text-amber-950 mt-2 font-mono">
                {returnsMetrics.pending_requests || returnsRefundOrders.filter((r) => r.status === "Requested").length}
              </p>
              <p className="text-xs text-amber-600 mt-1">Awaiting Super Admin Review</p>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-3xl p-5 shadow-2xs">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-blue-700">Approved Pickups</span>
                <Truck className="w-5 h-5 text-blue-600" />
              </div>
              <p className="text-3xl font-black text-blue-950 mt-2 font-mono">
                {returnsMetrics.approved_pickups || returnsRefundOrders.filter((r) => ["Approved", "Pickup Scheduled"].includes(r.status)).length}
              </p>
              <p className="text-xs text-blue-600 mt-1">Reverse logistics dispatched</p>
            </div>

            <div className="bg-purple-50 border border-purple-200 rounded-3xl p-5 shadow-2xs">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-purple-700">QC Inspection Queue</span>
                <ShieldCheck className="w-5 h-5 text-purple-600" />
              </div>
              <p className="text-3xl font-black text-purple-950 mt-2 font-mono">
                {returnsMetrics.qc_queue || returnsRefundOrders.filter((r) => r.status === "Item Received").length}
              </p>
              <p className="text-xs text-purple-600 mt-1">Parcels received at mill</p>
            </div>

            <div className="bg-emerald-50 border border-emerald-200 rounded-3xl p-5 shadow-2xs">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">Total Refund Processed</span>
                <IndianRupee className="w-5 h-5 text-emerald-600" />
              </div>
              <p className="text-3xl font-black text-emerald-950 mt-2 font-mono">
                ₹{(returnsMetrics.total_refunded || returnsRefundOrders.filter((r) => r.status === "Refund Processed").reduce((s, r) => s + (Number(r.refund_amount) || 0), 0)).toLocaleString("en-IN")}
              </p>
              <p className="text-xs text-emerald-600 mt-1">Completed financial closures</p>
            </div>
          </div>

          {/* Status Filter & Search Strip */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-4 rounded-3xl border border-stone-200 shadow-xs">
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
              {RETURN_STATUSES.map((st) => {
                const isCurrent = returnStatusFilter === st;
                return (
                  <button
                    key={st}
                    onClick={() => setReturnStatusFilter(st)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                      isCurrent
                        ? "bg-stone-900 text-white shadow-2xs"
                        : "bg-stone-50 text-stone-600 hover:bg-stone-100 border border-stone-200"
                    }`}
                  >
                    {st}
                  </button>
                );
              })}
            </div>

            <div className="relative w-full md:w-72">
              <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search return by ID, order, name..."
                value={returnSearchQuery}
                onChange={(e) => setReturnSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs font-medium text-stone-800 focus:outline-none focus:border-[#409715]"
              />
            </div>
          </div>

          {/* Returns Tabular View */}
          <div className="bg-white rounded-3xl border border-stone-200 shadow-xs overflow-hidden">
            {filteredReturns.length === 0 ? (
              <div className="p-12 text-center text-stone-400">
                <CheckCircle2 className="w-12 h-12 mx-auto mb-3 opacity-30 text-emerald-600" />
                <p className="text-base font-bold text-stone-700">No Return Claims in this Queue</p>
                <p className="text-xs text-stone-500 mt-1">All customer claims have been reviewed and closed.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-stone-50/80 text-stone-500 uppercase tracking-wider font-bold border-b border-stone-200">
                    <tr>
                      <th className="py-3.5 px-4">Return ID & Date</th>
                      <th className="py-3.5 px-4">Customer Profile</th>
                      <th className="py-3.5 px-4">Order & Claim Reason</th>
                      <th className="py-3.5 px-4">Proof Evidence</th>
                      <th className="py-3.5 px-4">Refund Amount</th>
                      <th className="py-3.5 px-4">Type</th>
                      <th className="py-3.5 px-4">Status</th>
                      <th className="py-3.5 px-4 text-right">Workflow Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100 text-stone-700">
                    {filteredReturns.map((ret) => {
                      const proofUrls = Array.isArray(ret.proof_images) ? ret.proof_images : [];
                      const returnType = ret.return_type || "Refund";
                      const date = ret.created_at
                        ? new Date(ret.created_at).toLocaleDateString("en-IN", { month: "short", day: "numeric", year: "numeric" })
                        : "Recent";

                      return (
                        <tr key={ret.id} className="hover:bg-stone-50/60 transition-colors">
                          <td className="py-3.5 px-4">
                            <span className="font-extrabold text-[#409715] font-mono">#RET-{ret.id}</span>
                            <p className="text-[11px] text-stone-400 mt-0.5">{date}</p>
                          </td>

                          <td className="py-3.5 px-4">
                            <span className="font-bold text-stone-900 block">{ret.customer_name}</span>
                            <span className="text-[11px] text-stone-500 font-medium flex items-center gap-1 mt-0.5">
                              <Phone className="w-3 h-3 text-stone-400" />
                              {ret.customer_phone}
                            </span>
                          </td>

                          <td className="py-3.5 px-4">
                            <span className="font-bold text-[#409715] font-mono">Order #{ret.order_id}</span>
                            <p className="text-xs font-bold text-stone-900 mt-0.5">{ret.reason}</p>
                            {ret.description && (
                              <p className="text-[11px] text-stone-500 line-clamp-1 italic mt-0.5">"{ret.description}"</p>
                            )}
                          </td>

                          {/* Proof images preview */}
                          <td className="py-3.5 px-4">
                            {proofUrls.length > 0 ? (
                              <div className="flex items-center gap-1.5">
                                {proofUrls.slice(0, 2).map((imgUrl, idx) => (
                                  <button
                                    key={idx}
                                    type="button"
                                    onClick={() => setProofLightboxImage(imgUrl)}
                                    className="w-10 h-10 rounded-xl overflow-hidden border border-stone-200 hover:ring-2 hover:ring-[#409715] transition-all cursor-pointer shrink-0"
                                  >
                                    <img src={imgUrl} alt="Damage Proof" className="w-full h-full object-cover" />
                                  </button>
                                ))}
                                {proofUrls.length > 2 && (
                                  <span className="text-[10px] font-bold text-stone-500">+{proofUrls.length - 2}</span>
                                )}
                              </div>
                            ) : (
                              <span className="text-[11px] text-stone-400 italic">No proof uploaded</span>
                            )}
                          </td>

                          <td className="py-3.5 px-4 font-mono font-extrabold text-stone-900 text-sm">
                            ₹{Number(ret.refund_amount || 0).toLocaleString("en-IN")}
                          </td>

                          <td className="py-3.5 px-4">
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                              returnType === "Replacement" ? "bg-purple-100 text-purple-800" : "bg-blue-100 text-blue-800"
                            }`}>
                              {returnType}
                            </span>
                          </td>

                          {/* Status Badge */}
                          <td className="py-3.5 px-4">
                            <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full whitespace-nowrap ${
                              ret.status === "Requested"
                                ? "bg-amber-100 text-amber-800 border border-amber-300"
                                : ret.status === "Approved" || ret.status === "Pickup Scheduled"
                                ? "bg-blue-100 text-blue-800 border border-blue-300"
                                : ret.status === "Item Received"
                                ? "bg-purple-100 text-purple-800 border border-purple-300"
                                : ret.status === "Inspection Passed"
                                ? "bg-emerald-100 text-emerald-800 border border-emerald-300"
                                : ret.status === "Refund Processed"
                                ? "bg-emerald-600 text-white font-black shadow-2xs"
                                : "bg-rose-100 text-rose-800 border border-rose-300"
                            }`}>
                              {ret.status}
                            </span>
                          </td>

                          {/* Actions */}
                          <td className="py-3.5 px-4 text-right">
                            <div className="flex items-center justify-end gap-1.5 flex-wrap">
                              {/* If Requested: Approve or Reject */}
                              {ret.status === "Requested" && (
                                <>
                                  <button
                                    onClick={() => handleApproveReturn(ret)}
                                    className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl transition-all shadow-2xs cursor-pointer"
                                  >
                                    Approve
                                  </button>
                                  <button
                                    onClick={() => handleRejectReturn(ret)}
                                    className="px-2.5 py-1.5 bg-rose-50 hover:bg-rose-600 hover:text-white text-rose-700 border border-rose-200 text-xs font-bold rounded-xl transition-all cursor-pointer"
                                  >
                                    Reject
                                  </button>
                                </>
                              )}

                              {/* If Pickup Scheduled: Mark Item Received */}
                              {ret.status === "Pickup Scheduled" && (
                                <button
                                  onClick={() => updateReturnRefundStatus(ret.id, "Item Received")}
                                  className="px-3 py-1.5 bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold rounded-xl transition-all cursor-pointer"
                                >
                                  Mark Received
                                </button>
                              )}

                              {/* If Item Received: Run QC Inspection */}
                              {ret.status === "Item Received" && (
                                <button
                                  onClick={() => handleOpenQCModal(ret)}
                                  className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl transition-all cursor-pointer"
                                >
                                  Warehouse QC
                                </button>
                              )}

                              {/* If Inspection Passed: Financial Refund Closure */}
                              {ret.status === "Inspection Passed" && (
                                <button
                                  onClick={() => handleOpenRefundModal(ret)}
                                  className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl transition-all cursor-pointer shadow-2xs"
                                >
                                  Process Refund
                                </button>
                              )}

                              {/* Customer WhatsApp inquiry */}
                              <button
                                onClick={() => {
                                  const cleanPhone = String(ret.customer_phone || "").replace(/\D/g, "").slice(-10);
                                  const msg = `Vanakkam ${ret.customer_name}! 🌿 Regarding your Return Request #RET-${ret.id} for Order #${ret.order_id}: Current status is *${ret.status}*. Pickup Courier: ${ret.pickup_partner || "ST Courier Express"}. Let us know if you need assistance!`;
                                  window.open(`https://wa.me/91${cleanPhone}?text=${encodeURIComponent(msg)}`, "_blank");
                                }}
                                className="p-1.5 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-600 hover:text-white transition-colors"
                                title="Chat on WhatsApp"
                              >
                                <MessageCircle className="w-4 h-4" />
                              </button>
                            </div>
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

      {/* ─────────────────────────────────────────────────────────────
          3. VIEW C: ABANDONED CART TRACKING & RECOVERY SYSTEM
      ───────────────────────────────────────────────────────────── */}
      {activeTab === "abandoned_checkouts" && (
        <div className="space-y-5">

          {/* Top Bar Summary Metrics (3 Required KPIs) */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-rose-50 border border-rose-200 rounded-3xl p-5 shadow-2xs">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-rose-700">Total Abandoned Carts</span>
                <AlertTriangle className="w-5 h-5 text-rose-600" />
              </div>
              <p className="text-3xl font-black text-rose-950 mt-2 font-mono">
                {abandonedMetrics.total_abandoned_count || abandonedCarts.filter((c) => c.status === "Abandoned").length}
              </p>
              <p className="text-xs text-rose-600 mt-1">Customers dropped off before payment</p>
            </div>

            <div className="bg-amber-50 border border-amber-200 rounded-3xl p-5 shadow-2xs">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-amber-700">Potential Lost Revenue</span>
                <IndianRupee className="w-5 h-5 text-amber-600" />
              </div>
              <p className="text-3xl font-black text-amber-950 mt-2 font-mono">
                ₹{(abandonedMetrics.potential_lost_revenue || abandonedCarts.filter((c) => c.status === "Abandoned").reduce((s, c) => s + (Number(c.total_value) || 0), 0)).toLocaleString("en-IN")}
              </p>
              <p className="text-xs text-amber-600 mt-1">High-intent harvest merchandise in carts</p>
            </div>

            <div className="bg-emerald-50 border border-emerald-200 rounded-3xl p-5 shadow-2xs">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">Recovery Conversion Rate</span>
                <TrendingUp className="w-5 h-5 text-emerald-600" />
              </div>
              <p className="text-3xl font-black text-emerald-950 mt-2 font-mono">
                {abandonedMetrics.recovery_rate || "24.5%"}
              </p>
              <p className="text-xs text-emerald-600 mt-1">Converted post WhatsApp/Email reminders</p>
            </div>
          </div>

          {/* Status Filter & Search Strip */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-4 rounded-3xl border border-stone-200 shadow-xs">
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
              {["all", "abandoned", "active", "converted"].map((st) => (
                <button
                  key={st}
                  onClick={() => setAbandonedStatusFilter(st)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold capitalize transition-all cursor-pointer ${
                    abandonedStatusFilter === st
                      ? "bg-stone-900 text-white shadow-2xs"
                      : "bg-stone-50 text-stone-600 hover:bg-stone-100 border border-stone-200"
                  }`}
                >
                  {st === "all" ? "All Carts" : st}
                </button>
              ))}
            </div>

            <div className="relative w-full md:w-80">
              <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search cart by customer, phone, email..."
                value={abandonedSearchQuery}
                onChange={(e) => setAbandonedSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs font-medium text-stone-800 focus:outline-none focus:border-[#409715]"
              />
            </div>
          </div>

          {/* Abandoned Carts Table View */}
          <div className="bg-white rounded-3xl border border-stone-200 shadow-xs overflow-hidden">
            {filteredAbandonedCarts.length === 0 ? (
              <div className="p-12 text-center text-stone-400">
                <ShoppingBag className="w-12 h-12 mx-auto mb-3 opacity-30 text-[#409715]" />
                <p className="text-base font-bold text-stone-700">No Abandoned Checkouts</p>
                <p className="text-xs text-stone-500 mt-1">All customers completed their checkout successfully!</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-stone-50/80 text-stone-500 uppercase tracking-wider font-bold border-b border-stone-200">
                    <tr>
                      <th className="py-3.5 px-4">Cart ID</th>
                      <th className="py-3.5 px-4">Customer Profile</th>
                      <th className="py-3.5 px-4">Cart Contents</th>
                      <th className="py-3.5 px-4">Cart Value</th>
                      <th className="py-3.5 px-4">Last Activity</th>
                      <th className="py-3.5 px-4">Status</th>
                      <th className="py-3.5 px-4">Admin Follow-up Notes</th>
                      <th className="py-3.5 px-4 text-right">Recovery Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100 text-stone-700">
                    {filteredAbandonedCarts.map((cart) => {
                      const customerName = cart?.guest_name || cart?.customerName || "Guest Shopper";
                      const phone = String(cart?.guest_phone || cart?.customerPhone || "N/A");
                      const email = String(cart?.guest_email || "N/A");
                      const totalVal = Number(cart?.total_value || cart?.totalAmount || 0);
                      const itemsList = Array.isArray(cart?.items) ? cart.items : [];
                      let date = "Recent";
                      try {
                        if (cart?.updated_at) {
                          const d = new Date(cart.updated_at);
                          if (!isNaN(d.getTime())) {
                            date = d.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }) + ", " + d.toLocaleDateString("en-IN", { month: "short", day: "numeric" });
                          }
                        }
                      } catch (e) {}

                      return (
                        <tr key={cart?.id || Math.random()} className="hover:bg-stone-50/60 transition-colors">
                          <td className="py-3.5 px-4 font-mono font-bold text-stone-900">
                            #{cart?.id}
                          </td>

                          <td className="py-3.5 px-4">
                            <span className="font-bold text-stone-900 block">{customerName}</span>
                            <span className="text-[11px] text-stone-500 flex items-center gap-1 mt-0.5">
                              <Phone className="w-3 h-3 text-stone-400" />
                              {phone}
                            </span>
                            {email !== "N/A" && (
                              <span className="text-[10px] text-stone-400 block">{email}</span>
                            )}
                          </td>

                          <td className="py-3.5 px-4">
                            <div className="space-y-0.5 max-w-[200px]">
                              {itemsList.map((it, idx) => (
                                <p key={idx} className="font-medium text-stone-800 truncate">
                                  • {it?.name || it?.product_name || "Product"} <span className="text-stone-400">({it?.variant_name || "Standard"}) × {it?.quantity || 1}</span>
                                </p>
                              ))}
                            </div>
                          </td>

                          <td className="py-3.5 px-4 font-mono font-extrabold text-stone-900 text-sm">
                            ₹{totalVal.toLocaleString("en-IN")}
                          </td>

                          <td className="py-3.5 px-4 text-stone-500 text-[11px]">
                            {date}
                          </td>

                          <td className="py-3.5 px-4">
                            <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full ${
                              cart.status === "Converted"
                                ? "bg-emerald-100 text-emerald-800 border border-emerald-300"
                                : cart.status === "Active"
                                ? "bg-blue-100 text-blue-800 border border-blue-300"
                                : "bg-rose-100 text-rose-800 border border-rose-300"
                            }`}>
                              {cart.status}
                            </span>
                          </td>

                          {/* Admin Notes */}
                          <td className="py-3.5 px-4">
                            <div className="flex items-center gap-1.5">
                              <p className="text-[11px] text-stone-600 line-clamp-1 italic max-w-[140px]">
                                {cart.admin_notes || "No notes"}
                              </p>
                              <button
                                onClick={() => {
                                  setNotesTargetCart(cart);
                                  setCartNotesInput(cart.admin_notes || "");
                                  setNotesModalOpen(true);
                                }}
                                className="p-1 rounded-lg hover:bg-stone-100 text-stone-400 hover:text-stone-700 cursor-pointer"
                                title="Edit Admin Note"
                              >
                                <FileText className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>

                          {/* Action Workflows */}
                          <td className="py-3.5 px-4 text-right">
                            <div className="flex items-center justify-end gap-1.5">
                              {/* WhatsApp Quick Link */}
                              <button
                                onClick={() => handleSendWhatsAppAbandoned(cart)}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition-all shadow-2xs cursor-pointer"
                                title="Send 1-Click WhatsApp Recovery Message"
                              >
                                <Send className="w-3.5 h-3.5" />
                                <span>WhatsApp</span>
                              </button>

                              {/* Email Reminder Trigger */}
                              <button
                                onClick={() => handleSendEmailAbandoned(cart)}
                                className="p-1.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 cursor-pointer"
                                title="Send Email Reminder"
                              >
                                <Mail className="w-4 h-4" />
                              </button>
                            </div>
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

      {/* ─────────────────────────────────────────────────────────────
          MODAL 1: WHATSAPP NOTIFICATION DISPATCHER
      ───────────────────────────────────────────────────────────── */}
      {waModalOpen && waTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-stone-200 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-stone-100">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-emerald-500 text-white flex items-center justify-center">
                  <MessageCircle className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-extrabold text-stone-900 text-base">WhatsApp Notification</h3>
                  <p className="text-xs text-stone-500">Order #{waTarget.orderId} • {waTarget.customerName}</p>
                </div>
              </div>
              <button
                onClick={() => setWaModalOpen(false)}
                className="p-1 rounded-lg text-stone-400 hover:text-stone-700 hover:bg-stone-100 cursor-pointer"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1.5">
                Recipient WhatsApp Number
              </label>
              <div className="flex items-center gap-2 px-3.5 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs font-bold text-stone-800">
                <span className="text-stone-400">+91</span>
                <span>{waTarget.phone}</span>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1.5">
                Message Preview & Customization
              </label>
              <textarea
                rows={6}
                value={waCustomMessage}
                onChange={(e) => setWaCustomMessage(e.target.value)}
                className="w-full p-3 bg-stone-50 border border-stone-200 rounded-xl text-xs font-mono text-stone-800 focus:outline-none focus:border-[#409715]"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setWaModalOpen(false)}
                className="px-4 py-2 text-xs font-bold text-stone-600 hover:bg-stone-100 rounded-xl cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleSendWhatsAppNow}
                className="flex items-center gap-2 px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-md cursor-pointer"
              >
                <Send className="w-4 h-4" />
                <span>Open in WhatsApp</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          MODAL 2: ORDER DETAILS FULL INSPECTOR
      ───────────────────────────────────────────────────────────── */}
      {detailsModalOpen && selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 shadow-2xl border border-stone-200 space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-stone-100">
              <div>
                <span className="text-xs font-extrabold text-[#409715] uppercase tracking-wider">
                  Order Details
                </span>
                <h3 className="font-extrabold text-stone-900 text-lg">
                  #{selectedOrder.id || `ORD-${selectedOrder._id}`}
                </h3>
              </div>
              <button
                onClick={() => setDetailsModalOpen(false)}
                className="p-1 rounded-lg text-stone-400 hover:text-stone-700 hover:bg-stone-100 cursor-pointer"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            {/* Customer & Shipping Details */}
            <div className="grid grid-cols-2 gap-4 bg-stone-50 p-4 rounded-2xl border border-stone-200/70 text-xs">
              <div>
                <p className="font-bold text-stone-500 uppercase tracking-wider text-[10px]">Customer</p>
                <p className="font-bold text-stone-900 mt-1">{selectedOrder.customer_name || "Guest"}</p>
                <p className="text-stone-600">{selectedOrder.customer_phone}</p>
              </div>
              <div>
                <p className="font-bold text-stone-500 uppercase tracking-wider text-[10px]">District & Address</p>
                <p className="text-stone-800 mt-1 leading-relaxed">
                  <span className="font-bold text-[#409715] block">{selectedOrder.district || "Tirunelveli"}</span>
                  {selectedOrder.customer_address}
                </p>
              </div>
            </div>

            {/* Items Ordered */}
            <div>
              <p className="font-bold text-stone-800 text-xs mb-2">Items in this Order</p>
              <div className="space-y-2 border border-stone-200 rounded-2xl p-3 bg-stone-50/50">
                {(selectedOrder.items || []).map((item, idx) => (
                  <div key={idx} className="flex items-center justify-between text-xs py-1.5 border-b border-stone-100 last:border-none">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-lg bg-stone-200 flex items-center justify-center font-bold text-stone-600 text-xs">
                        {item.product_name?.charAt(0) || item.name?.charAt(0) || "P"}
                      </div>
                      <div>
                        <p className="font-bold text-stone-900">{item.product_name || item.name}</p>
                        <p className="text-[11px] text-stone-400">Qty: {item.quantity} • {item.variant_name || "Standard"}</p>
                      </div>
                    </div>
                    <span className="font-extrabold text-stone-900 font-mono">
                      ₹{((item.unit_price || item.price || 0) * (item.quantity || 1)).toLocaleString("en-IN")}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Total and Payment */}
            <div className="flex items-center justify-between p-4 bg-[#ECF9E5] rounded-2xl border border-[#D8F2CA] text-xs">
              <div>
                <p className="text-[10px] uppercase font-bold text-emerald-800">Payment & Logistics</p>
                <p className="font-bold text-emerald-950 mt-0.5">{selectedOrder.payment_method}</p>
                <p className="text-[11px] text-emerald-700 mt-0.5">Carrier: {selectedOrder.delivery_partner || "ST Courier Express"}</p>
              </div>
              <div className="text-right">
                <p className="text-[10px] uppercase font-bold text-emerald-800">Total Payable</p>
                <p className="text-lg font-black text-[#409715] font-mono">
                  ₹{(selectedOrder.total_amount || 0).toLocaleString("en-IN")}
                </p>
              </div>
            </div>

            {/* Shiprocket Automated Forward Logistics */}
            <div className="p-4 rounded-2xl border border-indigo-200 bg-indigo-50/50 space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Truck className="w-4 h-4 text-indigo-700" />
                  <span className="font-bold text-indigo-950">Shiprocket Logistics Dispatch</span>
                </div>
                {selectedOrder.awb_code ? (
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-mono font-bold text-[10px]">
                    AWB: {selectedOrder.awb_code}
                  </span>
                ) : (
                  <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 font-bold text-[10px]">
                    Ready to Dispatch
                  </span>
                )}
              </div>
              <p className="text-stone-600 text-[11px]">
                {selectedOrder.shiprocket_order_id
                  ? `Synced Order #${selectedOrder.shiprocket_order_id} • Assigned Partner: ${selectedOrder.delivery_partner || "Shiprocket Express"}`
                  : "Sync this order to Shiprocket for automatic AWB label generation and pan-India courier dispatch."}
              </p>
              {shiprocketNotice && (
                <p className="text-[11px] font-bold text-indigo-900 bg-white p-2.5 rounded-xl border border-indigo-200">
                  {shiprocketNotice}
                </p>
              )}
              {!selectedOrder.awb_code && (
                <button
                  type="button"
                  disabled={syncingShiprocket}
                  onClick={() => handleSyncShiprocket(selectedOrder)}
                  className="w-full py-2.5 bg-indigo-700 hover:bg-indigo-800 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 transition-all shadow-xs"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${syncingShiprocket ? "animate-spin" : ""}`} />
                  <span>{syncingShiprocket ? "Connecting to Shiprocket..." : "Sync / Dispatch via Shiprocket"}</span>
                </button>
              )}
            </div>

            <div className="flex justify-end pt-2">
              <button
                onClick={() => setDetailsModalOpen(false)}
                className="px-5 py-2 bg-stone-900 hover:bg-stone-800 text-white text-xs font-bold rounded-xl cursor-pointer"
              >
                Close Details
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          MODAL 3: APPROVE / REJECT RETURN MODAL (WITH MANDATORY REJECTION REASON)
      ───────────────────────────────────────────────────────────── */}
      {approveRejectModal.open && approveRejectModal.returnItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-stone-200 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-stone-100">
              <div className="flex items-center gap-2">
                <div className={`w-8 h-8 rounded-xl flex items-center justify-center text-white ${
                  approveRejectModal.action === "approve" ? "bg-emerald-600" : "bg-rose-600"
                }`}>
                  {approveRejectModal.action === "approve" ? <Truck className="w-5 h-5" /> : <XCircle className="w-5 h-5" />}
                </div>
                <div>
                  <h3 className="font-extrabold text-stone-900 text-base">
                    {approveRejectModal.action === "approve" ? "Approve Return & Schedule Pickup" : "Reject Return Claim"}
                  </h3>
                  <p className="text-xs text-stone-500">Return #RET-{approveRejectModal.returnItem.id}</p>
                </div>
              </div>
              <button
                onClick={() => setApproveRejectModal({ open: false, returnItem: null, action: "approve" })}
                className="p-1 rounded-lg text-stone-400 hover:text-stone-700 hover:bg-stone-100 cursor-pointer"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            {approveRejectModal.action === "approve" ? (
              <div className="space-y-3">
                <p className="text-xs text-stone-600">
                  Authorizing this return will trigger automated reverse logistics pickup from the customer's delivery address.
                </p>

                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1.5">Assign Reverse Logistics Partner</label>
                  <select
                    value={assignedPickupCourier}
                    onChange={(e) => setAssignedPickupCourier(e.target.value)}
                    className="w-full p-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs font-bold text-stone-800 focus:outline-none focus:border-[#409715]"
                  >
                    {DELIVERY_PARTNERS.map((p) => (
                      <option key={p} value={p}>{p}</option>
                    ))}
                  </select>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <p className="text-xs text-rose-700 font-medium">
                  Mandatory Requirement: Provide a clear reason explaining why this return claim cannot be accepted.
                </p>
                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1.5">Rejection Reason *</label>
                  <textarea
                    rows={4}
                    required
                    placeholder="e.g. Photo proof indicates original tamper seal remains unbroken, or product raised outside 14-day policy window."
                    value={rejectionReasonText}
                    onChange={(e) => setRejectionReasonText(e.target.value)}
                    className="w-full p-3 bg-stone-50 border border-stone-200 rounded-xl text-xs font-medium text-stone-800 focus:outline-none focus:border-rose-600"
                  />
                </div>
              </div>
            )}

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-stone-100">
              <button
                onClick={() => setApproveRejectModal({ open: false, returnItem: null, action: "approve" })}
                className="px-4 py-2 text-xs font-bold text-stone-600 hover:bg-stone-100 rounded-xl cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmApproveReject}
                className={`px-5 py-2 text-white text-xs font-bold rounded-xl shadow-md cursor-pointer ${
                  approveRejectModal.action === "approve" ? "bg-emerald-600 hover:bg-emerald-700" : "bg-rose-600 hover:bg-rose-700"
                }`}
              >
                {approveRejectModal.action === "approve" ? "Confirm & Schedule Pickup" : "Confirm Rejection"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          MODAL 4: WAREHOUSE QC INSPECTION MODAL (PASS / FAIL)
      ───────────────────────────────────────────────────────────── */}
      {qcModalOpen && qcTargetReturn && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-stone-200 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-stone-100">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-purple-600 text-white flex items-center justify-center">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-extrabold text-stone-900 text-base">Warehouse QC Inspection</h3>
                  <p className="text-xs text-stone-500">Return #RET-{qcTargetReturn.id} • Order #{qcTargetReturn.order_id}</p>
                </div>
              </div>
              <button
                onClick={() => setQcModalOpen(false)}
                className="p-1 rounded-lg text-stone-400 hover:text-stone-700 hover:bg-stone-100 cursor-pointer"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            <div className="bg-stone-50 p-3.5 rounded-2xl border border-stone-200 text-xs space-y-1">
              <p className="font-bold text-stone-900">Customer Claim: {qcTargetReturn.reason}</p>
              <p className="text-stone-600 italic">"{qcTargetReturn.description || "N/A"}"</p>
            </div>

            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1.5">Quality Inspector Notes</label>
              <textarea
                rows={3}
                placeholder="Log package seal status, physical bottle condition, weight check..."
                value={qcNotesInput}
                onChange={(e) => setQcNotesInput(e.target.value)}
                className="w-full p-3 bg-stone-50 border border-stone-200 rounded-xl text-xs font-medium text-stone-800 focus:outline-none focus:border-[#409715]"
              />
            </div>

            <div className="pt-2 border-t border-stone-100 flex items-center justify-between gap-3">
              <button
                onClick={() => handleExecuteQC(false)}
                className="flex-1 py-2.5 bg-rose-50 hover:bg-rose-600 hover:text-white text-rose-700 border border-rose-200 text-xs font-bold rounded-xl transition-all cursor-pointer"
              >
                QC Fail (Return to Customer)
              </button>
              <button
                onClick={() => handleExecuteQC(true)}
                className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl transition-all cursor-pointer shadow-md"
              >
                QC Pass & Restock Stock
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          MODAL 5: REFUND PROCESSING / FINANCIAL CLOSURE MODAL
      ───────────────────────────────────────────────────────────── */}
      {refundModalOpen && refundTargetReturn && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-stone-200 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-stone-100">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-emerald-600 text-white flex items-center justify-center">
                  <IndianRupee className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-extrabold text-stone-900 text-base">Authorize Refund Disbursement</h3>
                  <p className="text-xs text-stone-500">Return #RET-{refundTargetReturn.id} • Amount: ₹{refundTargetReturn.refund_amount}</p>
                </div>
              </div>
              <button
                onClick={() => setRefundModalOpen(false)}
                className="p-1 rounded-lg text-stone-400 hover:text-stone-700 hover:bg-stone-100 cursor-pointer"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1.5">Select Settlement Method</label>
              <select
                value={refundMethodSelected}
                onChange={(e) => setRefundMethodSelected(e.target.value)}
                className="w-full p-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs font-bold text-stone-800 focus:outline-none focus:border-[#409715]"
              >
                <option value="Store Credit">Store Credit / Platform Wallet</option>
                <option value="Payment Gateway">Automated Payment Gateway (Razorpay Instant)</option>
                <option value="Bank Transfer">Manual Bank Transfer (NEFT/IMPS)</option>
              </select>
            </div>

            {/* If Bank Transfer, show customer bank details */}
            {refundMethodSelected === "Bank Transfer" && refundTargetReturn.bank_details && (
              <div className="p-3.5 bg-amber-50/70 border border-amber-200 rounded-2xl text-xs space-y-1">
                <p className="font-bold text-amber-900">Customer Registered Bank Details:</p>
                <p className="text-stone-700">Account: <strong>{refundTargetReturn.bank_details.account_number}</strong></p>
                <p className="text-stone-700">IFSC: <strong>{refundTargetReturn.bank_details.ifsc_code}</strong></p>
                <p className="text-stone-700">Holder: {refundTargetReturn.bank_details.account_name}</p>
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1.5">Transaction Reference ID / UTR</label>
              <input
                type="text"
                value={refundRefInput}
                onChange={(e) => setRefundRefInput(e.target.value)}
                placeholder="e.g. UTR-998810234 or rzp_ref_123"
                className="w-full p-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs font-mono font-bold text-stone-800 focus:outline-none focus:border-[#409715]"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-stone-100">
              <button
                onClick={() => setRefundModalOpen(false)}
                className="px-4 py-2 text-xs font-bold text-stone-600 hover:bg-stone-100 rounded-xl cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleExecuteRefund}
                className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-md cursor-pointer"
              >
                Confirm Financial Settlement
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          MODAL 6: PROOF IMAGE INSPECTION LIGHTBOX
      ───────────────────────────────────────────────────────────── */}
      {proofLightboxImage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="relative max-w-2xl w-full bg-stone-900 rounded-3xl p-4 shadow-2xl border border-stone-700 space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-stone-800">
              <span className="text-xs font-bold text-stone-300">Damage Proof Evidence Lightbox</span>
              <button
                onClick={() => setProofLightboxImage(null)}
                className="p-1 rounded-lg text-stone-400 hover:text-white cursor-pointer"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>
            <div className="w-full max-h-[70vh] flex items-center justify-center overflow-hidden rounded-2xl bg-black">
              <img src={proofLightboxImage} alt="Uploaded Proof Evidence" className="max-h-[65vh] w-auto object-contain" />
            </div>
            <div className="text-right">
              <button
                onClick={() => setProofLightboxImage(null)}
                className="px-4 py-1.5 bg-stone-800 hover:bg-stone-700 text-white text-xs font-bold rounded-xl cursor-pointer"
              >
                Close Inspector
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          MODAL 7: ADMIN NOTES ON ABANDONED CART
      ───────────────────────────────────────────────────────────── */}
      {notesModalOpen && notesTargetCart && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-stone-200 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-stone-100">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-stone-900 text-white flex items-center justify-center">
                  <FileText className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-extrabold text-stone-900 text-base">Internal Follow-Up Notes</h3>
                  <p className="text-xs text-stone-500">Cart #{notesTargetCart.id} • {notesTargetCart.guest_name || "Customer"}</p>
                </div>
              </div>
              <button
                onClick={() => setNotesModalOpen(false)}
                className="p-1 rounded-lg text-stone-400 hover:text-stone-700 hover:bg-stone-100 cursor-pointer"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1.5">Admin Comments & Tele-calling Notes</label>
              <textarea
                rows={4}
                value={cartNotesInput}
                onChange={(e) => setCartNotesInput(e.target.value)}
                placeholder="e.g. Spoke with customer. They asked for 5L wood-pressed groundnut oil combo discount; promised to complete order by evening."
                className="w-full p-3 bg-stone-50 border border-stone-200 rounded-xl text-xs font-medium text-stone-800 focus:outline-none focus:border-[#409715]"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-stone-100">
              <button
                onClick={() => setNotesModalOpen(false)}
                className="px-4 py-2 text-xs font-bold text-stone-600 hover:bg-stone-100 rounded-xl cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveCartNotes}
                className="px-5 py-2 bg-stone-900 hover:bg-stone-800 text-white text-xs font-bold rounded-xl shadow-md cursor-pointer"
              >
                Save Notes
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
