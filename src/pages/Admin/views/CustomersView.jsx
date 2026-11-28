import React, { useState, useMemo } from "react";
import {
  Users2,
  Search,
  Filter,
  MapPin,
  Phone,
  Mail,
  ShoppingBag,
  Award,
  Crown,
  Sparkles,
  MessageCircle,
  Eye,
  Calendar,
  IndianRupee,
  ChevronRight,
  TrendingUp,
  XCircle,
} from "lucide-react";
import { useStore } from "../../../context/storecontext";

const TN_DISTRICTS = [
  "All Districts",
  "Tirunelveli",
  "Chennai",
  "Madurai",
  "Coimbatore",
  "Salem",
  "Tiruchirappalli",
  "Erode",
  "Tiruppur",
];

export default function CustomersView({ subTab = "customers_directory", showToast }) {
  const { orders = [], customers = [] } = useStore();
  const [activeTab, setActiveTab] = useState(subTab);
  const [selectedDistrict, setSelectedDistrict] = useState("All Districts");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [historyModalOpen, setHistoryModalOpen] = useState(false);

  React.useEffect(() => {
    if (subTab) setActiveTab(subTab);
  }, [subTab]);

  // Aggregate customer details dynamically from live orders & profiles
  const customerList = useMemo(() => {
    const map = new Map();

    orders.forEach((order) => {
      const phone = String(order.customer_phone || order.shipping_address?.phone || "").replace(/\D/g, "").slice(-10);
      const name = order.customer_name || order.shipping_address?.full_name || "Valued Customer";
      const email = order.customer_email || (phone ? `customer_${phone.slice(-4)}@valam.in` : "support@valam.in");
      const district = order.shipping_address?.district || order.district || order.city || "Tamil Nadu";
      const key = phone || email || name;

      if (!map.has(key)) {
        map.set(key, {
          id: `CUST-${1000 + map.size + 1}`,
          name,
          phone,
          email,
          district,
          totalOrders: 0,
          totalSpent: 0,
          lastOrderDate: order.created_at || "Recently",
          orders: [],
        });
      }

      const record = map.get(key);
      record.totalOrders += 1;
      record.totalSpent += Number(order.total_amount || order.subtotal || 0);
      record.orders.push(order);
    });

    // Merge registered customers if they haven't placed an order yet
    (customers || []).forEach((c) => {
      const phone = String(c.phone || "").replace(/\D/g, "").slice(-10);
      const key = phone || c.name || c.id;
      if (!map.has(key)) {
        map.set(key, {
          id: String(c.id).startsWith("CUST-") ? c.id : `CUST-${1000 + map.size + 1}`,
          name: c.name || c.full_name || "Customer",
          phone: c.phone || "",
          email: c.email || (phone ? `customer_${phone.slice(-4)}@valam.in` : "patron@valam.in"),
          district: c.district || c.city || "Tamil Nadu",
          totalOrders: Number(c.total_orders || 0),
          totalSpent: Number(c.total_spent || 0),
          lastOrderDate: c.last_order_date ? new Date(c.last_order_date).toISOString().split("T")[0] : "Recently",
          orders: [],
        });
      }
    });

    return Array.from(map.values());
  }, [orders, customers]);

  // Regular / Loyal customers (>= 3 orders)
  const regularCustomers = useMemo(() => {
    return customerList.filter((c) => c.totalOrders >= 2);
  }, [customerList]);

  // Filtered customer list
  const filteredCustomers = useMemo(() => {
    const base = activeTab === "regular_customers" ? regularCustomers : customerList;

    return base.filter((c) => {
      // District filter
      if (selectedDistrict !== "All Districts") {
        if (!c.district.toLowerCase().includes(selectedDistrict.toLowerCase())) return false;
      }
      // Search
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        if (
          !String(c.name || "").toLowerCase().includes(q) &&
          !String(c.phone || "").toLowerCase().includes(q) &&
          !String(c.email || "").toLowerCase().includes(q) &&
          !String(c.id || "").toLowerCase().includes(q)
        ) {
          return false;
        }
      }
      return true;
    });
  }, [activeTab, customerList, regularCustomers, selectedDistrict, searchQuery]);

  // District count calculation
  const districtCounts = useMemo(() => {
    const counts = { "All Districts": customerList.length };
    customerList.forEach((c) => {
      counts[c.district] = (counts[c.district] || 0) + 1;
    });
    return counts;
  }, [customerList]);

  // Open direct WhatsApp
  const handleOpenWhatsAppChat = (customer) => {
    const phone = String(customer.phone || "").replace(/\D/g, "").slice(-10);
    if (!phone) {
      if (showToast) showToast("Customer phone number not available.");
      return;
    }
    const msg = `Vanakkam ${customer.name}! 🌿 Greetings from Valam Pure Organics. We noticed you are one of our esteemed patrons. How may we assist you today?`;
    window.open(`https://wa.me/91${phone}?text=${encodeURIComponent(msg)}`, "_blank");
  };

  return (
    <div className="space-y-6">
      {/* ─────────────────────────────────────────────────────────────
          1. SEARCH & CONTROLS BAR (Clean & Streamlined)
      ───────────────────────────────────────────────────────────── */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-white p-4 rounded-3xl border border-stone-200/80 shadow-xs">
        <div>
          <h3 className="font-extrabold text-stone-900 text-sm">
            {activeTab === "regular_customers" ? "Loyal & Repeat Patrons" : "All Registered Customers"}
          </h3>
          <p className="text-xs text-stone-400 font-medium">
            {activeTab === "regular_customers"
              ? `${regularCustomers.length} repeat buyers with high customer lifetime value`
              : `${customerList.length} total shoppers across Tamil Nadu districts`}
          </p>
        </div>

        {/* Search */}
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by customer name, phone, ID..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs font-medium text-stone-800 focus:outline-none focus:ring-2 focus:ring-[#008000]/20 focus:border-[#008000]"
          />
        </div>
      </div>

      {/* ─────────────────────────────────────────────────────────────
          2. DISTRICT SEPARATION FILTER
      ───────────────────────────────────────────────────────────── */}
      <div className="bg-white p-4 rounded-3xl border border-stone-200/80 shadow-xs space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-xs font-extrabold text-stone-700 uppercase tracking-wider flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-[#008000]" />
            District-Wise Customer Distribution
          </span>
          <span className="text-xs text-stone-400 font-medium">Filter patrons by regional clusters</span>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          {TN_DISTRICTS.map((district) => {
            const count = districtCounts[district] || 0;
            const isSelected = selectedDistrict === district;
            return (
              <button
                key={district}
                onClick={() => setSelectedDistrict(district)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap flex items-center gap-2 cursor-pointer ${
                  isSelected
                    ? "bg-[#008000] text-white shadow-sm ring-1 ring-[#5BFF50]/40"
                    : "bg-stone-50 text-stone-600 hover:bg-stone-100 border border-stone-200"
                }`}
              >
                <span>{district}</span>
                <span
                  className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                    isSelected ? "bg-white/20 text-white" : "bg-stone-200 text-stone-700"
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* ─────────────────────────────────────────────────────────────
          3. REGULAR CUSTOMER HIGHLIGHT CARDS (Shown on Regular tab)
      ───────────────────────────────────────────────────────────── */}
      {activeTab === "regular_customers" && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-gradient-to-br from-amber-500/10 to-amber-600/5 p-5 rounded-3xl border border-amber-200/80 flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-amber-500 text-white flex items-center justify-center font-bold shadow-md shadow-amber-500/20">
              <Crown className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs font-bold text-amber-800 uppercase tracking-wider">Gold Patrons (5+ Orders)</p>
              <p className="text-2xl font-black text-amber-950 mt-0.5">
                {customerList.filter((c) => c.totalOrders >= 5).length}
              </p>
              <p className="text-[11px] text-amber-700 mt-0.5">Highest lifetime customer loyalty</p>
            </div>
          </div>

          <div className="bg-gradient-to-br from-emerald-500/10 to-emerald-600/5 p-5 rounded-3xl border border-emerald-200/80 flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-emerald-600 text-white flex items-center justify-center font-bold shadow-md shadow-emerald-600/20">
              <ShoppingBag className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs font-bold text-emerald-800 uppercase tracking-wider">Repeat Order Revenue</p>
              <p className="text-2xl font-black text-emerald-950 mt-0.5">
                ₹{regularCustomers.reduce((acc, c) => acc + c.totalSpent, 0).toLocaleString("en-IN")}
              </p>
              <p className="text-[11px] text-emerald-700 mt-0.5">From {regularCustomers.length} frequent shoppers</p>
            </div>
          </div>

          <div className="bg-gradient-to-br from-blue-500/10 to-blue-600/5 p-5 rounded-3xl border border-blue-200/80 flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-blue-600 text-white flex items-center justify-center font-bold shadow-md shadow-blue-600/20">
              <TrendingUp className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs font-bold text-blue-800 uppercase tracking-wider">Average Reorder Value</p>
              <p className="text-2xl font-black text-blue-950 mt-0.5">
                ₹{regularCustomers.length > 0 ? Math.round(regularCustomers.reduce((acc, c) => acc + c.totalSpent, 0) / regularCustomers.reduce((acc, c) => acc + c.totalOrders, 0)).toLocaleString("en-IN") : "0"}
              </p>
              <p className="text-[11px] text-blue-700 mt-0.5">Basket size of loyal patrons</p>
            </div>
          </div>
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          4. CUSTOMERS TABLE
      ───────────────────────────────────────────────────────────── */}
      <div className="bg-white rounded-3xl border border-stone-200/80 shadow-xs overflow-hidden">
        {filteredCustomers.length === 0 ? (
          <div className="p-12 text-center text-stone-400">
            <Users2 className="w-12 h-12 mx-auto mb-3 opacity-30 text-[#008000]" />
            <p className="text-base font-bold text-stone-700">No Customers Found</p>
            <p className="text-xs text-stone-500 mt-1">Adjust your district filter or search terms.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-stone-50/80 text-stone-500 uppercase tracking-wider font-bold border-b border-stone-200">
                <tr>
                  <th className="py-3.5 px-4">Customer ID</th>
                  <th className="py-3.5 px-4">Name & Contact</th>
                  <th className="py-3.5 px-4">District / City</th>
                  <th className="py-3.5 px-4">Total Orders</th>
                  <th className="py-3.5 px-4">Lifetime Spend</th>
                  <th className="py-3.5 px-4">Loyalty Tier</th>
                  <th className="py-3.5 px-4">Last Active</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 text-stone-700">
                {filteredCustomers.length === 0 ? (
                  <tr>
                    <td colSpan="8" className="py-12 text-center text-xs text-stone-400 font-medium">
                      No customer records found matching your filter.
                    </td>
                  </tr>
                ) : (
                  filteredCustomers.map((c) => {
                  const isGold = c.totalOrders >= 5;
                  const isSilver = c.totalOrders >= 3 && c.totalOrders < 5;

                  return (
                    <tr key={c.id} className="hover:bg-stone-50/60 transition-colors">
                      <td className="py-3.5 px-4 font-bold text-stone-900">{c.id}</td>
                      <td className="py-3.5 px-4">
                        <span className="font-bold text-stone-900 block">{c.name}</span>
                        <div className="flex items-center gap-2 mt-0.5 text-[11px] text-stone-500 font-medium">
                          <span className="flex items-center gap-1">
                            <Phone className="w-3 h-3 text-stone-400" />
                            {c.phone || "No phone"}
                          </span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-800 font-bold text-[11px] border border-emerald-200">
                          <MapPin className="w-3 h-3 text-emerald-600" />
                          {c.district}
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="font-extrabold text-stone-900 text-sm">
                          {c.totalOrders} Order{c.totalOrders !== 1 ? "s" : ""}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 font-extrabold text-[#008000] text-sm">
                        ₹{c.totalSpent.toLocaleString("en-IN")}
                      </td>
                      <td className="py-3.5 px-4">
                        {isGold ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-300 font-bold text-[10px]">
                            <Crown className="w-3 h-3 text-amber-600" />
                            Gold Patron
                          </span>
                        ) : isSilver ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-stone-100 text-stone-800 border border-stone-300 font-bold text-[10px]">
                            <Award className="w-3 h-3 text-stone-500" />
                            Silver Harvest
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-bold text-[10px]">
                            <Sparkles className="w-3 h-3 text-emerald-500" />
                            Organic Sprout
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-stone-500 text-[11px]">
                        {c.lastOrderDate}
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {/* WhatsApp Chat */}
                          <button
                            onClick={() => handleOpenWhatsAppChat(c)}
                            title="Chat on WhatsApp"
                            className="p-2 rounded-xl bg-emerald-50 text-emerald-700 hover:bg-emerald-600 hover:text-white transition-all cursor-pointer border border-emerald-200"
                          >
                            <MessageCircle className="w-4 h-4" />
                          </button>

                          {/* View Order History */}
                          <button
                            onClick={() => {
                              setSelectedCustomer(c);
                              setHistoryModalOpen(true);
                            }}
                            title="View Orders History"
                            className="p-2 rounded-xl bg-stone-100 text-stone-700 hover:bg-stone-900 hover:text-white transition-all cursor-pointer"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                }))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ─────────────────────────────────────────────────────────────
          MODAL: CUSTOMER ORDER HISTORY
      ───────────────────────────────────────────────────────────── */}
      {historyModalOpen && selectedCustomer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-stone-200 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-stone-100">
              <div>
                <span className="text-xs font-bold text-[#008000]">{selectedCustomer.id}</span>
                <h3 className="text-base font-extrabold text-stone-900">{selectedCustomer.name}'s Order History</h3>
              </div>
              <button
                onClick={() => setHistoryModalOpen(false)}
                className="p-1 rounded-lg text-stone-400 hover:text-stone-700 hover:bg-stone-100"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 bg-stone-50 p-3.5 rounded-2xl border border-stone-200 text-xs">
              <div>
                <p className="text-stone-500 text-[10px] uppercase font-bold">Total Spent</p>
                <p className="text-base font-extrabold text-stone-900">₹{selectedCustomer.totalSpent.toLocaleString("en-IN")}</p>
              </div>
              <div>
                <p className="text-stone-500 text-[10px] uppercase font-bold">Total Orders Placed</p>
                <p className="text-base font-extrabold text-stone-900">{selectedCustomer.totalOrders}</p>
              </div>
            </div>

            <div className="space-y-2 max-h-60 overflow-y-auto">
              {selectedCustomer.orders.length === 0 ? (
                <p className="text-xs text-stone-500 text-center py-4">No order records attached directly.</p>
              ) : (
                selectedCustomer.orders.map((ord, i) => (
                  <div key={i} className="flex items-center justify-between p-3 rounded-xl bg-stone-50 border border-stone-200/80 text-xs">
                    <div>
                      <p className="font-bold text-stone-900">#{ord.id}</p>
                      <p className="text-[11px] text-stone-500">{ord.created_at || "Recent"}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-extrabold text-[#008000]">₹{ord.total_amount}</p>
                      <span className="text-[10px] font-bold text-stone-600 capitalize">{ord.status}</span>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="flex justify-end pt-2">
              <button
                onClick={() => setHistoryModalOpen(false)}
                className="px-5 py-2 bg-stone-900 hover:bg-stone-800 text-white text-xs font-bold rounded-xl cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
