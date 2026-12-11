import { useState, useEffect } from "react";
import { X, Upload, Trash2, Plus, Sparkles } from "lucide-react";
import { useSeafood } from "../../../context/SeafoodContext";
import { resolveMediaUrl } from "../../../utils/resolveMedia";

export default function ProductFormModal({
  isOpen,
  editingProduct,
  defaultCategoryId = "",
  onClose,
  onSaved,
  showToast,
}) {
  const { categories, adminRequest, uploadAdminMedia } = useSeafood();

  const [form, setForm] = useState({
    name: "",
    category_id: "",
    photo_url: "",
    approx_pieces: "",
    before_cleaning_weight: "500g",
    after_cleaning_weight: "360g",
    price: "",
    mrp: "",
    weight_options: [
      { weight: "250g", price: "", mrp: "" },
      { weight: "500g", price: "", mrp: "" },
      { weight: "1kg", price: "", mrp: "" },
    ],
    cutting_cleaning_options_text: "Whole Cleaned, Curry Cut, Steaks, Fillet, Uncleaned",
    default_quantity: 1,
    about_description: "",
    cooking_instructions: "",
    is_available: true,
    cod_enabled: true,
    mothers_special: false,
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    if (editingProduct) {
      const weights =
        Array.isArray(editingProduct.weight_options) && editingProduct.weight_options.length > 0
          ? editingProduct.weight_options
          : [{ weight: editingProduct.before_cleaning_weight || "500g", price: editingProduct.price || "", mrp: editingProduct.mrp || "" }];
      const cuts = Array.isArray(editingProduct.cutting_cleaning_options)
        ? editingProduct.cutting_cleaning_options.join(", ")
        : "Whole Cleaned, Curry Cut";
      setForm({
        name: editingProduct.name || "",
        category_id: editingProduct.category_id || defaultCategoryId || categories[0]?.id || "",
        photo_url: editingProduct.photo_url || "",
        approx_pieces:
          editingProduct.approx_pieces_before_cleaning || editingProduct.approx_pieces || "",
        before_cleaning_weight: editingProduct.before_cleaning_weight || "500g",
        after_cleaning_weight: editingProduct.after_cleaning_weight || "360g",
        price: editingProduct.price ?? "",
        mrp: editingProduct.mrp ?? "",
        weight_options: weights,
        cutting_cleaning_options_text: cuts,
        default_quantity: editingProduct.default_quantity ?? 1,
        about_description: editingProduct.about_description || "",
        cooking_instructions: editingProduct.cooking_instructions || "",
        is_available: editingProduct.is_available !== 0 && editingProduct.is_available !== false,
        cod_enabled: editingProduct.cod_enabled !== 0 && editingProduct.cod_enabled !== false,
        mothers_special: Boolean(editingProduct.mothers_special),
      });
    } else {
      setForm({
        name: "",
        category_id: defaultCategoryId || categories[0]?.id || "",
        photo_url: "",
        approx_pieces: "",
        before_cleaning_weight: "500g",
        after_cleaning_weight: "360g",
        price: "",
        mrp: "",
        weight_options: [
          { weight: "500g", price: "", mrp: "" },
          { weight: "1kg", price: "", mrp: "" },
        ],
        cutting_cleaning_options_text: "Whole Cleaned, Curry Cut, Steaks, Fillet",
        default_quantity: 1,
        about_description: "",
        cooking_instructions: "",
        is_available: true,
        cod_enabled: true,
        mothers_special: false,
      });
    }
  }, [isOpen, editingProduct, defaultCategoryId, categories]);

  if (!isOpen) return null;

  const handlePhotoSelect = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const url = await uploadAdminMedia(String(reader.result || ""), "product");
        setForm((p) => ({ ...p, photo_url: url }));
      } catch {
        setForm((p) => ({ ...p, photo_url: String(reader.result || "") }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleWeightRowChange = (idx, key, val) => {
    setForm((p) => ({
      ...p,
      weight_options: p.weight_options.map((w, i) => (i === idx ? { ...w, [key]: val } : w)),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const cleanedWeights = (form.weight_options || [])
        .filter((w) => String(w.weight || "").trim())
        .map((w) => ({
          weight: String(w.weight).trim(),
          price: Number(w.price || form.price || 0),
          mrp: Number(w.mrp || form.mrp || w.price || form.price || 0),
        }));
      const cuttingArr = form.cutting_cleaning_options_text
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);

      const payload = {
        ...form,
        category_id: form.category_id ? Number(form.category_id) : null,
        approx_pieces: form.approx_pieces || "",
        approx_pieces_before_cleaning: form.approx_pieces || "",
        approx_pieces_after_cleaning: "",
        price: Number(form.price || cleanedWeights[0]?.price || 0),
        mrp: Number(form.mrp || cleanedWeights[0]?.mrp || form.price || 0),
        stock_quantity: editingProduct?.stock_quantity ?? 999,
        default_quantity: Math.max(1, Number(form.default_quantity ?? 1)),
        weight_options: cleanedWeights,
        cutting_cleaning_options: cuttingArr,
      };

      let savedId = editingProduct?.id || null;
      if (editingProduct) {
        await adminRequest(`/products/${editingProduct.id}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
        showToast?.("Product updated successfully");
      } else {
        const created = await adminRequest("/products", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        savedId = created?.id || null;
        showToast?.("Product created successfully");
      }
      await onSaved?.({ id: savedId, isNew: !editingProduct });
      onClose();
    } catch (err) {
      showToast?.(err.message, "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0F172A]/60 backdrop-blur-xs">
      <div className="bg-white rounded-3xl max-w-3xl w-full p-6 shadow-2xl border border-[#063B8D]/20 max-h-[92vh] overflow-y-auto space-y-5">
        <div className="flex items-center justify-between pb-3 border-b border-[#F0F5FC]">
          <h3 className="font-heading font-extrabold text-lg text-[#0F172A]">
            {editingProduct ? "Edit Seafood Product" : "Add New Seafood Product"}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full bg-[#F0F5FC] text-[#063B8D] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          {/* Photo Upload + Basic Info */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-[#F0F5FC] rounded-2xl p-3 border border-[#063B8D]/15 flex flex-col items-center justify-center gap-2">
              {form.photo_url ? (
                <img
                  src={resolveMediaUrl(form.photo_url)}
                  alt="Preview"
                  className="w-full h-32 object-cover rounded-xl bg-white"
                />
              ) : (
                <div className="w-full h-32 rounded-xl bg-white border border-dashed border-[#063B8D]/30 flex items-center justify-center text-[#475569]">
                  No Photo
                </div>
              )}
              <div className="flex items-center gap-2 w-full">
                <label className="flex-1 py-1.5 px-2 rounded-xl bg-[#063B8D] text-white font-bold text-center cursor-pointer inline-flex items-center justify-center gap-1">
                  <Upload className="w-3.5 h-3.5" />
                  <span>{form.photo_url ? "Replace" : "Upload"}</span>
                  <input type="file" accept="image/*" onChange={handlePhotoSelect} className="hidden" />
                </label>
                {form.photo_url && (
                  <button
                    type="button"
                    onClick={() => setForm((p) => ({ ...p, photo_url: "" }))}
                    className="p-1.5 rounded-xl bg-rose-50 text-rose-600 cursor-pointer"
                    title="Delete photo"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            <div className="sm:col-span-2 space-y-3">
              <div>
                <label className="block font-bold text-[#0F172A] mb-1">Product Name *</label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                  className="w-full px-3 py-2 rounded-xl bg-[#F0F5FC] border border-[#063B8D]/15 font-semibold"
                />
              </div>
              <div>
                <label className="block font-bold text-[#0F172A] mb-1">Category *</label>
                <select
                  value={form.category_id}
                  onChange={(e) => setForm((p) => ({ ...p, category_id: e.target.value }))}
                  className="w-full px-3 py-2 rounded-xl bg-[#F0F5FC] border border-[#063B8D]/15 font-bold"
                >
                  <option value="">Select Category</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-[#0F172A] mb-1">Price (₹) *</label>
                  <input
                    type="number"
                    required
                    value={form.price}
                    onChange={(e) => setForm((p) => ({ ...p, price: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl bg-[#F0F5FC] border border-[#063B8D]/15 font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="block font-bold text-[#0F172A] mb-1">Strike Out Price (₹)</label>
                  <input
                    type="number"
                    value={form.mrp}
                    onChange={(e) => setForm((p) => ({ ...p, mrp: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl bg-[#F0F5FC] border border-[#063B8D]/15 font-mono"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Single Approx. Pieces + Weights */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block font-bold text-[#0F172A] mb-1">Approx. Pieces</label>
              <input
                type="text"
                placeholder="e.g. 10-12 pcs"
                value={form.approx_pieces}
                onChange={(e) => setForm((p) => ({ ...p, approx_pieces: e.target.value }))}
                className="w-full px-3 py-2 rounded-xl bg-[#F0F5FC] border border-[#063B8D]/15"
              />
            </div>
            <div>
              <label className="block font-bold text-[#0F172A] mb-1">Gross Weight (Before)</label>
              <input
                type="text"
                value={form.before_cleaning_weight}
                onChange={(e) => setForm((p) => ({ ...p, before_cleaning_weight: e.target.value }))}
                className="w-full px-3 py-2 rounded-xl bg-[#F0F5FC] border border-[#063B8D]/15"
              />
            </div>
            <div>
              <label className="block font-bold text-[#0F172A] mb-1">Net Weight (After)</label>
              <input
                type="text"
                value={form.after_cleaning_weight}
                onChange={(e) => setForm((p) => ({ ...p, after_cleaning_weight: e.target.value }))}
                className="w-full px-3 py-2 rounded-xl bg-[#F0F5FC] border border-[#063B8D]/15"
              />
            </div>
          </div>

          {/* Weight Variant Pricing */}
          <div className="bg-[#F0F5FC] p-3.5 rounded-2xl border border-[#063B8D]/15 space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-bold text-[#0F172A]">Select Weight Options &amp; Variant Pricing</span>
              <button
                type="button"
                onClick={() =>
                  setForm((p) => ({
                    ...p,
                    weight_options: [...p.weight_options, { weight: "", price: "", mrp: "" }],
                  }))
                }
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#063B8D] text-white font-bold cursor-pointer"
              >
                <Plus className="w-3 h-3" />
                <span>Add Weight</span>
              </button>
            </div>
            <div className="space-y-2">
              {form.weight_options.map((w, idx) => (
                <div key={idx} className="grid grid-cols-4 gap-2 items-center">
                  <input
                    type="text"
                    placeholder="Weight (e.g. 500g)"
                    value={w.weight || ""}
                    onChange={(e) => handleWeightRowChange(idx, "weight", e.target.value)}
                    className="px-2.5 py-1.5 rounded-lg bg-white border border-[#063B8D]/15 font-bold"
                  />
                  <input
                    type="number"
                    placeholder="Price (₹)"
                    value={w.price ?? ""}
                    onChange={(e) => handleWeightRowChange(idx, "price", e.target.value)}
                    className="px-2.5 py-1.5 rounded-lg bg-white border border-[#063B8D]/15 font-mono"
                  />
                  <input
                    type="number"
                    placeholder="Strike Out Price (₹)"
                    value={w.mrp ?? ""}
                    onChange={(e) => handleWeightRowChange(idx, "mrp", e.target.value)}
                    className="px-2.5 py-1.5 rounded-lg bg-white border border-[#063B8D]/15 font-mono"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setForm((p) => ({
                        ...p,
                        weight_options: p.weight_options.filter((_, i) => i !== idx),
                      }))
                    }
                    className="text-rose-600 font-bold text-left px-2 cursor-pointer"
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Cutting & Cleaning Options */}
          <div>
            <label className="block font-bold text-[#0F172A] mb-1">
              Cutting &amp; Cleaning Options (comma-separated)
            </label>
            <input
              type="text"
              value={form.cutting_cleaning_options_text}
              onChange={(e) => setForm((p) => ({ ...p, cutting_cleaning_options_text: e.target.value }))}
              placeholder="Whole Cleaned, Curry Cut, Steaks, Fillet, Uncleaned"
              className="w-full px-3 py-2 rounded-xl bg-[#F0F5FC] border border-[#063B8D]/15"
            />
          </div>

          {/* Descriptions */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-[#0F172A] mb-1">About the Product Description</label>
              <textarea
                rows={3}
                value={form.about_description}
                onChange={(e) => setForm((p) => ({ ...p, about_description: e.target.value }))}
                className="w-full px-3 py-2 rounded-xl bg-[#F0F5FC] border border-[#063B8D]/15"
              />
            </div>
            <div>
              <label className="block font-bold text-[#0F172A] mb-1">Cooking Instruction Description</label>
              <textarea
                rows={3}
                value={form.cooking_instructions}
                onChange={(e) => setForm((p) => ({ ...p, cooking_instructions: e.target.value }))}
                className="w-full px-3 py-2 rounded-xl bg-[#F0F5FC] border border-[#063B8D]/15"
              />
            </div>
          </div>

          {/* Booleans: Mother's Special, Available, COD */}
          <div className="flex flex-wrap items-center gap-6 bg-[#F0F5FC] p-3.5 rounded-2xl border border-[#063B8D]/15">
            <label className="inline-flex items-center gap-2 font-bold text-[#063B8D] cursor-pointer">
              <input
                type="checkbox"
                checked={form.mothers_special}
                onChange={(e) => setForm((p) => ({ ...p, mothers_special: e.target.checked }))}
                className="w-4 h-4 accent-[#063B8D]"
              />
              <Sparkles className="w-4 h-4" />
              <span>Mother&apos;s Special Option</span>
            </label>
            <label className="inline-flex items-center gap-2 font-bold text-[#0F172A] cursor-pointer">
              <input
                type="checkbox"
                checked={form.is_available}
                onChange={(e) => setForm((p) => ({ ...p, is_available: e.target.checked }))}
                className="w-4 h-4 accent-[#063B8D]"
              />
              <span>In Stock / Available</span>
            </label>
            <label className="inline-flex items-center gap-2 font-bold text-[#0F172A] cursor-pointer">
              <input
                type="checkbox"
                checked={form.cod_enabled}
                onChange={(e) => setForm((p) => ({ ...p, cod_enabled: e.target.checked }))}
                className="w-4 h-4 accent-[#063B8D]"
              />
              <span>COD Enabled</span>
            </label>
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-[#F0F5FC]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-full bg-[#F0F5FC] text-[#0F172A] font-bold cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2 rounded-full bg-[#063B8D] hover:bg-[#042A66] text-white font-bold cursor-pointer"
            >
              {saving ? "Saving..." : editingProduct ? "Update Product" : "Create Product"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
