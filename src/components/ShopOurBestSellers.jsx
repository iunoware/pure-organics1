import { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Sparkles } from "lucide-react";
import { useStore } from "../context/storecontext";
import ProductCard from "./ProductCard";
import SectionHeading from "./SectionHeading";
import { DEFAULT_VALUE_ADDED_COMBOS } from "../pages/client/Shop";

// Wireframe Placeholder Slot (guaranteed to render so layout never disappears)
function BestSellerSlotFrame() {
  return (
    <div className="rounded-3xl bg-white border border-dashed border-stone-300 p-5 flex flex-col justify-between text-left animate-pulse">
      <div>
        <div className="h-4 w-20 bg-stone-200 rounded-full mb-3" />
        <div className="aspect-square w-full rounded-2xl bg-stone-100 mb-3 flex items-center justify-center text-stone-400">
          <Sparkles className="w-8 h-8 opacity-40 text-[#409715]" />
        </div>
        <div className="h-3 w-16 bg-stone-200 rounded mb-1.5" />
        <div className="h-4 w-3/4 bg-stone-200 rounded mb-1" />
        <div className="h-3 w-1/2 bg-stone-100 rounded" />
      </div>
      <div className="mt-4 pt-3 flex items-center justify-between border-t border-stone-100">
        <div className="h-5 w-12 bg-stone-200 rounded" />
        <div className="h-7 w-16 bg-stone-200 rounded-full" />
      </div>
    </div>
  );
}

