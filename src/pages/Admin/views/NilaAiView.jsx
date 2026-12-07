import React, { useState, useMemo } from "react";
import {
  Sparkles,
  Search,
  Filter,
  MessageCircle,
  Clock,
  User,
  Phone,
  HelpCircle,
  CheckCircle2,
  Send,
  Calendar,
  Layers,
  ChevronDown,
} from "lucide-react";
import { useStore } from "../../../context/storecontext";

const INQUIRY_CATEGORIES = [
  "All Categories",
  "Cooking Oil Selection",
  "Health & Diabetic Nutrition",
  "Delivery & Logistics",
  "Gifting & Combos",
  "Dosage & Ayurvedic Benefits",
];

export default function NilaAiView({ subTab = "chat_logs", showToast }) {
  const { nilaAiLogs = [] } = useStore();
  const [selectedCategory, setSelectedCategory] = useState("All Categories");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedLog, setSelectedLog] = useState(null);

  // Filter inquiries
  const filteredLogs = useMemo(() => {
    return nilaAiLogs.filter((log) => {
      if (selectedCategory !== "All Categories" && log.category !== selectedCategory) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        if (
          !log.query.toLowerCase().includes(q) &&
          !log.answer.toLowerCase().includes(q) &&
          !String(log.customerPhone || "").includes(q)
        ) {
          return false;
        }
      }
      return true;
    });
  }, [nilaAiLogs, selectedCategory, searchQuery]);

  // Direct WhatsApp followup
  const handleFollowupWhatsApp = (log) => {
    const cleanPhone = String(log.customerPhone || "").replace(/\D/g, "").slice(-10);
    if (!cleanPhone) {
      if (showToast) showToast("Customer phone not available");
      return;
    }
    const msg = `Vanakkam! 🌿 Greetings from Valam Pure Organics. We noticed you recently consulted Nila AI regarding: "${log.query}". 

Would you like personal guidance from our oil masters or help placing an order? We are happy to help!`;

    window.open(`https://wa.me/91${cleanPhone}?text=${encodeURIComponent(msg)}`, "_blank");
  };

  return (
    <div className="space-y-6">
      {/* ─────────────────────────────────────────────────────────────
          1. HEADER & AI SUMMARY CARD
      ───────────────────────────────────────────────────────────── */}
      <div className="bg-gradient-to-r from-emerald-600 to-teal-700 text-white p-6 rounded-3xl shadow-lg shadow-emerald-900/20 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-white/10 backdrop-blur-md flex items-center justify-center font-bold text-white border border-white/20">
            <Sparkles className="w-7 h-7 text-[#D8F2CA]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-xl font-black tracking-tight">Nila AI Customer Inquiries Hub</h3>
              <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-[#D8F2CA] text-[#1D4708]">
                AI 2.0 Live
              </span>
            </div>
            <p className="text-xs text-[#ECF9E5] mt-1 max-w-xl">
              Real-time audit log of conversational queries asked by shoppers to Nila AI assistant across Tamil & English. Monitor customer questions, oil recommendations, and health advisory dialogues.
            </p>
          </div>
        </div>

        <div className="bg-white/10 backdrop-blur-md px-4 py-3 rounded-2xl border border-white/20 text-center">
          <span className="text-[10px] uppercase font-bold text-[#D8F2CA] block">Total Queries Handled</span>
          <span className="text-2xl font-black text-white">{nilaAiLogs.length}</span>
        </div>
      </div>

      {/* ─────────────────────────────────────────────────────────────
          2. FILTER & SEARCH STRIP
      ───────────────────────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-4 rounded-3xl border border-stone-200/80 shadow-xs">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
          {INQUIRY_CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                selectedCategory === cat
                  ? "bg-[#409715] text-white shadow-sm"
                  : "bg-stone-50 text-stone-600 hover:bg-stone-100 border border-stone-200"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search inquiries or customer..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs font-medium text-stone-800 focus:outline-none focus:ring-2 focus:ring-[#409715]/20 focus:border-[#409715]"
          />
        </div>
      </div>

      {/* ─────────────────────────────────────────────────────────────
          3. INQUIRIES LOG LIST
      ───────────────────────────────────────────────────────────── */}
      <div className="space-y-4">
        {filteredLogs.length === 0 ? (
          <div className="bg-white rounded-3xl border border-stone-200/80 p-12 text-center text-stone-400">
            <Sparkles className="w-12 h-12 mx-auto mb-3 opacity-30 text-[#409715]" />
            <p className="text-base font-bold text-stone-700">No Nila AI Inquiries Found</p>
            <p className="text-xs text-stone-500 mt-1">Try another category filter or search query.</p>
          </div>
        ) : (
          filteredLogs.map((log) => (
            <div
              key={log.id}
              className="bg-white rounded-3xl p-5 border border-stone-200/80 shadow-xs hover:border-[#409715]/40 transition-all space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-800 font-extrabold text-[10px] border border-emerald-200">
                    {log.category}
                  </span>
                  <span className="text-xs text-stone-400 font-medium flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {log.date}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-xs text-stone-500 font-bold flex items-center gap-1">
                    <Phone className="w-3 h-3 text-stone-400" />
                    +91 {log.customerPhone || "Visitor"}
                  </span>
                  <button
                    onClick={() => handleFollowupWhatsApp(log)}
                    className="flex items-center gap-1.5 px-3 py-1 rounded-xl bg-emerald-50 text-emerald-700 hover:bg-emerald-600 hover:text-white border border-emerald-300 text-xs font-bold transition-all cursor-pointer"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>WhatsApp Follow-up</span>
                  </button>
                </div>
              </div>

              {/* Customer Query */}
              <div className="flex items-start gap-3 bg-stone-50 p-3.5 rounded-2xl border border-stone-200/70">
                <div className="w-7 h-7 rounded-lg bg-stone-300 text-stone-700 flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">
                  <HelpCircle className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-[11px] font-bold text-stone-400 uppercase tracking-wider">Customer Asked</p>
                  <p className="text-xs font-bold text-stone-900 mt-0.5 leading-relaxed">
                    "{log.query}"
                  </p>
                </div>
              </div>

              {/* AI Answer */}
              <div className="flex items-start gap-3 bg-emerald-50/50 p-3.5 rounded-2xl border border-emerald-200/70">
                <div className="w-7 h-7 rounded-lg bg-[#409715] text-white flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-[11px] font-bold text-emerald-800 uppercase tracking-wider">Nila AI Response</p>
                  <p className="text-xs font-medium text-stone-800 mt-0.5 leading-relaxed">
                    {log.answer}
                  </p>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
