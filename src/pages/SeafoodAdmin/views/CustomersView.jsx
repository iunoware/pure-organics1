import { useState, useMemo } from "react";
import { Search, Crown, Users } from "lucide-react";
import { useSeafood } from "../../../context/SeafoodContext";

export default function CustomersView() {
  const { adminCustomers } = useSeafood();
  const [segment, setSegment] = useState("all"); // all | regular
  const [searchTerm, setSearchTerm] = useState("");

  const regularCustomers = useMemo(
    () => adminCustomers.filter((c) => Number(c.orders_count || 0) >= 2),
    [adminCustomers]
  );

  const displayed = useMemo(() => {
    const base = segment === "regular" ? regularCustomers : adminCustomers;
    if (!searchTerm.trim()) return base;
    const q = searchTerm.toLowerCase();
    return base.filter(
      (c) =>
        String(c.name || "").toLowerCase().includes(q) ||
        String(c.phone || "").toLowerCase().includes(q) ||
        String(c.city || "").toLowerCase().includes(q) ||
        String(c.pincode || "").toLowerCase().includes(q)
    );
  }, [segment, regularCustomers, adminCustomers, searchTerm]);

  return (
    <div className="space-y-5 text-xs">
      <div className="bg-white p-4 rounded-3xl border border-[#063B8D]/15 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="inline-flex gap-2 bg-[#F0F5FC] p-1 rounded-full">
          <button
            type="button"
            onClick={() => setSegment("all")}
            className={`px-4 py-2 rounded-full font-bold inline-flex items-center gap-1.5 cursor-pointer ${
              segment === "all" ? "bg-[#063B8D] text-white" : "text-[#475569]"
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>Customer Directory ({adminCustomers.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setSegment("regular")}
            className={`px-4 py-2 rounded-full font-bold inline-flex items-center gap-1.5 cursor-pointer ${
              segment === "regular" ? "bg-[#063B8D] text-white" : "text-[#475569]"
            }`}
          >
            <Crown className="w-3.5 h-3.5" />
            <span>Regular Customers ({regularCustomers.length})</span>
          </button>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-[#475569] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search name, phone, pincode..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 rounded-full bg-[#F0F5FC] border border-[#063B8D]/15"
          />
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-[#063B8D]/15 overflow-hidden">
        {displayed.length === 0 ? (
          <p className="p-10 text-center text-[#475569]">No customers found in this segment.</p>
        ) : (
          <table className="w-full text-left">
            <thead className="bg-[#F0F5FC] text-[#475569] uppercase font-bold">
              <tr>
                <th className="py-3 px-4">Customer</th>
                <th className="py-3 px-4">Phone</th>
                <th className="py-3 px-4">City / Pincode</th>
                <th className="py-3 px-4">Order Count</th>
                <th className="py-3 px-4">Total Spend</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0F5FC]">
              {displayed.map((c) => (
                <tr key={c.id} className="hover:bg-[#F0F5FC]/50">
                  <td className="py-3 px-4 font-bold text-[#0F172A]">{c.name || "Customer"}</td>
                  <td className="py-3 px-4 font-mono">{c.phone}</td>
                  <td className="py-3 px-4">
                    {c.city} {c.pincode}
                  </td>
                  <td className="py-3 px-4 font-mono font-bold text-[#063B8D]">{c.orders_count}</td>
                  <td className="py-3 px-4 font-mono font-extrabold">
                    ₹{Number(c.total_spent || 0).toLocaleString("en-IN")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
