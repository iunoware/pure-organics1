import { useState, useMemo } from "react";
import { Plus, Search, Sparkles, Pencil, Trash2 } from "lucide-react";
import { useSeafood } from "../../../context/SeafoodContext";
import { resolveMediaUrl } from "../../../utils/resolveMedia";
import ProductFormModal from "./ProductFormModal";

export default function ProductsView({ showToast }) {
  const { products, categories, adminRequest, fetchAdminAll } = useSeafood();
  const [searchTerm, setSearchTerm] = useState("");
  const [catFilter, setCatFilter] = useState("all");
  const [onlyMothers, setOnlyMothers] = useState(false);
  const [modalState, setModalState] = useState({ open: false, product: null });

  const filtered = useMemo(() => {
    return products.filter((p) => {
      if (onlyMothers && !p.mothers_special) return false;
      if (catFilter !== "all" && Number(p.category_id) !== Number(catFilter)) return false;
      if (searchTerm.trim()) {
        const q = searchTerm.toLowerCase();
        if (
          !String(p.name || "").toLowerCase().includes(q) &&
          !String(p.category_name || "").toLowerCase().includes(q)
        ) {
          return false;
        }
      }
      return true;
    });
  }, [products, catFilter, searchTerm, onlyMothers]);

  const handleToggleFlag = async (prod, field) => {
    try {
      await adminRequest(`/products/${prod.id}/flags`, {
        method: "PATCH",
        body: JSON.stringify({ [field]: !prod[field] }),
      });
      await fetchAdminAll();
      showToast?.(`Updated ${prod.name}`);
    } catch (err) {
      showToast?.(err.message, "error");
    }
  };

  const handleDelete = async (id) => {
    try {
      await adminRequest(`/products/${id}`, { method: "DELETE" });
      await fetchAdminAll();
      showToast?.("Product deleted");
    } catch (err) {
      showToast?.(err.message, "error");
    }
  };

  return (
    <div className="space-y-5">
      <div className="bg-white p-4 rounded-3xl border border-[#063B8D]/15 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <select
            value={catFilter}
            onChange={(e) => setCatFilter(e.target.value)}
            className="px-3.5 py-2 rounded-full bg-[#F0F5FC] border border-[#063B8D]/15 font-bold text-[#0F172A]"
          >
            <option value="all">All Categories ({products.length})</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setOnlyMothers((v) => !v)}
            className={`inline-flex items-center gap-1 px-3.5 py-2 rounded-full font-bold border cursor-pointer ${
              onlyMothers
                ? "bg-[#063B8D] text-white border-[#063B8D]"
                : "bg-[#F0F5FC] text-[#063B8D] border-[#063B8D]/15"
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Mother&apos;s Special</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-[#475569] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search products..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2 rounded-full bg-[#F0F5FC] border border-[#063B8D]/15 text-xs"
            />
          </div>

          <button
            type="button"
            onClick={() => setModalState({ open: true, product: null })}
            className="px-4 py-2 rounded-full bg-[#063B8D] hover:bg-[#042A66] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Product</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
        {filtered.map((p) => {
          const approxPieces = p.approx_pieces_before_cleaning || p.approx_pieces || "";
          return (
            <div
              key={p.id}
              className="bg-white rounded-2xl border border-[#063B8D]/15 overflow-hidden shadow-2xs flex flex-col"
            >
              <div className="relative h-28 bg-[#F0F5FC]">
                {p.photo_url ? (
                  <img
                    src={resolveMediaUrl(p.photo_url)}
                    alt={p.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-[11px] font-bold text-[#475569]">
                    No Photo
                  </div>
                )}
                {p.mothers_special && (
                  <span className="absolute top-2 left-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#063B8D] text-white text-[9px] font-bold">
                    <Sparkles className="w-2.5 h-2.5" />
                    <span>Special</span>
                  </span>
                )}
                <span
                  className={`absolute top-2 right-2 px-2 py-0.5 rounded-full text-[9px] font-bold ${
                    p.is_available ? "bg-[#063B8D] text-white" : "bg-rose-600 text-white"
                  }`}
                >
                  {p.is_available ? "Available" : "Unavailable"}
                </span>
              </div>

              <div className="p-3 flex-1 flex flex-col justify-between gap-2 text-xs">
                <div className="space-y-1">
                  <span className="text-[9px] font-bold uppercase text-[#063B8D]">
                    {p.category_name || "Uncategorized"}
                  </span>
                  <h4 className="font-heading font-bold text-sm text-[#0F172A] leading-snug line-clamp-1">
                    {p.name}
                  </h4>
                  {approxPieces && (
                    <p className="text-[11px] text-[#475569]">
                      Approx. Pieces: <strong className="text-[#0F172A]">{approxPieces}</strong>
                    </p>
                  )}
                  <div className="flex items-center gap-1.5 pt-0.5">
                    <span className="font-heading font-extrabold text-sm text-[#0F172A]">₹{p.price}</span>
                    {Number(p.mrp) > Number(p.price) && (
                      <span className="text-[11px] line-through text-[#475569]">₹{p.mrp}</span>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-1.5 pt-2 border-t border-[#F0F5FC]">
                  <div className="flex flex-wrap gap-1">
                    <button
                      type="button"
                      onClick={() => handleToggleFlag(p, "is_available")}
                      className="px-2 py-1 rounded-full bg-[#F0F5FC] text-[#063B8D] text-[10px] font-bold cursor-pointer"
                    >
                      {p.is_available ? "Disable" : "Enable"}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleToggleFlag(p, "mothers_special")}
                      className={`px-2 py-1 rounded-full text-[10px] font-bold cursor-pointer ${
                        p.mothers_special ? "bg-[#063B8D] text-white" : "bg-[#F0F5FC] text-[#475569]"
                      }`}
                    >
                      Special
                    </button>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => setModalState({ open: true, product: p })}
                      className="p-1.5 rounded-lg bg-[#F0F5FC] text-[#063B8D] hover:bg-[#063B8D] hover:text-white cursor-pointer"
                    >
                      <Pencil className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(p.id)}
                      className="p-1.5 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-600 hover:text-white cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <ProductFormModal
        isOpen={modalState.open}
        editingProduct={modalState.product}
        onClose={() => setModalState({ open: false, product: null })}
        onSaved={fetchAdminAll}
        showToast={showToast}
      />
    </div>
  );
}
