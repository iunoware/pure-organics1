import React, { useState, useEffect } from "react";
import { Check, Plus, Droplets } from "lucide-react";
import { useStore } from "../context/storecontext";
import { resolveImageUrl } from "../utils/resolveImage";

const TAMIL_NAMES = {
  "Wood-Pressed Groundnut Oil": "கடலை எண்ணெய்",
  "Groundnut Oil": "கடலை எண்ணெய்",
  "Traditional Sesame Gingelly Oil": "மரச்செக்கு நல்லெண்ணெய்",
  "Sesame Oil": "மரச்செக்கு நல்லெண்ணெய்",
  "Virgin Mara Chekku Coconut Oil": "மரச்செக்கு தேங்காய் எண்ணெய்",
  "Coconut Oil": "மரச்செக்கு தேங்காய் எண்ணெய்",
  "Heritage Karuppu Kavuni Black Rice": "பாரம்பரிய கருப்பு கவுனி அரிசி",
  "Karuppu Kavuni Black Rice": "பாரம்பரிய கருப்பு கவுனி அரிசி",
  "Mappillai Samba Traditional Rice": "மாப்பிள்ளை சம்பா அரிசி",
  "Seeraga Samba Aromatic Rice": "சீரக சம்பா அரிசி",
  "Pure Udangudi Karupatti": "உடன்குடி பனை கருப்பட்டி",
  "Organic Nattu Sakkarai": "இயற்கை நாட்டு சர்க்கரை",
  "Western Ghats Raw Wild Honey": "மேற்கு தொடர்ச்சி மலை காட்டு தேன்",
  "Raw Jamun Flower Honey": "நாவல் பூ காட்டு தேன்",
  "Native Palm Candy (Panangkarkandu)": "பாரம்பரிய பனங்கற்கண்டு",
  "Unpolished Kuthiraivali (Barnyard)": "குதிரைவாலி அரிசி",
  "Varagu (Kodo Millet)": "வரகு அரிசி",
  "Thinai (Foxtail Millet)": "தினை அரிசி",
  "Desi A2 Cultured Cow Ghee": "பாரம்பரிய பிலோனா நெய்",
  "Full Home Monthly Ration Kit": "முழு மாத குடும்ப பலசரக்கு தொகுப்பு",
  "Monthly Essential Oil Quota": "மாதாந்திர மரச்செக்கு மூன்று எண்ணெய் தொகுப்பு",
  "White Sugar Replacement Box": "இயற்கை இனிப்பு & தேன் பெட்டகம்",
  "Weekly Chekku Cooking Duo": "வாராந்திர சமையல் எண்ணெய் இரட்டை தொகுப்பு",
  "Heritage Breakfast Grain Pair": "பாரம்பரிய காலை உணவு தானிய ஜோடி",
  "Pure Chekku Heritage Trio": "பாரம்பரிய மூன்று எண்ணெய் தொகுப்பு",
  "Village Sweetener & Honey Set": "கிராமத்து தேன் மற்றும் கருப்பட்டி தொகுப்பு",
  "Festive Sweet-Making Combo": "திருவிழா இனிப்பு தயாரிப்பு தொகுப்பு",
};

export function getTamilName(product = {}) {
  if (product.tamil) return product.tamil;
  if (product.tamil_name) return product.tamil_name;
  if (product.tamilName) return product.tamilName;
  if (product.name && TAMIL_NAMES[product.name]) return TAMIL_NAMES[product.name];

  const n = (product.name || "").toLowerCase();
  for (const [key, val] of Object.entries(TAMIL_NAMES)) {
    if (n.includes(key.toLowerCase())) return val;
  }
  if (n.includes("groundnut") || n.includes("peanut")) return "கடலை எண்ணெய்";
  if (n.includes("sesame") || n.includes("gingelly")) return "மரச்செக்கு நல்லெண்ணெய்";
  if (n.includes("coconut")) return "மரச்செக்கு தேங்காய் எண்ணெய்";
  if (n.includes("kavuni")) return "பாரம்பரிய கருப்பு கவுனி அரிசி";
  if (n.includes("honey")) return "சுத்தமான காட்டு தேன்";
  if (n.includes("jaggery") || n.includes("karupatti")) return "உடன்குடி கருப்பட்டி";
  if (n.includes("sugar") || n.includes("sakkarai")) return "இயற்கை நாட்டு சர்க்கரை";
  if (n.includes("ghee")) return "பாரம்பரிய பிலோனா நெய்";
  if (n.includes("combo") || n.includes("kit") || n.includes("trio") || n.includes("pair")) {
    return "பாரம்பரிய சத்து தொகுப்பு";
  }
  return "இயற்கை விளைச்சல்";
}

