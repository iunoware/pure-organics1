import React, { useState, useMemo } from "react";
import {
  Banknote,
  CreditCard,
  TrendingUp,
  TrendingDown,
  Plus,
  Trash2,
  Search,
  Filter,
  CheckCircle2,
  XCircle,
  Clock,
  Calendar,
  IndianRupee,
  ShieldCheck,
  Zap,
  ArrowUpRight,
  ArrowDownRight,
  DollarSign,
  AlertCircle,
  ToggleLeft,
  ToggleRight,
} from "lucide-react";
import { useStore } from "../../../context/storecontext";
import PermissionGuard from "../../../components/PermissionGuard";

const EXPENSE_CATEGORIES = [
  "Raw Materials (Groundnut/Sesame Seeds)",
  "Milling & Cold-Press Operations",
  "Bottles, Tins & Packaging",
  "Logistics & Courier Delivery",
  "Farm Sourcing & Farmers Payments",
  "Marketing & Promotions",
  "Store Rent & Utilities",
  "Staff Salaries",
  "Other Expenses",
];

const INCOME_CATEGORIES = [
  "Online Website Sales",
  "Direct Farm Store Sales",
  "Wholesale & Retail B2B Supply",
  "Festival Corporate Gifting",
  "Bulk Oil Tin Orders",
  "Other Income",
];

