import React, { useMemo } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { useStore } from "../context/storecontext";
import ProductCard from "./ProductCard";
import SectionHeading from "./SectionHeading";

export default function FeaturedHarvests({ featuredProducts = [], products: propProducts = [] }) {
  const { products: storeProducts, cmsData } = useStore?.() || {};

  const allAvailable = storeProducts?.length > 0 ? storeProducts : (propProducts?.length > 0 ? propProducts : featuredProducts);

  // Read CMS configuration for Featured Harvests
  const heading = cmsData?.featuredHarvests?.heading || "Featured Farm Harvests.";
  const subtext =
    cmsData?.featuredHarvests?.subtext ||
    "Handpicked batch extractions and native heirloom grains straight from the mill.";
  const eyebrow = cmsData?.featuredHarvests?.customBadge || cmsData?.featuredHarvests?.eyebrow || "Fresh Mill Selection";

  // Compute products to display (custom manual slots if chosen in CMS, otherwise top 3)
  const displayProducts = useMemo(() => {
    const customIds = cmsData?.featuredHarvests?.productIds;
    if (Array.isArray(customIds) && customIds.length > 0) {
      const selected = customIds
        .map((id) => allAvailable.find((p) => String(p.id) === String(id)))
        .filter(Boolean);
      if (selected.length > 0) return selected.slice(0, 3);
    }
    return (featuredProducts?.length > 0 ? featuredProducts : allAvailable).slice(0, 3);
  }, [allAvailable, featuredProducts, cmsData?.featuredHarvests?.productIds]);

  if (!displayProducts || displayProducts.length === 0) return null;

  return (
    <section className="space-y-8 select-none font-sans max-w-5xl mx-auto px-4 sm:px-6">
      {/* Section Header with Micro-Interactions */}
      <SectionHeading
        eyebrow={eyebrow || "FRESH MILL SELECTION"}
        title={heading}
        highlight="Harvests."
        subtext={subtext}
      >
        <div className="mt-3 flex justify-center">
          <Link
            to="/shop"
            className="group inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-stone-900 hover:text-[#008000] transition-colors"
          >
            <span>Explore All Harvests</span>
            <ArrowRight className="w-4 h-4 text-[#008000] group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>
      </SectionHeading>

      {/* Product Grid - Compact, centered, refined shop card sizing */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6 justify-items-center max-w-4xl mx-auto">
        {displayProducts.map((product) => (
          <div key={product.id} className="w-full max-w-[280px] sm:max-w-[300px]">
            <ProductCard product={product} />
          </div>
        ))}
      </div>
    </section>
  );
}
