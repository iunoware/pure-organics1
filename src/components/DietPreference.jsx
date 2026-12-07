import React, { useState } from "react";
import { Link } from "react-router-dom";
import { ShoppingBag, ArrowRight, CheckCircle2 } from "lucide-react";
import { motion } from "framer-motion";
import { useStore } from "../context/storecontext";
import { resolveImageUrl } from "../utils/resolveImage";
import SectionHeading from "./SectionHeading";
import { getTamilName } from "./ProductCard";

const DIET_PILLARS = [
  {
    step: "01",
    tagline: "TRADITIONAL COLD EXTRACTION",
    title: "FORMULATED FOR DAILY SOUTH INDIAN COOKING",
    summary:
      "Wood-pressed in slow Vaagai pestles under 38°C with zero chemical heat. Retains authentic dense aroma for everyday sambar, rasam, and dosa crisping.",
    schedule: "Daily seasoning, hot tiffin frying",
    align: "left",
    filterFn: (p) =>
      p.category?.toLowerCase().includes("oil") ||
      p.name?.toLowerCase().includes("oil"),
  },
  {
    step: "02",
    tagline: "UNPOLISHED ANCESTRAL HARVESTS",
    title: "LOW GLYCEMIC CARE & SLOW-RELEASE STAPLES",
    summary:
      "Unpolished whole grains releasing sustained energy without blood sugar spikes. Pure dietary fiber harvests naturally rich in iron and zinc.",
    schedule: "Replacement for polished rice at lunch",
    align: "right",
    filterFn: (p) =>
      p.category?.toLowerCase().includes("grain") ||
      p.category?.toLowerCase().includes("millet") ||
      p.name?.toLowerCase().includes("rice") ||
      p.name?.toLowerCase().includes("millet"),
  },
  {
    step: "03",
    tagline: "RAW VASCULAR NUTRITION",
    title: "COLD-DECANTED CARDIO & ESSENTIAL LIPIDS",
    summary:
      "Raw cold extractions loaded with active phytosterols and unheated fatty acids to naturally nourish cellular and cardiac vitality.",
    schedule: "1 spoon raw or gentle low-heat sauteing",
    align: "left",
    filterFn: (p) =>
      p.category?.toLowerCase().includes("groceries") ||
      p.name?.toLowerCase().includes("honey") ||
      p.name?.toLowerCase().includes("coconut"),
  },
];