function parseVariantLabels(variantName = "") {
  if (!variantName) return { shortLabel: "Std", packaging: "Standard Pack" };
  const str = variantName.trim();
  const match = str.match(/(\d+\s*(?:L|ml|kg|g|Litre|Litres))/i);
  if (match) {
    const rawUnit = match[1].replace(/(\d+)\s*([a-zA-Z]+)/, "$1 $2");
    const normalizedUnit = rawUnit
      .replace(/litre|litres/i, "L")
      .replace(/(\d+)([a-zA-Z]+)/, "$1 $2");
    return {
      shortLabel: normalizedUnit,
      packaging: str,
    };
  }
  return {
    shortLabel: str.length > 8 ? str.slice(0, 8) : str,
    packaging: str,
  };
}

export default function ProductCard({ product, onAddToCart, isAdded: externalIsAdded }) {
  const { addToCart } = useStore();
  const [internalAdded, setInternalAdded] = useState(false);

  if (!product) return null;

  const variants = Array.isArray(product.variants) && product.variants.length > 0 ? product.variants : [];

  const [selectedVariant, setSelectedVariant] = useState(() => {
    const available = variants.find((v) => Number(v.quantity) > 0);
    return available || variants[0] || null;
  });

  useEffect(() => {
    if (variants.length > 0) {
      setSelectedVariant((prev) => {
        if (!prev) return variants[0];
        const match = variants.find((v) => v.id === prev.id);
        return match || variants[0];
      });
    }
  }, [product]);

  const activeVariant = selectedVariant || {
    id: product.id,
    variant_name: product.unit || "Standard Pack",
    price: product.price || 0,
    strike_price: product.originalPrice || Math.round(Number(product.price || 0) * 1.15),
    quantity: product.stock !== undefined ? product.stock : (product.total_stock || 10),
    sku: product.sku || `SKU-${product.id}`,
  };

  const isOutOfStock =
    product.inStock === false ||
    product.status === "OUT_OF_STOCK" ||
    (activeVariant.quantity !== undefined && Number(activeVariant.quantity) <= 0);

  const price = Number(activeVariant.price || product.price || 0);
  const strikePrice = Number(
    activeVariant.strike_price ||
      product.originalPrice ||
      (price > 0 ? Math.round(price * 1.15) : 0)
  );
  const savings = Math.max(0, strikePrice - price);
  const discountPercent =
    strikePrice > price ? Math.round(((strikePrice - price) / strikePrice) * 100) : 0;

  const isAdded = externalIsAdded !== undefined ? externalIsAdded : internalAdded;

  // STRICTLY triggered ONLY by clicking "+ Add" button
  const handleAdd = (e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    if (isOutOfStock) return;

    const payload = {
      id: activeVariant.id,
      product_id: product.id,
      name: product.name,
      variant_name: activeVariant.variant_name,
      price: price,
      strike_price: strikePrice,
      originalPrice: strikePrice,
      sku: activeVariant.sku || "",
      image: product.image,
      quantity: 1,
    };

    if (onAddToCart) {
      onAddToCart(payload);
    } else {
      addToCart(payload);
    }

    setInternalAdded(true);
    setTimeout(() => setInternalAdded(false), 1600);
  };

  const tamilName = getTamilName(product);
  const { packaging: activePackaging } = parseVariantLabels(activeVariant.variant_name);

  // Clean English name display
  const displayName = product.name
    .replace(/^Wood-Pressed\s+/i, "")
    .replace(/^Traditional\s+/i, "")
    .replace(/^Virgin\s+Mara\s+Chekku\s+/i, "")
    .replace(/^Heritage\s+/i, "");

  const topBadgeText = product.badge || "Mostly reordered";

  return (
    <div
      className="glass-card group relative flex flex-col justify-between rounded-2xl sm:rounded-[28px] p-3.5 sm:p-5 text-left font-sans select-none"
    >
      {/* ── Top Badge (Pure Organics Green Glassmorphism Pill) ── */}
      <div className="absolute top-3.5 left-3.5 z-10 pointer-events-none">
        <span className="glass-badge inline-block text-white font-bold text-[11px] px-3.5 py-0.5 rounded-full tracking-wide">
          {topBadgeText}
        </span>
      </div>

      {/* ── Product Image Viewport (Frosted Glass Well) ── */}
      <div className="glass-well relative aspect-[4/3] sm:aspect-square w-full flex items-center justify-center overflow-hidden py-2 px-3 mt-4 rounded-2xl">
        {product.image ? (
          <div className="w-full h-full flex items-center justify-center overflow-hidden">
            <div
              className="w-full h-full flex items-center justify-center transition-transform duration-300 ease-out group-hover:scale-105"
              style={{
                transform: `scale(${Number(product.image_scale || product.image_zoom || product.zoom || 1)})`,
                transformOrigin: "center center",
              }}
            >
              <img
                src={resolveImageUrl(product.image)}
                alt={product.name}
                loading="lazy"
                decoding="async"
                className={`max-h-full max-w-full w-auto h-auto object-contain filter drop-shadow-md transition-opacity duration-300 ${
                  isOutOfStock ? "grayscale opacity-40" : ""
                }`}
                onError={(e) => {
                  e.currentTarget.style.display = "none";
                }}
              />
            </div>
          </div>
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center text-emerald-800 bg-gradient-to-br from-emerald-50/70 to-emerald-100/40 rounded-2xl">
            <Droplets className="w-8 h-8 text-[#409715] stroke-[1.5] mb-1 group-hover:scale-110 transition-transform" />
            <span className="text-[10px] font-mono font-bold text-emerald-800 uppercase tracking-wider">
              {product.category || "Organic"}
            </span>
          </div>
        )}

        {isOutOfStock && (
          <div className="absolute inset-0 bg-stone-900/50 backdrop-blur-xs flex items-center justify-center rounded-2xl">
            <span className="px-3 py-1 rounded-full bg-stone-900 text-white font-bold text-xs uppercase tracking-wider shadow-md">
              Out of Stock
            </span>
          </div>
        )}
      </div>

      {/* ── Hairline Divider (Green Tinted) ── */}
      <div className="border-b border-emerald-200/60 my-3 w-full" />

      {/* ── Product Info Block ── */}
      <div className="flex flex-col flex-1 justify-between">
        <div>
          {/* Tamil Script Heading */}
          <span className="text-emerald-800 font-semibold text-xs sm:text-sm font-sans block mb-0.5 truncate">
            {tamilName}
          </span>

          {/* English Product Title in Serif */}
          <h3
            className="font-serif font-bold text-stone-900 text-lg sm:text-xl leading-snug line-clamp-1 mb-2.5 group-hover:text-[#409715] transition-colors"
            title={product.name}
          >
            {displayName || product.name}
          </h3>

          {/* ── Variant Selectors ── */}
          {/* Row 1: Volume/Weight Pills (1 L, 2 L, 5 L, etc.) in Green Theme */}
          {variants.length > 1 && (
            <div className="flex flex-wrap items-center gap-1.5 mb-2">
              {variants.map((v) => {
                const isSelected = activeVariant.id === v.id;
                const { shortLabel } = parseVariantLabels(v.variant_name);
                return (
                  <button
                    key={v.id}
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedVariant(v);
                    }}
                    className={`px-3 py-0.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                      isSelected
                        ? "bg-[#409715] text-white shadow-sm shadow-emerald-800/30 scale-105 border border-[#409715]"
                        : "glass-pill text-emerald-950 hover:border-[#409715] hover:text-[#409715]"
                    }`}
                  >
                    {shortLabel}
                  </button>
                );
              })}
            </div>
          )}

          {/* Row 2: Secondary Packaging / Serves Pill */}
          <div className="mb-3">
            <span className="glass-pill inline-flex items-center px-3 py-0.5 rounded-full text-emerald-950 text-xs font-medium">
              {activePackaging}
            </span>
          </div>
        </div>

        {/* ── Bottom Row: Price, Discount Badge, and + Add Button in Green Theme ── */}
        <div className="flex items-end justify-between pt-1 mt-auto">
          {/* Price & Savings Block */}
          <div className="flex flex-col">
            <div className="flex items-baseline gap-1.5 leading-none">
              <span className="text-xl sm:text-2xl font-black text-[#409715] font-sans">
                ₹{price}
              </span>
              {strikePrice > price && (
                <span className="text-xs text-stone-400 line-through font-medium">
                  ₹{strikePrice}
                </span>
              )}
            </div>
            {discountPercent > 0 && (
              <div className="flex items-center gap-1.5 mt-1.5">
                <span className="bg-[#ECF9E5]/90 backdrop-blur-md text-[#409715] border border-[#409715]/30 font-black text-[10px] px-2 py-0.5 rounded-md uppercase tracking-wider shadow-2xs">
                  {discountPercent}% OFF
                </span>
                {savings > 0 && (
                  <span className="text-[#409715] font-bold text-xs">
                    Save ₹{savings}
                  </span>
                )}
              </div>
            )}
          </div>

          {/* + Add Button: The ONLY trigger that adds item to cart */}
          <button
            type="button"
            onClick={handleAdd}
            disabled={isOutOfStock}
            className="inline-flex items-center justify-center gap-1 bg-[#409715] hover:bg-[#337A10] text-white px-5 py-2 rounded-full font-bold text-sm shadow-md shadow-emerald-700/30 hover:shadow-lg transition-all active:scale-95 cursor-pointer disabled:bg-stone-200 disabled:text-stone-400 disabled:cursor-not-allowed"
          >
            {isAdded ? (
              <>
                <Check className="w-3.5 h-3.5 stroke-[3]" />
                <span>Added</span>
              </>
            ) : (
              <>
                <Plus className="w-4 h-4 stroke-[2.5]" />
                <span>Add</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
