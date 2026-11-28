import { uploadMediaAsset, OPTIMIZER_PRESETS } from "../../utils/mediaOptimizer";
import { resolveImageUrl } from "../../utils/resolveImage";
import React, { useState, useEffect, useMemo } from "react";
import {
  Boxes,
  PackagePlus,
  LogOut,
  Plus,
  Trash2,
  Edit3,
  Check,
  Store,
  CheckCircle2,
  Video,
  Image as ImageIcon,
  Send,
  ExternalLink,
  X,
  Menu,
} from "lucide-react";
import { useStore } from "../../context/storecontext";

const API_BASE_URL =
  typeof window !== "undefined" && window.location.hostname === "localhost"
    ? "http://localhost:5000"
    : "https://pure-organics1.onrender.com";

const PRODUCT_CATEGORIES = [
  "Cold-Pressed Oils",
  "Millets & Grains",
  "Groceries",
  "Natural Sweeteners",
  "Forest Raw Honey",
  "Farm Preserves",
];

export default function StoreManagerDashboard({ onLogout, currentUser }) {
  const storeContext = useStore() || {};
  const {
    products = [],
    currentAdmin = {
      role: "STORE_MANAGER",
      username: "manager",
      name: "Farm Manager",
    },
    addProduct,
    updateProduct,
    toggleStockStatus,
    logoutAdmin,
  } = storeContext;

  const activeAdmin = currentUser || currentAdmin || { role: "STORE_MANAGER", username: "manager", name: "Farm Manager" };
  const [activeTab, setActiveTab] = useState("stocks");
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

  // -------------------------------------------------------------
  // PRODUCTS & INVENTORY DATA
  // -------------------------------------------------------------
  const [catalogItems, setCatalogItems] = useState(products || []);
  const [stockList, setStockList] = useState([]);
  const [stagedStockStatus, setStagedStockStatus] = useState({});
  const [pendingQtyChanges, setPendingQtyChanges] = useState({});
  const [stockTierFilter, setStockTierFilter] = useState("ALL"); // 'ALL' | 'LOW' | 'MEDIUM' | 'FULL'

  const [editingCatalogProduct, setEditingCatalogProduct] = useState(null);
  const [isAddingNewProduct, setIsAddingNewProduct] = useState(false);
  const [storeManagerNotice, setStoreManagerNotice] = useState("");

  // Media Dropzone Attachment States
  const [mediaTab, setMediaTab] = useState("photo");
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");

  const [newProductForm, setNewProductForm] = useState({
    name: "",
    category: "Cold-Pressed Oils",
    price: "",
    unit: "1 Litre Glass Bottle",
    stock_qty: 30,
    max_stock: 60,
    inStock: true,
    image: "",
    description: "",
  });

  useEffect(() => {
    if (products && Array.isArray(products) && products.length > 0) {
      setCatalogItems(products);
      setStockList(
        products.map((p, idx) => ({
          id: p.id,
          name: p.name || p.title,
          category: p.category || "Cold-Pressed Oils",
          currentStock:
            p.stock_qty !== undefined
              ? Number(p.stock_qty)
              : 16 + ((idx * 6) % 30),
          maxStock: p.max_stock ? Number(p.max_stock) : 60,
          price: p.price,
          unit: p.unit || "1 Litre Glass Bottle",
          inStock: p.inStock !== false && p.in_stock !== false,
        })),
      );
    }
  }, [products]);

  // 3-Tier Dynamic Stock Calculations
  const stockTierCounts = useMemo(() => {
    let low = 0;
    let medium = 0;
    let full = 0;

    stockList.forEach((stk) => {
      const pendingDelta = pendingQtyChanges[stk.id] || 0;
      const effectiveStock = stk.currentStock + pendingDelta;
      const pct = Math.round((effectiveStock / stk.maxStock) * 100);

      if (pct <= 25) low += 1;
      else if (pct <= 65) medium += 1;
      else full += 1;
    });

    return { low, medium, full };
  }, [stockList, pendingQtyChanges]);

  const filteredStockList = useMemo(() => {
    if (stockTierFilter === "ALL") return stockList;
    return stockList.filter((stk) => {
      const pendingDelta = pendingQtyChanges[stk.id] || 0;
      const effectiveStock = stk.currentStock + pendingDelta;
      const pct = Math.round((effectiveStock / stk.maxStock) * 100);
      if (stockTierFilter === "LOW") return pct <= 25;
      if (stockTierFilter === "MEDIUM") return pct > 25 && pct <= 65;
      if (stockTierFilter === "FULL") return pct > 65;
      return true;
    });
  }, [stockList, stockTierFilter, pendingQtyChanges]);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 10 * 1024 * 1024) {
      showToast("File size too large. Maximum allowed size is 10MB");
      return;
    }

    setSelectedFile(file);
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64Data = reader.result;
      setPreviewUrl(base64Data);
      setNewProductForm((prev) => ({ ...prev, image: base64Data }));
      showToast(`✓ ${file.name} selected & attached`);
    };
    reader.readAsDataURL(file);
  };

  const removeSelectedFile = () => {
    setSelectedFile(null);
    setPreviewUrl("");
    setNewProductForm((prev) => ({ ...prev, image: "" }));
    showToast("Media removed");
  };

  const handleDoubleClickStock = (id, currentInStock) => {
    const toggled =
      stagedStockStatus[id] !== undefined
        ? !stagedStockStatus[id]
        : !currentInStock;
    setStagedStockStatus((prev) => ({ ...prev, [id]: toggled }));
    showToast("Status change staged. Click 'OK' to confirm.");
  };

  const handleConfirmStockStatus = (id) => {
    const nextVal = stagedStockStatus[id];
    if (nextVal === undefined) return;

    setCatalogItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, inStock: nextVal } : item,
      ),
    );
    if (typeof toggleStockStatus === "function") toggleStockStatus(id);

    setStagedStockStatus((prev) => {
      const copy = { ...prev };
      delete copy[id];
      return copy;
    });
    showToast(
      `Stock status saved as: ${nextVal ? "In Stock" : "Out of Stock"}`,
    );
  };

  const handleStageQtyChange = (id, delta) => {
    setPendingQtyChanges((prev) => ({
      ...prev,
      [id]: (prev[id] || 0) + delta,
    }));
  };

  const handleConfirmQtyChange = async (id) => {
    const added = pendingQtyChanges[id];
    if (!added) return;

    setStockList((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, currentStock: item.currentStock + added }
          : item,
      ),
    );

    try {
      await fetch(`${API_BASE_URL}/api/products/${id}/quantity`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ added_qty: added }),
      });
    } catch (e) {}

    setPendingQtyChanges((prev) => {
      const copy = { ...prev };
      delete copy[id];
      return copy;
    });
    showToast(`Inventory updated: +${added} units added`);
  };

  const handleCreateNewProduct = async (e) => {
    e.preventDefault();
    if (!newProductForm.name.trim() || !newProductForm.price) return;

    const itemToSave = {
      ...newProductForm,
      id: Date.now(),
      price: Number(newProductForm.price),
      stock_qty: Number(newProductForm.stock_qty || 30),
      max_stock: Number(newProductForm.max_stock || 60),
      inStock: newProductForm.inStock !== false,
      image:
        newProductForm.image ||
        "https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=300&q=80",
    };

    setCatalogItems((prev) => [itemToSave, ...prev]);
    if (typeof addProduct === "function") {
      await addProduct(itemToSave);
    } else {
      try {
        await fetch(`${API_BASE_URL}/api/products`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(itemToSave),
        });
      } catch (err) {}
    }

    setNewProductForm({
      name: "",
      category: "Cold-Pressed Oils",
      price: "",
      unit: "1 Litre Glass Bottle",
      stock_qty: 30,
      max_stock: 60,
      inStock: true,
      image: "",
      description: "",
    });
    setSelectedFile(null);
    setPreviewUrl("");
    setIsAddingNewProduct(false);
    showToast("New Product created and published live!");
  };

  const handleSaveProductEdit = async (e) => {
    e.preventDefault();
    if (!editingCatalogProduct) return;

    const payload = {
      ...editingCatalogProduct,
      price: Number(editingCatalogProduct.price),
      stock_qty: Number(editingCatalogProduct.stock_qty),
      category: editingCatalogProduct.category || "Cold-Pressed Oils",
    };

    setCatalogItems((prev) =>
      prev.map((p) => (p.id === editingCatalogProduct.id ? payload : p)),
    );

    if (typeof updateProduct === "function") {
      await updateProduct(editingCatalogProduct.id, payload);
    } else {
      try {
        await fetch(
          `${API_BASE_URL}/api/products/${editingCatalogProduct.id}`,
          {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          },
        );
      } catch (err) {}
    }
    setEditingCatalogProduct(null);
    showToast("Product parameters saved successfully");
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
                  STORE MANAGER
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
                setActiveTab("stocks");
                setSidebarOpen(false);
              }}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-2xl transition-all cursor-pointer ${
                activeTab === "stocks"
                  ? "bg-[#D97706] text-stone-950 font-bold shadow-sm"
                  : "text-stone-300 hover:text-white hover:bg-stone-900"
              }`}
            >
              <Boxes size={16} />
              <span>Stocks &amp; Inventory</span>
            </button>

            <button
              onClick={() => {
                setActiveTab("catalog");
                setSidebarOpen(false);
              }}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-2xl transition-all cursor-pointer ${
                activeTab === "catalog"
                  ? "bg-[#D97706] text-stone-950 font-bold shadow-sm"
                  : "text-stone-300 hover:text-white hover:bg-stone-900"
              }`}
            >
              <PackagePlus size={16} />
              <span>Products &amp; Weights</span>
            </button>
          </nav>
        </div>

        <div className="p-4 border-t border-stone-800 bg-[#14110E] space-y-3">
          <div className="flex items-center gap-3 px-1 pt-1">
            <div className="w-9 h-9 rounded-xl bg-stone-800 text-amber-200 border border-stone-700 flex items-center justify-center font-bold text-xs uppercase font-mono">
              SM
            </div>
            <div className="min-w-0 flex-1 text-left">
              <p className="text-xs font-bold text-stone-100 truncate">
                {activeAdmin.name || "Farm Manager"}
              </p>
              <p className="text-[10px] text-stone-400 font-mono">
                STORE_MANAGER
              </p>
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
              {activeTab === "stocks"
                ? "Stocks & Inventory Health"
                : "Products & Weights"}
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
          {/* NOTICE ESCALATION BAR */}
          <div className="p-4 rounded-2xl bg-white border border-stone-300 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs shadow-xs">
            <div className="flex items-center gap-2">
              <Send className="w-4 h-4 text-[#D97706]" />
              <span className="font-bold text-stone-900">
                Need to notify Super Admin regarding Mill Batch or Stock
                Depletion?
              </span>
            </div>
            <div className="flex w-full sm:w-auto gap-2">
              <input
                type="text"
                placeholder="Enter stock alert message..."
                value={storeManagerNotice}
                onChange={(e) => setStoreManagerNotice(e.target.value)}
                className="p-2 rounded-xl border border-stone-300 text-xs bg-[#FAF9F5] flex-1 sm:w-64"
              />
              <button
                type="button"
                onClick={() => {
                  if (!storeManagerNotice.trim()) return;
                  showToast("Notice escalated to Super Admin");
                  setStoreManagerNotice("");
                }}
                className="px-4 py-2 bg-[#1A1613] hover:bg-[#D97706] text-white hover:text-stone-950 font-bold rounded-xl text-xs cursor-pointer"
              >
                Send Notice
              </button>
            </div>
          </div>

          {/* TAB: STOCKS & INVENTORY WITH 3-TIER CARDS */}
          {activeTab === "stocks" && (
            <div className="space-y-6">
              {/* 3 CUSTOM ADAPTIVE INVENTORY CARDS */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div
                  onClick={() =>
                    setStockTierFilter(
                      stockTierFilter === "LOW" ? "ALL" : "LOW",
                    )
                  }
                  className={`p-5 rounded-3xl border-2 transition-all cursor-pointer shadow-xs ${
                    stockTierFilter === "LOW"
                      ? "bg-rose-50 border-rose-500 shadow-md"
                      : "bg-white border-rose-200 hover:border-rose-300"
                  }`}
                >
                  <div className="flex justify-between items-center">
                    <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-rose-700">
                      Low Stock Alert
                    </span>
                    <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-ping" />
                  </div>
                  <p className="text-3xl font-black font-mono text-rose-600 mt-2">
                    {stockTierCounts.low}
                  </p>
                  <span className="text-xs text-rose-700/80 font-medium">
                    Batch levels &le; 25% (Urgent Milling Needed)
                  </span>
                </div>

                <div
                  onClick={() =>
                    setStockTierFilter(
                      stockTierFilter === "MEDIUM" ? "ALL" : "MEDIUM",
                    )
                  }
                  className={`p-5 rounded-3xl border-2 transition-all cursor-pointer shadow-xs ${
                    stockTierFilter === "MEDIUM"
                      ? "bg-amber-50 border-[#D97706] shadow-md"
                      : "bg-white border-amber-200 hover:border-amber-300"
                  }`}
                >
                  <div className="flex justify-between items-center">
                    <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#D97706]">
                      Medium Stock
                    </span>
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                  </div>
                  <p className="text-3xl font-black font-mono text-stone-900 mt-2">
                    {stockTierCounts.medium}
                  </p>
                  <span className="text-xs text-stone-600 font-medium">
                    Stock between 25% and 65% (Stable Daily Orders)
                  </span>
                </div>

                <div
                  onClick={() =>
                    setStockTierFilter(
                      stockTierFilter === "FULL" ? "ALL" : "FULL",
                    )
                  }
                  className={`p-5 rounded-3xl border-2 transition-all cursor-pointer shadow-xs ${
                    stockTierFilter === "FULL"
                      ? "bg-emerald-50 border-emerald-500 shadow-md"
                      : "bg-white border-emerald-200 hover:border-emerald-300"
                  }`}
                >
                  <div className="flex justify-between items-center">
                    <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-emerald-700">
                      Full Stack Stock
                    </span>
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                  </div>
                  <p className="text-3xl font-black font-mono text-stone-900 mt-2">
                    {stockTierCounts.full}
                  </p>
                  <span className="text-xs text-emerald-700/80 font-medium">
                    Inventory &gt; 65% (Optimal Warehouse Buffer)
                  </span>
                </div>
              </div>

              {/* PRODUCTS INVENTORY LIST */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredStockList.map((stk) => {
                  const pendingDelta = pendingQtyChanges[stk.id] || 0;
                  const effectiveStock = stk.currentStock + pendingDelta;
                  const percent = Math.round(
                    (effectiveStock / stk.maxStock) * 100,
                  );
                  const isLow = percent <= 25;

                  return (
                    <div
                      key={stk.id}
                      className="p-5 rounded-3xl bg-white border border-stone-200 shadow-xs space-y-3"
                    >
                      <div className="flex justify-between items-start">
                        <div>
                          <span className="text-[10px] uppercase font-mono font-bold text-stone-400">
                            {stk.category}
                          </span>
                          <h4 className="font-bold text-sm text-stone-900 mt-0.5">
                            {stk.name}
                          </h4>
                          <span className="text-xs text-stone-500">
                            {stk.unit}
                          </span>
                        </div>
                        <span className="font-mono font-bold text-stone-900">
                          ₹{stk.price}
                        </span>
                      </div>

                      <div className="space-y-1">
                        <div className="flex justify-between text-xs font-bold">
                          <span className="text-stone-500">
                            Remaining Buffer
                          </span>
                          <span
                            className={
                              isLow
                                ? "text-rose-600 font-mono"
                                : "text-stone-900 font-mono"
                            }
                          >
                            {percent}% ({effectiveStock} units)
                          </span>
                        </div>
                        <div className="w-full bg-stone-100 h-2.5 rounded-full overflow-hidden border border-stone-200">
                          <div
                            className={`h-full rounded-full transition-all ${
                              isLow ? "bg-rose-500" : "bg-[#D97706]"
                            }`}
                            style={{ width: `${Math.min(percent, 100)}%` }}
                          />
                        </div>
                      </div>

                      <div className="pt-2 border-t border-stone-100 flex items-center justify-between">
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleStageQtyChange(stk.id, 10)}
                            className="px-2.5 py-1 bg-stone-100 hover:bg-stone-200 text-stone-800 font-bold text-xs rounded-lg cursor-pointer"
                          >
                            +10
                          </button>
                          <button
                            type="button"
                            onClick={() => handleStageQtyChange(stk.id, 25)}
                            className="px-2.5 py-1 bg-stone-100 hover:bg-stone-200 text-stone-800 font-bold text-xs rounded-lg cursor-pointer"
                          >
                            +25
                          </button>
                        </div>
                        {pendingDelta > 0 && (
                          <button
                            type="button"
                            onClick={() => handleConfirmQtyChange(stk.id)}
                            className="px-3.5 py-1 bg-[#D97706] hover:bg-amber-400 text-stone-950 font-extrabold text-xs rounded-lg cursor-pointer shadow-xs flex items-center gap-1"
                          >
                            <Check size={12} strokeWidth={3} /> OK
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB: PRODUCTS CATALOG WITH DIRECT MEDIA DROPZONE */}
          {activeTab === "catalog" && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2
                    style={{ fontFamily: "'Newsreader', Georgia, serif" }}
                    className="text-2xl font-bold text-stone-900"
                  >
                    Master Product Catalog &amp; Weights
                  </h2>
                  <p className="text-xs text-stone-500 mt-0.5">
                    Double-click 'Stock' to stage status, then click 'OK' to
                    save.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setIsAddingNewProduct(!isAddingNewProduct)}
                  className="px-5 py-2.5 bg-[#D97706] hover:bg-amber-600 text-stone-950 text-xs font-bold rounded-xl flex items-center gap-2 transition-all cursor-pointer shadow-xs"
                >
                  <Plus size={15} />
                  <span>
                    {isAddingNewProduct ? "Close Form" : "Add Product"}
                  </span>
                </button>
              </div>

              {isAddingNewProduct && (
                <div className="p-6 rounded-3xl bg-white border border-stone-200 space-y-4 shadow-xs">
                  <h3 className="font-extrabold text-sm text-stone-900">
                    Register &amp; Publish New Product
                  </h3>
                  <form
                    onSubmit={handleCreateNewProduct}
                    className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs"
                  >
                    <input
                      type="text"
                      required
                      placeholder="Product Name (e.g. Mara Chekku Gingelly Oil)"
                      value={newProductForm.name}
                      onChange={(e) =>
                        setNewProductForm({
                          ...newProductForm,
                          name: e.target.value,
                        })
                      }
                      className="p-2.5 rounded-xl border border-stone-200 bg-[#FAF9F5] text-stone-900 sm:col-span-2 font-bold"
                    />

                    <select
                      value={newProductForm.category}
                      onChange={(e) =>
                        setNewProductForm({
                          ...newProductForm,
                          category: e.target.value,
                        })
                      }
                      className="p-2.5 rounded-xl border border-stone-200 bg-[#FAF9F5] text-stone-900 font-bold"
                    >
                      {PRODUCT_CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>

                    <input
                      type="number"
                      required
                      placeholder="Price (₹)"
                      value={newProductForm.price}
                      onChange={(e) =>
                        setNewProductForm({
                          ...newProductForm,
                          price: e.target.value,
                        })
                      }
                      className="p-2.5 rounded-xl border border-stone-200 bg-[#FAF9F5] text-stone-900 font-mono font-bold"
                    />

                    <input
                      type="text"
                      placeholder="Packaging Unit (e.g. 1 Litre Glass Bottle)"
                      value={newProductForm.unit}
                      onChange={(e) =>
                        setNewProductForm({
                          ...newProductForm,
                          unit: e.target.value,
                        })
                      }
                      className="p-2.5 rounded-xl border border-stone-200 bg-[#FAF9F5] text-stone-900"
                    />

                    {/* MEDIA DROPZONE SYSTEM */}
                    <div className="sm:col-span-4 rounded-2xl border border-stone-300/80 bg-[#FAF9F5] p-4 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-stone-500">
                          Product Media Attachment (Photo, Mill Video, or URL)
                        </span>
                        {(selectedFile || newProductForm.image) && (
                          <button
                            type="button"
                            onClick={removeSelectedFile}
                            className="text-[11px] font-bold text-rose-600 hover:text-rose-700 flex items-center gap-1 cursor-pointer"
                          >
                            <Trash2 size={12} /> Clear Media
                          </button>
                        )}
                      </div>

                      <div className="grid grid-cols-3 gap-1.5 rounded-xl bg-stone-200/70 p-1">
                        <button
                          type="button"
                          onClick={() => {
                            setMediaTab("photo");
                            removeSelectedFile();
                          }}
                          className={`flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-bold transition cursor-pointer ${
                            mediaTab === "photo"
                              ? "bg-white text-stone-950 shadow-xs font-extrabold"
                              : "text-stone-600 hover:text-stone-900"
                          }`}
                        >
                          <ImageIcon size={14} className="text-[#D97706]" />
                          <span>Photo File</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setMediaTab("video");
                            removeSelectedFile();
                          }}
                          className={`flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-bold transition cursor-pointer ${
                            mediaTab === "video"
                              ? "bg-white text-stone-950 shadow-xs font-extrabold"
                              : "text-stone-600 hover:text-stone-900"
                          }`}
                        >
                          <Video size={14} className="text-[#D97706]" />
                          <span>Mill Video (.mp4)</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setMediaTab("link");
                            removeSelectedFile();
                          }}
                          className={`flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-bold transition cursor-pointer ${
                            mediaTab === "link"
                              ? "bg-white text-stone-950 shadow-xs font-extrabold"
                              : "text-stone-600 hover:text-stone-900"
                          }`}
                        >
                          <ExternalLink size={14} className="text-[#D97706]" />
                          <span>Direct URL</span>
                        </button>
                      </div>

                      {mediaTab === "photo" && (
                        <div>
                          {!selectedFile && !previewUrl ? (
                            <label className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-stone-300 hover:border-[#D97706] bg-white p-5 cursor-pointer transition-colors shadow-2xs">
                              <ImageIcon
                                size={26}
                                className="text-[#D97706] mb-1.5"
                              />
                              <span className="text-xs font-bold text-stone-800">
                                Upload Product Photo (.jpg, .png, .webp)
                              </span>
                              <span className="text-[10px] text-stone-400 mt-0.5">
                                Browse your local device storage
                              </span>
                              <input
                                type="file"
                                accept="image/*,.jpg,.jpeg,.png,.webp"
                                onChange={handleFileChange}
                                className="hidden"
                              />
                            </label>
                          ) : (
                            <div className="relative rounded-2xl overflow-hidden border border-stone-300 bg-black flex items-center justify-center h-44">
                              <img
                                src={resolveImageUrl(previewUrl || newProductForm.image)}
                                alt="Preview"
                                className="w-full h-full object-contain"
                              />
                              <button
                                type="button"
                                onClick={removeSelectedFile}
                                className="absolute top-2.5 right-2.5 rounded-full bg-stone-900/80 p-1.5 text-white hover:bg-rose-600 cursor-pointer"
                              >
                                <X size={15} />
                              </button>
                            </div>
                          )}
                        </div>
                      )}

                      {mediaTab === "video" && (
                        <div>
                          {!selectedFile ? (
                            <label className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-stone-300 hover:border-[#D97706] bg-white p-5 cursor-pointer transition-colors shadow-2xs">
                              <Video
                                size={26}
                                className="text-[#D97706] mb-1.5"
                              />
                              <span className="text-xs font-bold text-stone-800">
                                Upload Mill Extraction Video (.mp4, .webm)
                              </span>
                              <input
                                type="file"
                                accept="video/*,.mp4,.webm,.mov"
                                onChange={handleFileChange}
                                className="hidden"
                              />
                            </label>
                          ) : (
                            <div className="flex items-center justify-between rounded-xl bg-white p-3 border border-stone-200">
                              <span className="text-xs font-bold truncate">
                                {selectedFile.name}
                              </span>
                              <button
                                type="button"
                                onClick={removeSelectedFile}
                                className="text-stone-400 hover:text-rose-600 p-1 cursor-pointer"
                              >
                                <X size={16} />
                              </button>
                            </div>
                          )}
                        </div>
                      )}

                      {mediaTab === "link" && (
                        <input
                          type="url"
                          value={newProductForm.image}
                          onChange={(e) =>
                            setNewProductForm((prev) => ({
                              ...prev,
                              image: e.target.value,
                            }))
                          }
                          placeholder="https://images.unsplash.com/..."
                          className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-xs font-mono text-stone-900"
                        />
                      )}
                    </div>

                    <div className="sm:col-span-4 flex justify-end gap-2 pt-2">
                      <button
                        type="button"
                        onClick={() => setIsAddingNewProduct(false)}
                        className="px-4 py-2 bg-stone-100 hover:bg-stone-200 text-stone-700 font-bold rounded-xl cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="bg-[#1A1613] hover:bg-[#D97706] hover:text-stone-950 text-white font-bold rounded-xl py-2 px-6 cursor-pointer shadow-xs transition-colors"
                      >
                        Publish Product
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {/* PRODUCTS TABLE */}
              <div className="bg-white rounded-3xl border border-stone-200 overflow-hidden shadow-xs">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#FAF9F5] border-b border-stone-200 text-stone-500 font-bold uppercase tracking-wider text-[10px]">
                    <tr>
                      <th className="p-4 pl-6">Product Name</th>
                      <th className="p-4">Category</th>
                      <th className="p-4">Price (₹)</th>
                      <th className="p-4">Unit</th>
                      <th className="p-4">Stock Availability (Double Click)</th>
                      <th className="p-4 pr-6 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100 font-medium">
                    {catalogItems.map((item) => {
                      const staged = stagedStockStatus[item.id];
                      const isItemInStock =
                        staged !== undefined ? staged : item.inStock !== false;
                      const isStagedPending =
                        staged !== undefined && staged !== item.inStock;

                      return (
                        <tr key={item.id} className="hover:bg-amber-50/20">
                          <td className="p-4 pl-6 font-bold text-stone-900">
                            {item.name}
                          </td>
                          <td className="p-4 text-stone-500">
                            {item.category}
                          </td>
                          <td className="p-4 font-mono font-bold text-stone-900">
                            ₹{item.price}
                          </td>
                          <td className="p-4 text-stone-500">{item.unit}</td>
                          <td className="p-4">
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onDoubleClick={() =>
                                  handleDoubleClickStock(
                                    item.id,
                                    item.inStock !== false,
                                  )
                                }
                                title="Double-click to toggle stock"
                                className={`text-[10px] font-bold px-3 py-1 rounded-md cursor-pointer transition-colors ${
                                  isItemInStock
                                    ? "bg-amber-50 text-[#D97706] border border-amber-200"
                                    : "bg-rose-50 text-rose-700 border border-rose-200"
                                }`}
                              >
                                {isItemInStock
                                  ? "✓ In Stock"
                                  : "✕ Out of Stock"}
                              </button>
                              {isStagedPending && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleConfirmStockStatus(item.id)
                                  }
                                  className="px-2.5 py-1 bg-[#D97706] text-stone-950 rounded font-bold text-[10px] cursor-pointer"
                                >
                                  <Check size={11} strokeWidth={3} /> OK
                                </button>
                              )}
                            </div>
                          </td>
                          <td className="p-4 pr-6 text-right space-x-2">
                            <button
                              type="button"
                              onClick={() => setEditingCatalogProduct(item)}
                              className="px-3 py-1.5 bg-stone-100 hover:bg-stone-200 text-stone-800 rounded-lg font-bold inline-flex items-center gap-1.5 cursor-pointer"
                            >
                              <Edit3 size={13} /> Edit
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
        </div>
      </main>

      {/* EDIT MODAL */}
      {editingCatalogProduct && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-stone-200 max-w-md w-full p-6 space-y-4 text-xs shadow-2xl text-stone-800">
            <div className="flex justify-between items-center border-b border-stone-100 pb-3">
              <h3 className="font-bold text-sm text-stone-900">
                Edit Product: {editingCatalogProduct.name}
              </h3>
              <button
                type="button"
                onClick={() => setEditingCatalogProduct(null)}
                className="p-1 text-stone-400 hover:text-stone-900 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveProductEdit} className="space-y-3.5">
              <div>
                <label className="block font-bold text-stone-700 mb-1">
                  Product Title
                </label>
                <input
                  type="text"
                  required
                  value={
                    editingCatalogProduct.name || editingCatalogProduct.title
                  }
                  onChange={(e) =>
                    setEditingCatalogProduct({
                      ...editingCatalogProduct,
                      name: e.target.value,
                    })
                  }
                  className="w-full p-2.5 rounded-xl border border-stone-200 bg-[#FAF9F5] text-stone-900 font-bold"
                />
              </div>

              <div>
                <label className="block font-bold text-stone-700 mb-1">
                  Category
                </label>
                <select
                  value={editingCatalogProduct.category || "Cold-Pressed Oils"}
                  onChange={(e) =>
                    setEditingCatalogProduct({
                      ...editingCatalogProduct,
                      category: e.target.value,
                    })
                  }
                  className="w-full p-2.5 rounded-xl border border-stone-200 bg-[#FAF9F5] text-stone-900 font-bold"
                >
                  {PRODUCT_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-stone-700 mb-1">
                    Price (₹)
                  </label>
                  <input
                    type="number"
                    required
                    value={editingCatalogProduct.price}
                    onChange={(e) =>
                      setEditingCatalogProduct({
                        ...editingCatalogProduct,
                        price: e.target.value,
                      })
                    }
                    className="w-full p-2.5 rounded-xl border border-stone-200 bg-[#FAF9F5] text-stone-900 font-bold font-mono"
                  />
                </div>
                <div>
                  <label className="block font-bold text-stone-700 mb-1">
                    Stock Units
                  </label>
                  <input
                    type="number"
                    required
                    value={editingCatalogProduct.stock_qty || 25}
                    onChange={(e) =>
                      setEditingCatalogProduct({
                        ...editingCatalogProduct,
                        stock_qty: e.target.value,
                      })
                    }
                    className="w-full p-2.5 rounded-xl border border-stone-200 bg-[#FAF9F5] text-stone-900 font-bold font-mono"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-stone-100">
                <button
                  type="button"
                  onClick={() => setEditingCatalogProduct(null)}
                  className="px-4 py-2 bg-stone-100 hover:bg-stone-200 text-stone-700 font-bold rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#1A1613] hover:bg-[#D97706] hover:text-stone-950 text-white font-bold rounded-xl cursor-pointer transition-colors shadow-xs"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