export default function FinanceView({ subTab = "payment_gateways", showToast }) {
  const {
    products = [],
    updateProduct,
    isCodEnabled,
    toggleCodStatus,
    isOnlinePaymentEnabled,
    toggleOnlinePaymentStatus,
    incomeExpenseLogs = [],
    addIncomeExpenseEntry,
    deleteIncomeExpenseEntry,
    orders = [],
  } = useStore();

  const [activeTab, setActiveTab] = useState(subTab);

  // Per-product payment search & filter
  const [productSearch, setProductSearch] = useState("");

  // Income / Expense Add Modal
  const [modalOpen, setModalOpen] = useState(false);
  const [entryType, setEntryType] = useState("Expense");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("Raw Materials (Groundnut/Sesame Seeds)");
  const [description, setDescription] = useState("");
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [referenceNo, setReferenceNo] = useState("");

  // Ledger Filter
  const [ledgerTypeFilter, setLedgerTypeFilter] = useState("all");

  React.useEffect(() => {
    if (subTab) setActiveTab(subTab);
  }, [subTab]);

  // Compute Financial Overview dynamically from orders + ledger
  const financialSummary = useMemo(() => {
    let totalIncome = 0;
    let totalExpense = 0;

    // Real online store sales from orders
    const ordersRevenue = orders.reduce((acc, o) => acc + (Number(o.total_amount || o.subtotal) || 0), 0);
    totalIncome += ordersRevenue;

    incomeExpenseLogs.forEach((item) => {
      const val = Number(item.amount) || 0;
      const t = String(item.type || "").toUpperCase();
      if (t === "INCOME") {
        totalIncome += val;
      } else if (t === "EXPENSE") {
        totalExpense += val;
      }
    });

    const netProfit = totalIncome - totalExpense;
    const profitMargin = totalIncome > 0 ? ((netProfit / totalIncome) * 100).toFixed(1) : 0;

    return { totalIncome, totalExpense, netProfit, profitMargin, ordersRevenue };
  }, [incomeExpenseLogs, orders]);

  // Handle per-product COD toggle
  const handleToggleProductCod = (product) => {
    const newStatus = product.is_cod === false ? true : false;
    updateProduct(product.id, { is_cod: newStatus });
    if (showToast) showToast(`COD ${newStatus ? "enabled" : "disabled"} for ${product.name || product.title}`);
  };

  // Handle per-product Online Payment toggle
  const handleToggleProductOnline = (product) => {
    const newStatus = product.is_online_payment === false ? true : false;
    updateProduct(product.id, { is_online_payment: newStatus });
    if (showToast) showToast(`Online Payment ${newStatus ? "enabled" : "disabled"} for ${product.name || product.title}`);
  };

  // Submit New Ledger Entry
  const handleCreateEntry = (e) => {
    e.preventDefault();
    if (!amount || Number(amount) <= 0) {
      if (showToast) showToast("Please enter a valid amount.");
      return;
    }

    addIncomeExpenseEntry({
      type: entryType,
      amount: Number(amount),
      category,
      description,
      date,
      referenceNo: referenceNo || `TXN-${Math.floor(100000 + Math.random() * 900000)}`,
    });

    if (showToast) showToast(`${entryType} entry of ₹${amount} added successfully!`);
    setAmount("");
    setDescription("");
    setReferenceNo("");
    setModalOpen(false);
  };

  // Filtered products for per-product settings
  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const q = productSearch.toLowerCase();
      const name = (p.name || p.title || "").toLowerCase();
      const cat = (p.category || "").toLowerCase();
      return name.includes(q) || cat.includes(q);
    });
  }, [products, productSearch]);

  // Filtered Ledger Entries
  const filteredLedger = useMemo(() => {
    return incomeExpenseLogs.filter((entry) => {
      if (ledgerTypeFilter !== "all" && entry.type.toLowerCase() !== ledgerTypeFilter.toLowerCase()) {
        return false;
      }
      return true;
    });
  }, [incomeExpenseLogs, ledgerTypeFilter]);

  return (
    <div className="space-y-6">
      {/* ─────────────────────────────────────────────────────────────
          2. VIEW A: PAYMENT GATEWAYS & TRANSACTIONS
      ───────────────────────────────────────────────────────────── */}
      {activeTab === "payment_gateways" && (
        <div className="space-y-6">
          {/* LEVEL 1: MASTER GLOBAL PAYMENT TOGGLES */}
          <div className="bg-white p-6 rounded-3xl border border-stone-200/80 shadow-xs space-y-4">
            <div>
              <span className="text-xs font-extrabold text-[#008000] uppercase tracking-wider">
                Level 1: Global Master Controls
              </span>
              <h3 className="text-lg font-black text-stone-900 mt-0.5">
                Global Payment Methods (All Store Products)
              </h3>
              <p className="text-xs text-stone-500 font-medium mt-1">
                Toggle COD or Online Payments globally with a single click. When disabled globally, no product will offer that payment method at checkout.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
              {/* Cash On Delivery Master */}
              <div
                className={`p-5 rounded-2xl border transition-all ${
                  isCodEnabled
                    ? "bg-emerald-50/60 border-emerald-300 ring-1 ring-emerald-500/20"
                    : "bg-stone-50 border-stone-200"
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-12 h-12 rounded-2xl flex items-center justify-center font-bold text-white shadow-md ${
                        isCodEnabled ? "bg-[#008000] shadow-[#008000]/30" : "bg-stone-400"
                      }`}
                    >
                      <IndianRupee className="w-6 h-6" />
                    </div>
                    <div>
                      <h4 className="font-extrabold text-stone-900 text-sm">
                        Cash on Delivery (COD)
                      </h4>
                      <p className="text-xs text-stone-500 mt-0.5">
                        Global store-wide COD availability
                      </p>
                    </div>
                  </div>

                  {/* Master Toggle Radio / Button */}
                  <button
                    onClick={() => {
                      toggleCodStatus(!isCodEnabled);
                      if (showToast) showToast(`Global COD ${!isCodEnabled ? "Enabled" : "Disabled"}`);
                    }}
                    className={`relative inline-flex h-7 w-14 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                      isCodEnabled ? "bg-[#008000]" : "bg-stone-300"
                    }`}
                  >
                    <span
                      className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out ${
                        isCodEnabled ? "translate-x-7" : "translate-x-0"
                      }`}
                    />
                  </button>
                </div>

                <div className="mt-4 pt-3 border-t border-stone-200/60 flex items-center justify-between text-xs">
                  <span className="font-bold text-stone-600">Global COD Status:</span>
                  <span
                    className={`font-extrabold px-2.5 py-0.5 rounded-full text-[11px] ${
                      isCodEnabled
                        ? "bg-emerald-100 text-emerald-800 border border-emerald-300"
                        : "bg-rose-100 text-rose-800 border border-rose-300"
                    }`}
                  >
                    {isCodEnabled ? "✓ Active Store-Wide" : "✕ Disabled Globally"}
                  </span>
                </div>
              </div>

              {/* Online Payment (Razorpay / UPI / NetBanking) Master */}
              <div
                className={`p-5 rounded-2xl border transition-all ${
                  isOnlinePaymentEnabled
                    ? "bg-blue-50/60 border-blue-300 ring-1 ring-blue-500/20"
                    : "bg-stone-50 border-stone-200"
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-12 h-12 rounded-2xl flex items-center justify-center font-bold text-white shadow-md ${
                        isOnlinePaymentEnabled ? "bg-blue-600 shadow-blue-600/30" : "bg-stone-400"
                      }`}
                    >
                      <CreditCard className="w-6 h-6" />
                    </div>
                    <div>
                      <h4 className="font-extrabold text-stone-900 text-sm">
                        Online Payments (Razorpay / UPI)
                      </h4>
                      <p className="text-xs text-stone-500 mt-0.5">
                        Credit/Debit cards, UPI, GooglePay, NetBanking
                      </p>
                    </div>
                  </div>

                  {/* Master Toggle Radio / Button */}
                  <button
                    onClick={() => {
                      toggleOnlinePaymentStatus(!isOnlinePaymentEnabled);
                      if (showToast) showToast(`Global Online Payments ${!isOnlinePaymentEnabled ? "Enabled" : "Disabled"}`);
                    }}
                    className={`relative inline-flex h-7 w-14 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                      isOnlinePaymentEnabled ? "bg-blue-600" : "bg-stone-300"
                    }`}
                  >
                    <span
                      className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out ${
                        isOnlinePaymentEnabled ? "translate-x-7" : "translate-x-0"
                      }`}
                    />
                  </button>
                </div>

                <div className="mt-4 pt-3 border-t border-stone-200/60 flex items-center justify-between text-xs">
                  <span className="font-bold text-stone-600">Global Gateway Status:</span>
                  <span
                    className={`font-extrabold px-2.5 py-0.5 rounded-full text-[11px] ${
                      isOnlinePaymentEnabled
                        ? "bg-blue-100 text-blue-800 border border-blue-300"
                        : "bg-rose-100 text-rose-800 border border-rose-300"
                    }`}
                  >
                    {isOnlinePaymentEnabled ? "✓ Active Store-Wide" : "✕ Disabled Globally"}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* LEVEL 2: PER-PRODUCT PAYMENT METHOD OVERRIDES */}
          <div className="bg-white p-6 rounded-3xl border border-stone-200/80 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="text-xs font-extrabold text-[#008000] uppercase tracking-wider">
                  Level 2: Per-Product Payment Toggles
                </span>
                <h3 className="text-lg font-black text-stone-900 mt-0.5">
                  Individual Product Payment Controls
                </h3>
                <p className="text-xs text-stone-500 font-medium">
                  Configure specific payment options (COD or Online) for individual products.
                </p>
              </div>

              {/* Product Search */}
              <div className="relative w-full sm:w-64">
                <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Filter products..."
                  value={productSearch}
                  onChange={(e) => setProductSearch(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs font-medium text-stone-800 focus:outline-none focus:ring-2 focus:ring-[#008000]/20 focus:border-[#008000]"
                />
              </div>
            </div>

            {/* Products Table with Inline Toggles */}
            <div className="border border-stone-200 rounded-2xl overflow-hidden">
              <table className="w-full text-left text-xs">
                <thead className="bg-stone-50/80 text-stone-500 uppercase tracking-wider font-bold border-b border-stone-200">
                  <tr>
                    <th className="py-3 px-4">Product Name & Category</th>
                    <th className="py-3 px-4">Base Price</th>
                    <th className="py-3 px-4 text-center">COD Option</th>
                    <th className="py-3 px-4 text-center">Online Payment Option</th>
                    <th className="py-3 px-4 text-right">Summary Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100 text-stone-700">
                  {filteredProducts.map((prod) => {
                    const isProdCod = prod.is_cod !== false;
                    const isProdOnline = prod.is_online_payment !== false;

                    return (
                      <tr key={prod.id} className="hover:bg-stone-50/60 transition-colors">
                        <td className="py-3 px-4">
                          <p className="font-bold text-stone-900">{prod.name || prod.title}</p>
                          <span className="text-[11px] text-stone-400">{prod.category || "Organic Oil"}</span>
                        </td>
                        <td className="py-3 px-4 font-bold text-stone-900">
                          ₹{prod.price || prod.base_price || 0}
                        </td>
                        {/* Inline COD Toggle */}
                        <td className="py-3 px-4 text-center">
                          <button
                            onClick={() => handleToggleProductCod(prod)}
                            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
                              isProdCod
                                ? "bg-emerald-50 text-emerald-800 border-emerald-300 hover:bg-emerald-100"
                                : "bg-stone-100 text-stone-500 border-stone-200 hover:bg-stone-200"
                            }`}
                          >
                            {isProdCod ? "✓ COD Allowed" : "✕ COD Off"}
                          </button>
                        </td>
                        {/* Inline Online Payment Toggle */}
                        <td className="py-3 px-4 text-center">
                          <button
                            onClick={() => handleToggleProductOnline(prod)}
                            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
                              isProdOnline
                                ? "bg-blue-50 text-blue-800 border-blue-300 hover:bg-blue-100"
                                : "bg-stone-100 text-stone-500 border-stone-200 hover:bg-stone-200"
                            }`}
                          >
                            {isProdOnline ? "✓ Online Allowed" : "✕ Online Off"}
                          </button>
                        </td>
                        {/* Summary Status */}
                        <td className="py-3 px-4 text-right">
                          <span className="text-[11px] font-bold text-stone-600">
                            {isProdCod && isProdOnline ? "Both Active" : isProdCod ? "COD Only" : isProdOnline ? "Prepaid Only" : "None"}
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
          3. VIEW B: INCOME & EXPENSE LOG
      ───────────────────────────────────────────────────────────── */}
      {activeTab === "income_expense_log" && (
        <div className="space-y-6">
          {/* KPI OVERVIEW CARDS */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Total Income */}
            <div className="bg-white p-5 rounded-3xl border border-stone-200/80 shadow-xs flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-stone-500 uppercase tracking-wider">Total Income</p>
                <p className="text-2xl font-black text-emerald-600 mt-1">
                  ₹{financialSummary.totalIncome.toLocaleString("en-IN")}
                </p>
                <p className="text-[11px] text-stone-400 mt-0.5">Sales & inflows logged</p>
              </div>
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
                <ArrowUpRight className="w-6 h-6" />
              </div>
            </div>

            {/* Total Expenses */}
            <div className="bg-white p-5 rounded-3xl border border-stone-200/80 shadow-xs flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-stone-500 uppercase tracking-wider">Total Expenses</p>
                <p className="text-2xl font-black text-rose-600 mt-1">
                  ₹{financialSummary.totalExpense.toLocaleString("en-IN")}
                </p>
                <p className="text-[11px] text-stone-400 mt-0.5">Milling, seeds, packaging</p>
              </div>
              <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center font-bold">
                <ArrowDownRight className="w-6 h-6" />
              </div>
            </div>

            {/* Net Profit */}
            <div className="bg-white p-5 rounded-3xl border border-stone-200/80 shadow-xs flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-stone-500 uppercase tracking-wider">Net Operating Profit</p>
                <p className={`text-2xl font-black mt-1 ${financialSummary.netProfit >= 0 ? "text-[#008000]" : "text-rose-600"}`}>
                  ₹{financialSummary.netProfit.toLocaleString("en-IN")}
                </p>
                <p className="text-[11px] text-stone-400 mt-0.5">After all deductions</p>
              </div>
              <div className="w-12 h-12 rounded-2xl bg-[#E7FFE4] text-[#008000] flex items-center justify-center font-bold">
                <Banknote className="w-6 h-6" />
              </div>
            </div>

            {/* Profit Margin */}
            <div className="bg-white p-5 rounded-3xl border border-stone-200/80 shadow-xs flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-stone-500 uppercase tracking-wider">Profit Margin</p>
                <p className="text-2xl font-black text-blue-600 mt-1">
                  {financialSummary.profitMargin}%
                </p>
                <p className="text-[11px] text-stone-400 mt-0.5">Net margin on revenue</p>
              </div>
              <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
                <TrendingUp className="w-6 h-6" />
              </div>
            </div>
          </div>

          {/* LEDGER TABLE & FILTER */}
          <div className="bg-white rounded-3xl border border-stone-200/80 shadow-xs overflow-hidden">
            {/* Filter bar */}
            <div className="p-4 border-b border-stone-200/80 flex items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setLedgerTypeFilter("all")}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                    ledgerTypeFilter === "all"
                      ? "bg-stone-900 text-white"
                      : "bg-stone-100 text-stone-600 hover:bg-stone-200"
                  }`}
                >
                  All Entries ({incomeExpenseLogs.length})
                </button>
                <button
                  onClick={() => setLedgerTypeFilter("income")}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                    ledgerTypeFilter === "income"
                      ? "bg-emerald-600 text-white"
                      : "bg-stone-100 text-stone-600 hover:bg-stone-200"
                  }`}
                >
                  Incomes Only
                </button>
                <button
                  onClick={() => setLedgerTypeFilter("expense")}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                    ledgerTypeFilter === "expense"
                      ? "bg-rose-600 text-white"
                      : "bg-stone-100 text-stone-600 hover:bg-stone-200"
                  }`}
                >
                  Expenses Only
                </button>
              </div>

              <div className="flex items-center gap-3">
                <span className="text-xs text-stone-400 font-medium hidden sm:inline">
                  Showing {filteredLedger.length} ledger logs
                </span>
                <PermissionGuard permission="finance.create_expense">
                  <button
                    onClick={() => setModalOpen(true)}
                    className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#008000] hover:bg-[#076D08] text-white text-xs font-bold shadow-md shadow-[#008000]/25 cursor-pointer transition-all"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>+ Add Entry</span>
                  </button>
                </PermissionGuard>
              </div>
            </div>

            {filteredLedger.length === 0 ? (
              <div className="p-12 text-center text-stone-400">
                <Banknote className="w-12 h-12 mx-auto mb-3 opacity-30 text-[#008000]" />
                <p className="text-base font-bold text-stone-700">No Ledger Entries</p>
                <p className="text-xs text-stone-500 mt-1">Click "+ Add Income / Expense Entry" to record transactions.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-stone-50/80 text-stone-500 uppercase tracking-wider font-bold border-b border-stone-200">
                    <tr>
                      <th className="py-3.5 px-4">Date</th>
                      <th className="py-3.5 px-4">Type</th>
                      <th className="py-3.5 px-4">Category</th>
                      <th className="py-3.5 px-4">Description / Purpose</th>
                      <th className="py-3.5 px-4">Reference / Invoice #</th>
                      <th className="py-3.5 px-4 text-right">Amount (₹)</th>
                      <th className="py-3.5 px-4 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100 text-stone-700">
                    {filteredLedger.map((item) => (
                      <tr key={item.id} className="hover:bg-stone-50/60 transition-colors">
                        <td className="py-3.5 px-4 font-bold text-stone-800">
                          {item.date}
                        </td>
                        <td className="py-3.5 px-4">
                          <span
                            className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-bold text-[10px] ${
                              item.type === "Income"
                                ? "bg-emerald-100 text-emerald-800 border border-emerald-300"
                                : "bg-rose-100 text-rose-800 border border-rose-300"
                            }`}
                          >
                            {item.type === "Income" ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                            {item.type}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 font-bold text-stone-900">
                          {item.category}
                        </td>
                        <td className="py-3.5 px-4 text-stone-600 max-w-xs truncate">
                          {item.description || "General accounting entry"}
                        </td>
                        <td className="py-3.5 px-4 font-mono text-[11px] text-stone-500">
                          {item.referenceNo || "—"}
                        </td>
                        <td className={`py-3.5 px-4 font-extrabold text-sm text-right ${item.type === "Income" ? "text-emerald-600" : "text-rose-600"}`}>
                          {item.type === "Income" ? "+" : "-"}₹{Number(item.amount).toLocaleString("en-IN")}
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <button
                            onClick={() => {
                              deleteIncomeExpenseEntry(item.id);
                              if (showToast) showToast("Entry removed from ledger");
                            }}
                            className="p-1.5 rounded-lg text-stone-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                            title="Delete entry"
                          >
                            <Trash2 className="w-4 h-4" />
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

      {/* ─────────────────────────────────────────────────────────────
          MODAL: ADD INCOME / EXPENSE ENTRY
      ───────────────────────────────────────────────────────────── */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-stone-200 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-stone-100">
              <h3 className="font-extrabold text-stone-900 text-base">
                Add Finance Entry
              </h3>
              <button
                onClick={() => setModalOpen(false)}
                className="p-1 rounded-lg text-stone-400 hover:text-stone-700 hover:bg-stone-100"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateEntry} className="space-y-4">
              {/* Type Switcher */}
              <div className="grid grid-cols-2 gap-2 p-1 bg-stone-100 rounded-2xl">
                <button
                  type="button"
                  onClick={() => {
                    setEntryType("Income");
                    setCategory(INCOME_CATEGORIES[0]);
                  }}
                  className={`py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    entryType === "Income"
                      ? "bg-emerald-600 text-white shadow-sm"
                      : "text-stone-600 hover:text-stone-900"
                  }`}
                >
                  + Add Income
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEntryType("Expense");
                    setCategory(EXPENSE_CATEGORIES[0]);
                  }}
                  className={`py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    entryType === "Expense"
                      ? "bg-rose-600 text-white shadow-sm"
                      : "text-stone-600 hover:text-stone-900"
                  }`}
                >
                  - Add Expense
                </button>
              </div>

              {/* Amount */}
              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">
                  Amount (₹) *
                </label>
                <input
                  type="number"
                  required
                  placeholder="e.g. 5000"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full px-3.5 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs font-bold text-stone-900 focus:outline-none focus:ring-2 focus:ring-[#008000]/20 focus:border-[#008000]"
                />
              </div>

              {/* Category */}
              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">
                  Category *
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-3.5 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs font-bold text-stone-900 focus:outline-none focus:ring-2 focus:ring-[#008000]/20 focus:border-[#008000]"
                >
                  {(entryType === "Income" ? INCOME_CATEGORIES : EXPENSE_CATEGORIES).map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              {/* Description */}
              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">
                  Description / Note
                </label>
                <input
                  type="text"
                  placeholder="e.g. 100 kg groundnuts batch from Tenkasi farm"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-3.5 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs font-medium text-stone-800 focus:outline-none focus:ring-2 focus:ring-[#008000]/20 focus:border-[#008000]"
                />
              </div>

              {/* Date & Ref */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">
                    Date
                  </label>
                  <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full px-3.5 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs font-medium text-stone-800 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">
                    Invoice / Receipt No.
                  </label>
                  <input
                    type="text"
                    placeholder="INV-2026-01"
                    value={referenceNo}
                    onChange={(e) => setReferenceNo(e.target.value)}
                    className="w-full px-3.5 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs font-medium text-stone-800 focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 text-xs font-bold text-stone-600 hover:bg-stone-100 rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#008000] hover:bg-[#076D08] text-white text-xs font-bold rounded-xl shadow-md shadow-[#008000]/25 cursor-pointer"
                >
                  Save Entry
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
