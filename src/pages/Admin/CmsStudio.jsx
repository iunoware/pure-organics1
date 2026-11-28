import React, { useState, useEffect, useRef, useMemo } from "react";
import {
  Palette,
  Save,
  Upload,
  Trash2,
  Plus,
  RefreshCw,
  ExternalLink,
  ChevronRight,
  Image as ImageIcon,
  Sparkles,
  Truck,
  ShoppingBag,
  Store,
  Layers,
  Star,
  ShieldCheck,
  Gift,
  Tag,
  Phone,
  FileText,
  DollarSign,
  TrendingUp,
  Layout,
  CheckCircle2,
  HelpCircle,
  Copy,
  Sliders,
  Eye,
  Check,
  Package,
  ArrowRight,
  SlidersHorizontal,
  Video,
  Link as LinkIcon,
} from "lucide-react";
import { useStore } from "../../context/storecontext";
import { API_BASE_URL } from "../../config/api";
import {
  resolveImageUrl,
  isVideoUrl,
  isInstagramUrl,
  getInstagramEmbedUrl,
  getInstagramReelId,
} from "../../utils/resolveImage";
import { uploadMediaAsset, optimizeImageForUpload, OPTIMIZER_PRESETS } from "../../utils/mediaOptimizer";

import defaultImg1 from "../../assets/image/img1.jpeg";
import defaultImg2 from "../../assets/image/img2.jpeg";
import defaultImg3 from "../../assets/image/img3.jpeg";
import defaultImg4 from "../../assets/image/img4.png";

