import { useState, useMemo } from "react";
import {
  Tag,
  Percent,
  Sparkles,
  Plus,
  Trash2,
  Edit2,
  CheckCircle2,
  XCircle,
  Save,
  Search,
  Download,
  Phone,
  Eye,
  RefreshCw,
  Sliders,
  ArrowRight,
  Upload,
  Image as ImageIcon,
  Loader2,
} from "lucide-react";
import { useStore } from "../../../context/storecontext";
import { resolveImageUrl } from "../../../utils/resolveImage";
import { uploadMediaAsset, OPTIMIZER_PRESETS } from "../../../utils/mediaOptimizer";
import { API_BASE_URL } from "../../../config/api";

export default function DiscountsOffersView({ subTab = "discount_modal", onTabChange, showToast }) {
  const {
    discountModalConfig = {
      enabled: true,
      headline: "Try your luck",
      subtext: "Scratch below to see what you win",
      offer_text: "You've Got 15% Off",
      coupon_code: "HARVEST15",
      discount_percent: 15,
      delay_seconds: 1,
      require_phone: true,
    },
    updateDiscountModalConfig,
    coupons = [],
    addCoupon,
    updateCoupon,
    deleteCoupon,
    fetchCoupons,
    discountLeads = [],
    fetchDiscountLeads,
  } = useStore();

  // Active sub-tab state if controlled internally or synced with parent
  const [internalTab, setInternalTab] = useState(subTab || "discount_modal");
  const currentTab = subTab || internalTab;

  const handleTabSwitch = (tab) => {
    setInternalTab(tab);
    if (typeof onTabChange === "function") {
      onTabChange(tab);
    }
  };

  // -------------------------------------------------------------
  // TAB 1: DISCOUNT MODAL CONFIGURATION
  // -------------------------------------------------------------
  const [modalForm, setModalForm] = useState(() => ({
    enabled: discountModalConfig?.enabled !== false,
    headline: discountModalConfig?.headline || "Try your luck",
    subtext: discountModalConfig?.subtext || "Scratch below to see what you win",
    offer_text: discountModalConfig?.offer_text || "You've Got 15% Off",
    coupon_code: discountModalConfig?.coupon_code || "HARVEST15",
    discount_percent: discountModalConfig?.discount_percent || 15,
    delay_seconds: discountModalConfig?.delay_seconds ?? 1,
    require_phone: discountModalConfig?.require_phone !== false,
    scratch_image: discountModalConfig?.scratch_image || "",
    display_image: discountModalConfig?.display_image || "",
  }));

  const [savingModal, setSavingModal] = useState(false);
  const [uploadingScratch, setUploadingScratch] = useState(false);
  const [uploadingDisplay, setUploadingDisplay] = useState(false);
  const [previewScratched, setPreviewScratched] = useState(false);
  const [isDirty, setIsDirty] = useState(false);
  const [prevConfig, setPrevConfig] = useState(discountModalConfig);

  // Synchronize state when store updates and user hasn't made unsaved edits
  if (discountModalConfig !== prevConfig) {
    setPrevConfig(discountModalConfig);
    if (!isDirty && discountModalConfig) {
      setModalForm({
        enabled: discountModalConfig.enabled !== false,
        headline: discountModalConfig.headline || "Try your luck",
        subtext: discountModalConfig.subtext || "Scratch below to see what you win",
        offer_text: discountModalConfig.offer_text || "You've Got 15% Off",
        coupon_code: discountModalConfig.coupon_code || "HARVEST15",
        discount_percent: discountModalConfig.discount_percent || 15,
        delay_seconds: discountModalConfig.delay_seconds ?? 1,
        require_phone: discountModalConfig.require_phone !== false,
        scratch_image: discountModalConfig.scratch_image || "",
        display_image: discountModalConfig.display_image || "",
      });
    }
  }

  const updateFormField = (key, value) => {
    setIsDirty(true);
    setModalForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleImageUpload = async (file, fieldType) => {
    if (!file) return;
    const isScratch = fieldType === "scratch";
    if (isScratch) setUploadingScratch(true);
    else setUploadingDisplay(true);

    try {
      const preset = isScratch ? OPTIMIZER_PRESETS.PRODUCT : OPTIMIZER_PRESETS.BANNER;
      const finalUrl = await uploadMediaAsset(
        file,
        isScratch ? "scratch_cover" : "discount_display",
        preset
      );
      updateFormField(isScratch ? "scratch_image" : "display_image", finalUrl);
      if (showToast) showToast(`✓ ${isScratch ? "Scratch Card" : "Display"} photo uploaded in high quality!`);
    } catch (err) {
      console.error("Discount image upload error:", err);
      if (showToast) showToast("⚠️ Failed to upload image: " + err.message);
    } finally {
      if (isScratch) setUploadingScratch(false);
      else setUploadingDisplay(false);
    }
  };

  const handleSaveModalSettings = async (e) => {
    if (e) e.preventDefault();
    setSavingModal(true);
    try {
      await updateDiscountModalConfig(modalForm);
      setIsDirty(false);
      if (showToast) showToast("✓ Discount Modal settings saved & synced with live storefront!");
    } catch (err) {
      if (showToast) showToast("⚠️ Error saving modal settings: " + (err?.message || err));
    } finally {
      setSavingModal(false);
    }
  };

  // -------------------------------------------------------------
  // TAB 2: COUPONS & PROMO CODES
  // -------------------------------------------------------------
  const [couponSearch, setCouponSearch] = useState("");
  const [isCouponModalOpen, setIsCouponModalOpen] = useState(false);
  const [editingCoupon, setEditingCoupon] = useState(null);

  const [couponFormData, setCouponFormData] = useState({
    code: "",
    discount_type: "percentage",
    discount_value: 15,
    min_order_value: 499,
    max_discount: 500,
    expiry_date: "2027-12-31",
    description: "",
    is_active: 1,
  });

  const openAddCoupon = () => {
    setEditingCoupon(null);
    setCouponFormData({
      code: "",
      discount_type: "percentage",
      discount_value: 15,
      min_order_value: 499,
      max_discount: 500,
      expiry_date: "2027-12-31",
      description: "",
      is_active: 1,
    });
    setIsCouponModalOpen(true);
  };

  const openEditCoupon = (c) => {
    setEditingCoupon(c);
    setCouponFormData({
      code: c.code || "",
      discount_type: c.discount_type || "percentage",
      discount_value: c.discount_value || 10,
      min_order_value: c.min_order_value || 0,
      max_discount: c.max_discount || "",
      expiry_date: c.expiry_date || "2027-12-31",
      description: c.description || "",
      is_active: c.is_active ? 1 : 0,
    });
    setIsCouponModalOpen(true);
  };

  const handleSaveCoupon = async (e) => {
    e.preventDefault();
    if (!couponFormData.code.trim()) {
      if (showToast) showToast("⚠️ Coupon code is required");
      return;
    }

    try {
      if (editingCoupon) {
        await updateCoupon(editingCoupon.id, couponFormData);
        if (showToast) showToast(`✓ Coupon ${couponFormData.code.toUpperCase()} updated!`);
      } else {
        const res = await addCoupon(couponFormData);
        if (res.success) {
          if (showToast) showToast(`✓ Coupon ${couponFormData.code.toUpperCase()} published live!`);
        }
      }
      setIsCouponModalOpen(false);
      setEditingCoupon(null);
    } catch (err) {
      if (showToast) showToast("⚠️ Error: " + err.message);
    }
  };

  const handleToggleCouponActive = async (c) => {
    try {
      const newStatus = c.is_active ? 0 : 1;
      await updateCoupon(c.id, { is_active: newStatus });
      if (showToast) {
        showToast(`✓ Coupon ${c.code} is now ${newStatus ? "Active" : "Inactive"}`);
      }
    } catch (err) {
      if (showToast) showToast("⚠️ Failed to toggle coupon status: " + (err?.message || err));
    }
  };

  const handleDeleteCoupon = async (id, code) => {
    if (!window.confirm(`Are you sure you want to delete coupon '${code}'?`)) return;
    try {
      await deleteCoupon(id);
      if (showToast) showToast(`✓ Coupon ${code} deleted.`);
    } catch (err) {
      if (showToast) showToast("⚠️ Error deleting coupon: " + (err?.message || err));
    }
  };

  const filteredCoupons = useMemo(() => {
    return (coupons || []).filter((c) => {
      const q = couponSearch.toLowerCase().trim();
      if (!q) return true;
      return (
        c.code?.toLowerCase().includes(q) ||
        c.description?.toLowerCase().includes(q) ||
        c.discount_type?.toLowerCase().includes(q)
      );
    });
  }, [coupons, couponSearch]);

  // -------------------------------------------------------------
  // TAB 3: CAPTURED LEADS
  // -------------------------------------------------------------
  const [leadSearch, setLeadSearch] = useState("");

  const filteredLeads = useMemo(() => {
    return (discountLeads || []).filter((l) => {
      const q = leadSearch.toLowerCase().trim();
      if (!q) return true;
      return (
        String(l.phone || "").includes(q) ||
        String(l.coupon_code || "").toLowerCase().includes(q)
      );
    });
  }, [discountLeads, leadSearch]);

  const handleExportLeadsCSV = () => {
    if (!filteredLeads.length) {
      if (showToast) showToast("⚠️ No leads available to export.");
      return;
    }

    const headers = ["ID", "Phone", "Coupon Code", "Created At"];
    const rows = filteredLeads.map((l) => [
      l.id,
      `+91 ${l.phone}`,
      l.coupon_code || "HARVEST15",
      l.created_at || "N/A",
    ]);

    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `valgam_discount_leads_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    if (showToast) showToast("✓ Leads CSV exported successfully!");
  };

  return (
    <div className="space-y-6 w-full max-w-7xl mx-auto pb-12 font-sans">
      {/* ─────────────────────────────────────────────────────────────
          TOP STATS & PILL NAVIGATION
      ───────────────────────────────────────────────────────────── */}
      <div className="bg-white rounded-3xl border border-stone-200/90 p-5 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-[#ECF9E5] text-[#409715] flex items-center justify-center border border-[#409715]/20 shadow-xs shrink-0">
            <Tag className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-extrabold text-stone-900 tracking-tight">
                Discounts, Coupons & Popup Manager
              </h2>
              <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-[#409715] text-white uppercase tracking-wider">
                Storefront Live
              </span>
            </div>
            <p className="text-xs text-stone-600 mt-0.5">
              Control the customer scratch-card popup modal, store vouchers, and customer lead acquisition.
            </p>
          </div>
        </div>

        {/* Sub-tab Navigation Buttons */}
        <div className="flex items-center gap-1.5 bg-stone-100 p-1.5 rounded-2xl self-start md:self-auto border border-stone-200">
          <button
            type="button"
            onClick={() => handleTabSwitch("discount_modal")}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
              currentTab === "discount_modal"
                ? "bg-[#409715] text-white shadow-xs"
                : "text-stone-700 hover:text-stone-900 hover:bg-stone-200/60"
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Discount Modal</span>
            <span
              className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
                modalForm.enabled
                  ? currentTab === "discount_modal"
                    ? "bg-white/20 text-white"
                    : "bg-emerald-100 text-emerald-800"
                  : "bg-stone-300 text-stone-700"
              }`}
            >
              {modalForm.enabled ? "ON" : "OFF"}
            </span>
          </button>

          <button
            type="button"
            onClick={() => handleTabSwitch("coupons_manager")}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
              currentTab === "coupons_manager"
                ? "bg-[#409715] text-white shadow-xs"
                : "text-stone-700 hover:text-stone-900 hover:bg-stone-200/60"
            }`}
          >
            <Percent className="w-3.5 h-3.5" />
            <span>Coupons & Codes</span>
            <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-white/20 text-current font-mono">
              {coupons.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => handleTabSwitch("scratch_leads")}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
              currentTab === "scratch_leads"
                ? "bg-[#409715] text-white shadow-xs"
                : "text-stone-700 hover:text-stone-900 hover:bg-stone-200/60"
            }`}
          >
            <Phone className="w-3.5 h-3.5" />
            <span>Captured Leads</span>
            <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-white/20 text-current font-mono">
              {discountLeads.length}
            </span>
          </button>
        </div>
      </div>

      {/* ─────────────────────────────────────────────────────────────
          SUB-TAB 1: DISCOUNT MODAL & SCRATCH CARD CONFIGURATION
      ───────────────────────────────────────────────────────────── */}
      {currentTab === "discount_modal" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Settings Form (7 Columns) */}
          <div className="lg:col-span-7 bg-white rounded-3xl border border-stone-200/90 p-6 shadow-xs space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-stone-100">
              <div>
                <h3 className="text-sm font-extrabold text-stone-900 tracking-tight flex items-center gap-2">
                  <Sliders className="w-4 h-4 text-[#409715]" />
                  Discount Popup Settings
                </h3>
                <p className="text-xs text-stone-600 mt-0.5">
                  Configure the interactive scratch-card popup shown to storefront visitors.
                </p>
              </div>

              {/* Master Enabled Switch */}
              <label className="flex items-center gap-2.5 cursor-pointer">
                <span className="text-xs font-bold text-stone-700">
                  {modalForm.enabled ? "Modal Enabled" : "Modal Disabled"}
                </span>
                <input
                  type="checkbox"
                  checked={modalForm.enabled}
                  onChange={(e) => updateFormField("enabled", e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-stone-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-stone-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#409715]"></div>
              </label>
            </div>

            <form onSubmit={handleSaveModalSettings} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-stone-800 mb-1">
                    Modal Headline
                  </label>
                  <input
                    type="text"
                    value={modalForm.headline}
                    onChange={(e) => updateFormField("headline", e.target.value)}
                    className="w-full px-3.5 py-2 text-xs border border-stone-300 rounded-xl focus:outline-none focus:border-[#409715] focus:ring-1 focus:ring-[#409715]"
                    placeholder="Try your luck"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-800 mb-1">
                    Subtext / Instructions
                  </label>
                  <input
                    type="text"
                    value={modalForm.subtext}
                    onChange={(e) => updateFormField("subtext", e.target.value)}
                    className="w-full px-3.5 py-2 text-xs border border-stone-300 rounded-xl focus:outline-none focus:border-[#409715] focus:ring-1 focus:ring-[#409715]"
                    placeholder="Scratch below to see what you win"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-stone-800 mb-1">
                    Prize Headline (Under Scratch Card)
                  </label>
                  <input
                    type="text"
                    value={modalForm.offer_text}
                    onChange={(e) => updateFormField("offer_text", e.target.value)}
                    className="w-full px-3.5 py-2 text-xs border border-stone-300 rounded-xl focus:outline-none focus:border-[#409715] focus:ring-1 focus:ring-[#409715]"
                    placeholder="You've Got 15% Off"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-800 mb-1">
                    Assigned Promo / Coupon Code
                  </label>
                  <input
                    type="text"
                    value={modalForm.coupon_code}
                    onChange={(e) => updateFormField("coupon_code", e.target.value.toUpperCase())}
                    className="w-full px-3.5 py-2 text-xs font-mono font-bold uppercase tracking-wider border border-stone-300 rounded-xl focus:outline-none focus:border-[#409715] focus:ring-1 focus:ring-[#409715] text-[#D97706]"
                    placeholder="HARVEST15"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-stone-800 mb-1">
                    Discount Percentage (%)
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      min="1"
                      max="100"
                      value={modalForm.discount_percent}
                      onChange={(e) => updateFormField("discount_percent", Number(e.target.value))}
                      className="w-full pl-3.5 pr-8 py-2 text-xs border border-stone-300 rounded-xl focus:outline-none focus:border-[#409715] focus:ring-1 focus:ring-[#409715]"
                    />
                    <span className="absolute right-3 top-2 text-xs text-stone-500 font-bold">%</span>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-800 mb-1">
                    Display Trigger Delay (Seconds)
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      min="0"
                      max="60"
                      value={modalForm.delay_seconds}
                      onChange={(e) => updateFormField("delay_seconds", Number(e.target.value))}
                      className="w-full pl-3.5 pr-12 py-2 text-xs border border-stone-300 rounded-xl focus:outline-none focus:border-[#409715] focus:ring-1 focus:ring-[#409715]"
                    />
                    <span className="absolute right-3 top-2 text-xs text-stone-500 font-bold">sec</span>
                  </div>
                </div>
              </div>

              {/* Dual Photo Upload Section: Scratch Card Photo & Display Showcase Photo */}
              <div className="pt-2">
                <label className="block text-xs font-extrabold text-stone-900 mb-2">
                  Modal Artwork & Photos
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* 1. Scratch Card Photo */}
                  <div className="p-4 bg-amber-50/50 rounded-2xl border border-amber-200/80 space-y-3 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-stone-900 flex items-center gap-1.5">
                          <ImageIcon className="w-3.5 h-3.5 text-amber-600" />
                          Scratch Card Surface Photo
                        </span>
                        {modalForm.scratch_image && (
                          <button
                            type="button"
                            onClick={() => updateFormField("scratch_image", "")}
                            className="text-[10px] text-red-600 hover:text-red-700 font-bold flex items-center gap-0.5 cursor-pointer"
                          >
                            <Trash2 className="w-3 h-3" />
                            Remove
                          </button>
                        )}
                      </div>
                      <p className="text-[11px] text-stone-600 mt-1">
                        The photo or texture users scratch off. If none uploaded, gold foil gradient is used.
                      </p>
                    </div>

                    {modalForm.scratch_image ? (
                      <div className="relative aspect-[2.1/1] rounded-xl overflow-hidden border border-amber-300 shadow-inner group">
                        <img
                          src={resolveImageUrl(modalForm.scratch_image)}
                          alt="Scratch Card Cover"
                          className="w-full h-full object-cover"
                        />
                        <label className="absolute inset-0 bg-black/55 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center text-white text-xs font-bold cursor-pointer">
                          <Upload className="w-4 h-4 mb-1" />
                          <span>Change Scratch Photo</span>
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => {
                              if (e.target.files?.[0]) handleImageUpload(e.target.files[0], "scratch");
                            }}
                          />
                        </label>
                      </div>
                    ) : (
                      <label className="flex flex-col items-center justify-center aspect-[2.1/1] rounded-xl border-2 border-dashed border-amber-300 hover:border-amber-400 bg-white hover:bg-amber-50/80 cursor-pointer transition-colors p-3 text-center">
                        {uploadingScratch ? (
                          <div className="flex flex-col items-center text-amber-600">
                            <Loader2 className="w-6 h-6 animate-spin mb-1.5" />
                            <span className="text-[11px] font-bold">Uploading Cover...</span>
                          </div>
                        ) : (
                          <>
                            <div className="w-8 h-8 rounded-full bg-amber-100 flex items-center justify-center text-amber-700 mb-1.5 shadow-2xs">
                              <Upload className="w-4 h-4" />
                            </div>
                            <span className="text-xs font-bold text-stone-900">Upload Scratch Card Photo</span>
                            <span className="text-[10px] text-stone-500 mt-0.5">PNG, JPG, WebP (rec: 520x250)</span>
                          </>
                        )}
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          disabled={uploadingScratch}
                          onChange={(e) => {
                            if (e.target.files?.[0]) handleImageUpload(e.target.files[0], "scratch");
                          }}
                        />
                      </label>
                    )}
                  </div>

                  {/* 2. Display Showcase Photo */}
                  <div className="p-4 bg-emerald-50/50 rounded-2xl border border-emerald-200/80 space-y-3 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-stone-900 flex items-center gap-1.5">
                          <ImageIcon className="w-3.5 h-3.5 text-emerald-600" />
                          Display Showcase Photo
                        </span>
                        {modalForm.display_image && (
                          <button
                            type="button"
                            onClick={() => updateFormField("display_image", "")}
                            className="text-[10px] text-red-600 hover:text-red-700 font-bold flex items-center gap-0.5 cursor-pointer"
                          >
                            <Trash2 className="w-3 h-3" />
                            Remove
                          </button>
                        )}
                      </div>
                      <p className="text-[11px] text-stone-600 mt-1">
                        Showcase photo rendered on the right half of the discount popup.
                      </p>
                    </div>

                    {modalForm.display_image ? (
                      <div className="relative aspect-[2.1/1] rounded-xl overflow-hidden border border-emerald-300 shadow-inner group">
                        <img
                          src={resolveImageUrl(modalForm.display_image)}
                          alt="Display Showcase"
                          className="w-full h-full object-cover"
                        />
                        <label className="absolute inset-0 bg-black/55 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center text-white text-xs font-bold cursor-pointer">
                          <Upload className="w-4 h-4 mb-1" />
                          <span>Change Display Photo</span>
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => {
                              if (e.target.files?.[0]) handleImageUpload(e.target.files[0], "display");
                            }}
                          />
                        </label>
                      </div>
                    ) : (
                      <label className="flex flex-col items-center justify-center aspect-[2.1/1] rounded-xl border-2 border-dashed border-emerald-300 hover:border-emerald-400 bg-white hover:bg-emerald-50/80 cursor-pointer transition-colors p-3 text-center">
                        {uploadingDisplay ? (
                          <div className="flex flex-col items-center text-emerald-600">
                            <Loader2 className="w-6 h-6 animate-spin mb-1.5" />
                            <span className="text-[11px] font-bold">Uploading Display Photo...</span>
                          </div>
                        ) : (
                          <>
                            <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700 mb-1.5 shadow-2xs">
                              <Upload className="w-4 h-4" />
                            </div>
                            <span className="text-xs font-bold text-stone-900">Upload Display Photo</span>
                            <span className="text-[10px] text-stone-500 mt-0.5">PNG, JPG, WebP (rec: 800x800)</span>
                          </>
                        )}
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          disabled={uploadingDisplay}
                          onChange={(e) => {
                            if (e.target.files?.[0]) handleImageUpload(e.target.files[0], "display");
                          }}
                        />
                      </label>
                    )}
                  </div>
                </div>
              </div>

              <div className="pt-2">
                <label className="flex items-center gap-3 p-3 bg-stone-50 rounded-2xl border border-stone-200/80 cursor-pointer hover:bg-stone-100/60 transition-colors">
                  <input
                    type="checkbox"
                    checked={modalForm.require_phone}
                    onChange={(e) => updateFormField("require_phone", e.target.checked)}
                    className="w-4 h-4 text-[#409715] border-stone-300 rounded focus:ring-[#409715]"
                  />
                  <div>
                    <span className="text-xs font-bold text-stone-900 block">
                      Require Mobile Number to Claim Code (Lead Capture)
                    </span>
                    <span className="text-[11px] text-stone-600 block">
                      If enabled, customers must provide their 10-digit mobile number before the coupon can be copied or applied.
                    </span>
                  </div>
                </label>
              </div>

              <div className="pt-4 flex items-center justify-end gap-3 border-t border-stone-100">
                <button
                  type="submit"
                  disabled={savingModal}
                  className="px-5 py-2.5 rounded-xl bg-[#409715] hover:bg-[#337A10] text-white text-xs font-bold transition-all shadow-xs flex items-center gap-2 cursor-pointer disabled:opacity-60"
                >
                  <Save className="w-4 h-4" />
                  <span>{savingModal ? "Saving Settings..." : "Save & Sync Storefront"}</span>
                </button>
              </div>
            </form>
          </div>

          {/* Live Scratch Modal Preview Card (5 Columns) */}
          <div className="lg:col-span-5 bg-stone-900 rounded-3xl p-6 shadow-xl border border-stone-800 text-stone-100 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono uppercase tracking-widest text-amber-400 font-bold flex items-center gap-1.5">
                <Eye className="w-3.5 h-3.5" />
                Live Customer Preview
              </span>
              <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${modalForm.enabled ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30" : "bg-red-500/20 text-red-300 border border-red-500/30"}`}>
                {modalForm.enabled ? "Modal Active" : "Modal Hidden"}
              </span>
            </div>

            {/* Discount modal preview */}
            <div className="bg-[#FBF9F5] text-stone-900 rounded-2xl overflow-hidden shadow-2xl border border-amber-200/60 max-w-sm mx-auto text-center space-y-0">
              {/* Display Showcase Top Banner if photo uploaded */}
              {modalForm.display_image ? (
                <div className="relative h-28 w-full overflow-hidden bg-stone-900">
                  <img
                    src={resolveImageUrl(modalForm.display_image)}
                    alt="Display Showcase Preview"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent flex items-end justify-between p-2.5">
                    <span className="text-[9px] font-mono uppercase tracking-wider text-emerald-300 font-bold">
                      Right Panel: Display Showcase
                    </span>
                    <span className="text-[8px] bg-black/60 text-white px-1.5 py-0.5 rounded border border-white/20">
                      Live Photo
                    </span>
                  </div>
                </div>
              ) : null}

              <div className="p-5 space-y-3">
                <div className="space-y-0.5">
                  <span className="italic font-serif text-lg text-stone-900 block">
                    Pure Organics
                  </span>
                  <div className="w-6 h-[1px] bg-stone-300 mx-auto my-1" />
                  <h4 className="font-serif text-xl font-bold text-stone-950">
                    {modalForm.headline || "Try your luck"}
                  </h4>
                  <p className="text-[10px] text-stone-600">
                    {modalForm.subtext || "Scratch below to see what you win"}
                  </p>
                </div>

                {/* Scratch surface simulation */}
                <div>
                  <div className="relative aspect-[2.1/1] max-w-[220px] mx-auto rounded-xl overflow-hidden border border-amber-300 shadow-inner flex flex-col items-center justify-center">
                    {modalForm.scratch_image && !previewScratched ? (
                      <div className="absolute inset-0 z-10 flex flex-col items-center justify-between">
                        <img
                          src={resolveImageUrl(modalForm.scratch_image)}
                          alt="Scratch Cover Preview"
                          className="absolute inset-0 w-full h-full object-cover"
                        />
                        <div className="relative z-10 mt-auto w-full py-1 bg-black/60 text-[9px] font-bold text-white tracking-widest uppercase">
                          SCRATCH TO REVEAL
                        </div>
                      </div>
                    ) : null}

                    {/* Revealed prize */}
                    <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-r from-amber-100 via-amber-50 to-amber-100 p-2">
                      <span className="text-[9px] uppercase tracking-widest text-[#D97706] font-bold">
                        CONGRATULATIONS
                      </span>
                      <div className="text-lg font-black text-stone-900 leading-tight">
                        {modalForm.offer_text || `${modalForm.discount_percent}% Off`}
                      </div>
                      <div className="mt-1 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white border border-amber-300 text-stone-800 text-[9px] font-mono font-bold">
                        <span>Code:</span>
                        <span className="text-[#D97706]">{modalForm.coupon_code || "HARVEST15"}</span>
                      </div>
                    </div>
                  </div>

                  {modalForm.scratch_image && (
                    <button
                      type="button"
                      onClick={() => setPreviewScratched(!previewScratched)}
                      className="mt-1.5 text-[9px] text-amber-600 hover:text-amber-700 font-bold underline cursor-pointer"
                    >
                      {previewScratched ? "Show Unscratched Photo Cover" : "Click to Test Scratched Reveal"}
                    </button>
                  )}
                </div>

              {/* Action Preview */}
              <div className="pt-1">
                <div className="py-2 px-4 rounded-full bg-[#3B5466] text-white text-[10px] font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 shadow-xs">
                  <span>{modalForm.require_phone ? "CLAIM DISCOUNT (+91 MOBILE)" : "CLAIM & APPLY TO BAG"}</span>
                  <ArrowRight className="w-3 h-3" />
                </div>
                <p className="text-[8px] text-stone-500 mt-1.5">
                  Pop-up triggers after {modalForm.delay_seconds} second(s) on customer landing.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          SUB-TAB 2: COUPONS & PROMO CODES MANAGER
      ───────────────────────────────────────────────────────────── */}
      {currentTab === "coupons_manager" && (
        <div className="bg-white rounded-3xl border border-stone-200/90 shadow-xs overflow-hidden">
          {/* Header Bar */}
          <div className="p-5 border-b border-stone-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="relative">
                <Search className="w-4 h-4 text-stone-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  placeholder="Search coupons by code or details..."
                  value={couponSearch}
                  onChange={(e) => setCouponSearch(e.target.value)}
                  className="pl-9 pr-4 py-2 text-xs border border-stone-200 rounded-xl focus:outline-none focus:border-[#409715] w-64 md:w-80"
                />
              </div>
              <button
                type="button"
                onClick={() => fetchCoupons(true)}
                className="p-2 border border-stone-200 text-stone-600 rounded-xl hover:bg-stone-50 cursor-pointer"
                title="Refresh Coupons"
              >
                <RefreshCw className="w-4 h-4" />
              </button>
            </div>

            <button
              type="button"
              onClick={openAddCoupon}
              className="px-4 py-2 rounded-xl bg-[#409715] hover:bg-[#337A10] text-white text-xs font-bold transition-all shadow-xs flex items-center gap-2 cursor-pointer self-start sm:self-auto"
            >
              <Plus className="w-4 h-4" />
              <span>Create Coupon Code</span>
            </button>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-stone-50/80 border-b border-stone-100 text-stone-600 font-extrabold uppercase tracking-wider text-[10px]">
                <tr>
                  <th className="py-3 px-5">Coupon Code</th>
                  <th className="py-3 px-5">Discount Type & Value</th>
                  <th className="py-3 px-5">Min Order Value</th>
                  <th className="py-3 px-5">Max Discount Limit</th>
                  <th className="py-3 px-5">Expiry Date</th>
                  <th className="py-3 px-5">Status</th>
                  <th className="py-3 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {filteredCoupons.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="py-8 text-center text-stone-500">
                      No coupons match your search criteria.
                    </td>
                  </tr>
                ) : (
                  filteredCoupons.map((c) => (
                    <tr key={c.id} className="hover:bg-stone-50/60 transition-colors">
                      <td className="py-3 px-5">
                        <div className="flex items-center gap-2">
                          <span className="px-2.5 py-1 rounded-lg bg-amber-50 text-amber-900 border border-amber-200 font-mono font-bold tracking-wider text-xs">
                            {c.code}
                          </span>
                          {c.description && (
                            <span className="text-[11px] text-stone-500 hidden md:inline">
                              ({c.description})
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="py-3 px-5">
                        <span className="font-bold text-stone-900">
                          {c.discount_type === "percentage"
                            ? `${c.discount_value}% Off`
                            : `₹${c.discount_value} Flat`}
                        </span>
                      </td>
                      <td className="py-3 px-5 text-stone-700">
                        {Number(c.min_order_value) > 0 ? `₹${c.min_order_value}` : "No Minimum"}
                      </td>
                      <td className="py-3 px-5 text-stone-700">
                        {c.max_discount ? `Up to ₹${c.max_discount}` : "Unlimited"}
                      </td>
                      <td className="py-3 px-5 text-stone-600 font-mono text-[11px]">
                        {c.expiry_date || "2027-12-31"}
                      </td>
                      <td className="py-3 px-5">
                        <button
                          type="button"
                          onClick={() => handleToggleCouponActive(c)}
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold cursor-pointer transition-all ${
                            c.is_active
                              ? "bg-emerald-100 text-emerald-800 hover:bg-emerald-200"
                              : "bg-stone-200 text-stone-600 hover:bg-stone-300"
                          }`}
                        >
                          {c.is_active ? (
                            <>
                              <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                              <span>Active</span>
                            </>
                          ) : (
                            <>
                              <XCircle className="w-3 h-3 text-stone-500" />
                              <span>Inactive</span>
                            </>
                          )}
                        </button>
                      </td>
                      <td className="py-3 px-5 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => openEditCoupon(c)}
                            className="p-1.5 text-stone-600 hover:text-stone-900 rounded-lg hover:bg-stone-100 cursor-pointer"
                            title="Edit Coupon"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteCoupon(c.id, c.code)}
                            className="p-1.5 text-red-600 hover:text-red-800 rounded-lg hover:bg-red-50 cursor-pointer"
                            title="Delete Coupon"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          SUB-TAB 3: CAPTURED LEADS FROM DISCOUNT MODAL
      ───────────────────────────────────────────────────────────── */}
      {currentTab === "scratch_leads" && (
        <div className="bg-white rounded-3xl border border-stone-200/90 shadow-xs overflow-hidden">
          {/* Header Bar */}
          <div className="p-5 border-b border-stone-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="relative">
                <Search className="w-4 h-4 text-stone-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  placeholder="Search leads by mobile number or code..."
                  value={leadSearch}
                  onChange={(e) => setLeadSearch(e.target.value)}
                  className="pl-9 pr-4 py-2 text-xs border border-stone-200 rounded-xl focus:outline-none focus:border-[#409715] w-64 md:w-80"
                />
              </div>
              <button
                type="button"
                onClick={() => fetchDiscountLeads()}
                className="p-2 border border-stone-200 text-stone-600 rounded-xl hover:bg-stone-50 cursor-pointer"
                title="Refresh Leads"
              >
                <RefreshCw className="w-4 h-4" />
              </button>
            </div>

            <button
              type="button"
              onClick={handleExportLeadsCSV}
              className="px-4 py-2 rounded-xl border border-stone-300 text-stone-800 hover:bg-stone-100 text-xs font-bold transition-all shadow-xs flex items-center gap-2 cursor-pointer self-start sm:self-auto"
            >
              <Download className="w-4 h-4" />
              <span>Export CSV Manifest</span>
            </button>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-stone-50/80 border-b border-stone-100 text-stone-600 font-extrabold uppercase tracking-wider text-[10px]">
                <tr>
                  <th className="py-3 px-5">Lead ID</th>
                  <th className="py-3 px-5">Mobile Number</th>
                  <th className="py-3 px-5">Coupon Code Claimed</th>
                  <th className="py-3 px-5">Acquisition Date</th>
                  <th className="py-3 px-5 text-right">Quick Contact</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {filteredLeads.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="py-8 text-center text-stone-500">
                      No leads captured yet. Leads will appear here automatically when storefront visitors enter their phone number on the scratch modal.
                    </td>
                  </tr>
                ) : (
                  filteredLeads.map((l, idx) => (
                    <tr key={l.id || idx} className="hover:bg-stone-50/60 transition-colors">
                      <td className="py-3 px-5 text-stone-500 font-mono text-[11px]">
                        #{l.id}
                      </td>
                      <td className="py-3 px-5">
                        <div className="flex items-center gap-2 font-mono font-bold text-stone-900">
                          <Phone className="w-3.5 h-3.5 text-[#409715]" />
                          <span>+91 {l.phone}</span>
                        </div>
                      </td>
                      <td className="py-3 px-5">
                        <span className="px-2 py-0.5 rounded-md bg-amber-50 text-amber-900 border border-amber-200 font-mono font-bold text-[11px]">
                          {l.coupon_code || "HARVEST15"}
                        </span>
                      </td>
                      <td className="py-3 px-5 text-stone-600 text-[11px]">
                        {l.created_at ? new Date(l.created_at).toLocaleString() : "Just now"}
                      </td>
                      <td className="py-3 px-5 text-right">
                        <a
                          href={`https://wa.me/91${l.phone}?text=Hello!%20Thank%20you%20for%20visiting%20Pure%20Organics.%20Use%20your%20coupon%20code%20${l.coupon_code || "HARVEST15"}%20for%20extra%20savings%20today!`}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100 text-[11px] font-bold"
                        >
                          <span>WhatsApp Nudge</span>
                        </a>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          CREATE / EDIT COUPON MODAL DIALOG
      ───────────────────────────────────────────────────────────── */}
      {isCouponModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-stone-200 space-y-5 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between pb-3 border-b border-stone-100">
              <h3 className="text-sm font-extrabold text-stone-900 tracking-tight flex items-center gap-2">
                <Tag className="w-4 h-4 text-[#409715]" />
                {editingCoupon ? `Edit Coupon: ${editingCoupon.code}` : "Publish New Coupon Code"}
              </h3>
              <button
                type="button"
                onClick={() => setIsCouponModalOpen(false)}
                className="text-stone-400 hover:text-stone-700 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveCoupon} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-stone-800 mb-1">
                    Coupon Code *
                  </label>
                  <input
                    type="text"
                    required
                    value={couponFormData.code}
                    onChange={(e) =>
                      setCouponFormData((prev) => ({ ...prev, code: e.target.value.toUpperCase() }))
                    }
                    placeholder="e.g. HARVEST25"
                    className="w-full px-3.5 py-2 text-xs font-mono font-bold uppercase tracking-wider border border-stone-300 rounded-xl focus:outline-none focus:border-[#409715]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-800 mb-1">
                    Discount Type
                  </label>
                  <select
                    value={couponFormData.discount_type}
                    onChange={(e) =>
                      setCouponFormData((prev) => ({ ...prev, discount_type: e.target.value }))
                    }
                    className="w-full px-3.5 py-2 text-xs border border-stone-300 rounded-xl focus:outline-none focus:border-[#409715] bg-white"
                  >
                    <option value="percentage">Percentage (%) Discount</option>
                    <option value="flat">Flat Cash (₹) Discount</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-stone-800 mb-1">
                    Discount Value *
                  </label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={couponFormData.discount_value}
                    onChange={(e) =>
                      setCouponFormData((prev) => ({ ...prev, discount_value: Number(e.target.value) }))
                    }
                    className="w-full px-3.5 py-2 text-xs border border-stone-300 rounded-xl focus:outline-none focus:border-[#409715]"
                    placeholder="15"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-800 mb-1">
                    Min Order Value (₹)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={couponFormData.min_order_value}
                    onChange={(e) =>
                      setCouponFormData((prev) => ({ ...prev, min_order_value: Number(e.target.value) }))
                    }
                    className="w-full px-3.5 py-2 text-xs border border-stone-300 rounded-xl focus:outline-none focus:border-[#409715]"
                    placeholder="499"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-stone-800 mb-1">
                    Max Discount Cap (₹)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={couponFormData.max_discount || ""}
                    onChange={(e) =>
                      setCouponFormData((prev) => ({
                        ...prev,
                        max_discount: e.target.value ? Number(e.target.value) : "",
                      }))
                    }
                    className="w-full px-3.5 py-2 text-xs border border-stone-300 rounded-xl focus:outline-none focus:border-[#409715]"
                    placeholder="Leave blank for no limit"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-800 mb-1">
                    Expiry Date
                  </label>
                  <input
                    type="date"
                    value={couponFormData.expiry_date}
                    onChange={(e) =>
                      setCouponFormData((prev) => ({ ...prev, expiry_date: e.target.value }))
                    }
                    className="w-full px-3.5 py-2 text-xs border border-stone-300 rounded-xl focus:outline-none focus:border-[#409715]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-800 mb-1">
                  Description / Badge Label
                </label>
                <input
                  type="text"
                  value={couponFormData.description}
                  onChange={(e) =>
                    setCouponFormData((prev) => ({ ...prev, description: e.target.value }))
                  }
                  className="w-full px-3.5 py-2 text-xs border border-stone-300 rounded-xl focus:outline-none focus:border-[#409715]"
                  placeholder="e.g. 15% Festive Wood-Pressed Oil Savings"
                />
              </div>

              <div className="flex items-center gap-3 pt-2">
                <input
                  type="checkbox"
                  id="modal_is_active"
                  checked={Boolean(couponFormData.is_active)}
                  onChange={(e) =>
                    setCouponFormData((prev) => ({ ...prev, is_active: e.target.checked ? 1 : 0 }))
                  }
                  className="w-4 h-4 text-[#409715] border-stone-300 rounded focus:ring-[#409715]"
                />
                <label htmlFor="modal_is_active" className="text-xs font-bold text-stone-900 cursor-pointer">
                  Activate this coupon code immediately on storefront
                </label>
              </div>

              <div className="pt-4 flex items-center justify-end gap-3 border-t border-stone-100">
                <button
                  type="button"
                  onClick={() => setIsCouponModalOpen(false)}
                  className="px-4 py-2 text-xs font-bold text-stone-600 hover:text-stone-800 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#409715] hover:bg-[#337A10] text-white text-xs font-bold shadow-xs cursor-pointer"
                >
                  {editingCoupon ? "Save Changes" : "Create Coupon"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
