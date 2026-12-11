import { createContext, useContext, useState, useEffect, useCallback } from "react";
import { API_BASE_URL } from "../config/api";

const SeafoodContext = createContext(null);

export const useSeafood = () => useContext(SeafoodContext);

const STORAGE_CART_KEY = "valam_seafood_cart";
const STORAGE_CUSTOMER_KEY = "valam_seafood_customer";
const STORAGE_ADMIN_USER_KEY = "seafood_admin_user";
const STORAGE_ADMIN_TOKEN_KEY = "seafood_admin_token";

function getAdminHeaders() {
  const token = localStorage.getItem(STORAGE_ADMIN_TOKEN_KEY) || "";
  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

export function SeafoodProvider({ children }) {
  const [loadingInitial, setLoadingInitial] = useState(true);

  // Strictly dynamic CMS & DB states (no hardcoded store content)
  const [cmsData, setCmsData] = useState({});
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [deliverySettings, setDeliverySettings] = useState({});
  const [storeSettings, setStoreSettings] = useState({});

  // Storefront Cart & Customer State
  const [cart, setCart] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_CART_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [cartOpen, setCartOpen] = useState(false);

  const [customer, setCustomer] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_CUSTOMER_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  // Admin State
  const [currentAdmin, setCurrentAdmin] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_ADMIN_USER_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [adminOrders, setAdminOrders] = useState([]);
  const [adminAbandonedCarts, setAdminAbandonedCarts] = useState([]);
  const [adminCustomers, setAdminCustomers] = useState([]);
  const [adminFinanceLogs, setAdminFinanceLogs] = useState([]);
  const [adminRbac, setAdminRbac] = useState({ roles: [], permissions: [], rolePermissions: {} });
  const [adminStaff, setAdminStaff] = useState([]);
  const [adminCoupons, setAdminCoupons] = useState([]);
  const [adminLeads, setAdminLeads] = useState([]);
  const [adminPincodes, setAdminPincodes] = useState({ serviceable: [], tn: [], overrides: [] });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_CART_KEY, JSON.stringify(cart));
    } catch {}
  }, [cart]);

  // Public Fetchers
  const fetchPublicStorefront = useCallback(async () => {
    try {
      const [cmsRes, catRes, prodRes, delivRes, storeRes] = await Promise.allSettled([
        fetch(`${API_BASE_URL}/api/seafood/cms/all`).then((r) => r.json()),
        fetch(`${API_BASE_URL}/api/seafood/categories`).then((r) => r.json()),
        fetch(`${API_BASE_URL}/api/seafood/products`).then((r) => r.json()),
        fetch(`${API_BASE_URL}/api/seafood/delivery-settings`).then((r) => r.json()),
        fetch(`${API_BASE_URL}/api/seafood/store-settings`).then((r) => r.json()),
      ]);

      if (cmsRes.status === "fulfilled" && cmsRes.value && typeof cmsRes.value === "object") {
        setCmsData(cmsRes.value);
      }
      if (catRes.status === "fulfilled" && Array.isArray(catRes.value)) {
        setCategories(catRes.value);
      }
      if (prodRes.status === "fulfilled" && Array.isArray(prodRes.value)) {
        setProducts(prodRes.value);
      }
      if (delivRes.status === "fulfilled" && delivRes.value && typeof delivRes.value === "object") {
        setDeliverySettings(delivRes.value);
      }
      if (storeRes.status === "fulfilled" && storeRes.value && typeof storeRes.value === "object") {
        setStoreSettings(storeRes.value);
      }
    } finally {
      setLoadingInitial(false);
    }
  }, []);

  useEffect(() => {
    fetchPublicStorefront();
  }, [fetchPublicStorefront]);

  // Cart Operations
  const addToCart = useCallback((product, { weightOption, cuttingOption, quantity = 1, openDrawer = true } = {}) => {
    const selectedWeight =
      weightOption?.weight ||
      weightOption?.label ||
      product.before_cleaning_weight ||
      "Standard";
    const unitPrice = Number(weightOption?.price ?? product.price ?? 0);
    const selectedCut =
      cuttingOption ||
      (Array.isArray(product.cutting_cleaning_options) && product.cutting_cleaning_options[0]) ||
      "Whole Cleaned";
    const qty = Math.max(1, Number(quantity || product.default_quantity || 1));
    const key = `${product.id}__${selectedWeight}__${selectedCut}`;

    setCart((prev) => {
      const existing = prev.find((i) => i.key === key);
      if (existing) {
        return prev.map((i) => (i.key === key ? { ...i, quantity: i.quantity + qty } : i));
      }
      return [
        ...prev,
        {
          key,
          product_id: product.id,
          product_name: product.name,
          photo_url: product.photo_url,
          selected_weight: selectedWeight,
          selected_cut: selectedCut,
          approx_pieces_before:
            weightOption?.approx_pieces || product.approx_pieces_before_cleaning || product.approx_pieces || "",
          approx_pieces_after: product.approx_pieces_after_cleaning || "",
          before_cleaning_weight: weightOption?.before_cleaning || product.before_cleaning_weight || "",
          after_cleaning_weight: weightOption?.after_cleaning || product.after_cleaning_weight || "",
          unit_price: unitPrice,
          quantity: qty,
          cod_enabled: product.cod_enabled !== 0 && product.cod_enabled !== false,
          mothers_special: Boolean(product.mothers_special),
        },
      ];
    });
    if (openDrawer) setCartOpen(true);
  }, []);

  const updateCartQty = useCallback((key, nextQty) => {
    if (nextQty <= 0) {
      setCart((prev) => prev.filter((i) => i.key !== key));
    } else {
      setCart((prev) => prev.map((i) => (i.key === key ? { ...i, quantity: nextQty } : i)));
    }
  }, []);

  const removeFromCart = useCallback((key) => {
    setCart((prev) => prev.filter((i) => i.key !== key));
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const cartCount = cart.reduce((sum, i) => sum + Number(i.quantity || 1), 0);
  const cartSubtotal = cart.reduce((sum, i) => sum + Number(i.unit_price || 0) * Number(i.quantity || 1), 0);

  // Customer Auth & Order Placement
  const sendCustomerOtp = async (phone) => {
    const res = await fetch(`${API_BASE_URL}/api/seafood/auth/send-otp`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phone }),
    });
    return res.json();
  };

  const verifyCustomerOtp = async (phone, otp, name = "") => {
    const res = await fetch(`${API_BASE_URL}/api/seafood/auth/verify-otp`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phone, otp, name }),
    });
    const data = await res.json();
    if (res.ok && data.success && data.customer) {
      setCustomer(data.customer);
      try {
        localStorage.setItem(STORAGE_CUSTOMER_KEY, JSON.stringify(data.customer));
      } catch {}
    }
    return data;
  };

  const logoutCustomer = () => {
    setCustomer(null);
    localStorage.removeItem(STORAGE_CUSTOMER_KEY);
  };

  const checkPincode = async (pincode) => {
    const res = await fetch(`${API_BASE_URL}/api/seafood/pincodes/check/${encodeURIComponent(pincode)}`);
    return res.json();
  };

  const applyCoupon = async (code, subtotal) => {
    const res = await fetch(`${API_BASE_URL}/api/seafood/coupons/apply`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code, subtotal }),
    });
    return res.json();
  };

  const captureAbandonedCheckout = async (customerPhone, customerName) => {
    if (!customerPhone || cart.length === 0) return;
    try {
      await fetch(`${API_BASE_URL}/api/seafood/abandoned-carts`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer_phone: customerPhone,
          customer_name: customerName,
          items: cart,
          subtotal: cartSubtotal,
        }),
      });
    } catch {}
  };

  const placeOrder = async (payload) => {
    const res = await fetch(`${API_BASE_URL}/api/seafood/orders`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...payload,
        items: cart,
      }),
    });
    const data = await res.json();
    if (!res.ok || !data.success) {
      throw new Error(data.message || data.error || "Order failed");
    }
    clearCart();
    return data;
  };

  // Admin Auth & RBAC Helpers
  const hasPermission = useCallback(
    (permKey) => {
      if (!currentAdmin) return false;
      if (String(currentAdmin.role || "").toUpperCase() === "SUPER_ADMIN") return true;
      const perms = Array.isArray(currentAdmin.permissions) ? currentAdmin.permissions : [];
      return perms.includes(permKey);
    },
    [currentAdmin]
  );

  const hasAnyPermission = useCallback(
    (permKeys = []) => {
      if (!currentAdmin) return false;
      if (String(currentAdmin.role || "").toUpperCase() === "SUPER_ADMIN") return true;
      if (!Array.isArray(permKeys) || permKeys.length === 0) return true;
      const perms = Array.isArray(currentAdmin.permissions) ? currentAdmin.permissions : [];
      return permKeys.some((k) => perms.includes(k));
    },
    [currentAdmin]
  );

  const loginAdmin = async (username, password) => {
    const res = await fetch(`${API_BASE_URL}/api/admin/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.success) {
      return { success: false, message: data.message || "Invalid credentials." };
    }
    const portal = data.portal || data.user?.portal || "organics";
    if (portal === "organics") {
      return { success: true, portal: "organics", user: data.user, token: data.token };
    }
    localStorage.setItem(STORAGE_ADMIN_TOKEN_KEY, data.token);
    localStorage.setItem(STORAGE_ADMIN_USER_KEY, JSON.stringify({ ...data.user, portal: "seafood" }));
    localStorage.setItem("valam_active_admin_portal", "seafood");
    setCurrentAdmin({ ...data.user, portal: "seafood" });
    return { success: true, portal: "seafood", user: { ...data.user, portal: "seafood" } };
  };

  const logoutAdmin = () => {
    localStorage.removeItem(STORAGE_ADMIN_TOKEN_KEY);
    localStorage.removeItem(STORAGE_ADMIN_USER_KEY);
    if (localStorage.getItem("valam_active_admin_portal") === "seafood") {
      localStorage.removeItem("valam_active_admin_portal");
    }
    setCurrentAdmin(null);
  };

  const adminRequest = useCallback(async (endpoint, options = {}) => {
    const res = await fetch(`${API_BASE_URL}/api/seafood/admin${endpoint}`, {
      ...options,
      headers: {
        ...getAdminHeaders(),
        ...(options.headers || {}),
      },
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.message || data.error || `Request failed (${res.status})`);
    }
    return data;
  }, []);

  const fetchAdminAll = useCallback(async () => {
    if (!localStorage.getItem(STORAGE_ADMIN_TOKEN_KEY)) return;
    const [
      cats,
      prods,
      ords,
      abandoned,
      custs,
      deliv,
      store,
      ledger,
      rbac,
      staff,
      coups,
      leads,
      pins,
      cms,
    ] = await Promise.allSettled([
      adminRequest("/categories"),
      adminRequest("/products"),
      adminRequest("/orders"),
      adminRequest("/abandoned-carts"),
      adminRequest("/customers"),
      adminRequest("/delivery-settings"),
      adminRequest("/store-settings"),
      adminRequest("/finance/logs"),
      adminRequest("/rbac/permissions"),
      adminRequest("/staff"),
      adminRequest("/coupons"),
      adminRequest("/discount-leads"),
      adminRequest("/pincodes"),
      fetch(`${API_BASE_URL}/api/seafood/cms/all`).then((r) => r.json()),
    ]);

    if (cats.status === "fulfilled" && Array.isArray(cats.value)) setCategories(cats.value);
    if (prods.status === "fulfilled" && Array.isArray(prods.value)) setProducts(prods.value);
    if (ords.status === "fulfilled" && Array.isArray(ords.value)) setAdminOrders(ords.value);
    if (abandoned.status === "fulfilled" && Array.isArray(abandoned.value)) setAdminAbandonedCarts(abandoned.value);
    if (custs.status === "fulfilled" && Array.isArray(custs.value)) setAdminCustomers(custs.value);
    if (deliv.status === "fulfilled") setDeliverySettings(deliv.value);
    if (store.status === "fulfilled") setStoreSettings(store.value);
    if (ledger.status === "fulfilled" && Array.isArray(ledger.value)) setAdminFinanceLogs(ledger.value);
    if (rbac.status === "fulfilled") setAdminRbac(rbac.value);
    if (staff.status === "fulfilled" && Array.isArray(staff.value)) setAdminStaff(staff.value);
    if (coups.status === "fulfilled" && Array.isArray(coups.value)) setAdminCoupons(coups.value);
    if (leads.status === "fulfilled" && Array.isArray(leads.value)) setAdminLeads(leads.value);
    if (pins.status === "fulfilled") setAdminPincodes(pins.value);
    if (cms.status === "fulfilled" && cms.value && typeof cms.value === "object") setCmsData(cms.value);
  }, [adminRequest]);

  // Admin Mutators
  const uploadAdminMedia = async (dataUrl, prefix = "seafood") => {
    const res = await adminRequest("/upload", {
      method: "POST",
      body: JSON.stringify({ dataUrl, prefix }),
    });
    return res.url;
  };

  const saveCmsSection = async (sectionKey, sectionData) => {
    const res = await adminRequest(`/cms/${encodeURIComponent(sectionKey)}`, {
      method: "PUT",
      body: JSON.stringify(sectionData),
    });
    setCmsData((prev) => ({ ...prev, [sectionKey]: res.data || sectionData }));
    return res;
  };

  const value = {
    loadingInitial,
    cmsData,
    categories,
    products,
    deliverySettings,
    storeSettings,
    fetchPublicStorefront,

    cart,
    cartCount,
    cartSubtotal,
    cartOpen,
    setCartOpen,
    addToCart,
    updateCartQty,
    removeFromCart,
    clearCart,

    customer,
    sendCustomerOtp,
    verifyCustomerOtp,
    logoutCustomer,
    checkPincode,
    applyCoupon,
    captureAbandonedCheckout,
    placeOrder,

    currentAdmin,
    loginAdmin,
    logoutAdmin,
    hasPermission,
    hasAnyPermission,
    adminRequest,
    fetchAdminAll,
    uploadAdminMedia,
    saveCmsSection,

    adminOrders,
    adminAbandonedCarts,
    adminCustomers,
    adminFinanceLogs,
    adminRbac,
    adminStaff,
    adminCoupons,
    adminLeads,
    adminPincodes,
  };

  return <SeafoodContext.Provider value={value}>{children}</SeafoodContext.Provider>;
}
