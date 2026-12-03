import { uploadMediaAsset, OPTIMIZER_PRESETS } from "../../utils/mediaOptimizer";
import { resolveImageUrl } from "../../utils/resolveImage";
import React, { useState } from "react";
import axios from "axios";
import { API_BASE_URL } from "../../config/api";
import {
  X,
  Plus,
  Trash2,
  AlertCircle,
  Video as VideoIcon,
  Image as ImageIcon,
} from "lucide-react";

const API_BASE = `${API_BASE_URL}/api`;

export default function AddProductModal({ isOpen, onClose, onProductCreated }) {
  const [formData, setFormData] = useState({
    name: "",
    category: "Cold-Pressed Oils",
    brand: "Pure Organics",
    description: "",
    image: "",
    video_url: "",
    is_cod_allowed: true,
  });

  const [variants, setVariants] = useState([
    {
      sku: "",
      variant_name: "500 ml Glass Bottle",
      price: "",
      strike_price: "",
      quantity: 15,
      low_stock_threshold: 5,
      medium_stock_threshold: 20,
    },
  ]);

  // Media Tab & Upload state
  const [mediaTab, setMediaTab] = useState("photo"); // 'photo' | 'video' | 'none'
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  if (!isOpen) return null;

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 20 * 1024 * 1024) {
      setErrorMsg("File size exceeds 20MB limit.");
      return;
    }

    setSelectedFile(file);
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64 = reader.result;
      setPreviewUrl(base64);
      if (mediaTab === "photo") {
        setFormData((prev) => ({ ...prev, image: base64 }));
      } else if (mediaTab === "video") {
        setFormData((prev) => ({ ...prev, video_url: base64 }));
      }
    };
    reader.readAsDataURL(file);
  };

  const removeSelectedFile = () => {
    setSelectedFile(null);
    setPreviewUrl("");
    if (mediaTab === "photo") {
      setFormData((prev) => ({ ...prev, image: "" }));
    } else if (mediaTab === "video") {
      setFormData((prev) => ({ ...prev, video_url: "" }));
    }
  };

  const handleAddVariant = () => {
    setVariants([
      ...variants,
      {
        sku: "",
        variant_name: "",
        price: "",
        strike_price: "",
        quantity: 15,
        low_stock_threshold: 5,
        medium_stock_threshold: 20,
      },
    ]);
  };

  const handleRemoveVariant = (index) => {
    if (variants.length === 1) return;
    setVariants(variants.filter((_, i) => i !== index));
  };

  const handleVariantChange = (index, field, value) => {
    const updated = [...variants];
    updated[index][field] = value;
    setVariants(updated);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");

    if (!formData.name.trim()) {
      setErrorMsg("Product title is required.");
      return;
    }

    const invalid = variants.some(
      (v) => !v.variant_name || Number(v.price) <= 0,
    );
    if (invalid) {
      setErrorMsg(
        "Every packaging variant must have a valid unit label and price.",
      );
      return;
    }

    setIsSubmitting(true);
    try {
      const catPrefix = ((formData.category || "GEN").slice(0, 3)).toUpperCase().replace(/[^A-Z0-9]/g, "");
      const payload = {
        ...formData,
        variants: variants.map((v, idx) => ({
          ...v,
          sku:
            (v.sku || "").trim() ||
            `PO-${catPrefix}-${Date.now().toString().slice(-4)}-${idx + 1}`,
          price: Number(v.price),
          strike_price: v.strike_price != null && v.strike_price !== "" ? Number(v.strike_price) : null,
          quantity: Number(v.quantity) || 0,
        })),
      };

      const res = await axios.post(`${API_BASE}/products`, payload);
      if (res.data.success) {
        if (typeof onProductCreated === "function") {
          onProductCreated();
        }
        window.dispatchEvent(new CustomEvent("valgam_products_updated"));
        try {
          localStorage.setItem("valgam_product_timestamp", Date.now().toString());
        } catch {}
        onClose();
      }
    } catch (err) {
      const serverError =
        err.response?.data?.message ||
        err.response?.data?.error ||
        err.message ||
        "Failed to publish product.";
      setErrorMsg(serverError);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 overflow-y-auto font-sans">
      <div className="bg-white rounded-3xl w-full max-w-3xl max-h-[92vh] flex flex-col shadow-2xl border border-stone-200 overflow-hidden animate-in zoom-in-95 duration-150">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-stone-200 bg-[#FAF9F5]">
          <div>
            <h3 className="text-base font-extrabold text-stone-900">
              Add Native Harvest &amp; Packaging Units
            </h3>
            <p className="text-[11px] text-stone-500 mt-0.5">
              Specify product master details and assign multiple packaging sizes
              (100ml, 500ml, 1L, etc.)
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-stone-200 text-stone-500 hover:text-stone-900 transition-colors cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {/* Form Body */}
        <form
          onSubmit={handleSubmit}
          className="p-6 space-y-5 overflow-y-auto flex-1 text-xs"
        >
          {errorMsg && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl font-bold flex items-center gap-2">
              <AlertCircle size={15} />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Master Details */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block font-bold text-stone-700 mb-1">
                Product Title *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Wood-Pressed Groundnut Oil"
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
                className="w-full px-3 py-2 border border-stone-200 bg-[#FAF9F5] rounded-xl font-bold text-stone-900 focus:outline-none focus:border-[#D97706]"
              />
            </div>

            <div>
              <label className="block font-bold text-stone-700 mb-1">
                Category *
              </label>
              <select
                value={formData.category}
                onChange={(e) =>
                  setFormData({ ...formData, category: e.target.value })
                }
                className="w-full px-3 py-2 border border-stone-200 bg-[#FAF9F5] rounded-xl font-bold text-stone-900 focus:outline-none focus:border-[#D97706]"
              >
                <option value="Cold-Pressed Oils">Cold-Pressed Oils</option>
                <option value="Millets & Grains">Millets & Grains</option>
                <option value="Natural Sweeteners">Natural Sweeteners</option>
                <option value="Forest Raw Honey">Forest Raw Honey</option>
                <option value="Farm Preserves">Farm Preserves</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block font-bold text-stone-700 mb-1">
              Description
            </label>
            <textarea
              rows={2}
              placeholder="e.g. Traditional cold-pressed slow extraction in native Vaagai pestles below 38°C..."
              value={formData.description}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
              className="w-full px-3 py-2 border border-stone-200 bg-[#FAF9F5] rounded-xl text-stone-800 focus:outline-none focus:border-[#D97706]"
            />
          </div>

          {/* Media Attachments Selector (Video, Photo) */}
          <div className="rounded-2xl border border-slate-200/80 bg-slate-50/60 p-3.5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-black uppercase tracking-wider text-slate-500">
                Attach Media (Video, Photo)
              </span>
              {selectedFile && (
                <button
                  type="button"
                  onClick={() => {
                    removeSelectedFile();
                    setMediaTab("none");
                  }}
                  className="text-[11px] font-bold text-red-500 hover:text-red-600 flex items-center gap-1 cursor-pointer"
                >
                  <Trash2 size={12} /> Clear media
                </button>
              )}
            </div>

            {/* Media Type Tabs (2 columns) */}
            <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-slate-200/70 p-1">
              <button
                type="button"
                onClick={() => {
                  setMediaTab("video");
                  removeSelectedFile();
                }}
                className={`flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-bold transition cursor-pointer ${
                  mediaTab === "video"
                    ? "bg-white text-orange-600 shadow-2xs font-black"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <VideoIcon size={14} />
                <span>Video</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setMediaTab("photo");
                  removeSelectedFile();
                }}
                className={`flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-bold transition cursor-pointer ${
                  mediaTab === "photo"
                    ? "bg-white text-orange-600 shadow-2xs font-black"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <ImageIcon size={14} />
                <span>Photo</span>
              </button>
            </div>

            {/* Video Input */}
            {mediaTab === "video" && (
              <div className="space-y-2">
                {!selectedFile ? (
                  <label className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-white p-4 cursor-pointer hover:border-orange-400 transition">
                    <VideoIcon size={24} className="text-orange-500 mb-1" />
                    <span className="text-xs font-bold text-slate-700">
                      Upload Video (.mp4, .mov, .webm)
                    </span>
                    <span className="text-[10px] text-slate-400">
                      Click to browse your workstation
                    </span>
                    <input
                      type="file"
                      accept="video/*,.mp4,.mov,.webm,.m4v"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                  </label>
                ) : (
                  <div className="flex items-center justify-between rounded-xl bg-white p-3 border border-slate-200">
                    <div className="flex items-center gap-2 truncate">
                      <VideoIcon
                        size={18}
                        className="text-orange-500 shrink-0"
                      />
                      <span className="text-xs font-bold text-slate-800 truncate">
                        {selectedFile.name}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={removeSelectedFile}
                      className="text-slate-400 hover:text-red-500 p-1 cursor-pointer"
                    >
                      <X size={16} />
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Photo Input */}
            {mediaTab === "photo" && (
              <div className="space-y-2">
                {!selectedFile ? (
                  <label className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-white p-4 cursor-pointer hover:border-orange-400 transition">
                    <ImageIcon size={24} className="text-orange-500 mb-1" />
                    <span className="text-xs font-bold text-slate-700">
                      Upload Photo (.jpg, .png, .webp)
                    </span>
                    <span className="text-[10px] text-slate-400">
                      Click to browse your workstation
                    </span>
                    <input
                      type="file"
                      accept="image/*,.jpg,.jpeg,.png,.webp"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                  </label>
                ) : (
                  <div className="relative rounded-xl overflow-hidden border border-slate-200">
                    <img
                      src={resolveImageUrl(previewUrl || formData.image)}
                      alt="Preview"
                      className="w-full h-36 object-contain bg-slate-950"
                    />
                    <button
                      type="button"
                      onClick={removeSelectedFile}
                      className="absolute top-2 right-2 rounded-full bg-slate-900/80 p-1 text-white hover:bg-red-600 transition cursor-pointer"
                    >
                      <X size={15} />
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          <label className="flex items-center gap-2.5 p-3 rounded-xl border border-stone-200 bg-[#FAF9F5] font-bold text-stone-800 cursor-pointer">
            <input
              type="checkbox"
              checked={formData.is_cod_allowed}
              onChange={(e) =>
                setFormData({ ...formData, is_cod_allowed: e.target.checked })
              }
              className="w-4 h-4 accent-[#D97706] cursor-pointer"
            />
            <span>Allow Cash on Delivery (COD) for this item</span>
          </label>

          {/* Variants Section */}
          <div className="pt-3 border-t border-stone-200 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-stone-500">
                Packaging Variants (SKUs, Weights &amp; Stock)
              </span>
              <button
                type="button"
                onClick={handleAddVariant}
                className="px-3 py-1 bg-[#D97706]/15 hover:bg-[#D97706]/25 text-[#92400E] font-bold rounded-lg border border-[#D97706]/30 flex items-center gap-1 cursor-pointer transition-colors"
              >
                <Plus size={13} />
                <span>+ Add Variant Unit</span>
              </button>
            </div>

            <div className="space-y-3">
              {variants.map((v, idx) => (
                <div
                  key={idx}
                  className="p-3.5 rounded-2xl bg-[#FAF9F5] border border-stone-200 space-y-2.5 relative"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-mono font-bold uppercase text-[#D97706]">
                      Unit #{idx + 1}
                    </span>
                    {variants.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveVariant(idx)}
                        className="text-stone-400 hover:text-rose-600 transition-colors cursor-pointer"
                        title="Remove unit"
                      >
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    <div>
                      <label className="block text-[10px] font-bold text-stone-500 mb-0.5">
                        Packaging Unit *
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. 1 Litre / 500ml"
                        value={v.variant_name}
                        onChange={(e) =>
                          handleVariantChange(
                            idx,
                            "variant_name",
                            e.target.value,
                          )
                        }
                        className="w-full px-2.5 py-1.5 border border-stone-200 rounded-lg bg-white text-stone-900 font-bold"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-stone-500 mb-0.5">
                        SKU Code
                      </label>
                      <input
                        type="text"
                        placeholder="AUTO OR OIL-01"
                        value={v.sku}
                        onChange={(e) =>
                          handleVariantChange(idx, "sku", e.target.value)
                        }
                        className="w-full px-2.5 py-1.5 border border-stone-200 rounded-lg bg-white font-mono text-[11px] text-stone-800 uppercase"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-stone-500 mb-0.5">
                        Selling Price (₹) *
                      </label>
                      <input
                        type="number"
                        required
                        min="1"
                        placeholder="260"
                        value={v.price}
                        onChange={(e) =>
                          handleVariantChange(idx, "price", e.target.value)
                        }
                        className="w-full px-2.5 py-1.5 border border-stone-200 rounded-lg bg-white font-mono font-bold text-stone-900"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-stone-500 mb-0.5">
                        Strikeout MRP (₹)
                      </label>
                      <input
                        type="number"
                        placeholder="320"
                        value={v.strike_price}
                        onChange={(e) =>
                          handleVariantChange(
                            idx,
                            "strike_price",
                            e.target.value,
                          )
                        }
                        className="w-full px-2.5 py-1.5 border border-stone-200 rounded-lg bg-white font-mono text-stone-600"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2.5 pt-1">
                    <div>
                      <label className="block text-[10px] font-bold text-stone-500 mb-0.5">
                        Initial Stock
                      </label>
                      <input
                        type="number"
                        min="0"
                        value={v.quantity}
                        onChange={(e) =>
                          handleVariantChange(idx, "quantity", e.target.value)
                        }
                        className="w-full px-2.5 py-1.5 border border-stone-200 rounded-lg bg-white font-mono font-bold text-emerald-800"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-stone-500 mb-0.5">
                        Low Buffer (&le;)
                      </label>
                      <input
                        type="number"
                        min="1"
                        value={v.low_stock_threshold}
                        onChange={(e) =>
                          handleVariantChange(
                            idx,
                            "low_stock_threshold",
                            e.target.value,
                          )
                        }
                        className="w-full px-2.5 py-1.5 border border-stone-200 rounded-lg bg-white text-stone-700 font-mono"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-stone-500 mb-0.5">
                        Med Buffer (&le;)
                      </label>
                      <input
                        type="number"
                        min="1"
                        value={v.medium_stock_threshold}
                        onChange={(e) =>
                          handleVariantChange(
                            idx,
                            "medium_stock_threshold",
                            e.target.value,
                          )
                        }
                        className="w-full px-2.5 py-1.5 border border-stone-200 rounded-lg bg-white text-stone-700 font-mono"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Modal Actions */}
          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-stone-200">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 font-bold transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-6 py-2 bg-[#141716] hover:bg-[#D97706] hover:text-stone-950 text-white font-bold rounded-xl cursor-pointer shadow-xs transition-colors disabled:opacity-50"
            >
              {isSubmitting
                ? "Publishing Catalog..."
                : "Publish Product & Variants"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