function InstagramIcon({ className = "w-4 h-4" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

const DEFAULT_MILL_STAGES = [
  {
    step: "01",
    title: "Sun Drying",
    tag: "Native Harvest",
    desc: "Native TMV-7 groundnuts and black sesame sun-dried on clean cotton mats under open Tamil Nadu sunlight to reach natural 6% seed moisture.",
    image: defaultImg3,
  },
  {
    step: "02",
    title: "Vaagai Press",
    tag: "Sub-38°C Cold",
    desc: "Crushed slowly in solid Albizia lebbeck (Vaagai) wood mortars rotating at 14 RPM below 38°C to retain vital antioxidants.",
    image: defaultImg4,
  },
  {
    step: "03",
    title: "Settling Tanks",
    tag: "4 Days Rest",
    desc: "Zero chemical refining, zero heating, zero artificial bleaching. Settled naturally through untreated organic cotton cloth across 4 days of stillness.",
    image: defaultImg2,
  },
  {
    step: "04",
    title: "Glass Bottling",
    tag: "Fresh Batch",
    desc: "Hand-poured into UV-resistant glass bottles to prevent photo-oxidation, retaining raw antioxidants directly to your family's doorstep.",
    image: defaultImg1,
  },
];

// ─────────────────────────────────────────────────────────────────────────────
// HIGH-FIDELITY CLIENT-SIDE IMAGE OPTIMIZER
// Retains crisp 1920px - 2560px resolution and 92%-95% quality (visually lossless).
// Skips re-compression if image is already within bounds and under 5MB.
// ─────────────────────────────────────────────────────────────────────────────
function compressImageToDataUrl(file, maxWidth = 2560, maxHeight = 2560, quality = 0.94) {
  return optimizeImageForUpload(file, { maxWidth, maxHeight, quality });
}

// ─────────────────────────────────────────────────────────────────────────────
// ATOM: MEDIA UPLOAD / VIDEO / IMAGE / URL / DELETE BOX
// ─────────────────────────────────────────────────────────────────────────────
function MediaUploadBox({
  label,
  imageSrc,
  mediaSrc,
  fallbackSrc,
  onImageChange,
  onMediaChange,
  onImageRemove,
  onMediaRemove,
  aspect = "aspect-video",
  recommended = "Recommended: Photo (800×500 px) or Video (.mp4 / .webm)",
}) {
  const imageInputRef = useRef(null);
  const videoInputRef = useRef(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [showUrlInput, setShowUrlInput] = useState(false);
  const [urlInputVal, setUrlInputVal] = useState("");

  const rawSrc = mediaSrc !== undefined ? mediaSrc : imageSrc;
  const displaySrc = rawSrc || fallbackSrc || "";
  const isVideo = isVideoUrl(displaySrc);

  const handleUpdate = onMediaChange || onImageChange;
  const handleRemove = onMediaRemove || onImageRemove;

  const handleImageFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsProcessing(true);
    try {
      const isBanner = /banner|hero|combos|bg|slide/i.test(label || "");
      const isLogo = /logo|badge|icon/i.test(label || "");
      const preset = isBanner
        ? OPTIMIZER_PRESETS.BANNER
        : isLogo
        ? OPTIMIZER_PRESETS.LOGO
        : OPTIMIZER_PRESETS.PRODUCT;

      const finalUrl = await uploadMediaAsset(
        file,
        (label || "cms_media").replace(/[^a-zA-Z0-9_-]/g, "_"),
        preset
      );
      handleUpdate?.(finalUrl);
    } catch (err) {
      console.error("Image processing error:", err);
      alert("Failed to process image. Please try another image file.");
    } finally {
      setIsProcessing(false);
      if (imageInputRef.current) imageInputRef.current.value = "";
    }
  };

  const handleVideoFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 100 * 1024 * 1024) {
      alert("Video file size is larger than 100MB. Please select a smaller video clip or paste a direct video URL.");
      return;
    }

    setIsProcessing(true);
    try {
      const finalUrl = await uploadMediaAsset(
        file,
        (label || "cms_video").replace(/[^a-zA-Z0-9_-]/g, "_")
      );
      handleUpdate?.(finalUrl);
    } catch (err) {
      console.error("Video processing error:", err);
      alert("Failed to process video file.");
    } finally {
      setIsProcessing(false);
      if (videoInputRef.current) videoInputRef.current.value = "";
    }
  };

  const handleApplyUrl = () => {
    const trimmed = urlInputVal.trim();
    if (trimmed) {
      handleUpdate?.(trimmed);
      setUrlInputVal("");
      setShowUrlInput(false);
    }
  };

  return (
    <div className="space-y-1.5 text-left">
      <div className="flex items-center justify-between">
        <label className="text-xs font-bold text-stone-700 tracking-wider uppercase font-mono">
          {label}
        </label>
        {recommended && (
          <span className="text-[10px] text-stone-400 font-medium">
            {recommended}
          </span>
        )}
      </div>

      <div className="flex flex-col sm:flex-row items-center gap-3.5 p-3.5 bg-stone-50 border border-stone-200/90 rounded-2xl hover:border-stone-300 transition-all">
        {/* Preview Frame */}
        <div
          className={`relative ${aspect} w-full sm:w-36 shrink-0 bg-stone-900/5 rounded-xl border border-stone-200 overflow-hidden flex items-center justify-center p-1 shadow-2xs group`}
        >
          {displaySrc ? (
            isVideo ? (
              <div className="w-full h-full relative flex items-center justify-center bg-black rounded-lg overflow-hidden">
                <video
                  src={resolveImageUrl(displaySrc)}
                  autoPlay
                  loop
                  muted
                  playsInline
                  className="w-full h-full object-cover"
                />
                <span className="absolute bottom-1 right-1 px-1.5 py-0.5 rounded-sm bg-black/70 text-white font-mono text-[8px] font-bold tracking-wider">
                  VIDEO
                </span>
              </div>
            ) : (
              <img
                src={resolveImageUrl(displaySrc)}
                alt={label}
                className="w-full h-full object-contain transition-transform group-hover:scale-105"
              />
            )
          ) : (
            <div className="flex flex-col items-center justify-center text-stone-300">
              <ImageIcon className="w-6 h-6 stroke-[1.5]" />
              <span className="text-[9px] font-mono mt-1 font-semibold">No Media</span>
            </div>
          )}

          {isProcessing && (
            <div className="absolute inset-0 bg-stone-900/70 backdrop-blur-xs flex items-center justify-center text-white text-[10px] font-bold gap-1 z-10">
              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
              <span>Uploading Media...</span>
            </div>
          )}

          {rawSrc && (
            <button
              type="button"
              onClick={handleRemove}
              className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-rose-600 hover:bg-rose-700 text-white flex items-center justify-center shadow-md transition-all opacity-0 group-hover:opacity-100 cursor-pointer z-10"
              title="Delete Media"
            >
              <Trash2 className="w-3 h-3" />
            </button>
          )}
        </div>

        {/* Action Controls */}
        <div className="flex-1 w-full space-y-2">
          {/* Hidden File Inputs */}
          <input
            ref={imageInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleImageFile}
          />
          <input
            ref={videoInputRef}
            type="file"
            accept="video/mp4,video/webm,video/ogg,video/quicktime,video/*"
            className="hidden"
            onChange={handleVideoFile}
          />

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={isProcessing}
              onClick={() => imageInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white hover:bg-stone-100 text-stone-800 text-xs font-bold border border-stone-200 shadow-2xs transition-all cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5 text-[#008000]" />
              <span>{rawSrc && !isVideo ? "Replace Photo" : "Upload Photo"}</span>
            </button>

            <button
              type="button"
              disabled={isProcessing}
              onClick={() => videoInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-[#008000] text-xs font-bold border border-emerald-200/80 shadow-2xs transition-all cursor-pointer"
            >
              <Video className="w-3.5 h-3.5 text-[#008000]" />
              <span>{rawSrc && isVideo ? "Replace Video" : "Upload Video"}</span>
            </button>

            <button
              type="button"
              disabled={isProcessing}
              onClick={() => setShowUrlInput(!showUrlInput)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-semibold transition-all cursor-pointer"
              title="Paste direct Video or Image URL"
            >
              <LinkIcon className="w-3 h-3 text-stone-600" />
              <span>Direct URL</span>
            </button>

            {rawSrc && (
              <button
                type="button"
                onClick={handleRemove}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold border border-rose-200 transition-all cursor-pointer"
              >
                <Trash2 className="w-3 h-3" />
                <span>Delete</span>
              </button>
            )}
          </div>

          {/* Collapsible URL Input */}
          {showUrlInput && (
            <div className="flex items-center gap-2 pt-1">
              <input
                type="text"
                value={urlInputVal}
                onChange={(e) => setUrlInputVal(e.target.value)}
                placeholder="Paste video (.mp4/.webm) or image URL..."
                className="flex-1 px-3 py-1.5 text-xs bg-white rounded-xl border border-stone-300 focus:outline-none focus:ring-2 focus:ring-[#008000]/30"
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleApplyUrl();
                  }
                }}
              />
              <button
                type="button"
                onClick={handleApplyUrl}
                className="px-3 py-1.5 rounded-xl bg-[#008000] hover:bg-[#006400] text-white text-xs font-bold cursor-pointer"
              >
                Apply
              </button>
            </div>
          )}

          <p className="text-[11px] text-stone-500 font-normal">
            {rawSrc
              ? isVideo
                ? "✓ Video active & optimized for autoplay."
                : "✓ Photo active & optimized."
              : fallbackSrc
              ? "Using brand layout. Upload photo, video, or enter direct link."
              : "No media assigned (clean editorial layout active)."}
          </p>
        </div>
      </div>
    </div>
  );
}

const ImageUploadBox = MediaUploadBox;

function FormInput({ label, value, onChange, placeholder, helper, type = "text" }) {
  return (
    <div className="space-y-1 text-left">
      <label className="text-xs font-bold text-stone-700 font-mono tracking-wider uppercase block">
        {label}
      </label>
      <input
        type={type}
        value={value ?? ""}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 text-stone-900 text-xs sm:text-sm font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#008000]/20 focus:border-[#008000] transition-all"
      />
      {helper && <p className="text-[10px] text-stone-400 font-normal">{helper}</p>}
    </div>
  );
}

function FormTextarea({ label, value, onChange, placeholder, rows = 3, helper }) {
  return (
    <div className="space-y-1 text-left">
      <label className="text-xs font-bold text-stone-700 font-mono tracking-wider uppercase block">
        {label}
      </label>
      <textarea
        rows={rows}
        value={value ?? ""}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 text-stone-900 text-xs sm:text-sm font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#008000]/20 focus:border-[#008000] transition-all resize-y"
      />
      {helper && <p className="text-[10px] text-stone-400 font-normal">{helper}</p>}
    </div>
  );
}

function ToggleCard({ label, checked, onChange, description }) {
  return (
    <div className="flex items-center justify-between p-4 bg-stone-50 border border-stone-200/80 rounded-2xl text-left">
      <div>
        <p className="text-xs sm:text-sm font-bold text-stone-900">{label}</p>
        {description && (
          <p className="text-xs text-stone-500 font-normal mt-0.5">
            {description}
          </p>
        )}
      </div>
      <button
        type="button"
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
          checked ? "bg-[#008000]" : "bg-stone-300"
        }`}
      >
        <span
          className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
            checked ? "translate-x-5" : "translate-x-0"
          }`}
        />
      </button>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// ATOM: PRODUCT SLOT PICKER FOR MANUAL BEST SELLERS & FEATURED HARVESTS
// ─────────────────────────────────────────────────────────────────────────────
function ProductSlotPicker({
  slotNumber,
  slotLabel,
  selectedId,
  products = [],
  onSelect,
}) {
  const currentProduct = products.find((p) => String(p.id) === String(selectedId));

  return (
    <div className="p-4 bg-stone-50 rounded-2xl border border-stone-200/90 space-y-3 text-left">
      <div className="flex items-center justify-between">
        <span className="text-[10px] font-mono font-bold text-[#008000] uppercase tracking-wider">
          {slotLabel || `Slot #${slotNumber}`}
        </span>
        {currentProduct && (
          <span className="text-[10px] font-mono bg-emerald-100 text-[#003403] px-2 py-0.5 rounded-full font-bold">
            Assigned: ₹{currentProduct.price}
          </span>
        )}
      </div>

      {/* Select Dropdown */}
      <div>
        <label className="text-[11px] font-bold text-stone-600 block mb-1">
          Choose Product from Catalog:
        </label>
        <select
          value={selectedId || ""}
          onChange={(e) => onSelect(e.target.value)}
          className="w-full px-3 py-2 bg-white border border-stone-300 rounded-xl text-xs font-bold text-stone-800 focus:outline-none focus:ring-2 focus:ring-[#008000]/20 focus:border-[#008000]"
        >
          <option value="">-- Select a product --</option>
          {products.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name} — ₹{p.price} ({p.category || "Pantry"})
            </option>
          ))}
        </select>
      </div>

      {/* Live Preview Card */}
      {currentProduct ? (
        <div className="flex items-center gap-3 p-2.5 bg-white rounded-xl border border-stone-200 shadow-2xs">
          <div className="w-12 h-12 rounded-lg bg-stone-50 border border-stone-100 flex items-center justify-center p-1 shrink-0">
            {currentProduct.image ? (
              <img
                src={currentProduct.image}
                alt={currentProduct.name}
                className="w-full h-full object-contain"
              />
            ) : (
              <Package className="w-5 h-5 text-stone-300" />
            )}
          </div>
          <div className="min-w-0 flex-1">
            <h5 className="text-xs font-bold text-stone-900 truncate">
              {currentProduct.name}
            </h5>
            <div className="flex items-center gap-2 mt-0.5">
              <span className="text-[10px] font-mono font-bold text-[#008000]">
                ₹{currentProduct.price}
              </span>
              <span className="text-[10px] text-stone-400 font-mono">
                {currentProduct.category || "General"}
              </span>
            </div>
          </div>
        </div>
      ) : (
        <div className="p-3 bg-white/60 rounded-xl border border-dashed border-stone-300 text-center text-xs text-stone-400 font-medium">
          No product assigned to this slot yet
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// DEFAULT COMBOS DATA (8 ITEMS PRE-POPULATED)
// ─────────────────────────────────────────────────────────────────────────────
const INITIAL_MONTHLY_COMBOS = [
  {
    id: "monthly-mega-pantry",
    name: "Full Home Monthly Ration Kit",
    subtitle: "Complete 30-Day Family Supply",
    items: "Groundnut Oil (3L) + Sesame Oil (2L) + Coconut Oil (1L) + Bilona Cow Ghee (500ml) + Karuppu Kavuni Rice (2kg) + Nattu Sakkarai (2kg)",
    price: 3499,
    originalPrice: 3950,
    savings: "Save ₹451",
    badge: "Most Popular",
    serves: "Family of 4 to 5",
    image: "",
    defaultFallback: "",
  },
  {
    id: "monthly-oil-trio",
    name: "Monthly Essential Oil Quota",
    subtitle: "Chekku Cold-Pressed Trio",
    items: "Wood-Pressed Groundnut Oil (2L) + Sesame Gingelly Oil (1L) + Wood Chekku Coconut Oil (1L)",
    price: 2199,
    originalPrice: 2450,
    savings: "Save ₹251",
    badge: "Monthly Best Seller",
    serves: "Standard 30-day kitchen use",
    image: "",
    defaultFallback: "",
  },
  {
    id: "monthly-health-sweetener",
    name: "White Sugar Replacement Box",
    subtitle: "Unprocessed Sweetener Supply",
    items: "Artisanal Palm Jaggery / Karupatti (1kg) + Nattu Sakkarai (2kg) + Pure Forest Raw Honey (500g)",
    price: 1150,
    originalPrice: 1320,
    savings: "Save ₹170",
    badge: "100% Chemical-Free",
    serves: "1 Month Tea, Coffee & Baking",
    image: "",
    defaultFallback: "",
  },
];

const INITIAL_WEEKLY_COMBOS = [
  {
    id: "weekly-oil-pair",
    name: "Weekly Chekku Cooking Duo",
    subtitle: "Fresh From Farm Pressing",
    items: "Groundnut Oil (1L Glass Bottle) + Sesame Oil (500ml Glass Bottle)",
    price: 580,
    originalPrice: 650,
    savings: "Save ₹70",
    badge: "Weekly Deal",
    image: "",
    defaultFallback: "",
  },
  {
    id: "weekly-snack-breakfast",
    name: "Heritage Breakfast Grain Pair",
    subtitle: "Stone-Ground Nutritious Mix",
    items: "Karuppu Kavuni Black Rice (1kg) + Multi-Millet Idli Podi (250g)",
    price: 380,
    originalPrice: 430,
    savings: "Save ₹50",
    badge: "Fresh Batch",
    image: "",
    defaultFallback: "",
  },
];

const INITIAL_VALUE_COMBOS = [
  {
    id: "combo-traditional-trio",
    name: "Pure Chekku Heritage Trio",
    subtitle: "Wood Pressed Essentials",
    items: "Groundnut Oil (1L) + Sesame Oil (1L) + Coconut Oil (1L)",
    price: 940,
    originalPrice: 1040,
    savings: "Save ₹100",
    badge: "Kitchen Staple",
    image: "",
    defaultFallback: "",
  },
  {
    id: "combo-village-sweetener",
    name: "Village Sweetener & Honey Set",
    subtitle: "Artisanal Sweet Collection",
    items: "Pure Wild Forest Honey (500g) + Palm Jaggery (1kg)",
    price: 620,
    originalPrice: 700,
    savings: "Save ₹80",
    badge: "Raw Harvest",
    image: "",
    defaultFallback: "",
  },
  {
    id: "combo-festive-laddu-ghee",
    name: "Festive Sweet-Making Combo",
    subtitle: "Ghee & Natural Sugar",
    items: "Pure Bilona Cow Ghee (500ml) + Artisanal Palm Jaggery (1kg) + Cardamom Podi",
    price: 880,
    originalPrice: 990,
    savings: "Save ₹110",
    badge: "Festive Fav",
    image: "",
    defaultFallback: "",
  },
];

// ─────────────────────────────────────────────────────────────────────────────
// HOME CATEGORIZED THEMATIC GROUPS (Eliminates clumsy vertical scroll)
// ─────────────────────────────────────────────────────────────────────────────
const HOME_THEME_GROUPS = [
  {
    id: "header_hero",
    label: "Header & Hero",
    icon: Layers,
    sections: ["announcement", "navbar", "festive", "trustBadges"],
  },
  {
    id: "products_combos",
    label: "Products & Combos",
    icon: ShoppingBag,
    sections: ["category", "bestSellers", "featured", "combos"],
  },
  {
    id: "heritage_story",
    label: "Heritage & Wellness",
    icon: Sparkles,
    sections: ["millHeritage", "diet", "nila"],
  },
  {
    id: "footer_social",
    label: "Footer & Partners",
    icon: FileText,
    sections: ["quickCommerce", "testimonials", "footer"],
  },
];

// ─────────────────────────────────────────────────────────────────────────────
// COMPONENT: MILL HERITAGE STAGE CARD EDITOR (3 Media Options: Photo, Video, Reel)
// ─────────────────────────────────────────────────────────────────────────────
function MillHeritageCardEditor({
  stage,
  idx,
  defaultStage,
  onUpdate,
}) {
  const imageInputRef = useRef(null);
  const videoInputRef = useRef(null);
  const [isUploading, setIsUploading] = useState(false);
  const [showImgUrlInput, setShowImgUrlInput] = useState(false);
  const [imgUrlVal, setImgUrlVal] = useState("");
  const [showVideoUrlInput, setShowVideoUrlInput] = useState(false);
  const [videoUrlVal, setVideoUrlVal] = useState("");

  const activeMode = stage.mediaType || (stage.reelUrl ? "reel" : stage.video ? "video" : "image");
  const isEnabled = stage.enabled !== false;

  const currentImg = stage.image || defaultStage?.image || "";
  const currentVideo = stage.video || "";

  const handleModeChange = (mode) => {
    onUpdate({ ...stage, mediaType: mode });
  };

  const handleToggleCard = () => {
    onUpdate({ ...stage, enabled: !isEnabled });
  };

  const handleImageFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploading(true);
    try {
      const url = await uploadMediaAsset(file, `mill_stage_0${idx + 1}_photo`, OPTIMIZER_PRESETS.PRODUCT);
      onUpdate({ ...stage, image: url, mediaType: "image" });
    } catch (err) {
      console.error(err);
      alert("Failed to process image.");
    } finally {
      setIsUploading(false);
      if (imageInputRef.current) imageInputRef.current.value = "";
    }
  };

  const handleVideoFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 100 * 1024 * 1024) {
      alert("Video file size is larger than 100MB. Please use a smaller video clip or direct URL.");
      return;
    }
    setIsUploading(true);
    try {
      const url = await uploadMediaAsset(file, `mill_stage_0${idx + 1}_video`);
      onUpdate({ ...stage, video: url, mediaType: "video" });
    } catch (err) {
      console.error(err);
      alert("Failed to process video.");
    } finally {
      setIsUploading(false);
      if (videoInputRef.current) videoInputRef.current.value = "";
    }
  };

  const handleApplyImgUrl = () => {
    const trimmed = imgUrlVal.trim();
    if (trimmed) {
      onUpdate({ ...stage, image: trimmed, mediaType: "image" });
      setImgUrlVal("");
      setShowImgUrlInput(false);
    }
  };

  const handleApplyVideoUrl = () => {
    const trimmed = videoUrlVal.trim();
    if (trimmed) {
      onUpdate({ ...stage, video: trimmed, mediaType: "video" });
      setVideoUrlVal("");
      setShowVideoUrlInput(false);
    }
  };

  return (
    <div
      className={`p-4 bg-stone-50 rounded-2xl border transition-all space-y-3.5 ${
        isEnabled
          ? "border-stone-200/90 shadow-2xs"
          : "border-stone-200/50 opacity-60 bg-stone-100/50"
      }`}
    >
      {/* Top Header: Stage Badge + On/Off Switch */}
      <div className="flex items-center justify-between pb-2 border-b border-stone-200/80">
        <div className="flex items-center gap-2">
          <span className="text-[11px] font-mono font-bold text-[#008000] uppercase tracking-wider bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
            Stage 0{idx + 1}
          </span>
          <span className="text-xs font-bold text-stone-800">
            {stage.title || defaultStage?.title}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-[10px] font-mono font-semibold uppercase text-stone-500">
            {isEnabled ? "Active" : "Hidden"}
          </span>
          <button
            type="button"
            onClick={handleToggleCard}
            className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
              isEnabled ? "bg-[#008000]" : "bg-stone-300"
            }`}
            title={isEnabled ? "Turn Off this card on storefront" : "Turn On this card on storefront"}
          >
            <span
              className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-xs ring-0 transition duration-200 ease-in-out ${
                isEnabled ? "translate-x-4" : "translate-x-0"
              }`}
            />
          </button>
        </div>
      </div>

      {/* 3 Media Options Segment Bar */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <label className="text-[11px] font-bold text-stone-700 tracking-wider uppercase font-mono">
            Media Format (3 Options)
          </label>
          <span className="text-[10px] text-stone-400 font-mono">
            Active: <strong className="text-stone-800 uppercase">{activeMode}</strong>
          </span>
        </div>

        <div className="grid grid-cols-3 gap-1.5 p-1 bg-stone-200/70 rounded-xl border border-stone-300/60">
          {/* Option 1: Image Upload */}
          <button
            type="button"
            onClick={() => handleModeChange("image")}
            className={`py-1.5 px-2 rounded-lg text-[11px] font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
              activeMode === "image"
                ? "bg-white text-stone-900 shadow-xs border border-stone-200"
                : "text-stone-600 hover:text-stone-900"
            }`}
          >
            <ImageIcon className="w-3.5 h-3.5 text-[#008000]" />
            <span className="hidden sm:inline">1. Photo</span>
            <span className="sm:hidden">Photo</span>
          </button>

          {/* Option 2: Video Upload */}
          <button
            type="button"
            onClick={() => handleModeChange("video")}
            className={`py-1.5 px-2 rounded-lg text-[11px] font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
              activeMode === "video"
                ? "bg-white text-stone-900 shadow-xs border border-stone-200"
                : "text-stone-600 hover:text-stone-900"
            }`}
          >
            <Video className="w-3.5 h-3.5 text-blue-600" />
            <span className="hidden sm:inline">2. Video</span>
            <span className="sm:hidden">Video</span>
          </button>

          {/* Option 3: Instagram Reel */}
          <button
            type="button"
            onClick={() => handleModeChange("reel")}
            className={`py-1.5 px-2 rounded-lg text-[11px] font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
              activeMode === "reel"
                ? "bg-white text-stone-900 shadow-xs border border-stone-200"
                : "text-stone-600 hover:text-stone-900"
            }`}
          >
            <InstagramIcon className="w-3.5 h-3.5 text-pink-600" />
            <span className="hidden sm:inline">3. Reel Link</span>
            <span className="sm:hidden">Reel</span>
          </button>
        </div>
      </div>

      {/* Media Input Area based on activeMode */}
      <div className="p-3 bg-white rounded-xl border border-stone-200 space-y-2.5">
        {/* MODE 1: IMAGE UPLOAD */}
        {activeMode === "image" && (
          <div className="space-y-2">
            <div className="flex items-center justify-between text-[11px] text-stone-500">
              <span className="font-semibold text-stone-700">Option 1: Upload Stage Photo</span>
              <span>Portrait 600×800 px</span>
            </div>

            <div className="flex items-center gap-3">
              <div className="relative w-20 h-24 rounded-lg bg-stone-100 border border-stone-200 overflow-hidden shrink-0 flex items-center justify-center group">
                {currentImg ? (
                  <img
                    src={resolveImageUrl(currentImg)}
                    alt={stage.title || "Stage"}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <ImageIcon className="w-6 h-6 text-stone-300" />
                )}

                {isUploading && (
                  <div className="absolute inset-0 bg-black/60 flex items-center justify-center text-white">
                    <RefreshCw className="w-4 h-4 animate-spin" />
                  </div>
                )}

                {stage.image && (
                  <button
                    type="button"
                    onClick={() => onUpdate({ ...stage, image: "" })}
                    className="absolute top-1 right-1 w-5 h-5 rounded-full bg-rose-600 hover:bg-rose-700 text-white flex items-center justify-center shadow-xs opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                    title="Remove Photo"
                  >
                    <Trash2 className="w-2.5 h-2.5" />
                  </button>
                )}
              </div>

              <div className="flex-1 space-y-1.5">
                <input
                  ref={imageInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleImageFile}
                  className="hidden"
                />

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => imageInputRef.current?.click()}
                    disabled={isUploading}
                    className="px-3 py-1.5 rounded-lg bg-[#008000] hover:bg-[#003403] text-white text-[11px] font-bold flex items-center gap-1.5 shadow-2xs transition-all cursor-pointer"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>Upload Image</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowImgUrlInput(!showImgUrlInput)}
                    className="px-2.5 py-1.5 rounded-lg border border-stone-200 bg-stone-50 hover:bg-stone-100 text-stone-700 text-[11px] font-medium flex items-center gap-1 transition-all cursor-pointer"
                  >
                    <LinkIcon className="w-3 h-3 text-stone-500" />
                    <span>{showImgUrlInput ? "Hide Link" : "Image URL"}</span>
                  </button>
                </div>

                {showImgUrlInput && (
                  <div className="flex items-center gap-1.5 pt-1">
                    <input
                      type="url"
                      value={imgUrlVal}
                      onChange={(e) => setImgUrlVal(e.target.value)}
                      placeholder="https://.../photo.jpg"
                      className="flex-1 px-2.5 py-1 text-xs border border-stone-300 rounded-lg focus:outline-none focus:border-[#008000]"
                    />
                    <button
                      type="button"
                      onClick={handleApplyImgUrl}
                      className="px-2.5 py-1 rounded-lg bg-stone-900 text-white text-xs font-semibold cursor-pointer"
                    >
                      Apply
                    </button>
                  </div>
                )}

                <p className="text-[10px] text-stone-400">
                  {stage.image ? "✓ Custom photo active." : "Using default authentic harvest photo."}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* MODE 2: VIDEO UPLOAD */}
        {activeMode === "video" && (
          <div className="space-y-2">
            <div className="flex items-center justify-between text-[11px] text-stone-500">
              <span className="font-semibold text-stone-700">Option 2: Upload Stage Video</span>
              <span>MP4 / WebM (max 100MB)</span>
            </div>

            <div className="flex items-center gap-3">
              <div className="relative w-20 h-24 rounded-lg bg-black border border-stone-200 overflow-hidden shrink-0 flex items-center justify-center group">
                {currentVideo ? (
                  <video
                    src={resolveImageUrl(currentVideo)}
                    autoPlay
                    loop
                    muted
                    playsInline
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <Video className="w-6 h-6 text-stone-400" />
                )}

                {isUploading && (
                  <div className="absolute inset-0 bg-black/60 flex items-center justify-center text-white">
                    <RefreshCw className="w-4 h-4 animate-spin" />
                  </div>
                )}

                {stage.video && (
                  <button
                    type="button"
                    onClick={() => onUpdate({ ...stage, video: "" })}
                    className="absolute top-1 right-1 w-5 h-5 rounded-full bg-rose-600 hover:bg-rose-700 text-white flex items-center justify-center shadow-xs opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                    title="Remove Video"
                  >
                    <Trash2 className="w-2.5 h-2.5" />
                  </button>
                )}
              </div>

              <div className="flex-1 space-y-1.5">
                <input
                  ref={videoInputRef}
                  type="file"
                  accept="video/mp4,video/webm,video/quicktime"
                  onChange={handleVideoFile}
                  className="hidden"
                />

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => videoInputRef.current?.click()}
                    disabled={isUploading}
                    className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-[11px] font-bold flex items-center gap-1.5 shadow-2xs transition-all cursor-pointer"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>Upload Video</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowVideoUrlInput(!showVideoUrlInput)}
                    className="px-2.5 py-1.5 rounded-lg border border-stone-200 bg-stone-50 hover:bg-stone-100 text-stone-700 text-[11px] font-medium flex items-center gap-1 transition-all cursor-pointer"
                  >
                    <LinkIcon className="w-3 h-3 text-stone-500" />
                    <span>{showVideoUrlInput ? "Hide Link" : "Video URL"}</span>
                  </button>
                </div>

                {showVideoUrlInput && (
                  <div className="flex items-center gap-1.5 pt-1">
                    <input
                      type="url"
                      value={videoUrlVal}
                      onChange={(e) => setVideoUrlVal(e.target.value)}
                      placeholder="https://.../video.mp4"
                      className="flex-1 px-2.5 py-1 text-xs border border-stone-300 rounded-lg focus:outline-none focus:border-blue-500"
                    />
                    <button
                      type="button"
                      onClick={handleApplyVideoUrl}
                      className="px-2.5 py-1 rounded-lg bg-stone-900 text-white text-xs font-semibold cursor-pointer"
                    >
                      Apply
                    </button>
                  </div>
                )}

                <p className="text-[10px] text-stone-400">
                  {stage.video ? "✓ Looping video active." : "Upload an MP4 clip or enter a direct MP4 link."}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* MODE 3: INSTAGRAM REEL LINK */}
        {activeMode === "reel" && (
          <div className="space-y-2">
            <div className="flex items-center justify-between text-[11px] text-stone-500">
              <span className="font-semibold text-stone-700">Option 3: Instagram Reel Link</span>
              <span>Reel / Post URL</span>
            </div>

            <div className="space-y-2">
              <div className="flex items-center gap-1.5">
                <div className="relative flex-1">
                  <input
                    type="url"
                    value={stage.reelUrl || ""}
                    onChange={(e) => onUpdate({ ...stage, reelUrl: e.target.value, mediaType: "reel" })}
                    placeholder="https://www.instagram.com/reel/DF..."
                    className="w-full pl-8 pr-2.5 py-1.5 text-xs border border-stone-300 rounded-lg focus:outline-none focus:border-pink-500"
                  />
                  <InstagramIcon className="w-4 h-4 text-pink-600 absolute left-2.5 top-2 pointer-events-none" />
                </div>

                {stage.reelUrl && (
                  <button
                    type="button"
                    onClick={() => onUpdate({ ...stage, reelUrl: "" })}
                    className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 transition-all cursor-pointer"
                    title="Clear Reel Link"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* Instagram Reel Status & Preview */}
              {stage.reelUrl ? (
                <div className="p-2.5 rounded-xl bg-pink-50/50 border border-pink-200/80 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 overflow-hidden">
                    <span className="w-7 h-7 rounded-lg bg-[#008000] text-white flex items-center justify-center shrink-0 shadow-2xs">
                      <InstagramIcon className="w-4 h-4 text-white" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-stone-900 truncate">
                        Instagram Reel Connected
                      </p>
                      <p className="text-[10px] text-stone-500 truncate font-mono">
                        {stage.reelUrl}
                      </p>
                    </div>
                  </div>

                  <a
                    href={stage.reelUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-2.5 py-1 rounded-lg bg-stone-900 hover:bg-stone-800 text-white text-[10px] font-bold uppercase tracking-wider flex items-center gap-1 shrink-0"
                  >
                    <span>Open</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              ) : (
                <p className="text-[10px] text-stone-400">
                  Tip: Copy any Instagram Reel URL from your app or browser and paste it here.
                </p>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Content Details: Title, Tag & Description */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
        <FormInput
          label="Stage Title"
          value={stage.title || defaultStage?.title}
          onChange={(val) => onUpdate({ ...stage, title: val })}
          placeholder="Sun Drying"
        />

        <FormInput
          label="Stage Pill Tag"
          value={stage.tag || defaultStage?.tag}
          onChange={(val) => onUpdate({ ...stage, tag: val })}
          placeholder="Native Harvest"
        />
      </div>

      <FormTextarea
        label="Stage Description"
        rows={2}
        value={stage.desc || defaultStage?.desc}
        onChange={(val) => onUpdate({ ...stage, desc: val })}
        placeholder="Traditional slow rotation keeps temperatures below 38°C..."
      />
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// MAIN CMS STUDIO EXPORT
// ─────────────────────────────────────────────────────────────────────────────

export default function CmsStudio({ initialTab = "home", onTabChange, showToast }) {
  const { cmsData = {}, saveCMSSection, products = [] } = useStore();

  // Active page: home | shop | cart | track (Synced with parent tab bar)
  const [activePageTab, setActivePageTab] = useState(initialTab || "home");

  // Keep activePageTab in sync when initialTab prop updates from SuperAdmin header
  useEffect(() => {
    if (initialTab && initialTab !== activePageTab) {
      setActivePageTab(initialTab);
    }
  }, [initialTab]);

  // Home thematic group switcher: header_hero | products_combos | heritage_story | footer_social
  const [activeThemeGroup, setActiveThemeGroup] = useState("products_combos");

  // Combos group sub-tab: monthly | weekly | value
  const [activeComboGroup, setActiveComboGroup] = useState("monthly");

  // Local draft state
  const [cmsDraft, setCmsDraft] = useState(() => {
    const raw = JSON.parse(JSON.stringify(cmsData || {}));
    if (!raw.combosSection) raw.combosSection = {};
    if (!Array.isArray(raw.combosSection.monthlyCombos) || raw.combosSection.monthlyCombos.length === 0) {
      raw.combosSection.monthlyCombos = INITIAL_MONTHLY_COMBOS;
    }
    if (!Array.isArray(raw.combosSection.weeklyCombos) || raw.combosSection.weeklyCombos.length === 0) {
      raw.combosSection.weeklyCombos = INITIAL_WEEKLY_COMBOS;
    }
    if (!Array.isArray(raw.combosSection.valueCombos) || raw.combosSection.valueCombos.length === 0) {
      raw.combosSection.valueCombos = INITIAL_VALUE_COMBOS;
    }
    if (!raw.bestSellersSection) raw.bestSellersSection = {};
    if (!Array.isArray(raw.bestSellersSection.productIds)) {
      raw.bestSellersSection.productIds = (products || []).slice(0, 4).map((p) => p.id);
    }
    if (!raw.featuredHarvests) raw.featuredHarvests = {};
    if (!Array.isArray(raw.featuredHarvests.productIds)) {
      raw.featuredHarvests.productIds = (products || []).slice(0, 3).map((p) => p.id);
    }
    return raw;
  });

  const [isSaving, setIsSaving] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);

  // Sync draft whenever global store updates (unless user has active unsaved edits)
  useEffect(() => {
    if (hasChanges) return;
    if (cmsData && Object.keys(cmsData).length > 0) {
      setCmsDraft((prev) => {
        const next = JSON.parse(JSON.stringify(cmsData));
        if (!next.combosSection) next.combosSection = {};
        if (!Array.isArray(next.combosSection.monthlyCombos) || next.combosSection.monthlyCombos.length === 0) {
          next.combosSection.monthlyCombos = prev.combosSection?.monthlyCombos || INITIAL_MONTHLY_COMBOS;
        }
        if (!Array.isArray(next.combosSection.weeklyCombos) || next.combosSection.weeklyCombos.length === 0) {
          next.combosSection.weeklyCombos = prev.combosSection?.weeklyCombos || INITIAL_WEEKLY_COMBOS;
        }
        if (!Array.isArray(next.combosSection.valueCombos) || next.combosSection.valueCombos.length === 0) {
          next.combosSection.valueCombos = prev.combosSection?.valueCombos || INITIAL_VALUE_COMBOS;
        }
        if (!next.bestSellersSection) next.bestSellersSection = {};
        if (!Array.isArray(next.bestSellersSection.productIds)) {
          next.bestSellersSection.productIds = prev.bestSellersSection?.productIds || (products || []).slice(0, 4).map((p) => p.id);
        }
        if (!next.featuredHarvests) next.featuredHarvests = {};
        if (!Array.isArray(next.featuredHarvests.productIds)) {
          next.featuredHarvests.productIds = prev.featuredHarvests?.productIds || (products || []).slice(0, 3).map((p) => p.id);
        }
        return next;
      });
    }
  }, [cmsData, products]);

  // Update draft helper
  const updateDraft = (section, key, value) => {
    setCmsDraft((prev) => {
      const next = { ...prev };
      if (!next[section]) next[section] = {};
      next[section][key] = value;
      return next;
    });
    setHasChanges(true);
  };

  const updateDraftWhole = (section, value) => {
    setCmsDraft((prev) => ({
      ...prev,
      [section]: value,
    }));
    setHasChanges(true);
  };

  // Save handler
  const handleSaveAll = async () => {
    setIsSaving(true);
    try {
      await saveCMSSection("all_cms", cmsDraft);
      setHasChanges(false);
      if (showToast) {
        showToast("Storefront CMS settings successfully updated & synced!", "success");
      } else {
        alert("Storefront CMS settings successfully updated & synced!");
      }
    } catch (e) {
      console.error(e);
      alert("Failed to save CMS settings.");
    } finally {
      setIsSaving(false);
    }
  };

  // Safe combo arrays
  const monthlyCombos = cmsDraft?.combosSection?.monthlyCombos || INITIAL_MONTHLY_COMBOS;
  const weeklyCombos = cmsDraft?.combosSection?.weeklyCombos || INITIAL_WEEKLY_COMBOS;
  const valueCombos = cmsDraft?.combosSection?.valueCombos || INITIAL_VALUE_COMBOS;

  // Best seller product slots (4 slots)
  const bestSellerSlots = useMemo(() => {
    const ids = cmsDraft?.bestSellersSection?.productIds || [];
    return [0, 1, 2, 3].map((slotIdx) => ids[slotIdx] || (products[slotIdx]?.id ?? ""));
  }, [cmsDraft?.bestSellersSection?.productIds, products]);

  // Featured harvest slots (3 slots)
  const featuredSlots = useMemo(() => {
    const ids = cmsDraft?.featuredHarvests?.productIds || [];
    return [0, 1, 2].map((slotIdx) => ids[slotIdx] || (products[slotIdx]?.id ?? ""));
  }, [cmsDraft?.featuredHarvests?.productIds, products]);

  const handleTabSwitch = async (tabId) => {
    if (hasChanges) {
      await saveCMSSection("all_cms", cmsDraft);
      setHasChanges(false);
      showToast?.("Draft changes auto-saved to live view!", "success");
    }
    setActivePageTab(tabId);
    onTabChange?.(tabId);
  };

  const handleThemeGroupSwitch = async (groupId) => {
    if (hasChanges) {
      await saveCMSSection("all_cms", cmsDraft);
      setHasChanges(false);
      showToast?.("Draft changes auto-saved to live view!", "success");
    }
    setActiveThemeGroup(groupId);
  };

  return (
    <div className="w-full space-y-6 pb-20 font-sans text-left">
      {/* ─────────────────────────────────────────────────────────────────────
          TOP HEADER WITH CLEAN PAGE TITLE & SAVE BUTTON
         ───────────────────────────────────────────────────────────────────── */}
      <div className="bg-white rounded-3xl border border-stone-200/90 shadow-xs p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-[#008000] text-white flex items-center justify-center shadow-xs shrink-0">
            <Palette className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-black text-stone-900 tracking-tight">
                {activePageTab === "home" && "Home Page Storefront Editor"}
                {activePageTab === "shop" && "Shop Page & Catalog Layout"}
                {activePageTab === "cart" && "Cart & Checkout Rules"}
                {activePageTab === "track" && "Track Order Page Experience"}
              </h1>
              {hasChanges && (
                <span className="text-[10px] font-mono font-bold bg-amber-100 text-amber-800 px-2.5 py-0.5 rounded-full animate-pulse">
                  Unsaved Changes
                </span>
              )}
            </div>
            <p className="text-xs text-stone-500 font-medium mt-0.5">
              {activePageTab === "home" && "Customize the 14 storefront sections, photo banners, categories, and combos."}
              {activePageTab === "shop" && "Manage top hero banner, value combo strip, and catalog filter options."}
              {activePageTab === "cart" && "Configure free shipping threshold bar, checkout notices, and payment badges."}
              {activePageTab === "track" && "Set tracking step milestones, delivery SLA notices, and direct mill helpline."}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 self-start md:self-auto">
          <button
            type="button"
            onClick={() => window.open("#/", "_blank")}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-2xl bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-bold transition-all cursor-pointer shadow-2xs border border-stone-200/80"
          >
            <Eye className="w-4 h-4 text-stone-600" />
            <span>Live Store Preview</span>
          </button>

          <button
            type="button"
            onClick={handleSaveAll}
            disabled={isSaving}
            className={`inline-flex items-center gap-2 px-6 py-2.5 rounded-2xl text-xs sm:text-sm font-extrabold transition-all cursor-pointer shadow-sm ${
              isSaving
                ? "bg-stone-300 text-stone-500 cursor-not-allowed"
                : "bg-[#008000] hover:bg-[#003403] text-white active:scale-95 shadow-[#008000]/20"
            }`}
          >
            {isSaving ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>Saving CMS...</span>
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                <span>Save All Changes</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* ─────────────────────────────────────────────────────────────────────
          PAGE SELECTOR PILLS (Clean layout: hidden when parent dashboard renders tabs)
         ───────────────────────────────────────────────────────────────────── */}
      {!onTabChange && (
        <div className="flex items-center gap-2 p-1.5 bg-stone-100 rounded-2xl border border-stone-200 shadow-2xs overflow-x-auto scrollbar-none">
          {[
            { id: "home", label: "🏠 Home Page (14 Sections)" },
            { id: "shop", label: "🛍️ Shop Page Layout" },
            { id: "cart", label: "🛒 Cart & Checkout Rules" },
            { id: "track", label: "📦 Track Order Stepper" },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => handleTabSwitch(tab.id)}
              className={`flex-1 min-w-[170px] py-2.5 px-4 rounded-xl text-xs sm:text-sm font-bold transition-all text-center cursor-pointer ${
                activePageTab === tab.id
                  ? "bg-white text-[#008000] shadow-xs"
                  : "text-stone-600 hover:text-stone-900 hover:bg-white/60"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────────────
          PAGE 1: HOME PAGE EDITOR (CLEAN THEMATIC GROUP TABS)
         ───────────────────────────────────────────────────────────────────── */}
      {activePageTab === "home" && (
        <div className="space-y-6">
          {/* Thematic Group Navigation Tabs (No Clumsy Stacking!) */}
          <div className="flex flex-wrap items-center gap-2 p-1.5 bg-emerald-50/80 rounded-2xl border border-emerald-200/80">
            {HOME_THEME_GROUPS.map((grp) => {
              const Icon = grp.icon;
              const isActive = activeThemeGroup === grp.id;
              return (
                <button
                  key={grp.id}
                  type="button"
                  onClick={() => handleThemeGroupSwitch(grp.id)}
                  className={`flex-1 min-w-[150px] py-2.5 px-4 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
                    isActive
                      ? "bg-[#008000] text-white shadow-xs"
                      : "text-stone-700 hover:bg-white/80"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{grp.label}</span>
                </button>
              );
            })}
          </div>

          {/* ──────── GROUP 1: HEADER & HERO ──────── */}
          {activeThemeGroup === "header_hero" && (
            <div className="space-y-6">
              {/* 1. ANNOUNCEMENT BAR */}
              <div className="bg-white rounded-3xl p-6 border border-stone-200 shadow-xs space-y-4">
                <div className="flex items-center gap-2.5 border-b border-stone-100 pb-3">
                  <Tag className="w-5 h-5 text-[#008000]" />
                  <h3 className="text-base font-extrabold text-stone-900">
                    1. Top Announcement Bar
                  </h3>
                </div>

                <ToggleCard
                  label="Enable Top Announcement Bar"
                  description="Shows promotional coupon code on top of every page"
                  checked={cmsDraft?.topAnnouncement?.isActive !== false}
                  onChange={(val) => updateDraft("topAnnouncement", "isActive", val)}
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <FormInput
                    label="Announcement Text"
                    value={cmsDraft?.topAnnouncement?.text}
                    onChange={(val) => updateDraft("topAnnouncement", "text", val)}
                    placeholder="Direct Cold-Pressed Harvests Dispatched Daily • 100% Mara Chekku"
                  />
                  <FormInput
                    label="Coupon Code"
                    value={cmsDraft?.promoStrip?.code}
                    onChange={(val) => updateDraft("promoStrip", "code", val)}
                    placeholder="HARVEST50"
                  />
                </div>
              </div>

              {/* 2. NAVBAR & LOGO */}
              <div className="bg-white rounded-3xl p-6 border border-stone-200 shadow-xs space-y-4">
                <div className="flex items-center gap-2.5 border-b border-stone-100 pb-3">
                  <Layers className="w-5 h-5 text-[#008000]" />
                  <h3 className="text-base font-extrabold text-stone-900">
                    2. Navigation Bar & Logo
                  </h3>
                </div>

                <ImageUploadBox
                  label="Storefront Logo (Upload / Replace / Delete)"
                  imageSrc={cmsDraft?.navbar?.logo}
                  onImageChange={(val) => updateDraft("navbar", "logo", val)}
                  onImageRemove={() => updateDraft("navbar", "logo", "")}
                  aspect="aspect-[3/1]"
                  recommended="Transparent PNG: 300 × 90 px"
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <FormInput
                    label="Brand Name / Logo Alt"
                    value={cmsDraft?.navbar?.brandName}
                    onChange={(val) => updateDraft("navbar", "brandName", val)}
                    placeholder="Valam Organics"
                  />
                  <FormInput
                    label="Catalog / Mega Menu Heading"
                    value={cmsDraft?.navbar?.catalogLinkText}
                    onChange={(val) => updateDraft("navbar", "catalogLinkText", val)}
                    placeholder="Harvest Catalog"
                  />
                  <FormInput
                    label="Sign In Button Text"
                    value={cmsDraft?.navbar?.signInText || "Sign In"}
                    onChange={(val) => updateDraft("navbar", "signInText", val)}
                    placeholder="Sign In"
                  />
                  <FormInput
                    label="Cart / Bag Button Label"
                    value={cmsDraft?.navbar?.cartLabel || "Bag"}
                    onChange={(val) => updateDraft("navbar", "cartLabel", val)}
                    placeholder="Bag"
                  />
                </div>
              </div>

              {/* 3. FESTIVE BANNER */}
              <div className="bg-white rounded-3xl p-6 border border-stone-200 shadow-xs space-y-5">
                <div className="flex items-center justify-between border-b border-stone-100 pb-3 flex-wrap gap-2">
                  <div className="flex items-center gap-2.5">
                    <Sparkles className="w-5 h-5 text-[#008000]" />
                    <div>
                      <h3 className="text-base font-extrabold text-stone-900">
                        3. Festive Maha Sale Banner & Video Carousel
                      </h3>
                      <p className="text-xs text-stone-500 font-medium">
                        Dual-media sequence: Looping video plays first, then auto-scrolls right to reveal the festive banner.
                      </p>
                    </div>
                  </div>
                </div>

                <ToggleCard
                  label="Enable Festive Banner Section"
                  description="Shows the top seasonal sale banner and video carousel above the hero"
                  checked={cmsDraft?.festive?.isActive !== false}
                  onChange={(val) => updateDraft("festive", "isActive", val)}
                />

                {/* Auto-Scroll Settings */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-stone-50 p-4 rounded-2xl border border-stone-200/80">
                  <ToggleCard
                    label="Auto-Scroll Right Sequence"
                    description="Automatically advances from Slide 1 (Video) to Slide 2 (Banner Image) and cycles smoothly"
                    checked={cmsDraft?.festive?.autoScrollEnabled !== false}
                    onChange={(val) => updateDraft("festive", "autoScrollEnabled", val)}
                  />
                  <FormInput
                    label="Auto-Scroll Delay (Seconds)"
                    type="number"
                    value={cmsDraft?.festive?.autoScrollInterval ?? 6}
                    onChange={(val) => updateDraft("festive", "autoScrollInterval", Number(val) || 6)}
                    placeholder="6"
                    helper="Time in seconds before automatically auto-scrolling to the next slide (default: 6s)"
                  />
                </div>

                {/* Dual Media Uploads: Video (Slide 1) & Banner Photo (Slide 2) */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 pt-1">
                  <div className="bg-stone-50/70 p-4 rounded-2xl border border-stone-200/70 space-y-2">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded-md bg-[#008000] text-white text-[11px] font-bold">
                        Slide 1
                      </span>
                      <h4 className="text-xs font-black text-stone-800 uppercase tracking-wider font-mono">
                        Festive Video (Plays First)
                      </h4>
                    </div>
                    <MediaUploadBox
                      label="Upload Looping Video / Video URL"
                      imageSrc={cmsDraft?.festive?.bannerVideo}
                      onImageChange={(val) => updateDraft("festive", "bannerVideo", val)}
                      onImageRemove={() => updateDraft("festive", "bannerVideo", "")}
                      aspect="aspect-[16/7]"
                      recommended="Looping Video (.mp4 / .webm) - Autoplays muted first on storefront"
                    />
                  </div>

                  <div className="bg-stone-50/70 p-4 rounded-2xl border border-stone-200/70 space-y-2">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded-md bg-stone-800 text-white text-[11px] font-bold">
                        Slide 2
                      </span>
                      <h4 className="text-xs font-black text-stone-800 uppercase tracking-wider font-mono">
                        Festive Banner Photo (Auto-Scrolls Next)
                      </h4>
                    </div>
                    <MediaUploadBox
                      label="Upload Banner Photo / Image URL"
                      imageSrc={cmsDraft?.festive?.bannerImage}
                      onImageChange={(val) => updateDraft("festive", "bannerImage", val)}
                      onImageRemove={() => updateDraft("festive", "bannerImage", "")}
                      aspect="aspect-[16/7]"
                      recommended="High-Res Banner: 1600 × 600 px (.jpg / .png / .webp) - Slides in after video"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                  <FormInput
                    label="Banner Heading / Title"
                    value={cmsDraft?.festive?.title}
                    onChange={(val) => updateDraft("festive", "title", val)}
                    placeholder="Festival Maha Harvest Sale"
                  />
                  <FormInput
                    label="Discount Badge"
                    value={cmsDraft?.festive?.discountBadge}
                    onChange={(val) => updateDraft("festive", "discountBadge", val)}
                    placeholder="Flat 15% Off"
                  />
                  <FormInput
                    label="Subtext Caption"
                    value={cmsDraft?.festive?.caption}
                    onChange={(val) => updateDraft("festive", "caption", val)}
                    placeholder="Pure Mara Chekku Wood Pressed Oils & Heritage Grains Direct From Farm"
                  />
                  <FormInput
                    label="CTA Button Label"
                    value={cmsDraft?.festive?.ctaText}
                    onChange={(val) => updateDraft("festive", "ctaText", val)}
                    placeholder="Shop Festive Bundles"
                  />
                  <FormInput
                    label="CTA Destination Link"
                    value={cmsDraft?.festive?.ctaLink || "/shop"}
                    onChange={(val) => updateDraft("festive", "ctaLink", val)}
                    placeholder="/shop"
                  />
                </div>

                {/* Optional Story Reel Pill Overlay Controls */}
                <div className="pt-3 border-t border-stone-100 space-y-3">
                  <ToggleCard
                    label="Enable Interactive Video Reel Pill"
                    description="Displays a pill button overlay to watch the mill heritage story reel"
                    checked={cmsDraft?.festive?.showStoryReel === true}
                    onChange={(val) => updateDraft("festive", "showStoryReel", val)}
                  />

                  {cmsDraft?.festive?.showStoryReel === true && (
                    <div className="space-y-3 pt-1">
                      <ImageUploadBox
                        label="Story Reel Video (Upload / Link Video)"
                        imageSrc={cmsDraft?.festive?.reelVideoUrl}
                        onImageChange={(val) => updateDraft("festive", "reelVideoUrl", val)}
                        onImageRemove={() => updateDraft("festive", "reelVideoUrl", "")}
                        recommended="Short 15-second mill extraction video (.mp4 / .webm)"
                      />
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <FormInput
                          label="Reel Button Text"
                          value={cmsDraft?.festive?.reelButtonText || "Watch Mill Story"}
                          onChange={(val) => updateDraft("festive", "reelButtonText", val)}
                          placeholder="Watch Mill Story (15s Reel)"
                        />
                        <FormInput
                          label="Reel Status Badge"
                          value={cmsDraft?.festive?.reelBadgeText || "Daily Mara Chekku Milling Active"}
                          onChange={(val) => updateDraft("festive", "reelBadgeText", val)}
                          placeholder="Daily Mara Chekku Milling Active"
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* 4. TRUST BADGES & MARQUEE */}
              <div className="bg-white rounded-3xl p-6 border border-stone-200 shadow-xs space-y-6">
                <div className="flex items-center justify-between border-b border-stone-100 pb-3">
                  <div className="flex items-center gap-2.5">
                    <ShieldCheck className="w-5 h-5 text-[#008000]" />
                    <div>
                      <h3 className="text-base font-extrabold text-stone-900">
                        4. Trust Badges & Quality Marquee Bar
                      </h3>
                      <p className="text-xs text-stone-500">
                        Configure the 4 trust pillars and the scrolling certification marquee
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const current = cmsDraft?.trustBadges || [];
                      const newBadge = {
                        id: Date.now(),
                        title: "New Quality Guarantee",
                        subtitle: "Verified Sourcing",
                        image: "",
                      };
                      updateDraftWhole("trustBadges", [...current, newBadge]);
                    }}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#E7FFE4] hover:bg-[#CAFFC4] text-[#008000] text-xs font-bold transition-all cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Pillar Badge</span>
                  </button>
                </div>

                <div className="space-y-3">
                  <h4 className="text-xs font-bold text-stone-800 uppercase tracking-wide font-mono">
                    Trust Pillars (4 Key Guarantees)
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {(cmsDraft?.trustBadges || []).map((badge, idx) => (
                      <div
                        key={badge.id || idx}
                        className="p-4 bg-stone-50 rounded-2xl border border-stone-200 space-y-3 relative"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-mono font-bold text-[#008000] uppercase">
                            Pillar #{idx + 1}
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              const updated = (cmsDraft?.trustBadges || []).filter((_, i) => i !== idx);
                              updateDraftWhole("trustBadges", updated);
                            }}
                            className="text-stone-400 hover:text-rose-600 p-1 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <ImageUploadBox
                          label="Badge Icon / Photo"
                          imageSrc={badge.image}
                          onImageChange={(val) => {
                            const updated = (cmsDraft?.trustBadges || []).map((b, i) =>
                              i === idx ? { ...b, image: val } : b
                            );
                            updateDraftWhole("trustBadges", updated);
                          }}
                          onImageRemove={() => {
                            const updated = (cmsDraft?.trustBadges || []).map((b, i) =>
                              i === idx ? { ...b, image: "" } : b
                            );
                            updateDraftWhole("trustBadges", updated);
                          }}
                          aspect="aspect-square w-16"
                          recommended="Square 100 × 100 px"
                        />

                        <FormInput
                          label="Badge Title"
                          value={badge.title}
                          onChange={(val) => {
                            const updated = (cmsDraft?.trustBadges || []).map((b, i) =>
                              i === idx ? { ...b, title: val } : b
                            );
                            updateDraftWhole("trustBadges", updated);
                          }}
                          placeholder="100% Mara Chekku"
                        />

                        <FormInput
                          label="Badge Subtitle"
                          value={badge.subtitle}
                          onChange={(val) => {
                            const updated = (cmsDraft?.trustBadges || []).map((b, i) =>
                              i === idx ? { ...b, subtitle: val } : b
                            );
                            updateDraftWhole("trustBadges", updated);
                          }}
                          placeholder="Slow Cold Pestle Extraction (<38°C)"
                        />
                      </div>
                    ))}
                  </div>
                </div>

                {/* 4B. SCROLLING MARQUEE CERTIFICATES & INSPECTION BUTTON */}
                <div className="pt-4 border-t border-stone-100 space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-xs font-bold text-stone-800 uppercase tracking-wide font-mono">
                        Scrolling Quality Marquee Bar
                      </h4>
                      <p className="text-xs text-stone-500">
                        Seamlessly scrolls quality certifications and NABL reports below the trust pillars
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        const current = cmsDraft?.trustMarquee?.certificates || [];
                        const newCert = {
                          id: Date.now(),
                          name: "New Certificate",
                          image: "",
                        };
                        updateDraftWhole("trustMarquee", {
                          ...(cmsDraft?.trustMarquee || {}),
                          certificates: [...current, newCert],
                        });
                      }}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#E7FFE4] hover:bg-[#CAFFC4] text-[#008000] text-xs font-bold transition-all cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add Marquee Logo</span>
                    </button>
                  </div>

                  <ToggleCard
                    label="Enable Scrolling Certificate Marquee"
                    description="Displays the moving certificate marquee strip on the storefront"
                    checked={cmsDraft?.trustMarquee?.showMarquee !== false}
                    onChange={(val) => {
                      updateDraftWhole("trustMarquee", {
                        ...(cmsDraft?.trustMarquee || {}),
                        showMarquee: val,
                      });
                    }}
                  />

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <FormInput
                      label="Inspection Button Label"
                      value={cmsDraft?.trustMarquee?.buttonText || "Verified Lab Reports & Quality Certifications"}
                      onChange={(val) => {
                        updateDraftWhole("trustMarquee", {
                          ...(cmsDraft?.trustMarquee || {}),
                          buttonText: val,
                        });
                      }}
                      placeholder="Verified Lab Reports & Quality Certifications"
                    />
                    <FormInput
                      label="Button Action Subtext"
                      value={cmsDraft?.trustMarquee?.buttonSubtext || "Tap to Inspect"}
                      onChange={(val) => {
                        updateDraftWhole("trustMarquee", {
                          ...(cmsDraft?.trustMarquee || {}),
                          buttonSubtext: val,
                        });
                      }}
                      placeholder="Tap to Inspect"
                    />
                  </div>

                  {/* Marquee Certificates Grid */}
                  {(cmsDraft?.trustMarquee?.certificates || []).length > 0 && (
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                      {(cmsDraft?.trustMarquee?.certificates || []).map((cert, cIdx) => (
                        <div key={cert.id || cIdx} className="p-3 bg-stone-50 rounded-xl border border-stone-200 space-y-2 relative">
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] font-mono font-bold text-[#008000] uppercase">
                              Marquee Logo #{cIdx + 1}
                            </span>
                            <button
                              type="button"
                              onClick={() => {
                                const current = cmsDraft?.trustMarquee?.certificates || [];
                                const updated = current.filter((_, i) => i !== cIdx);
                                updateDraftWhole("trustMarquee", {
                                  ...(cmsDraft?.trustMarquee || {}),
                                  certificates: updated,
                                });
                              }}
                              className="text-stone-400 hover:text-rose-600 p-0.5 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          <ImageUploadBox
                            label="Certificate Photo / Seal"
                            imageSrc={cert.image}
                            onImageChange={(val) => {
                              const current = cmsDraft?.trustMarquee?.certificates || [];
                              const updated = current.map((c, i) => i === cIdx ? { ...c, image: val } : c);
                              updateDraftWhole("trustMarquee", {
                                ...(cmsDraft?.trustMarquee || {}),
                                certificates: updated,
                              });
                            }}
                            onImageRemove={() => {
                              const current = cmsDraft?.trustMarquee?.certificates || [];
                              const updated = current.map((c, i) => i === cIdx ? { ...c, image: "" } : c);
                              updateDraftWhole("trustMarquee", {
                                ...(cmsDraft?.trustMarquee || {}),
                                certificates: updated,
                              });
                            }}
                            aspect="aspect-square w-14"
                            recommended="Logo 120 × 80 px"
                          />
                          <FormInput
                            label="Certification Name / Title"
                            value={cert.name || ""}
                            onChange={(val) => {
                              const current = cmsDraft?.trustMarquee?.certificates || [];
                              const updated = current.map((c, i) => i === cIdx ? { ...c, name: val } : c);
                              updateDraftWhole("trustMarquee", {
                                ...(cmsDraft?.trustMarquee || {}),
                                certificates: updated,
                              });
                            }}
                            placeholder="e.g. NABL Accredited"
                          />
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ──────── GROUP 2: PRODUCTS & COMBOS ──────── */}
          {activeThemeGroup === "products_combos" && (
            <div className="space-y-6">
              {/* 5. VISUAL CATEGORY ROW (CIRCULAR NAVBAR THUMBNAILS) */}
              <div className="bg-white rounded-3xl p-6 border border-stone-200 shadow-xs space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-stone-100 pb-3">
                  <div className="flex items-center gap-2.5">
                    <Store className="w-5 h-5 text-[#008000]" />
                    <div>
                      <h3 className="text-base font-extrabold text-stone-900">
                        5. Visual Category Row (Circular Navbar Thumbnails)
                      </h3>
                      <p className="text-xs text-stone-500 font-normal">
                        Manage the circular category thumbnails and direct links displayed directly beneath the top navigation bar
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      const current = cmsDraft?.departmentSection?.departments || [];
                      const newId = current.length + 1;
                      const next = [
                        ...current,
                        {
                          id: newId,
                          name: `New Category ${newId}`,
                          image: "",
                          target_link: "/shop",
                          enabled: true,
                        },
                      ];
                      updateDraft("departmentSection", "departments", next);
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#008000] hover:bg-[#003403] text-white text-xs font-bold transition-all shadow-xs cursor-pointer self-start sm:self-auto"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Category</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-3.5 pt-2">
                  {(cmsDraft?.departmentSection?.departments || []).map((cat, idx) => {
                    const isCatEnabled = cat.enabled !== false;
                    return (
                      <div
                        key={cat.id || idx}
                        className={`p-3.5 bg-stone-50 rounded-2xl border transition-all space-y-3 ${
                          isCatEnabled
                            ? "border-stone-200/90 shadow-2xs"
                            : "border-stone-200/50 opacity-60 bg-stone-100/50"
                        }`}
                      >
                        <div className="flex items-center justify-between pb-1 border-b border-stone-200/70">
                          <span className="text-[10px] font-mono font-bold text-[#008000] uppercase">
                            #{idx + 1} {cat.name || "Category"}
                          </span>

                          <div className="flex items-center gap-1.5">
                            {/* On/Off Toggle */}
                            <button
                              type="button"
                              onClick={() => {
                                const updated = [...(cmsDraft?.departmentSection?.departments || [])];
                                updated[idx].enabled = !isCatEnabled;
                                updateDraft("departmentSection", "departments", updated);
                              }}
                              className={`relative inline-flex h-4 w-7 shrink-0 cursor-pointer rounded-full border border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                                isCatEnabled ? "bg-[#008000]" : "bg-stone-300"
                              }`}
                              title={isCatEnabled ? "Disable category" : "Enable category"}
                            >
                              <span
                                className={`pointer-events-none inline-block h-3 w-3 transform rounded-full bg-white shadow-xs ring-0 transition duration-200 ease-in-out ${
                                  isCatEnabled ? "translate-x-3" : "translate-x-0"
                                }`}
                              />
                            </button>

                            {/* Delete button if > 1 category */}
                            {(cmsDraft?.departmentSection?.departments || []).length > 1 && (
                              <button
                                type="button"
                                onClick={() => {
                                  const updated = (cmsDraft?.departmentSection?.departments || []).filter(
                                    (_, i) => i !== idx
                                  );
                                  updateDraft("departmentSection", "departments", updated);
                                }}
                                className="p-1 rounded-lg text-stone-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                                title="Delete Category"
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            )}
                          </div>
                        </div>

                        <ImageUploadBox
                          label="Circular Photo"
                          imageSrc={cat.image}
                          onImageChange={(val) => {
                            const updated = [...(cmsDraft?.departmentSection?.departments || [])];
                            updated[idx].image = val;
                            updateDraft("departmentSection", "departments", updated);
                          }}
                          onImageRemove={() => {
                            const updated = [...(cmsDraft?.departmentSection?.departments || [])];
                            updated[idx].image = "";
                            updateDraft("departmentSection", "departments", updated);
                          }}
                          aspect="aspect-square w-16"
                          recommended="Circle 400 × 400 px"
                        />

                        <FormInput
                          label="Title / Label"
                          value={cat.name}
                          onChange={(val) => {
                            const updated = [...(cmsDraft?.departmentSection?.departments || [])];
                            updated[idx].name = val;
                            updateDraft("departmentSection", "departments", updated);
                          }}
                          placeholder="Wood Pressed Oil"
                        />

                        <FormInput
                          label="Target Link"
                          value={cat.target_link}
                          onChange={(val) => {
                            const updated = [...(cmsDraft?.departmentSection?.departments || [])];
                            updated[idx].target_link = val;
                            updateDraft("departmentSection", "departments", updated);
                          }}
                          placeholder="/shop?cat=oils"
                        />
                      </div>
                    );
                  })}
                </div>

                <div className="p-3 bg-emerald-50/70 border border-emerald-200/80 rounded-2xl flex items-center justify-between text-xs text-emerald-950 font-medium">
                  <span>✦ The solid-colored circular <strong>"Shop All"</strong> icon button is permanently fixed on the far right of the row.</span>
                  <span className="font-mono text-[10px] uppercase font-bold text-[#008000] bg-white px-2 py-0.5 rounded-full border border-emerald-300">
                    Always Active
                  </span>
                </div>
              </div>

              {/* 6. BEST SELLERS (MANUAL 4 PRODUCT SLOTS + AUTO DYNAMIC) */}
              <div className="bg-white rounded-3xl p-6 border border-stone-200 shadow-xs space-y-5">
                <div className="flex items-center justify-between border-b border-stone-100 pb-3">
                  <div className="flex items-center gap-2.5">
                    <TrendingUp className="w-5 h-5 text-[#008000]" />
                    <div>
                      <h3 className="text-base font-extrabold text-stone-900">
                        6. Shop Our Best Sellers
                      </h3>
                      <p className="text-xs text-stone-500">
                        Switch between automatic sales-based rank OR manual 4 product slots
                      </p>
                    </div>
                  </div>

                  {/* Mode Toggle Switch */}
                  <div className="flex items-center gap-1.5 p-1 bg-stone-100 rounded-xl border border-stone-200">
                    <button
                      type="button"
                      onClick={() => updateDraft("bestSellersSection", "mode", "auto")}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                        cmsDraft?.bestSellersSection?.mode !== "manual"
                          ? "bg-[#008000] text-white shadow-xs"
                          : "text-stone-600 hover:text-stone-900"
                      }`}
                    >
                      ⚡ Auto (Sales)
                    </button>
                    <button
                      type="button"
                      onClick={() => updateDraft("bestSellersSection", "mode", "manual")}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                        cmsDraft?.bestSellersSection?.mode === "manual"
                          ? "bg-[#008000] text-white shadow-xs"
                          : "text-stone-600 hover:text-stone-900"
                      }`}
                    >
                      ✍️ Manual Pick
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <FormInput
                    label="Eyebrow Tag"
                    value={cmsDraft?.bestSellersSection?.eyebrow}
                    onChange={(val) => updateDraft("bestSellersSection", "eyebrow", val)}
                    placeholder="Most Loved Batches"
                  />
                  <FormInput
                    label="Heading"
                    value={cmsDraft?.bestSellersSection?.heading}
                    onChange={(val) => updateDraft("bestSellersSection", "heading", val)}
                    placeholder="Shop Our Best Sellers."
                  />
                  <FormInput
                    label="Subtext"
                    value={cmsDraft?.bestSellersSection?.subtext}
                    onChange={(val) => updateDraft("bestSellersSection", "subtext", val)}
                    placeholder="Our most reordered cold-pressed oils..."
                  />
                </div>

                {/* WHEN MANUAL MODE IS SELECTED: SHOW 4 PRODUCT SLOTS */}
                {cmsDraft?.bestSellersSection?.mode === "manual" ? (
                  <div className="p-4 bg-emerald-50/60 border border-emerald-200 rounded-2xl space-y-4">
                    <div>
                      <h4 className="text-sm font-extrabold text-[#003403]">
                        Assign Products to the 4 Best Seller Slots
                      </h4>
                      <p className="text-xs text-stone-600">
                        Select which products appear in Slot #1, #2, #3, and #4 on your live home page.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                      {[0, 1, 2, 3].map((slotIdx) => (
                        <ProductSlotPicker
                          key={slotIdx}
                          slotNumber={slotIdx + 1}
                          slotLabel={`Best Seller Slot #${slotIdx + 1}`}
                          selectedId={bestSellerSlots[slotIdx]}
                          products={products}
                          onSelect={(newId) => {
                            const updated = [...bestSellerSlots];
                            updated[slotIdx] = newId;
                            updateDraft("bestSellersSection", "productIds", updated);
                          }}
                        />
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-center gap-3">
                    <CheckCircle2 className="w-5 h-5 text-[#008000] shrink-0" />
                    <p className="text-xs text-[#003403] font-medium">
                      Automatic Sales Ranking is enabled. The top 4 products with the highest order volume are dynamically rendered.
                    </p>
                  </div>
                )}
              </div>

              {/* 7. FEATURED FARM HARVESTS (EDIT HEADINGS & PICK 3 FEATURED PRODUCTS) */}
              <div className="bg-white rounded-3xl p-6 border border-stone-200 shadow-xs space-y-5">
                <div className="flex items-center gap-2.5 border-b border-stone-100 pb-3">
                  <ShoppingBag className="w-5 h-5 text-[#008000]" />
                  <div>
                    <h3 className="text-base font-extrabold text-stone-900">
                      7. Featured Farm Harvests
                    </h3>
                    <p className="text-xs text-stone-500">
                      Customize section headings and choose the 3 featured products
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <FormInput
                    label="Section Eyebrow"
                    value={cmsDraft?.featuredHarvests?.customBadge || cmsDraft?.featuredHarvests?.eyebrow}
                    onChange={(val) => updateDraft("featuredHarvests", "customBadge", val)}
                    placeholder="Fresh Mill Selection"
                  />
                  <FormInput
                    label="Section Heading"
                    value={cmsDraft?.featuredHarvests?.heading}
                    onChange={(val) => updateDraft("featuredHarvests", "heading", val)}
                    placeholder="Featured Farm Harvests."
                  />
                  <FormInput
                    label="Subtext"
                    value={cmsDraft?.featuredHarvests?.subtext}
                    onChange={(val) => updateDraft("featuredHarvests", "subtext", val)}
                    placeholder="Handpicked batch extractions and native heirloom grains straight from the mill."
                  />
                </div>

                {/* 3 FEATURED PRODUCT SLOTS */}
                <div className="p-4 bg-stone-50 border border-stone-200 rounded-2xl space-y-3">
                  <div>
                    <h4 className="text-xs font-mono font-bold text-stone-700 uppercase tracking-wider">
                      Select the 3 Featured Products for Home Showcase
                    </h4>
                    <p className="text-xs text-stone-500">
                      Choose which products from your catalog are spotlighted in the 3 featured cards.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                    {[0, 1, 2].map((slotIdx) => (
                      <ProductSlotPicker
                        key={slotIdx}
                        slotNumber={slotIdx + 1}
                        slotLabel={`Featured Harvest Slot #${slotIdx + 1}`}
                        selectedId={featuredSlots[slotIdx]}
                        products={products}
                        onSelect={(newId) => {
                          const updated = [...featuredSlots];
                          updated[slotIdx] = newId;
                          updateDraft("featuredHarvests", "productIds", updated);
                        }}
                      />
                    ))}
                  </div>
                </div>
              </div>

              {/* 8. VALUE ADDED COMBOS & GIFTING (SCRATCH CARD + 8 COMBOS) */}
              <div className="bg-white rounded-3xl p-6 border border-stone-200 shadow-xs space-y-5">
                <div className="flex items-center justify-between border-b border-stone-100 pb-3">
                  <div className="flex items-center gap-2.5">
                    <Gift className="w-5 h-5 text-[#008000]" />
                    <div>
                      <h3 className="text-base font-extrabold text-stone-900">
                        8. Value Added Combos & Gifting
                      </h3>
                      <p className="text-xs text-stone-500">
                        1 scratch card promo banner + 8 distinct combo packs with photo upload, pricing & contents
                      </p>
                    </div>
                  </div>
                </div>

                {/* Section Heading & Subtext */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <FormInput
                    label="Section Heading"
                    value={cmsDraft?.combosSection?.heading}
                    onChange={(val) => updateDraft("combosSection", "heading", val)}
                    placeholder="Exclusive Value Added Combos & Gifting"
                  />
                  <FormInput
                    label="Section Subtext"
                    value={cmsDraft?.combosSection?.subtext}
                    onChange={(val) => updateDraft("combosSection", "subtext", val)}
                    placeholder="Curated festival gift boxes and family culinary kits with special direct-mill pricing."
                  />
                </div>

                {/* SCRATCH CARD PHOTO */}
                <div className="p-4 bg-stone-50 rounded-2xl border border-stone-200">
                  <ImageUploadBox
                    label="Scratch Card / Combos Banner Photo (Upload / Replace / Delete)"
                    imageSrc={cmsDraft?.combosSection?.scratchCardImage}
                    fallbackSrc=""
                    onImageChange={(val) => updateDraft("combosSection", "scratchCardImage", val)}
                    onImageRemove={() => updateDraft("combosSection", "scratchCardImage", "")}
                    aspect="aspect-[16/7]"
                    recommended="Promo Banner: 1200 × 500 px"
                  />
                </div>

                {/* THE 8 COMBO PACKS GROUP TABS */}
                <div className="space-y-4 pt-2">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-stone-100 pb-3">
                    <div>
                      <h4 className="text-sm font-bold text-stone-900 font-mono tracking-wide uppercase">
                        Manage the 8 Combo Packs
                      </h4>
                      <p className="text-xs text-stone-500">
                        Select a group below to edit individual photos, names, item descriptions, and prices.
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5 p-1 bg-stone-100 rounded-xl border border-stone-200">
                      {[
                        { id: "monthly", label: "Monthly Kits", count: monthlyCombos.length },
                        { id: "weekly", label: "Weekly Duos", count: weeklyCombos.length },
                        { id: "value", label: "Value Packs", count: valueCombos.length },
                      ].map((grp) => (
                        <button
                          key={grp.id}
                          type="button"
                          onClick={() => setActiveComboGroup(grp.id)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                            activeComboGroup === grp.id
                              ? "bg-white text-[#008000] shadow-xs"
                              : "text-stone-600 hover:text-stone-900"
                          }`}
                        >
                          {grp.label} ({grp.count})
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* ACTIVE COMBO GROUP CARDS */}
                  {activeComboGroup === "monthly" && (
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-mono font-bold text-[#008000] uppercase tracking-wider">
                          Group A: Monthly Ration Kits ({monthlyCombos.length} Packs)
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            const newKit = {
                              id: `monthly-${Date.now()}`,
                              name: "New Monthly Ration Pack",
                              subtitle: "30-Day Family Supply",
                              items: "Wood-Pressed Oils + Native Grains",
                              price: 1999,
                              originalPrice: 2299,
                              savings: "Save ₹300",
                              badge: "Fresh Batch",
                              serves: "Family of 4",
                              image: "",
                            };
                            updateDraft("combosSection", "monthlyCombos", [...monthlyCombos, newKit]);
                          }}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#E7FFE4] hover:bg-[#CAFFC4] text-[#008000] text-xs font-bold transition-all cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Add Monthly Kit</span>
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {monthlyCombos.map((combo, idx) => (
                          <div
                            key={combo.id || idx}
                            className="p-4 bg-stone-50 rounded-2xl border border-stone-200/90 space-y-3 relative text-left"
                          >
                            <div className="flex items-center justify-between border-b border-stone-200/60 pb-2">
                              <span className="text-[10px] font-mono font-bold text-[#008000] uppercase">
                                Monthly Pack #{idx + 1}
                              </span>
                              {monthlyCombos.length > 1 && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    const updated = monthlyCombos.filter((_, i) => i !== idx);
                                    updateDraft("combosSection", "monthlyCombos", updated);
                                  }}
                                  className="text-stone-400 hover:text-rose-600 p-1"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>

                            <ImageUploadBox
                              label={`Pack Photo`}
                              imageSrc={combo.image}
                              fallbackSrc={combo.defaultFallback || ""}
                              onImageChange={(val) => {
                                const updated = [...monthlyCombos];
                                updated[idx].image = val;
                                updateDraft("combosSection", "monthlyCombos", updated);
                              }}
                              onImageRemove={() => {
                                const updated = [...monthlyCombos];
                                updated[idx].image = "";
                                updateDraft("combosSection", "monthlyCombos", updated);
                              }}
                              aspect="aspect-square w-20"
                              recommended="Square 500 × 500 px"
                            />

                            <FormInput
                              label="Pack Name"
                              value={combo.name}
                              onChange={(val) => {
                                const updated = [...monthlyCombos];
                                updated[idx].name = val;
                                updateDraft("combosSection", "monthlyCombos", updated);
                              }}
                              placeholder="Full Home Monthly Ration Kit"
                            />

                            <FormInput
                              label="Subtitle"
                              value={combo.subtitle}
                              onChange={(val) => {
                                const updated = [...monthlyCombos];
                                updated[idx].subtitle = val;
                                updateDraft("combosSection", "monthlyCombos", updated);
                              }}
                              placeholder="Complete 30-Day Family Supply"
                            />

                            <FormTextarea
                              label="Itemized Products"
                              rows={2}
                              value={combo.items}
                              onChange={(val) => {
                                const updated = [...monthlyCombos];
                                updated[idx].items = val;
                                updateDraft("combosSection", "monthlyCombos", updated);
                              }}
                              placeholder="Groundnut Oil (3L) + Sesame Oil (2L)..."
                            />

                            <div className="grid grid-cols-2 gap-2">
                              <FormInput
                                label="Price (₹)"
                                value={combo.price}
                                type="number"
                                onChange={(val) => {
                                  const updated = [...monthlyCombos];
                                  updated[idx].price = Number(val);
                                  const diff = (updated[idx].originalPrice || 0) - Number(val);
                                  if (diff > 0) updated[idx].savings = `Save ₹${diff}`;
                                  updateDraft("combosSection", "monthlyCombos", updated);
                                }}
                                placeholder="3499"
                              />
                              <FormInput
                                label="Strike MRP (₹)"
                                value={combo.originalPrice}
                                type="number"
                                onChange={(val) => {
                                  const updated = [...monthlyCombos];
                                  updated[idx].originalPrice = Number(val);
                                  const diff = Number(val) - (updated[idx].price || 0);
                                  if (diff > 0) updated[idx].savings = `Save ₹${diff}`;
                                  updateDraft("combosSection", "monthlyCombos", updated);
                                }}
                                placeholder="3950"
                              />
                            </div>

                            <div className="grid grid-cols-2 gap-2">
                              <FormInput
                                label="Savings Tag"
                                value={combo.savings}
                                onChange={(val) => {
                                  const updated = [...monthlyCombos];
                                  updated[idx].savings = val;
                                  updateDraft("combosSection", "monthlyCombos", updated);
                                }}
                                placeholder="Save ₹451"
                              />
                              <FormInput
                                label="Badge"
                                value={combo.badge}
                                onChange={(val) => {
                                  const updated = [...monthlyCombos];
                                  updated[idx].badge = val;
                                  updateDraft("combosSection", "monthlyCombos", updated);
                                }}
                                placeholder="Most Popular"
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {activeComboGroup === "weekly" && (
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-mono font-bold text-[#008000] uppercase tracking-wider">
                          Group B: Weekly Fresh Batch Duos ({weeklyCombos.length} Packs)
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            const newDuo = {
                              id: `weekly-${Date.now()}`,
                              name: "Weekly Chekku Duo",
                              subtitle: "Fresh From Farm Pressing",
                              items: "Sesame Oil (1L) + Coconut Oil (500ml)",
                              price: 520,
                              originalPrice: 600,
                              savings: "Save ₹80",
                              badge: "Weekly Deal",
                              image: "",
                            };
                            updateDraft("combosSection", "weeklyCombos", [...weeklyCombos, newDuo]);
                          }}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#E7FFE4] hover:bg-[#CAFFC4] text-[#008000] text-xs font-bold transition-all cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Add Weekly Duo</span>
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {weeklyCombos.map((combo, idx) => (
                          <div
                            key={combo.id || idx}
                            className="p-4 bg-stone-50 rounded-2xl border border-stone-200/90 space-y-3 relative text-left"
                          >
                            <div className="flex items-center justify-between border-b border-stone-200/60 pb-2">
                              <span className="text-[10px] font-mono font-bold text-[#008000] uppercase">
                                Weekly Pack #{idx + 1}
                              </span>
                              {weeklyCombos.length > 1 && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    const updated = weeklyCombos.filter((_, i) => i !== idx);
                                    updateDraft("combosSection", "weeklyCombos", updated);
                                  }}
                                  className="text-stone-400 hover:text-rose-600 p-1"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>

                            <ImageUploadBox
                              label={`Pack Photo`}
                              imageSrc={combo.image}
                              fallbackSrc={combo.defaultFallback || ""}
                              onImageChange={(val) => {
                                const updated = [...weeklyCombos];
                                updated[idx].image = val;
                                updateDraft("combosSection", "weeklyCombos", updated);
                              }}
                              onImageRemove={() => {
                                const updated = [...weeklyCombos];
                                updated[idx].image = "";
                                updateDraft("combosSection", "weeklyCombos", updated);
                              }}
                              aspect="aspect-square w-20"
                              recommended="Square 500 × 500 px"
                            />

                            <FormInput
                              label="Pack Name"
                              value={combo.name}
                              onChange={(val) => {
                                const updated = [...weeklyCombos];
                                updated[idx].name = val;
                                updateDraft("combosSection", "weeklyCombos", updated);
                              }}
                              placeholder="Weekly Chekku Cooking Duo"
                            />

                            <FormTextarea
                              label="Itemized Products"
                              rows={2}
                              value={combo.items}
                              onChange={(val) => {
                                const updated = [...weeklyCombos];
                                updated[idx].items = val;
                                updateDraft("combosSection", "weeklyCombos", updated);
                              }}
                              placeholder="Groundnut Oil (1L Glass Bottle)..."
                            />

                            <div className="grid grid-cols-2 gap-2">
                              <FormInput
                                label="Price (₹)"
                                value={combo.price}
                                type="number"
                                onChange={(val) => {
                                  const updated = [...weeklyCombos];
                                  updated[idx].price = Number(val);
                                  const diff = (updated[idx].originalPrice || 0) - Number(val);
                                  if (diff > 0) updated[idx].savings = `Save ₹${diff}`;
                                  updateDraft("combosSection", "weeklyCombos", updated);
                                }}
                                placeholder="580"
                              />
                              <FormInput
                                label="Strike MRP (₹)"
                                value={combo.originalPrice}
                                type="number"
                                onChange={(val) => {
                                  const updated = [...weeklyCombos];
                                  updated[idx].originalPrice = Number(val);
                                  const diff = Number(val) - (updated[idx].price || 0);
                                  if (diff > 0) updated[idx].savings = `Save ₹${diff}`;
                                  updateDraft("combosSection", "weeklyCombos", updated);
                                }}
                                placeholder="650"
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {activeComboGroup === "value" && (
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-mono font-bold text-[#008000] uppercase tracking-wider">
                          Group C: Value Added Combos ({valueCombos.length} Packs)
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            const newPack = {
                              id: `value-${Date.now()}`,
                              name: "Native Festive Bundle",
                              subtitle: "Wood Pressed & Honey",
                              items: "Pure Wild Forest Honey + Palm Jaggery",
                              price: 750,
                              originalPrice: 850,
                              savings: "Save ₹100",
                              badge: "Festive Fav",
                              image: "",
                            };
                            updateDraft("combosSection", "valueCombos", [...valueCombos, newPack]);
                          }}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#E7FFE4] hover:bg-[#CAFFC4] text-[#008000] text-xs font-bold transition-all cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Add Value Pack</span>
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {valueCombos.map((combo, idx) => (
                          <div
                            key={combo.id || idx}
                            className="p-4 bg-stone-50 rounded-2xl border border-stone-200/90 space-y-3 relative text-left"
                          >
                            <div className="flex items-center justify-between border-b border-stone-200/60 pb-2">
                              <span className="text-[10px] font-mono font-bold text-[#008000] uppercase">
                                Value Pack #{idx + 1}
                              </span>
                              {valueCombos.length > 1 && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    const updated = valueCombos.filter((_, i) => i !== idx);
                                    updateDraft("combosSection", "valueCombos", updated);
                                  }}
                                  className="text-stone-400 hover:text-rose-600 p-1"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>

                            <ImageUploadBox
                              label={`Pack Photo`}
                              imageSrc={combo.image}
                              fallbackSrc={combo.defaultFallback || ""}
                              onImageChange={(val) => {
                                const updated = [...valueCombos];
                                updated[idx].image = val;
                                updateDraft("combosSection", "valueCombos", updated);
                              }}
                              onImageRemove={() => {
                                const updated = [...valueCombos];
                                updated[idx].image = "";
                                updateDraft("combosSection", "valueCombos", updated);
                              }}
                              aspect="aspect-square w-20"
                              recommended="Square 500 × 500 px"
                            />

                            <FormInput
                              label="Pack Name"
                              value={combo.name}
                              onChange={(val) => {
                                const updated = [...valueCombos];
                                updated[idx].name = val;
                                updateDraft("combosSection", "valueCombos", updated);
                              }}
                              placeholder="Pure Chekku Heritage Trio"
                            />

                            <FormTextarea
                              label="Itemized Products"
                              rows={2}
                              value={combo.items}
                              onChange={(val) => {
                                const updated = [...valueCombos];
                                updated[idx].items = val;
                                updateDraft("combosSection", "valueCombos", updated);
                              }}
                              placeholder="Groundnut Oil (1L) + Sesame Oil (1L)..."
                            />

                            <div className="grid grid-cols-2 gap-2">
                              <FormInput
                                label="Price (₹)"
                                value={combo.price}
                                type="number"
                                onChange={(val) => {
                                  const updated = [...valueCombos];
                                  updated[idx].price = Number(val);
                                  const diff = (updated[idx].originalPrice || 0) - Number(val);
                                  if (diff > 0) updated[idx].savings = `Save ₹${diff}`;
                                  updateDraft("combosSection", "valueCombos", updated);
                                }}
                                placeholder="940"
                              />
                              <FormInput
                                label="Strike MRP (₹)"
                                value={combo.originalPrice}
                                type="number"
                                onChange={(val) => {
                                  const updated = [...valueCombos];
                                  updated[idx].originalPrice = Number(val);
                                  const diff = Number(val) - (updated[idx].price || 0);
                                  if (diff > 0) updated[idx].savings = `Save ₹${diff}`;
                                  updateDraft("combosSection", "valueCombos", updated);
                                }}
                                placeholder="1040"
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ──────── GROUP 3: HERITAGE & STORY ──────── */}
          {activeThemeGroup === "heritage_story" && (
            <div className="space-y-6">
              {/* 9. MILL HERITAGE (4 CRAFT STAGES) */}
              <div className="bg-white rounded-3xl p-6 border border-stone-200 shadow-xs space-y-4">
                <div className="flex items-center justify-between border-b border-stone-100 pb-3">
                  <div className="flex items-center gap-2.5">
                    <FileText className="w-5 h-5 text-[#008000]" />
                    <div>
                      <h3 className="text-base font-extrabold text-stone-900">
                        9. Traditional Mill Heritage (4 Craft Stages)
                      </h3>
                      <p className="text-xs text-stone-500 font-normal">
                        Control the 4 canopy arch cards with Photo, Video, or Instagram Reel media options
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-bold text-stone-700 uppercase">
                      {cmsDraft?.millHeritage?.enabled !== false ? "Section Enabled" : "Section Hidden"}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        updateDraft(
                          "millHeritage",
                          "enabled",
                          cmsDraft?.millHeritage?.enabled === false ? true : false
                        )
                      }
                      className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                        cmsDraft?.millHeritage?.enabled !== false ? "bg-[#008000]" : "bg-stone-300"
                      }`}
                    >
                      <span
                        className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                          cmsDraft?.millHeritage?.enabled !== false ? "translate-x-5" : "translate-x-0"
                        }`}
                      />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <FormInput
                    label="Section Heading"
                    value={cmsDraft?.millHeritage?.heading}
                    onChange={(val) => updateDraft("millHeritage", "heading", val)}
                    placeholder="Explore Our Mill Heritage"
                  />
                  <FormInput
                    label="Section Subtext"
                    value={cmsDraft?.millHeritage?.subtext}
                    onChange={(val) => updateDraft("millHeritage", "subtext", val)}
                    placeholder="Every harvest begins with traditional stone sun-drying and ends with cold Vaagai wood pressing below 38°C."
                  />
                </div>

                {/* 4 Cards Grid with 3 Media Options each */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                  {[0, 1, 2, 3].map((idx) => {
                    const currentCards = cmsDraft?.millHeritage?.cards || [];
                    const stage = currentCards[idx] || {};
                    const defaultStage = DEFAULT_MILL_STAGES[idx];

                    return (
                      <MillHeritageCardEditor
                        key={idx}
                        idx={idx}
                        stage={stage}
                        defaultStage={defaultStage}
                        onUpdate={(updatedStage) => {
                          const nextCards = [...currentCards];
                          while (nextCards.length < 4) {
                            const fillIdx = nextCards.length;
                            nextCards.push({
                              id: fillIdx + 1,
                              step: DEFAULT_MILL_STAGES[fillIdx].step,
                              title: DEFAULT_MILL_STAGES[fillIdx].title,
                              tag: DEFAULT_MILL_STAGES[fillIdx].tag,
                              desc: DEFAULT_MILL_STAGES[fillIdx].desc,
                              mediaType: "image",
                              image: "",
                              video: "",
                              reelUrl: "",
                              enabled: true,
                            });
                          }
                          nextCards[idx] = updatedStage;
                          updateDraft("millHeritage", "cards", nextCards);
                        }}
                      />
                    );
                  })}
                </div>
              </div>

              {/* 10. DIET CONCERNS (3 BOTANICALS + 3 PILLARS) */}
              <div className="bg-white rounded-3xl p-6 border border-stone-200 shadow-xs space-y-4">
                <div className="flex items-center gap-2.5 border-b border-stone-100 pb-3">
                  <Sparkles className="w-5 h-5 text-[#008000]" />
                  <h3 className="text-base font-extrabold text-stone-900">
                    10. Shop by Diet & Wellness Concern
                  </h3>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <FormInput
                    label="Section Heading"
                    value={cmsDraft?.dietConcern?.heading}
                    onChange={(val) => updateDraft("dietConcern", "heading", val)}
                    placeholder="Shop by Diet & Wellness Concern"
                  />
                  <FormInput
                    label="Section Subtext"
                    value={cmsDraft?.dietConcern?.subtext}
                    onChange={(val) => updateDraft("dietConcern", "subtext", val)}
                    placeholder="Nourish your body with heritage staples curated for specific nutritional priorities..."
                  />
                </div>

                {/* 3 Screen Edge Botanicals */}
                <div className="p-4 bg-stone-50 rounded-2xl border border-stone-200 space-y-3">
                  <span className="text-xs font-mono font-bold text-stone-700 uppercase tracking-wider block">
                    3 Screen-Edge Floating Botanicals (Photos)
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {[0, 1, 2].map((idx) => {
                      const labels = ["Right Edge Upper", "Left Edge Mid", "Right Edge Lower"];
                      return (
                        <ImageUploadBox
                          key={idx}
                          label={`Botanical #${idx + 1} (${labels[idx]})`}
                          imageSrc={cmsDraft?.dietConcern?.cards?.[idx]?.image}
                          onImageChange={(val) => {
                            const cards = [...(cmsDraft?.dietConcern?.cards || [{}, {}, {}])];
                            cards[idx] = { ...cards[idx], image: val };
                            updateDraft("dietConcern", "cards", cards);
                          }}
                          onImageRemove={() => {
                            const cards = [...(cmsDraft?.dietConcern?.cards || [{}, {}, {}])];
                            cards[idx] = { ...cards[idx], image: "" };
                            updateDraft("dietConcern", "cards", cards);
                          }}
                          aspect="aspect-square w-20"
                          recommended="Transparent PNG: 500 × 500 px"
                        />
                      );
                    })}
                  </div>
                </div>

                {/* 3 Pillars */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                  {[0, 1, 2].map((idx) => {
                    const card = cmsDraft?.dietConcern?.cards?.[idx] || {};
                    return (
                      <div key={idx} className="p-3 bg-stone-50 rounded-2xl border border-stone-200 space-y-2">
                        <span className="text-[10px] font-mono font-bold text-[#008000]">
                          Pillar 0{idx + 1}
                        </span>
                        <FormInput
                          label="Title"
                          value={card.title}
                          onChange={(val) => {
                            const cards = [...(cmsDraft?.dietConcern?.cards || [{}, {}, {}])];
                            cards[idx] = { ...cards[idx], title: val };
                            updateDraft("dietConcern", "cards", cards);
                          }}
                          placeholder="Diabetic & Low GI Nutrition"
                        />
                        <FormTextarea
                          label="Summary"
                          rows={2}
                          value={card.desc}
                          onChange={(val) => {
                            const cards = [...(cmsDraft?.dietConcern?.cards || [{}, {}, {}])];
                            cards[idx] = { ...cards[idx], desc: val };
                            updateDraft("dietConcern", "cards", cards);
                          }}
                          placeholder="Heritage Karuppu Kavuni rice and native unrefined millets..."
                        />
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* 11. NILA GUIDE */}
              <div className="bg-white rounded-3xl p-6 border border-stone-200 shadow-xs space-y-4">
                <div className="flex items-center gap-2.5 border-b border-stone-100 pb-3">
                  <HelpCircle className="w-5 h-5 text-[#008000]" />
                  <h3 className="text-base font-extrabold text-stone-900">
                    11. Nila Nutrition Assistant Callout
                  </h3>
                </div>

                <ImageUploadBox
                  label="Nila Mascot Photo (Upload / Replace / Delete)"
                  imageSrc={cmsDraft?.nilaCallout?.mascotImage}
                  onImageChange={(val) => updateDraft("nilaCallout", "mascotImage", val)}
                  onImageRemove={() => updateDraft("nilaCallout", "mascotImage", "")}
                  aspect="aspect-square w-24"
                  recommended="Transparent PNG avatar: 400 × 400 px"
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <FormInput
                    label="Callout Heading"
                    value={cmsDraft?.nilaCallout?.heading}
                    onChange={(val) => updateDraft("nilaCallout", "heading", val)}
                    placeholder="Meet Nila — Your Traditional Nutrition Guide"
                  />
                  <FormInput
                    label="Chat Button Label"
                    value={cmsDraft?.nilaCallout?.chatButtonText}
                    onChange={(val) => updateDraft("nilaCallout", "chatButtonText", val)}
                    placeholder="Chat with Nila"
                  />
                </div>

                <FormTextarea
                  label="Complete Callout Description"
                  rows={2}
                  value={cmsDraft?.nilaCallout?.subtext}
                  onChange={(val) => updateDraft("nilaCallout", "subtext", val)}
                  placeholder="Wondering which oil suits your cooking temperature or how to cook native grains? Chat with Nila for personalized Ayurvedic and culinary advice."
                />
              </div>
            </div>
          )}

          {/* ──────── GROUP 4: PARTNERS & FOOTER ──────── */}
          {activeThemeGroup === "footer_social" && (
            <div className="space-y-6">
              {/* 12. QUICK COMMERCE */}
              <div className="bg-white rounded-3xl p-6 border border-stone-200 shadow-xs space-y-4">
                <div className="flex items-center justify-between border-b border-stone-100 pb-3">
                  <div className="flex items-center gap-2.5">
                    <Truck className="w-5 h-5 text-[#008000]" />
                    <h3 className="text-base font-extrabold text-stone-900">
                      12. Quick Commerce Partners
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const current = cmsDraft?.quickCommerce?.platforms || [];
                      const newP = {
                        id: Date.now(),
                        name: "New Partner",
                        note: "Fast Doorstep Delivery",
                        logo: "",
                        active: true,
                      };
                      updateDraft("quickCommerce", "platforms", [...current, newP]);
                    }}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#E7FFE4] hover:bg-[#CAFFC4] text-[#008000] text-xs font-bold transition-all cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Partner</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <FormInput
                    label="Heading"
                    value={cmsDraft?.quickCommerce?.heading}
                    onChange={(val) => updateDraft("quickCommerce", "heading", val)}
                    placeholder="Also Available On Quick Commerce"
                  />
                  <FormInput
                    label="Subtext"
                    value={cmsDraft?.quickCommerce?.subtext}
                    onChange={(val) => updateDraft("quickCommerce", "subtext", val)}
                    placeholder="Order fresh harvest directly to your doorstep in 10 minutes"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                  {(cmsDraft?.quickCommerce?.platforms || []).map((partner, idx) => (
                    <div key={partner.id || idx} className="p-3.5 bg-stone-50 rounded-2xl border border-stone-200 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-mono font-bold text-[#008000]">
                          Partner #{idx + 1}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            const updated = (cmsDraft?.quickCommerce?.platforms || []).filter((_, i) => i !== idx);
                            updateDraft("quickCommerce", "platforms", updated);
                          }}
                          className="text-stone-400 hover:text-rose-600 p-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <ImageUploadBox
                        label="Logo Photo"
                        imageSrc={partner.logo}
                        onImageChange={(val) => {
                          const updated = [...(cmsDraft?.quickCommerce?.platforms || [])];
                          updated[idx].logo = val;
                          updateDraft("quickCommerce", "platforms", updated);
                        }}
                        onImageRemove={() => {
                          const updated = [...(cmsDraft?.quickCommerce?.platforms || [])];
                          updated[idx].logo = "";
                          updateDraft("quickCommerce", "platforms", updated);
                        }}
                        aspect="aspect-[3/1] w-28"
                        recommended="Logo: 240 × 80 px"
                      />

                      <FormInput
                        label="Platform Name"
                        value={partner.name}
                        onChange={(val) => {
                          const updated = [...(cmsDraft?.quickCommerce?.platforms || [])];
                          updated[idx].name = val;
                          updateDraft("quickCommerce", "platforms", updated);
                        }}
                        placeholder="Zepto"
                      />

                      <FormInput
                        label="Delivery Note"
                        value={partner.note}
                        onChange={(val) => {
                          const updated = [...(cmsDraft?.quickCommerce?.platforms || [])];
                          updated[idx].note = val;
                          updateDraft("quickCommerce", "platforms", updated);
                        }}
                        placeholder="10-Min Fast Delivery"
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* 13. TESTIMONIALS */}
              <div className="bg-white rounded-3xl p-6 border border-stone-200 shadow-xs space-y-4">
                <div className="flex items-center justify-between border-b border-stone-100 pb-3">
                  <div className="flex items-center gap-2.5">
                    <Star className="w-5 h-5 text-[#008000]" />
                    <h3 className="text-base font-extrabold text-stone-900">
                      13. Customer Testimonials
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const current = cmsDraft?.testimonials || [];
                      const newReview = {
                        id: Date.now(),
                        name: "Customer Name",
                        role: "Verified Buyer • City",
                        rating: 5,
                        comment: "Write review feedback here...",
                        avatar: "",
                      };
                      updateDraftWhole("testimonials", [...current, newReview]);
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#008000] hover:bg-[#003403] text-white text-xs font-bold transition-all cursor-pointer shadow-xs"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Review</span>
                  </button>
                </div>

                <FormInput
                  label="Section Heading"
                  value={cmsDraft?.testimonialsSection?.heading || "What People Are Saying"}
                  onChange={(val) => updateDraft("testimonialsSection", "heading", val)}
                  placeholder="What People Are Saying"
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                  {(cmsDraft?.testimonials || []).map((review, idx) => (
                    <div
                      key={review.id || idx}
                      className="p-4 bg-stone-50 rounded-2xl border border-stone-200 space-y-3 relative"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-mono font-bold text-[#008000]">
                          Review #{idx + 1}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            const updated = (cmsDraft?.testimonials || []).filter((_, i) => i !== idx);
                            updateDraftWhole("testimonials", updated);
                          }}
                          className="text-stone-400 hover:text-rose-600 p-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <ImageUploadBox
                        label="Reviewer Photo"
                        imageSrc={review.avatar}
                        onImageChange={(val) => {
                          const updated = [...(cmsDraft?.testimonials || [])];
                          updated[idx].avatar = val;
                          updateDraftWhole("testimonials", updated);
                        }}
                        onImageRemove={() => {
                          const updated = [...(cmsDraft?.testimonials || [])];
                          updated[idx].avatar = "";
                          updateDraftWhole("testimonials", updated);
                        }}
                        aspect="aspect-square w-14"
                        recommended="Avatar: 150 × 150 px"
                      />

                      <FormInput
                        label="Customer Name"
                        value={review.name}
                        onChange={(val) => {
                          const updated = [...(cmsDraft?.testimonials || [])];
                          updated[idx].name = val;
                          updateDraftWhole("testimonials", updated);
                        }}
                        placeholder="Dr. K. Senthil Nathan"
                      />

                      <FormInput
                        label="Location & Verified Tag"
                        value={review.role}
                        onChange={(val) => {
                          const updated = [...(cmsDraft?.testimonials || [])];
                          updated[idx].role = val;
                          updateDraftWhole("testimonials", updated);
                        }}
                        placeholder="Verified Buyer • Chennai"
                      />

                      <FormTextarea
                        label="Review Comment"
                        rows={2}
                        value={review.comment}
                        onChange={(val) => {
                          const updated = [...(cmsDraft?.testimonials || [])];
                          updated[idx].comment = val;
                          updateDraftWhole("testimonials", updated);
                        }}
                        placeholder="The aroma of the wood-pressed oil..."
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* 14. FOOTER */}
              <div className="bg-white rounded-3xl p-6 border border-stone-200 shadow-xs space-y-4">
                <div className="flex items-center gap-2.5 border-b border-stone-100 pb-3">
                  <FileText className="w-5 h-5 text-[#008000]" />
                  <h3 className="text-base font-extrabold text-stone-900">
                    14. Storefront Footer & Legal Info
                  </h3>
                </div>

                <ImageUploadBox
                  label="Footer Logo Photo (Upload / Replace / Delete)"
                  imageSrc={cmsDraft?.footer?.storeLogo}
                  onImageChange={(val) => updateDraft("footer", "storeLogo", val)}
                  onImageRemove={() => updateDraft("footer", "storeLogo", "")}
                  aspect="aspect-[3/1]"
                  recommended="Footer Logo: 300 × 90 px"
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <FormInput
                    label="Brand Name"
                    value={cmsDraft?.footer?.brandName}
                    onChange={(val) => updateDraft("footer", "brandName", val)}
                    placeholder="Valgam - Pure Organics"
                  />
                  <FormInput
                    label="FSSAI License Number"
                    value={cmsDraft?.footer?.fssai}
                    onChange={(val) => updateDraft("footer", "fssai", val)}
                    placeholder="FSSAI Lic. No: 12423008000412"
                  />
                  <FormInput
                    label="Customer Care Phone"
                    value={cmsDraft?.footer?.phone}
                    onChange={(val) => updateDraft("footer", "phone", val)}
                    placeholder="+91 94870 91074"
                  />
                  <FormInput
                    label="WhatsApp Orders Number"
                    value={cmsDraft?.footer?.whatsapp}
                    onChange={(val) => updateDraft("footer", "whatsapp", val)}
                    placeholder="+91 94870 91074"
                  />
                  <FormInput
                    label="Official Email"
                    value={cmsDraft?.footer?.email}
                    onChange={(val) => updateDraft("footer", "email", val)}
                    placeholder="care@valgam.in"
                  />
                  <FormInput
                    label="Copyright Notice"
                    value={cmsDraft?.footer?.copyright}
                    onChange={(val) => updateDraft("footer", "copyright", val)}
                    placeholder="© 2026 Valgam Agro Products. All Rights Reserved."
                  />
                </div>

                <FormTextarea
                  label="Brand Tagline / Story Summary"
                  rows={2}
                  value={cmsDraft?.footer?.tagline}
                  onChange={(val) => updateDraft("footer", "tagline", val)}
                  placeholder="Native Agro Harvests Dispatched Straight From South Indian Farms & Wood Mills"
                />

                <FormTextarea
                  label="Physical Mill Address"
                  rows={2}
                  value={cmsDraft?.footer?.address}
                  onChange={(val) => updateDraft("footer", "address", val)}
                  placeholder="Vaagai Mill Compound, Tenkasi Main Road, Ambasamudram, Tirunelveli - 627401"
                />
              </div>
            </div>
          )}
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────────────
          PAGE 2: SHOP PAGE CMS (CATALOG LAYOUT & HERO BANNER)
         ───────────────────────────────────────────────────────────────────── */}
      {activePageTab === "shop" && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200/90 shadow-xs space-y-6">
          <div className="flex items-center gap-3 border-b border-stone-100 pb-4">
            <div className="w-10 h-10 rounded-2xl bg-[#E7FFE4] text-[#008000] flex items-center justify-center">
              <ShoppingBag className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-stone-900">Shop Page Catalog Layout</h3>
              <p className="text-xs text-stone-500">
                Configure top hero banner, value combo strip visibility, and filter pills
              </p>
            </div>
          </div>

          <ImageUploadBox
            label="Shop Page Hero Banner (Upload / Replace / Delete)"
            imageSrc={cmsDraft?.shopPage?.heroBannerImage}
            onImageChange={(val) => updateDraft("shopPage", "heroBannerImage", val)}
            onImageRemove={() => updateDraft("shopPage", "heroBannerImage", "")}
            aspect="aspect-[16/5]"
            recommended="Shop Hero: 1600 × 500 px"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormInput
              label="Shop Page Headline"
              value={cmsDraft?.shopPage?.heroHeading}
              onChange={(val) => updateDraft("shopPage", "heroHeading", val)}
              placeholder="Pantry Harvests Straight From South Indian Mills"
            />
            <FormInput
              label="Shop Page Subtext"
              value={cmsDraft?.shopPage?.heroSubtext}
              onChange={(val) => updateDraft("shopPage", "heroSubtext", val)}
              placeholder="Cold-pressed wood pestle oils, heritage rices, raw sweeteners, and unpolished millets."
            />
          </div>

          <div className="pt-3 border-t border-stone-100 space-y-3">
            <ToggleCard
              label="Show Value-Added Combo Strip on Shop Page"
              description="Highlights monthly pantry boxes and weekly duos at the top of the product listing"
              checked={cmsDraft?.shopPage?.showCombosStrip !== false}
              onChange={(val) => updateDraft("shopPage", "showCombosStrip", val)}
            />

            <ToggleCard
              label="Show Category Filter Pills"
              description="Enables quick category jumping (Oils, Grains, Sweeteners, Honey)"
              checked={cmsDraft?.shopPage?.showFilters !== false}
              onChange={(val) => updateDraft("shopPage", "showFilters", val)}
            />
          </div>
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────────────
          PAGE 3: CART & CHECKOUT CMS (RULES & THRESHOLD)
         ───────────────────────────────────────────────────────────────────── */}
      {activePageTab === "cart" && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200/90 shadow-xs space-y-6">
          <div className="flex items-center gap-3 border-b border-stone-100 pb-4">
            <div className="w-10 h-10 rounded-2xl bg-[#E7FFE4] text-[#008000] flex items-center justify-center">
              <DollarSign className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-stone-900">Cart & Checkout Rules</h3>
              <p className="text-xs text-stone-500">
                Free delivery threshold progress bar, trust badges, and checkout notices
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormInput
              label="Free Delivery Threshold (₹)"
              value={cmsDraft?.cartPage?.freeDeliveryThreshold || 999}
              type="number"
              onChange={(val) => updateDraft("cartPage", "freeDeliveryThreshold", Number(val))}
              placeholder="999"
              helper="Customers whose cart value exceeds this amount get zero delivery charges."
            />
            <FormInput
              label="Free Delivery Announcement Text"
              value={cmsDraft?.cartPage?.freeDeliveryText}
              onChange={(val) => updateDraft("cartPage", "freeDeliveryText", val)}
              placeholder="Free shipping across South India on orders above ₹999"
            />
          </div>

          <FormTextarea
            label="Checkout Processing Notice"
            rows={2}
            value={cmsDraft?.cartPage?.checkoutNotice}
            onChange={(val) => updateDraft("cartPage", "checkoutNotice", val)}
            placeholder="Fresh Mara Chekku harvests are packed in shock-resistant boxes. Dispatches occur within 24 hours."
          />
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────────────
          PAGE 4: TRACK ORDER CMS (STEPPER & SUPPORT)
         ───────────────────────────────────────────────────────────────────── */}
      {activePageTab === "track" && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200/90 shadow-xs space-y-6">
          <div className="flex items-center gap-3 border-b border-stone-100 pb-4">
            <div className="w-10 h-10 rounded-2xl bg-[#E7FFE4] text-[#008000] flex items-center justify-center">
              <Truck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-stone-900">Track Order Page & Stepper Milestones</h3>
              <p className="text-xs text-stone-500">
                Customize tracking milestone step titles, helpline contacts, and dispatch notices
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormInput
              label="Tracking Page Headline"
              value={cmsDraft?.trackOrder?.title}
              onChange={(val) => updateDraft("trackOrder", "title", val)}
              placeholder="Track Your Harvest Delivery"
            />
            <FormInput
              label="Tracking Page Subtitle"
              value={cmsDraft?.trackOrder?.subtitle}
              onChange={(val) => updateDraft("trackOrder", "subtitle", val)}
              placeholder="Real-time dispatch tracking directly from our Tamil Nadu mill hubs to your home."
            />
            <FormInput
              label="Helpline Phone"
              value={cmsDraft?.trackOrder?.helplinePhone}
              onChange={(val) => updateDraft("trackOrder", "helplinePhone", val)}
              placeholder="+91 94870 91074"
            />
            <FormInput
              label="WhatsApp Tracking Support"
              value={cmsDraft?.trackOrder?.whatsappSupport}
              onChange={(val) => updateDraft("trackOrder", "whatsappSupport", val)}
              placeholder="+91 94870 91074"
            />
          </div>

          <FormTextarea
            label="Dispatch Notice / Delivery SLA"
            rows={2}
            value={cmsDraft?.trackOrder?.dispatchNotice}
            onChange={(val) => updateDraft("trackOrder", "dispatchNotice", val)}
            placeholder="Orders are processed within 24 hours of batch extraction. Tracking numbers activate once couriers scan package."
          />

          {/* Stepper Milestones Customization */}
          <div className="pt-3 border-t border-stone-100 space-y-3">
            <h4 className="text-xs font-bold text-stone-800 uppercase tracking-wide font-mono">
              5 Tracking Stepper Milestones
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
              {[
                { step: "01", def: "Order Confirmed" },
                { step: "02", def: "Freshly Pressed & Packed" },
                { step: "03", def: "Dispatched From Mill" },
                { step: "04", def: "Out for Delivery" },
                { step: "05", def: "Delivered to Doorstep" },
              ].map((s, idx) => (
                <div key={s.step} className="p-3 bg-stone-50 rounded-xl border border-stone-200">
                  <span className="text-[10px] font-mono font-bold text-[#008000] block mb-1">
                    Step {s.step}
                  </span>
                  <input
                    type="text"
                    value={cmsDraft?.trackOrder?.steps?.[idx]?.label || s.def}
                    onChange={(e) => {
                      const current = cmsDraft?.trackOrder?.steps || [
                        { label: "Order Confirmed" },
                        { label: "Freshly Pressed & Packed" },
                        { label: "Dispatched From Mill" },
                        { label: "Out for Delivery" },
                        { label: "Delivered to Doorstep" },
                      ];
                      current[idx].label = e.target.value;
                      updateDraft("trackOrder", "steps", current);
                    }}
                    className="w-full px-2 py-1 bg-white border border-stone-200 rounded text-xs font-bold"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────────────
          FLOATING PERSISTENT SAVE ACTION BAR
         ───────────────────────────────────────────────────────────────────── */}
      {hasChanges && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[9999] bg-stone-900/95 backdrop-blur-md text-white px-6 py-3.5 rounded-full shadow-2xl border border-stone-700/80 flex items-center gap-4">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-400 animate-ping inline-block" />
            <span className="text-xs sm:text-sm font-bold text-stone-200">
              Unsaved CMS changes
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setCmsDraft(JSON.parse(JSON.stringify(cmsData || {})));
                setHasChanges(false);
              }}
              className="px-3 py-1.5 rounded-full bg-stone-800 hover:bg-stone-700 text-stone-300 text-xs font-bold transition-all cursor-pointer"
            >
              Discard
            </button>
            <button
              type="button"
              onClick={handleSaveAll}
              disabled={isSaving}
              className="px-5 py-1.5 rounded-full bg-[#008000] hover:bg-[#076D08] text-white text-xs font-black uppercase tracking-wider transition-all cursor-pointer shadow-md flex items-center gap-1.5"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{isSaving ? "Publishing..." : "Publish Live to Store"}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
