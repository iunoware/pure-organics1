import { useState, useMemo } from "react";
import {
  CreditCard,
  IndianRupee,
  Search,
  Plus,
  Trash2,
  TrendingUp,
  TrendingDown,
} from "lucide-react";
import { useSeafood } from "../../../context/SeafoodContext";

const SEAFOOD_EXPENSE_CATEGORIES = [
  "Harbour Procurement & Boat Catch",
  "Ice & Cold-Chain Storage",
  "Cleaning, Cutting & Packaging",
  "Coastal Courier & Logistics",
  "Marketing & Promotions",
  "Hub Rent & Utilities",
  "Staff Salaries",
  "Other Expenses",
];

const SEAFOOD_INCOME_CATEGORIES = [
  "Online Website Sales",
  "Harbour Direct Store Sales",
  "Wholesale & Restaurant B2B",
  "Other Income",
];

export default function FinanceView({ showToast }) {
  const {
    storeSettings,
    products,
    adminOrders,
    adminFinanceLogs,
    adminRequest,
    fetchAdminAll,
  } = useSeafood();

  const [subTab, setSubTab] = useState("gateways");
  const [productSearch, setProductSearch] = useState("");
  const [togglingMaster, setTogglingMaster] = useState(false);

  const [ledgerForm, setLedgerForm] = useState({
    entry_type: "Expense",
    source: SEAFOOD_EXPENSE_CATEGORIES[0],
    amount: "",
    description: "",
    entry_date: new Date().toISOString().split("T")[0],
  });

  const isCodEnabled = storeSettings?.cod_enabled !== false;
  const isOnlineEnabled = storeSettings?.online_payment_enabled !== false;

  const filteredProducts = useMemo(() => {
    const q = productSearch.trim().toLowerCase();
    if (!q) return products;
    return products.filter(
      (p) =>
        String(p.name || "").toLowerCase().includes(q) ||
        String(p.category_name || "").toLowerCase().includes(q)
    );
  }, [products, productSearch]);

  const summary = useMemo(() => {
    const ordersRevenue = adminOrders.reduce((s, o) => s + Number(o.total_amount || 0), 0);
    let extraIncome = 0;
    let totalExpense = 0;
    adminFinanceLogs.forEach((l) => {
      const val = Number(l.amount || 0);
      if (String(l.entry_type).toLowerCase() === "income") extraIncome += val;
      else totalExpense += val;
    });
    const totalIncome = ordersRevenue + extraIncome;
    return {
      ordersRevenue,
      totalIncome,
      totalExpense,
      netProfit: totalIncome - totalExpense,
    };
  }, [adminOrders, adminFinanceLogs]);

  const handleToggleMaster = async (field, nextVal, label) => {
    setTogglingMaster(true);
    try {
      await adminRequest("/store-settings", {
        method: "PUT",
        body: JSON.stringify({
          ...(storeSettings || {}),
          cod_enabled: field === "cod_enabled" ? nextVal : isCodEnabled,
          online_payment_enabled: field === "online_payment_enabled" ? nextVal : isOnlineEnabled,
        }),
      });
      await fetchAdminAll();
      showToast?.(`Global ${label} ${nextVal ? "Enabled" : "Disabled"}`);
    } catch (err) {
      showToast?.(err.message, "error");
    } finally {
      setTogglingMaster(false);
    }
  };

  const handleToggleProductFlag = async (prod, field, label) => {
    const currentVal = field === "cod_enabled" ? prod.cod_enabled !== false && prod.cod_enabled !== 0 : prod.online_payment_enabled !== false && prod.online_payment_enabled !== 0;
    try {
      await adminRequest(`/products/${prod.id}/flags`, {
        method: "PATCH",
        body: JSON.stringify({ [field]: !currentVal }),
      });
      await fetchAdminAll();
      showToast?.(`${label} ${!currentVal ? "allowed" : "disabled"} for ${prod.name}`);
    } catch (err) {
      showToast?.(err.message, "error");
    }
  };

  const handleAddLedger = async (e) => {
    e.preventDefault();
    if (!ledgerForm.amount || Number(ledgerForm.amount) <= 0) return;
    try {
      await adminRequest("/finance/logs", {
        method: "POST",
        body: JSON.stringify(ledgerForm),
      });
      setLedgerForm({
        entry_type: "Expense",
        source: SEAFOOD_EXPENSE_CATEGORIES[0],
        amount: "",
        description: "",
        entry_date: new Date().toISOString().split("T")[0],
      });
      await fetchAdminAll();
      showToast?.("Ledger entry recorded");
    } catch (err) {
      showToast?.(err.message, "error");
    }
  };

  return (
    <div className="space-y-5 text-xs">
      {/* KPI Overview Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-3xl border border-[#063B8D]/15">
          <span className="text-[11px] font-bold uppercase text-[#475569]">Orders Revenue</span>
          <p className="font-heading text-2xl font-extrabold text-[#063B8D] mt-1">
            ₹{summary.ordersRevenue.toLocaleString("en-IN")}
          </p>
        </div>
        <div className="bg-white p-5 rounded-3xl border border-[#063B8D]/15">
          <span className="text-[11px] font-bold uppercase text-[#475569]">Total Income</span>
          <p className="font-heading text-2xl font-extrabold text-[#0F172A] mt-1 flex items-center gap-1.5">
            <TrendingUp className="w-5 h-5 text-[#063B8D]" />
            <span>₹{summary.totalIncome.toLocaleString("en-IN")}</span>
          </p>
        </div>
        <div className="bg-white p-5 rounded-3xl border border-[#063B8D]/15">
          <span className="text-[11px] font-bold uppercase text-[#475569]">Total Expenses</span>
          <p className="font-heading text-2xl font-extrabold text-rose-600 mt-1 flex items-center gap-1.5">
            <TrendingDown className="w-5 h-5" />
            <span>₹{summary.totalExpense.toLocaleString("en-IN")}</span>
          </p>
        </div>
        <div className="bg-[#063B8D] text-white p-5 rounded-3xl">
          <span className="text-[11px] font-bold uppercase text-white/80">Net Balance</span>
          <p className="font-heading text-2xl font-extrabold mt-1">
            ₹{summary.netProfit.toLocaleString("en-IN")}
          </p>
        </div>
      </div>

      {/* Sub-Tabs */}
      <div className="bg-white p-2 rounded-full border border-[#063B8D]/15 inline-flex gap-1">
        <button
          type="button"
          onClick={() => setSubTab("gateways")}
          className={`px-4 py-2 rounded-full font-bold cursor-pointer ${
            subTab === "gateways" ? "bg-[#063B8D] text-white" : "text-[#475569]"
          }`}
        >
          Payment Gateways &amp; Product Controls
        </button>
        <button
          type="button"
          onClick={() => setSubTab("ledger")}
          className={`px-4 py-2 rounded-full font-bold cursor-pointer ${
            subTab === "ledger" ? "bg-[#063B8D] text-white" : "text-[#475569]"
          }`}
        >
          Income &amp; Expense Ledger
        </button>
      </div>

      {/* PAYMENT GATEWAYS (Matched to Valam Organics Level 1 + Level 2) */}
      {subTab === "gateways" && (
        <div className="space-y-5">
          {/* LEVEL 1: MASTER GLOBAL PAYMENT TOGGLES */}
          <div className="bg-white p-6 rounded-3xl border border-[#063B8D]/15 shadow-2xs space-y-4">
            <div>
              <span className="text-[11px] font-extrabold text-[#063B8D] uppercase tracking-wider">
                Level 1: Global Master Controls
              </span>
              <h3 className="font-heading text-lg font-extrabold text-[#0F172A] mt-0.5">
                Global Payment Methods (All Store Products)
              </h3>
              <p className="text-xs text-[#475569] mt-1">
                Toggle COD or Online Payments globally with a single click. When disabled globally, no product will offer that payment method at checkout.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-1">
              {/* Cash On Delivery Master */}
              <div
                className={`p-5 rounded-2xl border transition-all ${
                  isCodEnabled
                    ? "bg-[#F0F5FC] border-[#063B8D]/35 ring-1 ring-[#063B8D]/15"
                    : "bg-slate-50 border-slate-200"
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-12 h-12 rounded-2xl flex items-center justify-center text-white shadow-sm ${
                        isCodEnabled ? "bg-[#063B8D]" : "bg-slate-400"
                      }`}
                    >
                      <IndianRupee className="w-6 h-6" />
                    </div>
                    <div>
                      <h4 className="font-heading font-extrabold text-[#0F172A] text-sm">
                        Cash on Delivery (COD)
                      </h4>
                      <p className="text-xs text-[#475569] mt-0.5">
                        Global store-wide COD availability
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={togglingMaster}
                    onClick={() => handleToggleMaster("cod_enabled", !isCodEnabled, "COD")}
                    aria-label="Toggle Global COD"
                    className={`relative inline-flex h-7 w-14 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ${
                      isCodEnabled ? "bg-[#063B8D]" : "bg-slate-300"
                    }`}
                  >
                    <span
                      className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow-md transition duration-200 ${
                        isCodEnabled ? "translate-x-7" : "translate-x-0"
                      }`}
                    />
                  </button>
                </div>

                <div className="mt-4 pt-3 border-t border-[#063B8D]/10 flex items-center justify-between">
                  <span className="font-bold text-[#475569]">Global COD Status:</span>
                  <span
                    className={`font-extrabold px-2.5 py-0.5 rounded-full text-[11px] ${
                      isCodEnabled
                        ? "bg-white text-[#063B8D] border border-[#063B8D]/25"
                        : "bg-rose-100 text-rose-800 border border-rose-200"
                    }`}
                  >
                    {isCodEnabled ? "✓ Active Store-Wide" : "✕ Disabled Globally"}
                  </span>
                </div>
              </div>

              {/* Online Payment (Razorpay / UPI) Master */}
              <div
                className={`p-5 rounded-2xl border transition-all ${
                  isOnlineEnabled
                    ? "bg-[#F0F5FC] border-[#063B8D]/35 ring-1 ring-[#063B8D]/15"
                    : "bg-slate-50 border-slate-200"
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-12 h-12 rounded-2xl flex items-center justify-center text-white shadow-sm ${
                        isOnlineEnabled ? "bg-[#063B8D]" : "bg-slate-400"
                      }`}
                    >
                      <CreditCard className="w-6 h-6" />
                    </div>
                    <div>
                      <h4 className="font-heading font-extrabold text-[#0F172A] text-sm">
                        Online Payments (Razorpay / UPI)
                      </h4>
                      <p className="text-xs text-[#475569] mt-0.5">
                        Credit/Debit cards, UPI, GooglePay, NetBanking
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={togglingMaster}
                    onClick={() =>
                      handleToggleMaster("online_payment_enabled", !isOnlineEnabled, "Online Payments")
                    }
                    aria-label="Toggle Global Online Payments"
                    className={`relative inline-flex h-7 w-14 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ${
                      isOnlineEnabled ? "bg-[#063B8D]" : "bg-slate-300"
                    }`}
                  >
                    <span
                      className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow-md transition duration-200 ${
                        isOnlineEnabled ? "translate-x-7" : "translate-x-0"
                      }`}
                    />
                  </button>
                </div>

                <div className="mt-4 pt-3 border-t border-[#063B8D]/10 flex items-center justify-between">
                  <span className="font-bold text-[#475569]">Global Gateway Status:</span>
                  <span
                    className={`font-extrabold px-2.5 py-0.5 rounded-full text-[11px] ${
                      isOnlineEnabled
                        ? "bg-white text-[#063B8D] border border-[#063B8D]/25"
                        : "bg-rose-100 text-rose-800 border border-rose-200"
                    }`}
                  >
                    {isOnlineEnabled ? "✓ Active Store-Wide" : "✕ Disabled Globally"}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* LEVEL 2: PER-PRODUCT PAYMENT METHOD OVERRIDES */}
          <div className="bg-white p-6 rounded-3xl border border-[#063B8D]/15 shadow-2xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="text-[11px] font-extrabold text-[#063B8D] uppercase tracking-wider">
                  Level 2: Per-Product Payment Toggles
                </span>
                <h3 className="font-heading text-lg font-extrabold text-[#0F172A] mt-0.5">
                  Individual Product Payment Controls
                </h3>
                <p className="text-xs text-[#475569]">
                  Configure specific payment options (COD or Online) for individual seafood products.
                </p>
              </div>

              <div className="relative w-full sm:w-64">
                <Search className="w-4 h-4 text-[#475569] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Filter products..."
                  value={productSearch}
                  onChange={(e) => setProductSearch(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 bg-[#F0F5FC] border border-[#063B8D]/15 rounded-xl text-xs font-medium text-[#0F172A] focus:outline-none focus:border-[#063B8D]"
                />
              </div>
            </div>

            <div className="border border-[#063B8D]/15 rounded-2xl overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#F0F5FC] text-[#475569] uppercase tracking-wider font-bold border-b border-[#063B8D]/10">
                  <tr>
                    <th className="py-3 px-4">Product Name &amp; Category</th>
                    <th className="py-3 px-4">Price</th>
                    <th className="py-3 px-4 text-center">COD Option</th>
                    <th className="py-3 px-4 text-center">Online Payment Option</th>
                    <th className="py-3 px-4 text-right">Summary Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F0F5FC] text-[#0F172A]">
                  {filteredProducts.length === 0 ? (
                    <tr>
                      <td colSpan="5" className="py-8 text-center text-[#475569]">
                        No products available. Add seafood products to configure per-item payment rules.
                      </td>
                    </tr>
                  ) : (
                    filteredProducts.map((prod) => {
                      const isProdCod = prod.cod_enabled !== false && prod.cod_enabled !== 0;
                      const isProdOnline =
                        prod.online_payment_enabled !== false && prod.online_payment_enabled !== 0;
                      return (
                        <tr key={prod.id} className="hover:bg-[#F0F5FC]/45 transition-colors">
                          <td className="py-3 px-4">
                            <p className="font-bold text-[#0F172A]">{prod.name}</p>
                            <span className="text-[11px] text-[#475569]">
                              {prod.category_name || "Seafood"}
                            </span>
                          </td>
                          <td className="py-3 px-4 font-bold">₹{prod.price || 0}</td>
                          <td className="py-3 px-4 text-center">
                            <button
                              type="button"
                              onClick={() => handleToggleProductFlag(prod, "cod_enabled", "COD")}
                              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
                                isProdCod
                                  ? "bg-[#F0F5FC] text-[#063B8D] border-[#063B8D]/30 hover:bg-[#063B8D] hover:text-white"
                                  : "bg-slate-100 text-[#475569] border-slate-200"
                              }`}
                            >
                              {isProdCod ? "✓ COD Allowed" : "✕ COD Off"}
                            </button>
                          </td>
                          <td className="py-3 px-4 text-center">
                            <button
                              type="button"
                              onClick={() =>
                                handleToggleProductFlag(prod, "online_payment_enabled", "Online Payment")
                              }
                              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
                                isProdOnline
                                  ? "bg-[#063B8D] text-white border-[#063B8D]"
                                  : "bg-slate-100 text-[#475569] border-slate-200"
                              }`}
                            >
                              {isProdOnline ? "✓ Online Allowed" : "✕ Online Off"}
                            </button>
                          </td>
                          <td className="py-3 px-4 text-right font-bold text-[#475569]">
                            {isProdCod && isProdOnline
                              ? "Both Active"
                              : isProdCod
                              ? "COD Only"
                              : isProdOnline
                              ? "Prepaid Only"
                              : "Disabled"}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* INCOME & EXPENSE LEDGER */}
      {subTab === "ledger" && (
        <div className="space-y-5">
          <form
            onSubmit={handleAddLedger}
            className="bg-white p-5 rounded-3xl border border-[#063B8D]/15 grid grid-cols-1 sm:grid-cols-5 gap-3 items-end"
          >
            <div>
              <label className="block font-bold mb-1">Type</label>
              <select
                value={ledgerForm.entry_type}
                onChange={(e) => {
                  const nextType = e.target.value;
                  setLedgerForm((p) => ({
                    ...p,
                    entry_type: nextType,
                    source:
                      nextType === "Income"
                        ? SEAFOOD_INCOME_CATEGORIES[0]
                        : SEAFOOD_EXPENSE_CATEGORIES[0],
                  }));
                }}
                className="w-full px-3 py-2 rounded-xl bg-[#F0F5FC] border border-[#063B8D]/15 font-bold"
              >
                <option value="Expense">Expense</option>
                <option value="Income">Income</option>
              </select>
            </div>
            <div>
              <label className="block font-bold mb-1">Category / Source</label>
              <select
                value={ledgerForm.source}
                onChange={(e) => setLedgerForm((p) => ({ ...p, source: e.target.value }))}
                className="w-full px-3 py-2 rounded-xl bg-[#F0F5FC] border border-[#063B8D]/15 font-semibold"
              >
                {(ledgerForm.entry_type === "Income"
                  ? SEAFOOD_INCOME_CATEGORIES
                  : SEAFOOD_EXPENSE_CATEGORIES
                ).map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-bold mb-1">Amount (₹)</label>
              <input
                type="number"
                required
                value={ledgerForm.amount}
                onChange={(e) => setLedgerForm((p) => ({ ...p, amount: e.target.value }))}
                className="w-full px-3 py-2 rounded-xl bg-[#F0F5FC] border border-[#063B8D]/15 font-mono"
              />
            </div>
            <div>
              <label className="block font-bold mb-1">Notes</label>
              <input
                type="text"
                value={ledgerForm.description}
                onChange={(e) => setLedgerForm((p) => ({ ...p, description: e.target.value }))}
                className="w-full px-3 py-2 rounded-xl bg-[#F0F5FC] border border-[#063B8D]/15"
              />
            </div>
            <button
              type="submit"
              className="py-2 px-4 rounded-full bg-[#063B8D] text-white font-bold inline-flex items-center justify-center gap-1 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add Entry</span>
            </button>
          </form>

          <div className="bg-white rounded-3xl border border-[#063B8D]/15 overflow-hidden">
            <table className="w-full text-left">
              <thead className="bg-[#F0F5FC] text-[#475569] uppercase font-bold">
                <tr>
                  <th className="py-3 px-4">Type</th>
                  <th className="py-3 px-4">Source</th>
                  <th className="py-3 px-4">Notes</th>
                  <th className="py-3 px-4">Amount</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0F5FC]">
                {adminFinanceLogs.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="py-8 text-center text-[#475569]">
                      No income or expense entries recorded yet.
                    </td>
                  </tr>
                ) : (
                  adminFinanceLogs.map((log) => (
                    <tr key={log.id}>
                      <td className="py-3 px-4 font-bold">{log.entry_type}</td>
                      <td className="py-3 px-4">{log.source}</td>
                      <td className="py-3 px-4 text-[#475569]">{log.description || "—"}</td>
                      <td className="py-3 px-4 font-mono font-bold">₹{log.amount}</td>
                      <td className="py-3 px-4 text-right">
                        <button
                          type="button"
                          onClick={async () => {
                            await adminRequest(`/finance/logs/${log.id}`, { method: "DELETE" });
                            await fetchAdminAll();
                          }}
                          className="text-rose-600 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4 inline" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
