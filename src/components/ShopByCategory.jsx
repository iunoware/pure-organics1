import React, { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, Droplets, Wheat, Candy, Sparkles, Sprout } from "lucide-react";
import { useStore } from "../context/storecontext";
import { resolveImageUrl, isVideoUrl } from "../utils/resolveImage";
import SectionHeading from "./SectionHeading";

const getCategoryIcon = (name = "") => {
  const norm = name.toLowerCase();
  if (norm.includes("oil")) return Droplets;
  if (norm.includes("rice") || norm.includes("millet") || norm.includes("grain")) return Wheat;
  if (norm.includes("sweet") || norm.includes("jaggery") || norm.includes("sugar")) return Candy;
  if (norm.includes("honey")) return Sparkles;
  return Sprout;
};

export default function ShopByCategory() {
  const { categories, cmsData } = useStore();
  const [isVisible, setIsVisible] = useState(false);
  const sectionRef = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsVisible(entry.isIntersecting);
      },
      { threshold: 0.15 },
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => observer.disconnect();
  }, []);

  // Standard 4 active categories
  const baseCategories = Array.isArray(categories) && categories.length > 0
    ? categories
    : [
        { id: 1, name: "Wood-Pressed Oils", batch_count: "Fresh Batch" },
        { id: 2, name: "Heirloom Rice & Millets", batch_count: "Fresh Batch" },
        { id: 7, name: "Natural Sweetners", batch_count: "Fresh Batch" },
        { id: 8, name: "Forest Raw Honey", batch_count: "Fresh Batch" },
      ];

  // Deduplicate and ensure exactly 4 distinct active categories
  const seen = new Set();
  const departmentList = baseCategories
    .filter((cat) => {
      const norm = (cat.name || "").toLowerCase().trim();
      if (!norm || seen.has(norm)) return false;
      seen.add(norm);
      return true;
    })
    .slice(0, 4)
    .map((cat, idx) => {
      const custom = cmsData?.departmentSection?.departments?.[idx];
      return {
        ...cat,
        name: custom?.name || cat.name,
        image: custom?.image || cat.image || "",
        target_link: cat.target_link || `/shop?category=${encodeURIComponent(cat.name)}`,
      };
    });

  const headingText = cmsData?.departmentSection?.heading || "Shop by Category.";
  const subtextText =
    cmsData?.departmentSection?.subtext ||
    "Cold-pressed single origin oils, unpolished native millets, and unrefined natural sweeteners.";

  return (
    <section
      ref={sectionRef}
      className="relative w-full bg-[var(--color-canvas)] text-[var(--color-primary-dark)] pt-8 pb-16 select-none font-sans overflow-hidden"
    >
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header with Micro-Interactions */}
        <div
          className={`mb-10 sm:mb-12 transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"
          }`}
        >
          <SectionHeading
            eyebrow="Direct Farm Harvest"
            title={headingText}
            highlight="Category."
            subtext={subtextText}
          />
        </div>

        {/* View All Link */}
        <div className="flex justify-end pb-4 max-w-5xl mx-auto">
          <Link
            to="/shop"
            className="group inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-stone-800 hover:text-[#409715] transition-colors"
          >
            <span>Explore All Harvests</span>
            <ArrowUpRight
              size={15}
              className="text-[#409715] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform"
            />
          </Link>
        </div>

        {/* Circular Department Cards Grid - 4 Columns Balanced */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-4 gap-6 sm:gap-8 lg:gap-10 pt-2 max-w-5xl mx-auto justify-items-center">
          {departmentList.map((cat, idx) => {
            const IconComp = getCategoryIcon(cat.name);
            const resolvedImg = cat.image ? resolveImageUrl(cat.image) : "";
            return (
              <div
                key={cat.id || cat.category_key || idx}
                className="w-full flex justify-center"
              >
                <Link
                  to={cat.target_link || `/shop?category=${encodeURIComponent(cat.name)}`}
                  className={`group flex flex-col items-center text-center cursor-pointer transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] w-full max-w-[180px] ${
                    isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
                  }`}
                >
                  <div className="relative w-28 h-28 sm:w-32 sm:h-32 md:w-36 md:h-36 rounded-full p-1.5 bg-white border-2 border-stone-200/90 group-hover:border-[#409715] shadow-sm group-hover:shadow-md transition-all duration-300 group-hover:-translate-y-1.5 shrink-0">
                    <div className="w-full h-full rounded-full overflow-hidden relative bg-stone-100 flex items-center justify-center">
                      {resolvedImg ? (
                        <>
                          {isVideoUrl(resolvedImg) ? (
                            <video
                              src={resolvedImg}
                              autoPlay
                              loop
                              muted
                              playsInline
                              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500 ease-out"
                            />
                          ) : (
                            <img
                              src={resolvedImg}
                              alt={cat.name}
                              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500 ease-out"
                              loading="lazy"
                              onError={(e) => {
                                e.currentTarget.style.display = "none";
                              }}
                            />
                          )}
                          <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent group-hover:opacity-20 transition-opacity" />
                        </>
                      ) : (
                        <div className="w-full h-full rounded-full bg-gradient-to-br from-emerald-50 to-stone-100 flex items-center justify-center text-emerald-800 group-hover:scale-110 transition-transform duration-500">
                          <IconComp size={36} className="stroke-[1.5]" />
                        </div>
                      )}
                    </div>

                    <span className="absolute -bottom-2.5 left-1/2 -translate-x-1/2 bg-[#1D4708] text-[#D8F2CA] text-[8px] sm:text-[9px] font-mono font-bold px-2.5 py-0.5 rounded-full border border-[#409715]/40 shadow-xs whitespace-nowrap group-hover:bg-[#409715] group-hover:text-white transition-colors">
                      {cat.batch_count || "Fresh Batch"}
                    </span>
                  </div>

                  <div className="mt-4 space-y-0.5">
                    <h3
                      style={{ fontFamily: "'Newsreader', Georgia, serif" }}
                      className="text-base sm:text-lg font-medium text-stone-900 group-hover:text-[#409715] transition-colors tracking-tight leading-snug"
                    >
                      {cat.name}
                    </h3>
                    <p className="text-[10px] text-stone-500 font-mono uppercase tracking-wider">
                      {cat.item_count || "Single Origin"}
                    </p>
                  </div>
                </Link>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
