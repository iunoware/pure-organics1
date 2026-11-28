import React, { useState, useEffect, useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import {
  Search,
  ArrowUpDown,
  X,
  SlidersHorizontal,
  ArrowLeft,
  Sparkles,
} from "lucide-react";
import { useStore } from "../../context/storecontext";
import ProductCard from "../../components/ProductCard";

// All 8 Curated Value-Added Harvest Combos
export const DEFAULT_VALUE_ADDED_COMBOS = [
  {
    id: "monthly-mega-pantry",
    name: "Full Home Monthly Ration Kit",
    tamil: "முழு மாத குடும்ப பலசரக்கு தொகுப்பு",
    category: "Value Added",
    price: 3499,
    originalPrice: 3950,
    badge: "Mostly reordered",
    serves: "Family of 4 to 5 (30 Days)",
    items: "Groundnut Oil (3L) + Sesame Oil (2L) + Coconut Oil (1L) + Bilona Cow Ghee (500ml) + Karuppu Kavuni Rice (2kg) + Nattu Sakkarai (2kg)",
  },
  {
    id: "monthly-oil-trio",
    name: "Monthly Essential Oil Quota",
    tamil: "மாதாந்திர மரச்செக்கு மூன்று எண்ணெய் தொகுப்பு",
    category: "Value Added",
    price: 2199,
    originalPrice: 2450,
    badge: "Monthly Best Seller",
    serves: "Standard 30-Day Kitchen Use",
    items: "Wood-Pressed Groundnut Oil (2L) + Sesame Gingelly Oil (1L) + Wood Chekku Coconut Oil (1L)",
  },
  {
    id: "monthly-health-sweetener",
    name: "White Sugar Replacement Box",
    tamil: "இயற்கை இனிப்பு & தேன் பெட்டகம்",
    category: "Value Added",
    price: 1150,
    originalPrice: 1320,
    badge: "100% Chemical-Free",
    serves: "1 Month Tea, Coffee & Baking Supply",
    items: "Artisanal Palm Jaggery / Karupatti (1kg) + Nattu Sakkarai (2kg) + Pure Forest Raw Honey (500g)",
  },
  {
    id: "weekly-oil-pair",
    name: "Weekly Chekku Cooking Duo",
    tamil: "வாராந்திர சமையல் எண்ணெய் இரட்டை தொகுப்பு",
    category: "Value Added",
    price: 580,
    originalPrice: 650,
    badge: "Weekly Deal",
    serves: "Fresh From Farm Pressing",
    items: "Groundnut Oil (1L Glass Bottle) + Sesame Oil (500ml Glass Bottle)",
  },
  {
    id: "weekly-snack-breakfast",
    name: "Heritage Breakfast Grain Pair",
    tamil: "பாரம்பரிய காலை உணவு தானிய ஜோடி",
    category: "Value Added",
    price: 380,
    originalPrice: 430,
    badge: "Fresh Batch",
    serves: "Stone-Ground Nutritious Mix",
    items: "Karuppu Kavuni Black Rice (1kg) + Multi-Millet Idli Podi (250g)",
  },
  {
    id: "combo-traditional-trio",
    name: "Pure Chekku Heritage Trio",
    tamil: "பாரம்பரிய மூன்று எண்ணெய் தொகுப்பு",
    category: "Value Added",
    price: 940,
    originalPrice: 1040,
    badge: "Kitchen Staple",
    serves: "Wood Pressed Essentials (1L x 3)",
    items: "Groundnut Oil (1L) + Sesame Oil (1L) + Coconut Oil (1L)",
  },
  {
    id: "combo-village-sweetener",
    name: "Village Sweetener & Honey Set",
    tamil: "கிராமத்து தேன் மற்றும் கருப்பட்டி தொகுப்பு",
    category: "Value Added",
    price: 620,
    originalPrice: 700,
    badge: "Raw Harvest",
    serves: "Artisanal Sweet Collection",
    items: "Pure Wild Forest Honey (500g) + Palm Jaggery (1kg)",
  },
  {
    id: "combo-festive-laddu-ghee",
    name: "Festive Sweet-Making Combo",
    tamil: "திருவிழா இனிப்பு தயாரிப்பு தொகுப்பு",
    category: "Value Added",
    price: 880,
    originalPrice: 990,
    badge: "Festive Fav",
    serves: "Bilona Ghee & Natural Sweetener Set",
    items: "Pure Bilona Cow Ghee (500ml) + Artisanal Palm Jaggery (1kg) + Cardamom Podi",
  },
];

export function mapToCanonicalCategory(raw = "") {
  if (!raw || raw.toLowerCase() === "all") return "All";
  const c = raw.toLowerCase().trim();
  if (c.includes("oil") || c.includes("ghee")) return "Wood-Pressed Oils";
  if (c.includes("rice") || c.includes("millet") || c.includes("grain") || c.includes("heirloom")) return "Heirloom Rice & Millets";
  if (c.includes("sweet") || c.includes("jaggery") || c.includes("karupatti") || c.includes("sugar") || c.includes("sakkarai") || c.includes("candy")) return "Natural Sweetners";
  if (c.includes("honey")) return "Forest Raw Honey";
  if (c.includes("value") || c.includes("combo") || c.includes("pack")) return "Value Added";
  if (c.includes("spice") || c.includes("masala")) return "Spices & Masalas";
  if (c.includes("snack") || c.includes("noruwai") || c.includes("murukku") || c.includes("pakoda")) return "Traditional Snacks";
  if (c.includes("seed") || c.includes("nut")) return "Seeds & Nuts";
  return raw;
}

export default function Shop() {
  const { products, categories = [], addToCart, cmsData } = useStore();
  const [searchParams, setSearchParams] = useSearchParams();

  const heroImage = cmsData?.shopPage?.heroBannerImage;
  const heroHeading = cmsData?.shopPage?.heroHeading || "Shop What You Need";
  const heroSubtext =
    cmsData?.shopPage?.heroSubtext ||
    "Traditional wood-pressed oils, unpolished rice, raw forest honey, native millets, and value-added culinary combos at direct-mill prices.";

  // Dynamic Category Tabs with "Value Added" Included
  const categoryTabs = useMemo(() => {
    const defaultTabs = [
      { id: "all", name: "All Harvests", query: "All" },
      { id: "oils", name: "Wood-Pressed Oils", query: "Wood-Pressed Oils" },
      { id: "grains", name: "Heirloom Rice & Millets", query: "Heirloom Rice & Millets" },
      { id: "sweeteners", name: "Natural Sweetners", query: "Natural Sweetners" },
      { id: "honey", name: "Forest Raw Honey", query: "Forest Raw Honey" },
      { id: "value_added", name: "Value Added", query: "Value Added" },
      { id: "spices", name: "Spices & Masalas", query: "Spices & Masalas" },
      { id: "snacks", name: "Traditional Snacks", query: "Traditional Snacks" },
      { id: "seeds", name: "Seeds & Nuts", query: "Seeds & Nuts" },
    ];

    if (Array.isArray(categories) && categories.length > 0) {
      const existingNames = new Set(defaultTabs.map((t) => t.name.toLowerCase()));
      categories.forEach((cat) => {
        if (cat.name && !existingNames.has(cat.name.toLowerCase())) {
          defaultTabs.push({
            id: String(cat.id),
            name: cat.name,
            query: cat.name,
          });
          existingNames.add(cat.name.toLowerCase());
        }
      });
    }
    return defaultTabs;
  }, [categories]);

  // Synchronize 8 Value-Added Combos from CMS Data or Defaults
  const valueAddedProducts = useMemo(() => {
    const customCombos = cmsData?.combosSection || {};
    const monthly = customCombos.monthlyCombos || [];
    const weekly = customCombos.weeklyCombos || [];
    const value = customCombos.valueCombos || [];

    const cmsMap = {};
    [...monthly, ...weekly, ...value].forEach((c) => {
      if (c.id) cmsMap[c.id] = c;
    });

    return DEFAULT_VALUE_ADDED_COMBOS.map((def, idx) => {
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

  // Combined Catalog: Regular Products + All 8 Value Added Combos
  const allAvailableProducts = useMemo(() => {
    const regular = products || [];
    const existingIds = new Set(regular.map((p) => String(p.id)));
    const comboItems = valueAddedProducts.filter((c) => !existingIds.has(String(c.id)));
    return [...regular, ...comboItems];
  }, [products, valueAddedProducts]);

  const rawCategoryFromUrl = searchParams.get("category") || searchParams.get("cat") || "All";
  const itemFromUrl = searchParams.get("item") || searchParams.get("sub") || searchParams.get("type") || "";

  const [selectedCategory, setSelectedCategory] = useState(() => mapToCanonicalCategory(rawCategoryFromUrl));
  const [selectedSubItem, setSelectedSubItem] = useState(itemFromUrl);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState("bestseller");
  const [addedId, setAddedId] = useState(null);

  useEffect(() => {
    setSelectedCategory(mapToCanonicalCategory(rawCategoryFromUrl));
    setSelectedSubItem(itemFromUrl);
  }, [rawCategoryFromUrl, itemFromUrl]);

  const handleCategoryChange = (query) => {
    setSelectedCategory(query);
    setSelectedSubItem(""); // Reset sub-item when explicitly changing tab
    if (query === "All") {
      searchParams.delete("category");
      searchParams.delete("cat");
      searchParams.delete("item");
      searchParams.delete("sub");
      setSearchParams(searchParams);
    } else {
      searchParams.set("category", query);
      searchParams.delete("cat");
      searchParams.delete("item");
      searchParams.delete("sub");
      setSearchParams(searchParams);
    }
  };

  const filteredProducts = useMemo(() => {
    let result = (allAvailableProducts || []).filter((product) => {
      const name = (product.name || "").toLowerCase();
      const cat = (product.category || "").toLowerCase();
      const sub = (product.subcategory || "").toLowerCase();
      const desc = (product.description || "").toLowerCase();
      const target = selectedCategory.toLowerCase();

      let matchesCategory = true;
      if (selectedCategory && selectedCategory !== "All") {
        if (target.includes("value") || target.includes("combo")) {
          // Explicit filter for Value Added Combos
          matchesCategory = cat.includes("value") || cat.includes("combo") || product.category === "Value Added";
        } else if (target.includes("oil")) {
          matchesCategory = (cat.includes("oil") || name.includes("oil") || cat.includes("ghee") || name.includes("ghee")) && !cat.includes("value");
        } else if (target.includes("rice") || target.includes("millet") || target.includes("grain") || target.includes("heirloom")) {
          matchesCategory =
            ((cat.includes("rice") ||
              cat.includes("millet") ||
              cat.includes("grain") ||
              name.includes("rice") ||
              name.includes("millet") ||
              name.includes("varagu") ||
              name.includes("thinai") ||
              name.includes("kavuni") ||
              name.includes("samba") ||
              name.includes("poongar") ||
              name.includes("kuthiraivali")) &&
              !cat.includes("value"));
        } else if (target.includes("sweet") || target.includes("jaggery") || target.includes("karupatti") || target.includes("sugar")) {
          matchesCategory =
            ((cat.includes("sweet") ||
              name.includes("sugar") ||
              name.includes("jaggery") ||
              name.includes("karupatti") ||
              name.includes("sakkarai") ||
              name.includes("candy")) &&
              !cat.includes("value"));
        } else if (target.includes("honey")) {
          matchesCategory = (cat.includes("honey") || name.includes("honey")) && !cat.includes("value");
        } else if (target.includes("spice") || target.includes("masala")) {
          matchesCategory = cat.includes("spice") || cat.includes("masala") || name.includes("podi") || name.includes("masala") || name.includes("turmeric");
        } else if (target.includes("snack") || target.includes("noruwai")) {
          matchesCategory = cat.includes("snack") || cat.includes("noruwai") || name.includes("murukku") || name.includes("pakoda") || name.includes("thattai");
        } else if (target.includes("seed") || target.includes("nut")) {
          matchesCategory = cat.includes("seed") || cat.includes("nut") || name.includes("sesame") || name.includes("ellu") || name.includes("peanut") || name.includes("seed");
        } else {
          matchesCategory = cat.includes(target) || name.includes(target);
        }
      }

      if (!matchesCategory) return false;

      // Sub-item filter if URL contains specific sub-query
      if (selectedSubItem) {
        const s = selectedSubItem.toLowerCase();
        let matchesSub = false;
        if (s.includes("ghee")) {
          matchesSub = name.includes("ghee") || cat.includes("ghee") || desc.includes("ghee");
        } else if (s.includes("coconut")) {
          matchesSub = name.includes("coconut") || desc.includes("coconut");
        } else if (s.includes("rice")) {
          matchesSub = name.includes("rice") || name.includes("kavuni") || name.includes("samba") || name.includes("poongar");
        } else if (s.includes("millet")) {
          matchesSub = name.includes("millet") || name.includes("thinai") || name.includes("varagu") || name.includes("kuthiraivali");
        } else if (s.includes("wild")) {
          matchesSub = name.includes("wild") || desc.includes("wild");
        } else if (s.includes("jamun")) {
          matchesSub = name.includes("jamun") || desc.includes("jamun");
        } else if (s.includes("karupatti") || s.includes("jaggery")) {
          matchesSub = name.includes("karupatti") || name.includes("jaggery") || name.includes("udangudi");
        } else if (s.includes("sugar")) {
          matchesSub = name.includes("sugar") || name.includes("sakkarai") || name.includes("candy");
        } else if (s.includes("cooking")) {
          matchesSub = name.includes("cooking") || name.includes("chekku") || desc.includes("cooking");
        } else if (s.includes("immunity") || s.includes("wellness")) {
          matchesSub = name.includes("immunity") || name.includes("sweetener") || desc.includes("immunity");
        } else {
          matchesSub = name.includes(s) || cat.includes(s) || sub.includes(s) || desc.includes(s);
        }

        if (!matchesSub) return false;
      }

      if (searchTerm.trim()) {
        const q = searchTerm.toLowerCase();
        const matchesQuery =
          name.includes(q) ||
          cat.includes(q) ||
          desc.includes(q) ||
          (product.variants &&
            product.variants.some(
              (v) =>
                (v.variant_name || "").toLowerCase().includes(q) ||
                (v.sku || "").toLowerCase().includes(q)
            ));
        if (!matchesQuery) return false;
      }

      return true;
    });

    switch (sortBy) {
      case "price-low":
        result.sort(
          (a, b) =>
            Number(a.starting_price || a.price || 0) -
            Number(b.starting_price || b.price || 0)
        );
        break;
      case "price-high":
        result.sort(
          (a, b) =>
            Number(b.starting_price || b.price || 0) -
            Number(a.starting_price || a.price || 0)
        );
        break;
      case "name":
        result.sort((a, b) => (a.name || "").localeCompare(b.name || ""));
        break;
      case "bestseller":
      default:
        result.sort(
          (a, b) =>
            (b.inStock || b.total_stock > 0 ? 1 : 0) -
            (a.inStock || a.total_stock > 0 ? 1 : 0)
        );
        break;
    }

    return result;
  }, [allAvailableProducts, selectedCategory, searchTerm, sortBy]);

  const handleAddToCart = (item) => {
    addToCart(item);
    setAddedId(item.id);
    setTimeout(() => setAddedId(null), 1500);
  };

  return (
    <div className="w-full min-h-screen bg-[var(--color-canvas)] text-[var(--color-primary-dark)] font-body py-10 selection:bg-[var(--color-primary)] selection:text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Hero Banner from CMS */}
        {heroImage && (
          <div className="w-full h-44 sm:h-60 md:h-72 rounded-3xl overflow-hidden border border-stone-200/90 shadow-sm mb-4">
            <img
              src={heroImage}
              alt="Shop Harvests Banner"
              className="w-full h-full object-cover"
            />
          </div>
        )}

        {/* Primary Page Header in Home Theme */}
        <div className="text-center space-y-3 max-w-2xl mx-auto">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#E7FFE4] border border-[#008000]/35 text-[#008000] shadow-2xs">
            <Sparkles className="w-3.5 h-3.5 text-[#008000]" />
            <span className="text-[11px] font-mono font-bold tracking-widest uppercase">
              Festive harvest direct from chekku
            </span>
          </div>

          <h1 className="font-serif text-4xl sm:text-5xl font-bold text-[#003403] tracking-tight">
            {heroHeading}
          </h1>

          <p className="text-sm sm:text-base text-stone-600 font-medium">
            {heroSubtext}
          </p>
        </div>

        {/* Search, Sort & Category Tabs Filter Bar in Clean Home Card Theme */}
        <div className="bg-white p-4 sm:p-5 rounded-3xl border border-stone-200/90 shadow-xs space-y-4">
          <div className="flex flex-col md:flex-row items-center gap-3">
            <div className="relative flex-1 w-full">
              <Search className="w-4 h-4 text-[#008000] absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="search by product name, variant or sku..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-11 pr-10 py-2.5 text-sm rounded-2xl bg-[var(--color-canvas)]/70 border border-stone-200 text-stone-900 focus:outline-none focus:border-[#008000] focus:ring-2 focus:ring-[#008000]/20 font-body placeholder-stone-400"
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={() => setSearchTerm("")}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 p-1 text-stone-400 hover:text-stone-700 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-2 w-full md:w-auto shrink-0">
              <ArrowUpDown className="w-4 h-4 text-[#008000]" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="w-full md:w-auto px-4 py-2.5 text-sm rounded-2xl bg-[var(--color-canvas)]/70 border border-stone-200 text-stone-800 focus:outline-none focus:border-[#008000] focus:ring-2 focus:ring-[#008000]/20 cursor-pointer font-body"
              >
                <option value="bestseller">sort: fresh and in stock</option>
                <option value="price-low">price: low to high</option>
                <option value="price-high">price: high to low</option>
                <option value="name">alphabetical: a - z</option>
              </select>
            </div>
          </div>

          {/* Category Tabs with "Value Added" */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none justify-start md:justify-center pt-2 border-t border-stone-100">
            {categoryTabs.map((tab) => {
              const isSelected =
                selectedCategory.toLowerCase() === tab.query.toLowerCase();

              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => handleCategoryChange(tab.query)}
                  className={`px-4 py-1.5 rounded-full text-xs sm:text-sm transition-all duration-200 cursor-pointer border font-body font-bold whitespace-nowrap ${
                    isSelected
                      ? "bg-[#008000] text-white border-[#008000] shadow-sm shadow-[#008000]/20"
                      : "bg-[var(--color-canvas)]/60 text-stone-700 border-stone-200/80 hover:border-[#008000] hover:bg-[#E7FFE4] hover:text-[#008000]"
                  }`}
                >
                  {tab.name}
                  {tab.id === "value_added" && (
                    <span
                      className={`ml-1.5 px-1.5 py-0.2 rounded-full text-[10px] font-extrabold ${
                        isSelected
                          ? "bg-white/25 text-white"
                          : "bg-[#E7FFE4] text-[#008000] border border-[#008000]/30"
                      }`}
                    >
                      8
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Section Header with Item Count in Home Theme */}
        <div className="flex items-center justify-between border-b border-stone-200 pb-3 text-left">
          <div>
            <div className="flex items-center gap-2.5">
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#003403]">
                {selectedCategory === "All" ? "All Harvests" : selectedCategory}
                {selectedSubItem && (
                  <span className="text-base sm:text-lg font-sans font-medium text-stone-500 ml-2">
                    › {selectedSubItem.charAt(0).toUpperCase() + selectedSubItem.slice(1)}
                  </span>
                )}
              </h2>
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#E7FFE4] text-[#008000] border border-[#008000]/30 shadow-2xs">
                active inventory
              </span>
            </div>
            <p className="text-xs text-stone-500 font-medium mt-0.5">
              showing {filteredProducts.length} items from live mill catalog
            </p>
          </div>

          {(selectedCategory !== "All" || searchTerm || selectedSubItem) && (
            <button
              type="button"
              onClick={() => {
                handleCategoryChange("All");
                setSearchTerm("");
              }}
              className="inline-flex items-center gap-1 text-sm font-bold text-[#008000] hover:text-[#076D08] hover:underline cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> reset filters
            </button>
          )}
        </div>

        {/* ── Products Grid with Updated Green Card Design ── */}
        {filteredProducts.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 pt-2">
            {filteredProducts.map((product) => {
              const prodId = product.id || product._id;
              return (
                <ProductCard
                  key={prodId}
                  product={product}
                  onAddToCart={handleAddToCart}
                  isAdded={
                    addedId === prodId ||
                    (product.variants &&
                      product.variants.some((v) => v.id === addedId))
                  }
                />
              );
            })}
          </div>
        ) : (
          <div className="bg-white border border-emerald-200 rounded-3xl p-12 text-center space-y-4 shadow-sm">
            <SlidersHorizontal className="w-10 h-10 text-[#008000]/40 mx-auto" />
            <h3 className="font-serif text-2xl font-bold text-[#083015]">
              No products found
            </h3>
            <p className="text-sm text-emerald-800 font-medium">
              No items matched your current filter criteria
            </p>
            <button
              type="button"
              onClick={() => {
                handleCategoryChange("All");
                setSearchTerm("");
              }}
              className="px-6 py-2.5 rounded-full bg-[#008000] hover:bg-[#076D08] text-white text-sm transition-all cursor-pointer shadow-md shadow-emerald-700/20 font-bold"
            >
              Reset Filters and View All
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