export default function DietPreferences() {
  const { products, addToCart, cmsData } = useStore();
  const [addedItem, setAddedItem] = useState(null);

  const handleQuickAdd = (p) => {
    const activeVariant = (p.variants && p.variants.length > 0) ? p.variants[0] : null;
    const fallbackPrice = p.category?.toLowerCase().includes("oil") ? 290 : (p.category?.toLowerCase().includes("honey") ? 340 : 140);
    const rawPrice = Number(p.starting_price || p.price || activeVariant?.price);
    const price = (rawPrice && !isNaN(rawPrice) && rawPrice > 0) ? rawPrice : fallbackPrice;
    const strikePrice = Number(activeVariant?.strike_price || p.strike_price) || Math.round(price * 1.15);
    const volume = activeVariant?.variant_name || p.unit || p.volume || (p.category?.toLowerCase().includes("oil") ? "1 Litre" : "500g");

    const payload = {
      id: activeVariant?.id || p.id,
      product_id: p.id,
      name: p.name,
      variant_name: activeVariant?.variant_name || volume,
      price: price,
      strike_price: strikePrice,
      originalPrice: strikePrice,
      sku: activeVariant?.sku || "",
      image: p.image,
      quantity: 1,
    };

    addToCart(payload);
    setAddedItem(p.id);
    setTimeout(() => setAddedItem(null), 1400);
  };

  const headingText = cmsData?.dietConcern?.heading || "Shop by Diet & Lifestyle Concern";
  const subtextText =
    cmsData?.dietConcern?.subtext ||
    "Every harvest is crushed fresh in traditional Vaagai wooden pestles, delivering honest native staples directly to your kitchen.";

  const pillars = DIET_PILLARS.map((p, idx) => {
    const custom = cmsData?.dietConcern?.cards?.[idx];
    return {
      ...p,
      title: custom?.title ? custom.title.toUpperCase() : p.title,
      summary: custom?.desc || p.summary,
    };
  });

  const rawImg1 = cmsData?.dietConcern?.cards?.[0]?.image;
  const rawImg2 = cmsData?.dietConcern?.cards?.[1]?.image;
  const rawImg3 = cmsData?.dietConcern?.cards?.[2]?.image;

  const img1 = rawImg1 ? resolveImageUrl(rawImg1) : "";
  const img2 = rawImg2 ? resolveImageUrl(rawImg2) : "";
  const img3 = rawImg3 ? resolveImageUrl(rawImg3) : "";

  return (
    <section className="relative w-full m-0 p-0 bg-[var(--color-canvas)] text-stone-900 pt-28 sm:pt-32 pb-16 sm:pb-24 overflow-x-clip select-none font-editorial">
      {/* =========================================================================
          SCREEN-EDGE BOTANICALS (PINNED DIRECTLY TO BROWSER FRAME BORDERS WITH 3D AMBIENT FLOAT)
         ========================================================================= */}

      {/* 01: Flush Right Browser Edge */}
      {img1 && (
        <motion.div
          animate={{ y: [0, -12, 0], rotate: [0, 1.2, 0] }}
          transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
          className="absolute right-0 top-[20%] translate-x-[20%] pointer-events-none z-10 select-none will-change-transform"
        >
          <img
            src={img1}
            alt="South Indian Harvest"
            className="w-28 xs:w-36 sm:w-48 md:w-60 lg:w-72 xl:w-80 h-auto object-contain opacity-95 drop-shadow-[0_15px_30px_rgba(0,0,0,0.2)]"
            loading="lazy"
            onError={(e) => {
              e.currentTarget.style.display = "none";
            }}
          />
        </motion.div>
      )}

      {/* 02: Flush Left Browser Edge */}
      {img2 && (
        <motion.div
          animate={{ y: [0, 14, 0], rotate: [0, -1.2, 0] }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
          className="absolute left-0 top-[50%] -translate-x-[20%] pointer-events-none z-10 select-none will-change-transform"
        >
          <img
            src={img2}
            alt="Ancestral Grains"
            className="w-32 xs:w-40 sm:w-52 md:w-64 lg:w-76 xl:w-88 h-auto object-contain opacity-100 drop-shadow-[0_15px_30px_rgba(0,0,0,0.2)]"
            loading="lazy"
            onError={(e) => {
              e.currentTarget.style.display = "none";
            }}
          />
        </motion.div>
      )}

      {/* 03: Flush Right Browser Edge */}
      {img3 && (
        <motion.div
          animate={{ y: [0, -10, 0], rotate: [0, 1, 0] }}
          transition={{ duration: 6.5, repeat: Infinity, ease: "easeInOut" }}
          className="absolute right-0 top-[80%] translate-x-[20%] pointer-events-none z-10 select-none will-change-transform"
        >
          <img
            src={img3}
            alt="Fresh Botanical Foliage"
            className="w-32 xs:w-40 sm:w-52 md:w-64 lg:w-76 xl:w-88 h-auto object-contain opacity-100 drop-shadow-[0_15px_30px_rgba(0,0,0,0.2)]"
            loading="lazy"
            onError={(e) => {
              e.currentTarget.style.display = "none";
            }}
          />
        </motion.div>
      )}

      {/* =========================================================================
          MAIN EDITORIAL CANVAS
         ========================================================================= */}
      <div className="relative w-full max-w-5xl mx-auto px-6 sm:px-12 md:px-16 z-20">
        {/* SECTION HEADER WITH MICRO-INTERACTIONS */}
        <SectionHeading
          eyebrow="Healthy Inside, Happy Outside"
          title={headingText.includes("Concern") || headingText.includes("Diet") ? "Shop by Diet & Lifestyle Concern" : headingText}
          highlight="Lifestyle Concern"
          subtext={subtextText}
          className="mb-12 sm:mb-16"
        />

        {/* 3 BALANCED STAGGERED PILLARS (01 LEFT, 02 RIGHT, 03 LEFT) */}
        <div className="space-y-12 sm:space-y-16 md:space-y-20">
          {pillars.map((pillar) => {
            const isRight = pillar.align === "right";
            const categoryProducts = (products || [])
              .filter(pillar.filterFn)
              .slice(0, 2);

            return (
              <div
                key={pillar.step}
                className={`w-full flex ${
                  isRight
                    ? "sm:justify-end sm:text-right text-left"
                    : "sm:justify-start text-left"
                }`}
              >
                {/* Content Block */}
                <div className="w-full sm:max-w-md lg:max-w-lg space-y-2.5">
                  {/* Big Number */}
                  <div className="font-editorial text-6xl sm:text-7xl lg:text-8xl font-light text-[#409715] leading-none select-none">
                    {pillar.step}
                  </div>

                  {/* Headline */}
                  <div className="font-editorial text-xs sm:text-sm md:text-base font-bold tracking-wide text-stone-900 uppercase">
                    {pillar.title}
                  </div>

                  {/* Summary */}
                  <p className="font-editorial text-xs sm:text-sm text-stone-600 leading-relaxed font-normal">
                    {pillar.summary}
                  </p>

                  {/* Product Cards Grid: Staggered Right to Center Flow */}
                  <div
                    className={`grid grid-cols-2 gap-2.5 sm:gap-3.5 pt-3.5 ${
                      isRight ? "justify-end ml-auto" : "justify-start mr-auto"
                    } max-w-md`}
                  >
                    {categoryProducts.map((p) => {
                      const isAdded = addedItem === p.id;
                      const activeVariant = (p.variants && p.variants.length > 0) ? p.variants[0] : null;
                      const fallbackPrice = p.category?.toLowerCase().includes("oil") ? 290 : (p.category?.toLowerCase().includes("honey") ? 340 : 140);
                      const rawPrice = Number(p.starting_price || p.price || activeVariant?.price);
                      const price = (rawPrice && !isNaN(rawPrice) && rawPrice > 0) ? rawPrice : fallbackPrice;
                      const strikePrice = Number(activeVariant?.strike_price || p.strike_price) || (price > 0 ? Math.round(price * 1.15) : 0);
                      const rawVolume = activeVariant?.variant_name || p.unit || p.volume;
                      const volume = (rawVolume && String(rawVolume).trim() && rawVolume !== "Standard Pack") ? rawVolume : (p.category?.toLowerCase().includes("oil") ? "1 Litre" : "500g");
                      const tamilName = getTamilName(p);
                      const discountPercent = strikePrice > price ? Math.round(((strikePrice - price) / strikePrice) * 100) : 0;
                      const savings = Math.max(0, strikePrice - price);

                      return (
                        <div
                          key={p.id}
                          className="group relative bg-white p-2.5 sm:p-3 rounded-2xl border border-stone-200/90 hover:border-[#409715] transition-all duration-300 hover:shadow-md flex flex-col justify-between text-left max-w-[210px] w-full"
                        >
                          {/* Compact Rectangular Image Well */}
                          <div className="h-20 sm:h-22 w-full rounded-xl bg-stone-50 overflow-hidden mb-2 relative flex items-center justify-center p-1.5">
                            <div
                              className="w-full h-full flex items-center justify-center transition-transform duration-300 ease-out group-hover:scale-105"
                              style={{
                                transform: `scale(${Number(p.image_scale || p.image_zoom || 1)})`,
                                transformOrigin: "center center",
                              }}
                            >
                              <img
                                src={resolveImageUrl(p.image)}
                                alt={p.name}
                                className="max-h-full max-w-full w-auto h-auto object-contain"
                                loading="lazy"
                                onError={(e) => {
                                  e.currentTarget.style.opacity = '0.3';
                                }}
                              />
                            </div>
                            {p.badge ? (
                              <span className="absolute top-1 left-1 bg-[#409715] text-white text-[8px] font-mono px-1.5 py-0.5 rounded-full shadow-xs">
                                {p.badge}
                              </span>
                            ) : discountPercent > 0 ? (
                              <span className="absolute top-1 left-1 bg-emerald-700 text-white text-[8px] font-bold px-1.5 py-0.5 rounded-full shadow-xs">
                                {discountPercent}% OFF
                              </span>
                            ) : null}
                          </div>

                          {/* Product Details: Tamil Subtitle, Clean English Name, Pack Pill */}
                          <div className="space-y-0.5">
                            <p className="text-[10px] font-medium text-[#409715] truncate leading-tight">
                              {tamilName}
                            </p>
                            <h4 className="text-xs sm:text-[13px] font-bold text-stone-900 truncate leading-snug" title={p.name}>
                              {p.name}
                            </h4>
                            <div className="pt-0.5">
                              <span className="inline-block px-2 py-0.5 rounded-md border border-stone-200/90 text-[9px] sm:text-[10px] text-stone-600 bg-stone-50/90 font-medium truncate max-w-full">
                                {volume}
                              </span>
                            </div>
                          </div>

                          {/* Price & Action: Real Price with Currency, Strike-through, and Green + Add */}
                          <div className="flex items-center justify-between mt-2 pt-2 border-t border-stone-100">
                            <div className="flex flex-col">
                              <div className="flex items-baseline gap-1">
                                <span className="text-xs sm:text-sm font-extrabold text-[#409715]">
                                  ₹{price}
                                </span>
                                {strikePrice > price && (
                                  <span className="text-[10px] text-stone-400 line-through">
                                    ₹{strikePrice}
                                  </span>
                                )}
                              </div>
                              {savings > 0 && (
                                <span className="text-[8px] font-semibold text-emerald-800">
                                  Save ₹{savings}
                                </span>
                              )}
                            </div>

                            <button
                              type="button"
                              onClick={() => handleQuickAdd(p)}
                              className={`px-2.5 sm:px-3 py-1 rounded-full text-[10px] sm:text-[11px] font-bold transition-all flex items-center gap-1 shadow-xs cursor-pointer active:scale-95 ${
                                isAdded
                                  ? "bg-emerald-700 text-white"
                                  : "bg-[#409715] hover:bg-[#337A10] text-white"
                              }`}
                              aria-label="Add to cart"
                            >
                              {isAdded ? (
                                <>
                                  <CheckCircle2 size={11} />
                                  <span>Added</span>
                                </>
                              ) : (
                                <span>+ Add</span>
                              )}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* BOTTOM CALLOUT */}
        <div className="text-center mt-16 sm:mt-24 pt-8 border-t border-stone-300/80">
          <Link
            to="/shop"
            className="inline-flex items-center gap-2 text-xs sm:text-sm font-mono font-bold uppercase tracking-wider text-stone-900 hover:text-[#409715] transition-colors group cursor-pointer"
          >
            <span>Explore Complete Native Pantry</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform text-[#409715]" />
          </Link>
        </div>
      </div>
    </section>
  );
}