export default function ShopOurBestSellers() {
  const { products, addToCart, cmsData } = useStore();
  const [activeCategoryTab, setActiveCategoryTab] = useState("all");

  const heading = cmsData?.bestSellersSection?.heading || "Shop Our Best Sellers.";
  const subtext =
    cmsData?.bestSellersSection?.subtext ||
    "Our most reordered cold-pressed oils, native staples, and unrefined sweeteners.";
  const eyebrow = cmsData?.bestSellersSection?.eyebrow || "Most Loved Batches";

  // Synchronize Value-Added Combos from CMS Data or Defaults
  const valueAddedProducts = useMemo(() => {
    const customCombos = cmsData?.combosSection || {};
    const monthly = customCombos.monthlyCombos || [];
    const weekly = customCombos.weeklyCombos || [];
    const value = customCombos.valueCombos || [];

    const cmsMap = {};
    [...monthly, ...weekly, ...value].forEach((c) => {
      if (c && c.id) cmsMap[c.id] = c;
    });

    const baseList = Array.isArray(DEFAULT_VALUE_ADDED_COMBOS)
      ? DEFAULT_VALUE_ADDED_COMBOS
      : [];

    return baseList.map((def) => {
      const custom = cmsMap[def.id] || {};
      const price = Number(custom.price || def.price);
      const originalPrice = Number(custom.originalPrice || def.originalPrice);
      const image = custom.image || def.image || "";
      const name = custom.name || def.name;
      const items = custom.items || def.items;
      const badge = custom.badge || def.badge || "Mostly reordered";
      const serves = custom.serves || def.serves || "Combo Pack";

      return {
        id: def.id,
        product_id: def.id,
        name,
        tamil: def.tamil,
        category: "Value Added",
        price,
        originalPrice,
        image,
        image_scale: Number(custom.image_scale || def.image_scale || 1),
        badge,
        description: items,
        unit: serves,
        stock: 50,
        total_stock: 50,
        inStock: true,
        sales_count: 99,
        rating: 5,
        variants: [
          {
            id: `${def.id}-standard`,
            variant_name: serves,
            price,
            strike_price: originalPrice,
            quantity: 50,
            sku: `COMBO-${def.id.toUpperCase()}`,
          },
        ],
      };
    });
  }, [cmsData?.combosSection]);

  // Filter and sort products by selected category tab & auto-sales toggle
  const bestSellerList = useMemo(() => {
    let combined = Array.isArray(products) ? [...products] : [];
    valueAddedProducts.forEach((combo) => {
      if (!combined.some((p) => String(p.id) === String(combo.id))) {
        combined.push(combo);
      }
    });

    if (combined.length === 0) return [];

    let list = [...combined];
    if (activeCategoryTab !== "all") {
      list = list.filter((p) => {
        const cat = (p.category || "").toLowerCase();
        const tab = activeCategoryTab.toLowerCase();
        if (tab === "value") {
          return cat.includes("value") || cat.includes("combo");
        }
        return cat.includes(tab) || tab.includes(cat);
      });
    }

    const isAutoSales = cmsData?.bestSellersSection?.mode !== "manual";
    if (isAutoSales) {
      list.sort((a, b) => {
        const salesA = Number(a.sales_count || a.total_sold || a.order_count || a.rating || 0);
        const salesB = Number(b.sales_count || b.total_sold || b.order_count || b.rating || 0);
        return salesB - salesA;
      });
      return list.slice(0, 4);
    } else {
      const manualIds = cmsData?.bestSellersSection?.productIds || [];
      if (manualIds.length > 0) {
        const selected = manualIds
          .map((id) => combined.find((p) => String(p.id) === String(id)))
          .filter(Boolean);
        if (selected.length > 0) {
          if (activeCategoryTab === "all") return selected.slice(0, 4);
          const filteredManual = selected.filter((p) => {
            const cat = (p.category || "").toLowerCase();
            const tab = activeCategoryTab.toLowerCase();
            if (tab === "value") {
              return cat.includes("value") || cat.includes("combo");
            }
            return cat.includes(tab) || tab.includes(cat);
          });
          if (filteredManual.length > 0) return filteredManual.slice(0, 4);
        }
      }
      return list.slice(0, 4);
    }
  }, [
    products,
    valueAddedProducts,
    activeCategoryTab,
    cmsData?.bestSellersSection?.mode,
    cmsData?.bestSellersSection?.productIds,
  ]);

  return (
    <>
      <section className="relative w-full m-0 p-0 bg-[var(--color-canvas)] py-12 sm:py-16 md:py-20 select-none font-sans overflow-hidden">
        <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Section Header with Micro-Interactions */}
          <SectionHeading
            eyebrow={eyebrow || "FRESH FROM CHEKKU"}
            title={heading}
            highlight="Best Sellers."
            subtext={subtext}
            className="mb-10 sm:mb-12"
          />

          {/* Category Pill Filter Strip */}
          <div className="flex items-center justify-center gap-2 overflow-x-auto pb-4 mb-8 scrollbar-none">
            {[
              { id: "all", label: "All Bestsellers" },
              { id: "oil", label: "Wood-Pressed Oils" },
              { id: "rice", label: "Heirloom Rice & Millets" },
              { id: "sweetner", label: "Natural Sweetners" },
              { id: "honey", label: "Forest Raw Honey" },
              { id: "value", label: "Value Added" },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveCategoryTab(tab.id)}
                className={`text-xs font-bold px-4 py-1.5 rounded-full transition-all cursor-pointer whitespace-nowrap ${
                  activeCategoryTab === tab.id
                    ? "bg-[#1D4708] text-white shadow-xs"
                    : "bg-white text-stone-600 border border-stone-200 hover:border-[#409715] hover:text-[#1D4708]"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Product Cards: Horizontal swipe slider on mobile (<md), unchanged grid on tablet/laptop */}
          <div className="flex flex-nowrap overflow-x-auto snap-x snap-mandatory gap-4 -mx-4 px-4 sm:-mx-6 sm:px-6 pt-2 pb-4 scrollbar-none md:grid md:grid-cols-2 lg:grid-cols-4 md:gap-6 md:mx-0 md:px-0 md:pt-0 md:pb-0 md:overflow-visible">
            {bestSellerList.length > 0
              ? bestSellerList.map((product) => (
                  <div
                    key={product.id}
                    className="w-[78vw] max-w-[290px] sm:w-[46vw] sm:max-w-[310px] shrink-0 snap-start md:w-auto md:max-w-none md:shrink flex [&>*]:w-full [&>*]:h-full"
                  >
                    <ProductCard
                      product={product}
                      onAddToCart={addToCart}
                    />
                  </div>
                ))
              : [1, 2, 3, 4].map((slot) => (
                  <div
                    key={slot}
                    className="w-[78vw] max-w-[290px] sm:w-[46vw] sm:max-w-[310px] shrink-0 snap-start md:w-auto md:max-w-none md:shrink flex [&>*]:w-full [&>*]:h-full"
                  >
                    <BestSellerSlotFrame slotNumber={slot} />
                  </div>
                ))}
          </div>

          {/* Explore More link */}
          <div className="mt-10 flex justify-center">
            <Link
              to="/shop"
              className="group inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-stone-900 hover:text-[#409715] transition-colors"
            >
              <span>Explore Entire Harvest Catalog</span>
              <ArrowRight className="w-4 h-4 text-[#409715] group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
