import React, { useState, useMemo } from "react";
import {
  Boxes,
  Plus,
  Search,
  Filter,
  Edit,
  Trash2,
  Video,
  Play,
  X,
  Upload,
  Check,
  ChevronDown,
  ChevronRight,
  ArrowLeft,
  Sparkles,
  ShoppingBag,
  IndianRupee,
  ShieldCheck,
  Truck,
  Eye,
  CheckCircle2,
  Save,
  Tag,
  AlertTriangle,
  Clock,
  Layers,
  Package,
  CreditCard,
  RotateCcw,
  Calendar,
  FolderTree,
  ExternalLink,
  Camera,
  Image as ImageIcon,
  FolderPlus,
  ZoomIn,
  ZoomOut,
  Minus,
} from "lucide-react";
import { useStore } from "../../../context/storecontext";
import PermissionGuard from "../../../components/PermissionGuard";
import { API_BASE_URL } from "../../../config/api";
import { resolveImageUrl } from "../../../utils/resolveImage";
import { uploadMediaAsset, OPTIMIZER_PRESETS } from "../../../utils/mediaOptimizer";
import {
  CATALOG_CATEGORIES,
  CATALOG_SUBCATEGORIES,
  DAYS_OF_WEEK,
  DAYS_FULL_NAME,
  formatAvailableDays,
  normalizeCategory,
  normalizeSubcategory,
} from "../../../data/catalogTaxonomy";

// Universal Delivery Partner Choices
const DELIVERY_PARTNERS = [
  "Global Default (ST Courier Express)",
  "ST Courier Express (Glass Safe Fragile)",
  "Delhivery Surface (Bulk & Grains)",
  "The Professional Couriers",
  "India Post Speed Post",
  "Local Express Dispatch (Mill Van)",
];

// 8 Master Value Added Combos
const DEFAULT_COMBOS_8 = [
  {
    id: "monthly-mega-pantry",
    group: "monthly",
    groupLabel: "Monthly Ration Kit",
    name: "Full Home Monthly Ration Kit",
    tamil: "மாதாந்திர முழு குடும்ப மளிகை தொகுப்பு",
    subtitle: "Complete 30-Day Family Supply",
    items: "Groundnut Oil (3L) + Sesame Oil (2L) + Coconut Oil (1L) + Bilona Cow Ghee (500ml) + Karuppu Kavuni Rice (2kg) + Nattu Sakkarai (2kg)",
    price: 3499,
    originalPrice: 3950,
    savings: "Save ₹451",
    badge: "Most Popular",
    serves: "Family of 4 to 5",
    image: "",
    video_url: "",
    stock: 25,
    buffer_stock: 5,
    low_stock_threshold: 4,
    high_stock_threshold: 50,
    validity: "3 Months from Packing",
    is_cod_allowed: true,
    is_online_allowed: true,
    delivery_partner: "Delhivery Surface (Bulk & Grains)",
    status: "ACTIVE",
    available_days: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    variants: [
      { id: "var-c1-1", variant_name: "Complete 30-Day Kit", sku: "PO-CMB-MON-01", price: 3499, strike_price: 3950, quantity: 25 },
    ],
  },
  {
    id: "monthly-oil-trio",
    group: "monthly",
    groupLabel: "Monthly Ration Kit",
    name: "Monthly Essential Oil Quota",
    tamil: "மாதாந்திர சமையல் எண்ணெய் தொகுப்பு",
    subtitle: "Chekku Cold-Pressed Trio",
    items: "Wood-Pressed Groundnut Oil (2L) + Sesame Gingelly Oil (1L) + Wood Chekku Coconut Oil (1L)",
    price: 2199,
    originalPrice: 2450,
    savings: "Save ₹251",
    badge: "Monthly Best Seller",
    serves: "Standard 30-day kitchen use",
    image: "",
    video_url: "",
    stock: 40,
    buffer_stock: 8,
    low_stock_threshold: 5,
    high_stock_threshold: 80,
    validity: "6 Months from MFD",
    is_cod_allowed: true,
    is_online_allowed: true,
    delivery_partner: "ST Courier Express (Glass Safe Fragile)",
    status: "ACTIVE",
    available_days: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    variants: [
      { id: "var-c2-1", variant_name: "Standard 4L Oil Trio", sku: "PO-CMB-MON-02", price: 2199, strike_price: 2450, quantity: 40 },
    ],
  },
  {
    id: "monthly-health-sweetener",
    group: "monthly",
    groupLabel: "Monthly Ration Kit",
    name: "White Sugar Replacement Box",
    tamil: "இயற்கை இனிப்பு தொகுப்பு",
    subtitle: "Unprocessed Sweetener Supply",
    items: "Artisanal Palm Jaggery / Karupatti (1kg) + Nattu Sakkarai (2kg) + Pure Forest Raw Honey (500g)",
    price: 1150,
    originalPrice: 1320,
    savings: "Save ₹170",
    badge: "100% Chemical-Free",
    serves: "1 Month Tea, Coffee & Baking",
    image: "",
    video_url: "",
    stock: 30,
    buffer_stock: 5,
    low_stock_threshold: 4,
    high_stock_threshold: 60,
    validity: "9 Months from Packing",
    is_cod_allowed: true,
    is_online_allowed: true,
    delivery_partner: "ST Courier Express (Glass Safe Fragile)",
    status: "ACTIVE",
    available_days: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    variants: [
      { id: "var-c3-1", variant_name: "Whole Sugar-Free Box", sku: "PO-CMB-MON-03", price: 1150, strike_price: 1320, quantity: 30 },
    ],
  },
  {
    id: "weekly-oil-pair",
    group: "weekly",
    groupLabel: "Weekly Duo",
    name: "Weekly Chekku Cooking Duo",
    tamil: "வாராந்திர மரச்செக்கு சமையல் ஜோடி",
    subtitle: "Fresh From Farm Pressing",
    items: "Groundnut Oil (1L Glass Bottle) + Sesame Oil (500ml Glass Bottle)",
    price: 580,
    originalPrice: 650,
    savings: "Save ₹70",
    badge: "Weekly Deal",
    serves: "1-2 Weeks Cooking",
    image: "",
    video_url: "",
    stock: 55,
    buffer_stock: 10,
    low_stock_threshold: 8,
    high_stock_threshold: 100,
    validity: "6 Months from MFD",
    is_cod_allowed: true,
    is_online_allowed: true,
    delivery_partner: "ST Courier Express (Glass Safe Fragile)",
    status: "ACTIVE",
    available_days: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    variants: [
      { id: "var-c4-1", variant_name: "1.5L Starter Duo", sku: "PO-CMB-WEK-01", price: 580, strike_price: 650, quantity: 55 },
    ],
  },
  {
    id: "weekly-snack-breakfast",
    group: "weekly",
    groupLabel: "Weekly Duo",
    name: "Heritage Breakfast Grain Pair",
    tamil: "பாரம்பரிய காலை உணவு தானிய ஜோடி",
    subtitle: "Stone-Ground Nutritious Mix",
    items: "Karuppu Kavuni Black Rice (1kg) + Multi-Millet Idli Podi (250g)",
    price: 380,
    originalPrice: 430,
    savings: "Save ₹50",
    badge: "Fresh Batch",
    serves: "Quick Healthy Breakfasts",
    image: "",
    video_url: "",
    stock: 35,
    buffer_stock: 5,
    low_stock_threshold: 5,
    high_stock_threshold: 70,
    validity: "12 Months from Packing",
    is_cod_allowed: true,
    is_online_allowed: true,
    delivery_partner: "Delhivery Surface (Bulk & Grains)",
    status: "ACTIVE",
    available_days: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    variants: [
      { id: "var-c5-1", variant_name: "Grain & Podi Set", sku: "PO-CMB-WEK-02", price: 380, strike_price: 430, quantity: 35 },
    ],
  },
  {
    id: "combo-traditional-trio",
    group: "value",
    groupLabel: "Heritage Combo",
    name: "Pure Chekku Heritage Trio",
    tamil: "பாரம்பரிய மரச்செக்கு மூவர் தொகுப்பு",
    subtitle: "Wood Pressed Essentials",
    items: "Groundnut Oil (1L) + Sesame Oil (1L) + Coconut Oil (1L)",
    price: 940,
    originalPrice: 1040,
    savings: "Save ₹100",
    badge: "Kitchen Staple",
    serves: "Complete Cooking Suite",
    image: "",
    video_url: "",
    stock: 45,
    buffer_stock: 10,
    low_stock_threshold: 6,
    high_stock_threshold: 90,
    validity: "6 Months from MFD",
    is_cod_allowed: true,
    is_online_allowed: true,
    delivery_partner: "ST Courier Express (Glass Safe Fragile)",
    status: "ACTIVE",
    available_days: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    variants: [
      { id: "var-c6-1", variant_name: "3L Heritage Suite", sku: "PO-CMB-VAL-01", price: 940, strike_price: 1040, quantity: 45 },
    ],
  },
  {
    id: "combo-village-sweetener",
    group: "value",
    groupLabel: "Heritage Combo",
    name: "Village Sweetener & Honey Set",
    tamil: "கிராமத்து தேன் & கருப்பட்டி தொகுப்பு",
    subtitle: "Artisanal Sweet Collection",
    items: "Pure Wild Forest Honey (500g) + Palm Jaggery (1kg)",
    price: 620,
    originalPrice: 700,
    savings: "Save ₹80",
    badge: "Raw Harvest",
    serves: "Daily Natural Sweetening",
    image: "",
    video_url: "",
    stock: 50,
    buffer_stock: 10,
    low_stock_threshold: 5,
    high_stock_threshold: 100,
    validity: "12 Months from Packing",
    is_cod_allowed: true,
    is_online_allowed: true,
    delivery_partner: "ST Courier Express (Glass Safe Fragile)",
    status: "ACTIVE",
    available_days: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    variants: [
      { id: "var-c7-1", variant_name: "Honey + 1kg Karupatti", sku: "PO-CMB-VAL-02", price: 620, strike_price: 700, quantity: 50 },
    ],
  },
  {
    id: "combo-festive-laddu-ghee",
    group: "value",
    groupLabel: "Heritage Combo",
    name: "Festive Sweet-Making Combo",
    tamil: "பண்டிகை இனிப்பு தயாரிப்பு தொகுப்பு",
    subtitle: "Ghee & Natural Sugar",
    items: "Pure Bilona Cow Ghee (500ml) + Artisanal Palm Jaggery (1kg) + Cardamom Podi",
    price: 880,
    originalPrice: 990,
    savings: "Save ₹110",
    badge: "Festive Fav",
    serves: "Festival & Dessert Prep",
    image: "",
    video_url: "",
    stock: 20,
    buffer_stock: 4,
    low_stock_threshold: 3,
    high_stock_threshold: 40,
    validity: "4 Months from MFD",
    is_cod_allowed: true,
    is_online_allowed: true,
    delivery_partner: "ST Courier Express (Glass Safe Fragile)",
    status: "ACTIVE",
    available_days: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    variants: [
      { id: "var-c8-1", variant_name: "Festival Sweet Box", sku: "PO-CMB-VAL-03", price: 880, strike_price: 990, quantity: 20 },
    ],
  },
];

export default function ProductsView({ subTab = "all_products", showToast }) {
  const {
    products = [],
    categories = [],
    addCategory,
    updateCategory,
    addProduct,
    updateProduct,
    deleteProduct,
    cmsData = {},
    saveCMSSection,
  } = useStore();

  // Active view segment: 'all_products' or 'value_added_combos'
  const [activeSegment, setActiveSegment] = useState(() => {
    return subTab === "value_added_combos" || subTab === "categories_combos"
      ? "value_added_combos"
      : "all_products";
  });

  React.useEffect(() => {
    if (subTab === "value_added_combos" || subTab === "categories_combos") {
      setActiveSegment("value_added_combos");
    } else {
      setActiveSegment("all_products");
    }
  }, [subTab]);

  // ─────────────────────────────────────────────────────────────
  // 3-LEVEL DRILL-DOWN CATALOG STATE
  // Level 1: Categories (Default View)
  // Level 2: Subcategories (Inside Selected Category)
  // Level 3: Products (Inside Selected Subcategory)
  // ─────────────────────────────────────────────────────────────
  const [catalogLevel, setCatalogLevel] = useState(1);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [selectedSubcategory, setSelectedSubcategory] = useState(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCatFilter, setSelectedCatFilter] = useState("all");

  // Video Modal State
  const [videoModalOpen, setVideoModalOpen] = useState(false);
  const [activeVideoUrl, setActiveVideoUrl] = useState("");

  // Product Edit Modal Window State
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [activeModalTab, setActiveModalTab] = useState("basic");
  const [editFormData, setEditFormData] = useState(null);

  // ─────────────────────────────────────────────────────────────
  // CATEGORY & SUBCATEGORY IMAGE / METADATA EDIT OVERRIDES
  // ─────────────────────────────────────────────────────────────
  const [categoryOverrides, setCategoryOverrides] = useState(() => {
    try {
      const saved = localStorage.getItem("pure_category_customizations");
      if (saved) return JSON.parse(saved);
    } catch {}
    return {};
  });

  const [subcategoryOverrides, setSubcategoryOverrides] = useState(() => {
    try {
      const saved = localStorage.getItem("pure_subcategory_customizations");
      if (saved) return JSON.parse(saved);
    } catch {}
    return {};
  });

  const [editCategoryModalOpen, setEditCategoryModalOpen] = useState(false);
  const [categoryEditData, setCategoryEditData] = useState(null);

  // ─────────────────────────────────────────────────────────────
  // DYNAMIC CATEGORIES & SUBCATEGORIES (CANONICAL 4 + CUSTOM ADDED)
  // ─────────────────────────────────────────────────────────────
  const [customCategories, setCustomCategories] = useState(() => {
    try {
      const saved = localStorage.getItem("pure_custom_categories");
      if (saved) return JSON.parse(saved);
    } catch {}
    return [];
  });

  const [customSubcategories, setCustomSubcategories] = useState(() => {
    try {
      const saved = localStorage.getItem("pure_custom_subcategories");
      if (saved) return JSON.parse(saved);
    } catch {}
    return {};
  });

  // Active Catalog Categories (Base 4 + Custom Created)
  const activeCatalogCategories = useMemo(() => {
    const customNames = new Set(customCategories.map((c) => (c.name || "").toLowerCase()));
    const base = CATALOG_CATEGORIES.filter((c) => !customNames.has((c.name || "").toLowerCase()));
    return [...base, ...customCategories];
  }, [customCategories]);

  // Active Catalog Subcategories Map (Base + Custom Created)
  const activeCatalogSubcategories = useMemo(() => {
    const merged = { ...CATALOG_SUBCATEGORIES };
    // Add subcategories from customCategories initial lists if not already present
    customCategories.forEach((cat) => {
      if (Array.isArray(cat.subcategories) && !merged[cat.name]) {
        merged[cat.name] = cat.subcategories.map((subName, i) => ({
          id: `sub-${cat.id}-${i}`,
          name: typeof subName === "string" ? subName : subName?.name || "General",
          tamil: "",
          parentCategory: cat.name,
          description: `Fresh harvest under ${cat.name}`,
          image: cat.image || "",
          sampleProducts: [],
        }));
      }
    });
    // Add custom subcategories added via + Add Subcategory
    Object.keys(customSubcategories).forEach((catName) => {
      const existing = merged[catName] || [];
      const existingNames = new Set(existing.map((s) => s.name.toLowerCase()));
      const customForCat = (customSubcategories[catName] || []).filter(
        (s) => !existingNames.has(s.name.toLowerCase())
      );
      merged[catName] = [...existing, ...customForCat];
    });
    return merged;
  }, [customCategories, customSubcategories]);

  // Dynamic Normalizer for Categories (supports newly created categories)
  const normalizeCategoryDynamic = (cat = "") => {
    const cStr = String(cat || "").trim();
    if (!cStr) return activeCatalogCategories[0]?.name || "Wood-Pressed Oils";
    const matched = activeCatalogCategories.find(
      (c) => c.name.toLowerCase() === cStr.toLowerCase()
    );
    if (matched) return matched.name;
    return normalizeCategory(cStr);
  };

  // Dynamic Normalizer for Subcategories (supports newly created subcategories)
  const normalizeSubcategoryDynamic = (sub = "", cat = "", prodName = "") => {
    const sStr = String(sub || "").trim();
    const catName = normalizeCategoryDynamic(cat);
    const subsForCat = activeCatalogSubcategories[catName] || [];
    const matched = subsForCat.find(
      (s) => s.name.toLowerCase() === sStr.toLowerCase()
    );
    if (matched) return matched.name;
    return normalizeSubcategory(sStr, catName, prodName);
  };

  // Synchronized Combos Data from CMS or Default 8 Combos
  const allCombos = useMemo(() => {
    const saved = cmsData?.combosSection?.allCombos;
    if (Array.isArray(saved) && saved.length > 0) return saved;

    const m = cmsData?.combosSection?.monthlyCombos || [];
    const w = cmsData?.combosSection?.weeklyCombos || [];
    const v = cmsData?.combosSection?.valueCombos || [];
    if (m.length > 0 || w.length > 0 || v.length > 0) {
      return [...m, ...w, ...v];
    }
    return DEFAULT_COMBOS_8;
  }, [cmsData?.combosSection]);

  // Handle Search Filter across all products
  const searchResults = useMemo(() => {
    if (!searchQuery.trim()) return [];
    const q = searchQuery.toLowerCase().trim();
    return products.filter((p) => {
      const name = (p.name || "").toLowerCase();
      const tamil = (p.tamil || p.tamil_name || "").toLowerCase();
      const cat = (p.category || "").toLowerCase();
      const sub = (p.subcategory || "").toLowerCase();
      const desc = (p.description || "").toLowerCase();
      return name.includes(q) || tamil.includes(q) || cat.includes(q) || sub.includes(q) || desc.includes(q);
    });
  }, [products, searchQuery]);

  // Filtered Combos
  const filteredCombos = useMemo(() => {
    return allCombos.filter((c) => {
      const matchSearch =
        (c.name || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
        (c.tamil || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
        (c.items || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
        (c.subtitle || "").toLowerCase().includes(searchQuery.toLowerCase());
      const matchGroup =
        selectedCatFilter === "all" ||
        c.group === selectedCatFilter;
      return matchSearch && matchGroup;
    });
  }, [allCombos, searchQuery, selectedCatFilter]);

  // Handle Level Navigation
  const handleSelectCategory = (catName) => {
    setSelectedCategory(catName);
    setSelectedSubcategory(null);
    setCatalogLevel(2);
  };

  const handleSelectSubcategory = (subcatName) => {
    setSelectedSubcategory(subcatName);
    setCatalogLevel(3);
  };

  const handleBackToCategories = () => {
    setSelectedCategory(null);
    setSelectedSubcategory(null);
    setCatalogLevel(1);
    setSelectedCatFilter("all");
  };

  const handleBackToSubcategories = () => {
    setSelectedSubcategory(null);
    setCatalogLevel(2);
  };

  // Top Filter dropdown change handler
  const handleTopFilterChange = (val) => {
    setSelectedCatFilter(val);
    if (val === "all") {
      handleBackToCategories();
    } else {
      const matched = activeCatalogCategories.find(
        (c) => c.name.toLowerCase() === val.toLowerCase()
      );
      if (matched) {
        setSelectedCategory(matched.name);
        setSelectedSubcategory(null);
        setCatalogLevel(2);
      }
    }
  };

  // ─────────────────────────────────────────────────────────────
  // OPEN CATEGORY & SUBCATEGORY CREATE & EDIT MODALS
  // ─────────────────────────────────────────────────────────────
  const handleOpenCreateCategory = (e) => {
    if (e) e.stopPropagation();
    setCategoryEditData({
      isNew: true,
      type: "category",
      id: `custom-cat-${Date.now()}`,
      name: "",
      tamil: "",
      subtitle: "",
      description: "",
      image: "",
      subcategoriesText: "",
    });
    setEditCategoryModalOpen(true);
  };

  const handleOpenCreateSubcategory = (e) => {
    if (e) e.stopPropagation();
    const parent = selectedCategory || (activeCatalogCategories[0]?.name || "Wood-Pressed Oils");
    setCategoryEditData({
      isNew: true,
      type: "subcategory",
      id: `custom-subcat-${Date.now()}`,
      name: "",
      tamil: "",
      subtitle: "",
      description: "",
      image: "",
      parentCategory: parent,
    });
    setEditCategoryModalOpen(true);
  };

  const handleOpenEditCategory = (cat, e) => {
    if (e) e.stopPropagation();
    const override = categoryOverrides[cat.name] || {};
    setCategoryEditData({
      isNew: false,
      type: "category",
      id: cat.id,
      name: cat.name,
      tamil: override.tamil || cat.tamil || "",
      subtitle: override.subtitle || cat.subtitle || "",
      description: override.description || cat.description || "",
      image: override.image || cat.image || "",
    });
    setEditCategoryModalOpen(true);
  };

  const handleOpenEditSubcategory = (subcat, e) => {
    if (e) e.stopPropagation();
    const key = `${selectedCategory}_${subcat.name}`;
    const override = subcategoryOverrides[key] || {};
    setCategoryEditData({
      isNew: false,
      type: "subcategory",
      id: subcat.id,
      name: subcat.name,
      tamil: override.tamil || subcat.tamil || "",
      subtitle: override.subtitle || subcat.subtitle || "",
      description: override.description || subcat.description || "",
      image: override.image || subcat.image || "",
      parentCategory: selectedCategory,
    });
    setEditCategoryModalOpen(true);
  };

  // Upload category image from device
  const handleUploadCategoryImage = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const finalUrl = await uploadMediaAsset(
        file,
        `cat_${(categoryEditData?.name || "cover").replace(/[^a-zA-Z0-9_-]/g, "_")}`,
        OPTIMIZER_PRESETS.PRODUCT
      );
      setCategoryEditData((prev) => ({ ...prev, image: finalUrl }));
    } catch (err) {
      console.error("Category image upload error:", err);
      alert("Failed to process image. Please try another file.");
    }
  };

  // Save Category or Subcategory Image & Metadata Changes
  const handleSaveCategoryEdit = async () => {
    if (!categoryEditData) return;

    // CREATE NEW CATEGORY OR SUBCATEGORY
    if (categoryEditData.isNew) {
      if (!categoryEditData.name || !categoryEditData.name.trim()) {
        alert("Please enter a name for the new " + (categoryEditData.type === "category" ? "category" : "subcategory") + ".");
        return;
      }

      if (categoryEditData.type === "category") {
        const catName = categoryEditData.name.trim();
        const exists = activeCatalogCategories.some(
          (c) => c.name.toLowerCase() === catName.toLowerCase()
        );
        if (exists) {
          alert(`A category named "${catName}" already exists.`);
          return;
        }

        const rawSubs = (categoryEditData.subcategoriesText || "")
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean);
        const subList = rawSubs.length > 0 ? rawSubs : ["General Harvests"];

        const newCat = {
          id: categoryEditData.id || `custom-cat-${Date.now()}`,
          name: catName,
          tamil: categoryEditData.tamil?.trim() || "",
          subtitle: categoryEditData.subtitle?.trim() || "",
          description: categoryEditData.description?.trim() || "",
          image: categoryEditData.image || "",
          subcategories: subList,
        };

        const updatedCustomCats = [...customCategories, newCat];
        setCustomCategories(updatedCustomCats);
        try {
          localStorage.setItem("pure_custom_categories", JSON.stringify(updatedCustomCats));
          window.dispatchEvent(new CustomEvent("pure_custom_categories_updated", { detail: updatedCustomCats }));
        } catch {}

        // Populate initial subcategories for this new category
        const subObjs = subList.map((sName, idx) => ({
          id: `sub-${Date.now()}-${idx}`,
          name: sName,
          tamil: "",
          parentCategory: catName,
          description: `Fresh organic harvest under ${catName}`,
          image: categoryEditData.image || "",
          sampleProducts: [],
        }));

        const updatedSubMap = {
          ...customSubcategories,
          [catName]: subObjs,
        };
        setCustomSubcategories(updatedSubMap);
        try {
          localStorage.setItem("pure_custom_subcategories", JSON.stringify(updatedSubMap));
          window.dispatchEvent(new CustomEvent("pure_custom_subcategories_updated", { detail: updatedSubMap }));
        } catch {}

        await addCategory?.(newCat);
        showToast?.(`Category "${catName}" created successfully!`);
      } else {
        // Create Subcategory
        const subName = categoryEditData.name.trim();
        const parentCat = categoryEditData.parentCategory;
        const existingForParent = activeCatalogSubcategories[parentCat] || [];
        const exists = existingForParent.some(
          (s) => s.name.toLowerCase() === subName.toLowerCase()
        );
        if (exists) {
          alert(`A subcategory named "${subName}" already exists in ${parentCat}.`);
          return;
        }

        const newSubcatObj = {
          id: categoryEditData.id || `custom-subcat-${Date.now()}`,
          name: subName,
          tamil: categoryEditData.tamil?.trim() || "",
          subtitle: categoryEditData.subtitle?.trim() || "",
          description: categoryEditData.description?.trim() || "",
          image: categoryEditData.image || "",
          parentCategory: parentCat,
          sampleProducts: [],
        };

        const currentCustomSubsForCat = customSubcategories[parentCat] || [];
        const updatedCustomSubsForCat = [...currentCustomSubsForCat, newSubcatObj];
        const updatedSubMap = {
          ...customSubcategories,
          [parentCat]: updatedCustomSubsForCat,
        };
        setCustomSubcategories(updatedSubMap);
        try {
          localStorage.setItem("pure_custom_subcategories", JSON.stringify(updatedSubMap));
          window.dispatchEvent(new CustomEvent("pure_custom_subcategories_updated", { detail: updatedSubMap }));
        } catch {}

        showToast?.(`Subcategory "${subName}" added under ${parentCat}!`);
      }

      setEditCategoryModalOpen(false);
      setCategoryEditData(null);
      return;
    }

    // UPDATE EXISTING CATEGORY OR SUBCATEGORY
    if (categoryEditData.type === "category") {
      const updated = {
        ...categoryOverrides,
        [categoryEditData.name]: {
          image: categoryEditData.image,
          tamil: categoryEditData.tamil,
          subtitle: categoryEditData.subtitle,
          description: categoryEditData.description,
        },
      };
      setCategoryOverrides(updated);
      try {
        localStorage.setItem("pure_category_customizations", JSON.stringify(updated));
        window.dispatchEvent(new CustomEvent("pure_category_customizations_updated", { detail: updated }));
      } catch {}

      const matchedStoreCat = (categories || []).find(
        (c) => normalizeCategoryDynamic(c.name) === normalizeCategoryDynamic(categoryEditData.name)
      );
      if (matchedStoreCat) {
        await updateCategory?.({
          ...matchedStoreCat,
          image: categoryEditData.image,
        });
      }

      showToast?.(`Category "${categoryEditData.name}" details updated!`);
    } else {
      const key = `${categoryEditData.parentCategory}_${categoryEditData.name}`;
      const updated = {
        ...subcategoryOverrides,
        [key]: {
          image: categoryEditData.image,
          tamil: categoryEditData.tamil,
          subtitle: categoryEditData.subtitle,
          description: categoryEditData.description,
        },
      };
      setSubcategoryOverrides(updated);
      try {
        localStorage.setItem("pure_subcategory_customizations", JSON.stringify(updated));
        window.dispatchEvent(new CustomEvent("pure_subcategory_customizations_updated", { detail: updated }));
      } catch {}

      showToast?.(`Subcategory "${categoryEditData.name}" details updated!`);
    }

    setEditCategoryModalOpen(false);
    setCategoryEditData(null);
  };

  // Delete custom category or subcategory
  const handleDeleteCategoryOrSubcategory = () => {
    if (!categoryEditData) return;
    if (categoryEditData.type === "category") {
      if (!window.confirm(`Are you sure you want to delete category "${categoryEditData.name}"?`)) return;
      const updated = customCategories.filter((c) => c.name !== categoryEditData.name);
      setCustomCategories(updated);
      try {
        localStorage.setItem("pure_custom_categories", JSON.stringify(updated));
        window.dispatchEvent(new CustomEvent("pure_custom_categories_updated", { detail: updated }));
      } catch {}
      showToast?.(`Category "${categoryEditData.name}" deleted.`);
    } else {
      if (!window.confirm(`Are you sure you want to delete subcategory "${categoryEditData.name}"?`)) return;
      const parent = categoryEditData.parentCategory;
      const updatedSubsForParent = (customSubcategories[parent] || []).filter(
        (s) => s.name !== categoryEditData.name
      );
      const updatedSubMap = {
        ...customSubcategories,
        [parent]: updatedSubsForParent,
      };
      setCustomSubcategories(updatedSubMap);
      try {
        localStorage.setItem("pure_custom_subcategories", JSON.stringify(updatedSubMap));
        window.dispatchEvent(new CustomEvent("pure_custom_subcategories_updated", { detail: updatedSubMap }));
      } catch {}
      showToast?.(`Subcategory "${categoryEditData.name}" deleted.`);
    }
    setEditCategoryModalOpen(false);
    setCategoryEditData(null);
  };

  // ─────────────────────────────────────────────────────────────
  // OPEN DEDICATED EDIT MODAL FOR PRODUCT OR COMBO
  // ─────────────────────────────────────────────────────────────
  const handleOpenEditModal = (item, isCombo = false) => {
    setActiveModalTab("basic");

    const primaryVariant = Array.isArray(item.variants) && item.variants.length > 0
      ? item.variants[0]
      : {
          id: `var-${Date.now()}`,
          variant_name: item.unit || "Standard Pack",
          sku: `PO-SKU-${item.id || Date.now().toString().slice(-4)}`,
          price: item.price || 0,
          strike_price: item.originalPrice || item.strike_price || Math.round((item.price || 0) * 1.25),
          quantity: item.stock || item.quantity || 25,
        };

    const assignedCat = item.category || (isCombo ? item.groupLabel || "Heritage Combo" : (selectedCategory || "Wood-Pressed Oils"));
    const assignedSubcat = item.subcategory || normalizeSubcategory(item.subcategory, assignedCat, item.name);

    setEditFormData({
      isCombo,
      isNew: false,
      id: item.id,
      name: item.name || "",
      tamil_name: item.tamil || item.tamil_name || "",
      category: assignedCat,
      subcategory: assignedSubcat,
      available_days: Array.isArray(item.available_days) && item.available_days.length > 0
        ? [...item.available_days]
        : [...DAYS_OF_WEEK],
      group: item.group || "value",
      brand: item.brand || "Pure Organics",
      description: item.description || item.items || "",
      subtitle: item.subtitle || "",
      badge: item.badge || "",
      serves: item.serves || "",
      price: Number(item.price || primaryVariant.price || 0),
      strike_price: Number(item.strike_price || item.originalPrice || primaryVariant.strike_price || 0),
      image: item.image || "",
      image_scale: Number(item.image_scale || item.image_zoom || item.zoom || 1),
      video_url: item.video_url || "",
      stock: Number(item.stock ?? primaryVariant.quantity ?? 25),
      buffer_stock: Number(item.buffer_stock || 5),
      low_stock_threshold: Number(item.low_stock_threshold || 5),
      high_stock_threshold: Number(item.high_stock_threshold || 100),
      validity: item.validity || "6 Months from MFD",
      is_cod_allowed: item.is_cod_allowed !== false,
      is_online_allowed: item.is_online_allowed !== false,
      delivery_partner: item.delivery_partner || "ST Courier Express (Glass Safe Fragile)",
      status: item.status || "ACTIVE",
      variants: (Array.isArray(item.variants) && item.variants.length > 0
        ? JSON.parse(JSON.stringify(item.variants))
        : [primaryVariant]).map((v, i) => ({
            ...v,
            sku: v.sku || `PO-${(item.category || "HARVEST").slice(0, 3).toUpperCase()}-${item.id || "NEW"}-${i + 1}`,
            price: Number(v.price) || 0,
            strike_price: v.strike_price != null && v.strike_price !== "" ? Number(v.strike_price) : (Number(v.price) ? Math.round(Number(v.price) * 1.15) : 0),
            quantity: Number(v.quantity) || 0,
          })),
    });

    setEditModalOpen(true);
  };

  // Open modal for creating a new item
  const handleOpenCreateModal = (isCombo = false) => {
    setActiveModalTab("basic");

    const defaultCat = selectedCategory || (isCombo ? "Monthly Ration Kit" : (activeCatalogCategories[0]?.name || "Wood-Pressed Oils"));
    const subcatsForCat = activeCatalogSubcategories[defaultCat] || [];
    const defaultSubcat = selectedSubcategory || (subcatsForCat[0]?.name || "Daily Cooking Oils");

    setEditFormData({
      isCombo,
      isNew: true,
      id: isCombo ? `combo-${Date.now()}` : Date.now(),
      name: "",
      tamil_name: "",
      category: defaultCat,
      subcategory: defaultSubcat,
      available_days: [...DAYS_OF_WEEK],
      group: "monthly",
      brand: "Pure Organics",
      description: "",
      subtitle: "",
      badge: "Fresh Batch",
      serves: "Standard Family",
      price: 250,
      strike_price: 300,
      image: "",
      image_scale: 1,
      video_url: "",
      stock: 30,
      buffer_stock: 5,
      low_stock_threshold: 5,
      high_stock_threshold: 100,
      validity: "6 Months from MFD",
      is_cod_allowed: true,
      is_online_allowed: true,
      delivery_partner: "ST Courier Express (Glass Safe Fragile)",
      status: "ACTIVE",
      variants: [
        { id: `var-${Date.now()}`, variant_name: "Standard Pack", sku: `PO-NEW-${Date.now().toString().slice(-4)}`, price: 250, strike_price: 300, quantity: 30 }
      ],
    });
    setEditModalOpen(true);
  };

  // Close Edit Modal
  const handleCloseEditModal = () => {
    setEditModalOpen(false);
    setEditFormData(null);
  };

  // ─────────────────────────────────────────────────────────────
  // SAVE PRODUCT FORM
  // ─────────────────────────────────────────────────────────────
  const handleSaveModalForm = async () => {
    if (!editFormData || !editFormData.name.trim()) {
      showToast?.("Product title is required!");
      return;
    }

    if (editFormData.isCombo) {
      let updatedAllCombos;
      if (editFormData.isNew) {
        updatedAllCombos = [
          {
            ...editFormData,
            items: editFormData.description,
            originalPrice: Number(editFormData.strike_price),
            savings: `Save ₹${Math.max(0, Number(editFormData.strike_price) - Number(editFormData.price))}`,
          },
          ...allCombos,
        ];
      } else {
        updatedAllCombos = allCombos.map((c) =>
          c.id === editFormData.id
            ? {
                ...c,
                name: editFormData.name,
                tamil: editFormData.tamil_name,
                subtitle: editFormData.subtitle,
                items: editFormData.description,
                price: Number(editFormData.price),
                originalPrice: Number(editFormData.strike_price),
                savings: `Save ₹${Math.max(0, Number(editFormData.strike_price) - Number(editFormData.price))}`,
                badge: editFormData.badge,
                serves: editFormData.serves,
                image: editFormData.image,
                image_scale: Number(editFormData.image_scale || 1),
                video_url: editFormData.video_url,
                stock: Number(editFormData.stock),
                buffer_stock: Number(editFormData.buffer_stock),
                low_stock_threshold: Number(editFormData.low_stock_threshold),
                high_stock_threshold: Number(editFormData.high_stock_threshold),
                validity: editFormData.validity,
                is_cod_allowed: editFormData.is_cod_allowed,
                is_online_allowed: editFormData.is_online_allowed,
                delivery_partner: editFormData.delivery_partner,
                status: editFormData.status,
                available_days: editFormData.available_days || [...DAYS_OF_WEEK],
                variants: editFormData.variants,
              }
            : c
        );
      }

      const monthlyCombos = updatedAllCombos.filter((c) => c.group === "monthly");
      const weeklyCombos = updatedAllCombos.filter((c) => c.group === "weekly");
      const valueCombos = updatedAllCombos.filter((c) => c.group !== "monthly" && c.group !== "weekly");

      await saveCMSSection?.("combosSection", {
        ...cmsData?.combosSection,
        allCombos: updatedAllCombos,
        monthlyCombos,
        weeklyCombos,
        valueCombos,
      });

      showToast?.(`Combo "${editFormData.name}" saved! Client storefront updated.`);
    } else {
      const primaryVar = editFormData.variants?.[0] || {};
      const primaryPrice = Number(primaryVar.price) || 0;
      const primaryStrikePrice = Number(primaryVar.strike_price) || Math.round(primaryPrice * 1.15);

      const payload = {
        name: editFormData.name,
        tamil: editFormData.tamil_name,
        tamil_name: editFormData.tamil_name,
        category: editFormData.category,
        subcategory: editFormData.subcategory,
        available_days: Array.isArray(editFormData.available_days) && editFormData.available_days.length > 0
          ? editFormData.available_days
          : [...DAYS_OF_WEEK],
        brand: editFormData.brand,
        description: editFormData.description,
        price: primaryPrice,
        originalPrice: primaryStrikePrice,
        strike_price: primaryStrikePrice,
        image: editFormData.image,
        image_scale: Number(editFormData.image_scale || 1),
        video_url: editFormData.video_url,
        stock: Number(editFormData.stock),
        stock_quantity: Number(editFormData.stock),
        total_stock: Number(editFormData.stock),
        in_stock: Number(editFormData.stock) > 0,
        inStock: Number(editFormData.stock) > 0,
        buffer_stock: Number(editFormData.buffer_stock),
        low_stock_threshold: Number(editFormData.low_stock_threshold),
        high_stock_threshold: Number(editFormData.high_stock_threshold),
        validity: editFormData.validity,
        is_cod_allowed: editFormData.is_cod_allowed,
        is_online_allowed: editFormData.is_online_allowed,
        delivery_partner: editFormData.delivery_partner,
        status: Number(editFormData.stock) <= 0 ? "OUT_OF_STOCK" : (editFormData.status || "ACTIVE"),
        variants: editFormData.variants.map((v) => ({
          ...v,
          variant_name: v.variant_name || "Standard Pack",
          sku: (v.sku || "").trim().toUpperCase(),
          price: Number(v.price) || 0,
          strike_price: v.strike_price != null && v.strike_price !== "" 
            ? Number(v.strike_price) 
            : (Number(v.price) ? Math.round(Number(v.price) * 1.15) : 0),
          quantity: Number(v.quantity) || 0,
        })),
      };

      if (editFormData.isNew) {
        await addProduct?.(payload);
        showToast?.(`New Product "${editFormData.name}" added successfully!`);
      } else {
        await updateProduct?.(editFormData.id, payload);
        showToast?.(`Product "${editFormData.name}" updated! Changes live on client view.`);
      }
    }

    setEditModalOpen(false);
    setEditFormData(null);
  };

  // Image Upload handler from device
  const handleUploadImageFromDevice = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const finalUrl = await uploadMediaAsset(
        file,
        `product_${(editFormData?.name || "item").replace(/[^a-zA-Z0-9_-]/g, "_")}`,
        OPTIMIZER_PRESETS.PRODUCT
      );
      setEditFormData((prev) => ({ ...prev, image: finalUrl }));
    } catch (err) {
      console.error("Image upload error:", err);
      alert("Failed to process image. Please try another file.");
    }
  };

  // Video Upload handler from device
  const handleUploadVideoFromDevice = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const finalUrl = await uploadMediaAsset(
        file,
        `product_video_${(editFormData?.name || "item").replace(/[^a-zA-Z0-9_-]/g, "_")}`
      );
      setEditFormData((prev) => ({ ...prev, video_url: finalUrl }));
    } catch (err) {
      console.error("Video upload error:", err);
      alert("Failed to upload video. Please try another file.");
    }
  };

  // Add new variant inside form
  const handleAddNewVariant = () => {
    if (!editFormData) return;
    const primaryVar = editFormData.variants?.[0] || {};
    const basePrice = Number(primaryVar.price) || 200;
    const baseStrikePrice = Number(primaryVar.strike_price) || Math.round(basePrice * 1.2);
    const catCode = ((editFormData.category || "HAR").slice(0, 3)).toUpperCase().replace(/[^A-Z0-9]/g, "");
    const newIndex = (editFormData.variants || []).length + 1;
    const newVar = {
      id: `var-${Date.now()}`,
      variant_name: "New Pack Size",
      sku: `PO-${catCode}-${editFormData.id || "NEW"}-${newIndex}`,
      price: basePrice,
      strike_price: baseStrikePrice,
      quantity: 15,
    };
    setEditFormData({
      ...editFormData,
      variants: [...editFormData.variants, newVar],
    });
  };

  // Remove variant inside form
  const handleRemoveVariant = (varId) => {
    if (!editFormData || editFormData.variants.length <= 1) {
      showToast?.("At least one packaging variant is required.");
      return;
    }
    setEditFormData({
      ...editFormData,
      variants: editFormData.variants.filter((v) => v.id !== varId),
    });
  };

  // Update variant field
  const handleUpdateVariantField = (varId, field, val) => {
    if (!editFormData) return;
    const updatedVariants = editFormData.variants.map((v) =>
      v.id === varId ? { ...v, [field]: val } : v
    );
    const isFirstVariant = editFormData.variants[0]?.id === varId;
    setEditFormData({
      ...editFormData,
      variants: updatedVariants,
      ...(isFirstVariant && field === "price" ? { price: Number(val) } : {}),
      ...(isFirstVariant && field === "strike_price" ? { strike_price: Number(val) } : {}),
    });
  };

  // Toggle active/draft status directly from card
  const handleToggleStatusDirectly = async (item, isCombo = false) => {
    const nextStatus = item.status === "ACTIVE" ? "DRAFT" : "ACTIVE";
    if (isCombo) {
      const updated = allCombos.map((c) =>
        c.id === item.id ? { ...c, status: nextStatus } : c
      );
      await saveCMSSection?.("combosSection", {
        ...cmsData?.combosSection,
        allCombos: updated,
        monthlyCombos: updated.filter((c) => c.group === "monthly"),
        weeklyCombos: updated.filter((c) => c.group === "weekly"),
        valueCombos: updated.filter((c) => c.group !== "monthly" && c.group !== "weekly"),
      });
      showToast?.(`Combo status set to ${nextStatus}`);
    } else {
      await updateProduct?.(item.id, {
        status: nextStatus,
        inStock: nextStatus === "ACTIVE",
        in_stock: nextStatus === "ACTIVE",
      });
      showToast?.(`Product status set to ${nextStatus}`);
    }
  };

  // Delete item
  const handleDeleteItem = async (item, isCombo = false) => {
    if (window.confirm(`Are you sure you want to delete "${item.name}"?`)) {
      if (isCombo) {
        const updated = allCombos.filter((c) => c.id !== item.id);
        await saveCMSSection?.("combosSection", {
          ...cmsData?.combosSection,
          allCombos: updated,
          monthlyCombos: updated.filter((c) => c.group === "monthly"),
          weeklyCombos: updated.filter((c) => c.group === "weekly"),
          valueCombos: updated.filter((c) => c.group !== "monthly" && c.group !== "weekly"),
        });
        showToast?.(`Combo "${item.name}" removed.`);
      } else {
        await deleteProduct?.(item.id);
        showToast?.(`Product "${item.name}" deleted.`);
      }
    }
  };

  // ─────────────────────────────────────────────────────────────
  // RENDER LEVEL 3 PRODUCT CARD
  // ─────────────────────────────────────────────────────────────
  const renderProductCard = (item, isCombo = false) => {
    const hasVideo = Boolean(item.video_url && item.video_url.trim() !== "");
    const isDraft = item.status === "DRAFT";

    const primaryVariant = Array.isArray(item.variants) && item.variants.length > 0
      ? item.variants[0]
      : {
          variant_name: item.unit || "Standard Pack",
          price: item.price || 0,
          strike_price: item.originalPrice || item.strike_price || Math.round((item.price || 0) * 1.25),
          quantity: item.stock || 25,
        };

    const savingsVal = Math.max(
      0,
      (item.strike_price || item.originalPrice || primaryVariant.strike_price || 0) -
      (item.price || primaryVariant.price || 0)
    );

    return (
      <div
        key={item.id}
        className={`bg-white rounded-3xl border transition-all duration-200 p-5 flex flex-col justify-between shadow-2xs hover:shadow-md ${
          isDraft ? "border-amber-200 bg-amber-50/15" : "border-stone-200/90"
        }`}
      >
        <div className="space-y-4">
          {/* Image & Video Top Header */}
          <div className="relative aspect-4/3 rounded-2xl bg-stone-100 overflow-hidden border border-stone-200/80 group flex items-center justify-center p-2">
            {item.image ? (
              <div
                className="w-full h-full flex items-center justify-center transition-transform duration-300"
                style={{
                  transform: `scale(${Number(item.image_scale || 1)})`,
                  transformOrigin: "center center",
                }}
              >
                <img
                  src={resolveImageUrl(item.image)}
                  alt={item.name}
                  className="max-h-full max-w-full w-auto h-auto object-contain group-hover:scale-105 transition-transform duration-300"
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                  }}
                />
              </div>
            ) : (
              <Package className="w-10 h-10 text-stone-300" />
            )}

            {/* Video Play / Upload Button */}
            {hasVideo ? (
              <button
                type="button"
                onClick={() => {
                  setActiveVideoUrl(item.video_url);
                  setVideoModalOpen(true);
                }}
                className="absolute bottom-2.5 right-2.5 px-3 py-1.5 rounded-xl bg-stone-900/85 backdrop-blur-md text-white text-[11px] font-bold flex items-center gap-1.5 shadow-lg hover:bg-[#409715] transition-colors cursor-pointer"
              >
                <Play className="w-3.5 h-3.5 fill-white" />
                <span>Watch Video</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => handleOpenEditModal(item, isCombo)}
                className="absolute bottom-2.5 right-2.5 px-2.5 py-1 rounded-xl bg-stone-900/60 backdrop-blur-md text-stone-200 text-[10px] font-bold flex items-center gap-1 hover:bg-stone-900 transition-colors cursor-pointer"
              >
                <Video className="w-3 h-3" />
                <span>+ Add Video</span>
              </button>
            )}

            {/* Group / Subcategory Pill Badge */}
            <span className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-full bg-white/95 backdrop-blur-md text-[10px] font-bold text-stone-700 shadow-xs border border-stone-200/60">
              {item.subcategory || item.category || item.groupLabel || "Pure Harvest"}
            </span>

            {/* Status Pill */}
            <span
              className={`absolute top-2.5 right-2.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                isDraft ? "bg-amber-100 text-amber-800" : "bg-[#ECF9E5] text-[#409715]"
              }`}
            >
              {isDraft ? "Draft" : "Active"}
            </span>
          </div>

          {/* Product Title & Subtitle */}
          <div>
            <h4 className="text-base font-extrabold text-stone-900 tracking-tight leading-snug">
              {item.name}
            </h4>
            {(item.tamil || item.tamil_name) && (
              <p className="text-xs text-stone-400 font-serif mt-0.5">
                {item.tamil || item.tamil_name}
              </p>
            )}
            {item.subtitle && (
              <p className="text-xs text-stone-500 font-medium mt-0.5">
                {item.subtitle}
              </p>
            )}
          </div>

          {/* Description / Items Preview */}
          <p className="text-xs text-stone-600 line-clamp-2 leading-relaxed bg-stone-50 p-2.5 rounded-xl border border-stone-100">
            {item.description || item.items || "No description provided."}
          </p>

          {/* Price & Savings Display */}
          <div className="flex items-baseline gap-2 pt-1">
            <span className="text-xl font-black text-stone-900">
              ₹{item.price || primaryVariant.price}
            </span>
            {(item.strike_price || item.originalPrice || primaryVariant.strike_price) > (item.price || primaryVariant.price) && (
              <span className="text-xs text-stone-400 line-through">
                ₹{item.strike_price || item.originalPrice || primaryVariant.strike_price}
              </span>
            )}
            {savingsVal > 0 && (
              <span className="text-[10px] font-bold text-[#409715] bg-[#ECF9E5] px-2 py-0.5 rounded-md">
                Save ₹{savingsVal}
              </span>
            )}
          </div>

          {/* Variants List in Card */}
          {Array.isArray(item.variants) && item.variants.length > 0 && (
            <div className="pt-2 border-t border-stone-100 flex flex-wrap gap-1.5">
              {item.variants.map((v, i) => (
                <span
                  key={v.id || i}
                  className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-stone-50 border border-stone-200 text-stone-600"
                >
                  {v.variant_name}: ₹{v.price} ({v.quantity ?? 10} in stock)
                </span>
              ))}
            </div>
          )}

          {/* 4 Stock & Inventory Indicators */}
          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-stone-100 text-[11px] font-medium text-stone-600">
            <div className="flex items-center gap-1.5">
              <Package className="w-3.5 h-3.5 text-[#409715]" />
              <span>
                Stock: <strong className="text-stone-900">{item.stock ?? primaryVariant.quantity ?? 25}</strong>
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-stone-400" />
              <span>Buffer: {item.buffer_stock || 5}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />
              <span>Alert: &lt;{item.low_stock_threshold || 5}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-stone-400" />
              <span className="truncate">{item.validity || "6 Months"}</span>
            </div>
          </div>

          {/* Payment & Logistics Indicators */}
          <div className="flex flex-wrap items-center gap-1.5 pt-1 text-[10px] font-bold text-stone-500">
            <span className="px-2 py-0.5 rounded-md bg-stone-100">
              {item.is_cod_allowed !== false ? "✓ COD Enabled" : "✕ Pre-paid Only"}
            </span>
            <span className="px-2 py-0.5 rounded-md bg-stone-100">
              {item.is_online_allowed !== false ? "✓ Razorpay Online" : "✕ Offline Only"}
            </span>
            <span className="px-2 py-0.5 rounded-md bg-stone-100 truncate max-w-[170px]">
              🚚 {item.delivery_partner || "ST Courier Express"}
            </span>
          </div>

          {/* Weekly 7-Day Availability Indicator */}
          <div className="pt-2 border-t border-stone-100 flex items-center gap-1.5 text-[11px] font-bold text-stone-700">
            <Calendar className="w-3.5 h-3.5 text-[#409715] shrink-0" />
            <span className="text-[10px] text-stone-500">Available:</span>
            <span className="px-2 py-0.5 rounded-md bg-[#ECF9E5] text-[#409715] text-[10px] font-black truncate">
              {formatAvailableDays(item.available_days)}
            </span>
          </div>
        </div>

        {/* Card Action Buttons */}
        <div className="mt-5 pt-3.5 border-t border-stone-100 flex items-center justify-between gap-2">
          <PermissionGuard permission="products.edit">
            <button
              type="button"
              onClick={() => handleToggleStatusDirectly(item, isCombo)}
              className={`text-xs font-bold px-3 py-1.5 rounded-xl border transition-colors cursor-pointer ${
                isDraft
                  ? "bg-[#ECF9E5] text-[#409715] border-[#B5E69A]"
                  : "bg-stone-100 text-stone-600 border-stone-200"
              }`}
            >
              {isDraft ? "Publish Active" : "Unpublish Draft"}
            </button>
          </PermissionGuard>

          <div className="flex items-center gap-1.5">
            <PermissionGuard permission="products.edit">
              <button
                type="button"
                onClick={() => handleOpenEditModal(item, isCombo)}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#409715] hover:bg-[#337A10] text-white text-xs font-extrabold transition-all cursor-pointer shadow-xs"
                title="Edit Product & Availability"
              >
                <Edit className="w-3.5 h-3.5" />
                <span>Edit</span>
              </button>
            </PermissionGuard>

            <PermissionGuard permission="products.delete">
              <button
                type="button"
                onClick={() => handleDeleteItem(item, isCombo)}
                className="p-1.5 rounded-xl text-stone-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                title="Delete item"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </PermissionGuard>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6 font-sans">
      {/* ─────────────────────────────────────────────────────────────
          1. TOP NAVIGATION SEGMENT TABS & FILTERS BAR
         ───────────────────────────────────────────────────────────── */}
      <div className="bg-white rounded-3xl p-5 border border-stone-200/90 shadow-xs space-y-4">
        
        {/* Sub-Tab Selector: All Products vs Value Added Combos */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-stone-100">
          <div className="flex items-center gap-2 p-1.5 bg-stone-100/90 rounded-2xl border border-stone-200/80 shadow-2xs">
            <button
              type="button"
              onClick={() => {
                setActiveSegment("all_products");
                setSelectedCatFilter("all");
              }}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
                activeSegment === "all_products"
                  ? "bg-[#409715] text-white shadow-xs"
                  : "text-stone-600 hover:text-stone-900 hover:bg-white/60"
              }`}
            >
              <Boxes className="w-4 h-4" />
              <span>All Products ({products.length})</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setActiveSegment("value_added_combos");
                setSelectedCatFilter("all");
              }}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
                activeSegment === "value_added_combos"
                  ? "bg-[#409715] text-white shadow-xs"
                  : "text-stone-600 hover:text-stone-900 hover:bg-white/60"
              }`}
            >
              <Sparkles className="w-4 h-4 text-amber-300" />
              <span>Value Added Combos (8)</span>
            </button>
          </div>

          <PermissionGuard permission={catalogLevel === 3 ? "products.create" : "categories.manage"}>
            {activeSegment === "all_products" ? (
              searchQuery ? (
                <button
                  type="button"
                  onClick={() => handleOpenCreateModal(false)}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#409715] text-white text-xs font-extrabold hover:bg-[#337A10] transition-colors cursor-pointer shadow-xs whitespace-nowrap self-start sm:self-auto"
                >
                  <Plus className="w-4 h-4 stroke-[2.5]" />
                  <span>+ Add Product</span>
                </button>
              ) : catalogLevel === 1 ? (
                <button
                  type="button"
                  onClick={handleOpenCreateCategory}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#409715] text-white text-xs font-extrabold hover:bg-[#337A10] transition-colors cursor-pointer shadow-xs whitespace-nowrap self-start sm:self-auto"
                >
                  <FolderPlus className="w-4 h-4 stroke-[2.5]" />
                  <span>+ Add Category</span>
                </button>
              ) : catalogLevel === 2 ? (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleOpenCreateModal(false)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-stone-200 text-stone-700 hover:text-[#409715] hover:border-[#409715] text-xs font-bold transition-colors cursor-pointer shadow-2xs whitespace-nowrap"
                    title={`Add product directly to ${selectedCategory}`}
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>+ Add Product</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleOpenCreateSubcategory}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#409715] text-white text-xs font-extrabold hover:bg-[#337A10] transition-colors cursor-pointer shadow-xs whitespace-nowrap"
                  >
                    <FolderPlus className="w-4 h-4 stroke-[2.5]" />
                    <span>+ Add Subcategory</span>
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => handleOpenCreateModal(false)}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#409715] text-white text-xs font-extrabold hover:bg-[#337A10] transition-colors cursor-pointer shadow-xs whitespace-nowrap self-start sm:self-auto"
                >
                  <Plus className="w-4 h-4 stroke-[2.5]" />
                  <span>
                    {selectedSubcategory ? `+ Add Product to ${selectedSubcategory}` : "+ Add Product"}
                  </span>
                </button>
              )
            ) : (
              <button
                type="button"
                onClick={() => handleOpenCreateModal(true)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#409715] text-white text-xs font-extrabold hover:bg-[#337A10] transition-colors cursor-pointer shadow-xs whitespace-nowrap self-start sm:self-auto"
              >
                <Plus className="w-4 h-4 stroke-[2.5]" />
                <span>Add Value Added Combo</span>
              </button>
            )}
          </PermissionGuard>
        </div>

        {/* Filter Controls Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400" />
            <input
              type="text"
              placeholder={
                activeSegment === "all_products"
                  ? "Search products by title, Tamil name, or category..."
                  : "Search combos by title, inclusions, or bundle tier..."
              }
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 text-xs bg-stone-50 border border-stone-200 rounded-xl focus:outline-hidden focus:border-[#409715]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-700"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            {activeSegment === "all_products" ? (
              <select
                value={selectedCatFilter}
                onChange={(e) => handleTopFilterChange(e.target.value)}
                className="px-3.5 py-2 text-xs font-medium bg-stone-50 border border-stone-200 rounded-xl text-stone-700 cursor-pointer focus:outline-hidden"
              >
                <option value="all">All Product Categories</option>
                {activeCatalogCategories.map((c) => (
                  <option key={c.id} value={c.name.toLowerCase()}>
                    {c.name}
                  </option>
                ))}
              </select>
            ) : (
              <select
                value={selectedCatFilter}
                onChange={(e) => setSelectedCatFilter(e.target.value)}
                className="px-3.5 py-2 text-xs font-medium bg-stone-50 border border-stone-200 rounded-xl text-stone-700 cursor-pointer focus:outline-hidden"
              >
                <option value="all">All 8 Combo Groups</option>
                <option value="monthly">Monthly Ration Kits (3)</option>
                <option value="weekly">Weekly Cooking Duos (2)</option>
                <option value="value">Heritage Sweetener & Trio (3)</option>
              </select>
            )}
          </div>
        </div>

        {/* ─────────────────────────────────────────────────────────────
            BREADCRUMB NAVIGATION BAR (FOR 3-LEVEL PRODUCT CATALOG)
           ───────────────────────────────────────────────────────────── */}
        {activeSegment === "all_products" && !searchQuery && (
          <div className="bg-stone-50/90 border border-stone-200/80 rounded-2xl p-3 sm:px-4 py-2.5 flex items-center justify-between gap-3 flex-wrap shadow-2xs">
            {/* Breadcrumb Trail */}
            <div className="flex items-center gap-2 text-xs font-bold text-stone-600 flex-wrap">
              <button
                type="button"
                onClick={handleBackToCategories}
                className={`hover:text-[#409715] transition-colors cursor-pointer flex items-center gap-1.5 ${
                  catalogLevel === 1 ? "text-stone-900 font-extrabold" : "text-stone-500"
                }`}
              >
                <FolderTree className="w-3.5 h-3.5 text-[#409715]" />
                <span>All Categories</span>
              </button>

              {catalogLevel >= 2 && selectedCategory && (
                <>
                  <ChevronRight className="w-3.5 h-3.5 text-stone-400" />
                  <button
                    type="button"
                    onClick={handleBackToSubcategories}
                    className={`hover:text-[#409715] transition-colors cursor-pointer ${
                      catalogLevel === 2 ? "text-stone-900 font-extrabold" : "text-stone-500"
                    }`}
                  >
                    {selectedCategory}
                  </button>
                </>
              )}

              {catalogLevel === 3 && selectedSubcategory && (
                <>
                  <ChevronRight className="w-3.5 h-3.5 text-stone-400" />
                  <span className="text-[#409715] font-black">
                    {selectedSubcategory}
                  </span>
                </>
              )}
            </div>

            {/* Contextual Back Button & Level Tag */}
            <div className="flex items-center gap-2">
              {catalogLevel === 2 && (
                <button
                  type="button"
                  onClick={handleBackToCategories}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-stone-200 text-stone-700 hover:text-stone-900 hover:border-stone-300 text-xs font-bold transition-all shadow-2xs cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>← Back to Categories</span>
                </button>
              )}

              {catalogLevel === 3 && (
                <button
                  type="button"
                  onClick={handleBackToSubcategories}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-stone-200 text-stone-700 hover:text-stone-900 hover:border-stone-300 text-xs font-bold transition-all shadow-2xs cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>← Back to {selectedCategory}</span>
                </button>
              )}

              <span className="px-2.5 py-1 rounded-lg bg-white border border-stone-200/90 text-stone-600 text-[11px] font-semibold">
                {catalogLevel === 1 && `Level 1: ${activeCatalogCategories.length} Main Categories`}
                {catalogLevel === 2 && `Level 2: Subcategories inside ${selectedCategory}`}
                {catalogLevel === 3 && `Level 3: Products in ${selectedSubcategory}`}
              </span>
            </div>
          </div>
        )}

        {/* Search Results Alert Notice */}
        {activeSegment === "all_products" && searchQuery && (
          <div className="bg-[#ECF9E5] border border-[#B5E69A] rounded-2xl p-3 px-4 flex items-center justify-between text-xs text-[#409715] font-bold">
            <span>
              🔍 Showing search results for "{searchQuery}" ({searchResults.length} products found)
            </span>
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="text-xs font-extrabold underline hover:text-stone-900 cursor-pointer"
            >
              Clear Search & Return to Catalog Flow
            </button>
          </div>
        )}
      </div>

      {/* ─────────────────────────────────────────────────────────────
          2. MAIN CATALOG CONTENT AREA
         ───────────────────────────────────────────────────────────── */}
      {activeSegment === "value_added_combos" ? (
        /* Value Added Combos View (8 Master Combos) */
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredCombos.map((item) => renderProductCard(item, true))}
        </div>
      ) : searchQuery ? (
        /* Global Search Results View */
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {searchResults.length > 0 ? (
            searchResults.map((item) => renderProductCard(item, false))
          ) : (
            <div className="col-span-full py-12 text-center bg-white rounded-3xl border border-stone-200 p-8">
              <Package className="w-12 h-12 text-stone-300 mx-auto mb-3" />
              <h4 className="text-base font-extrabold text-stone-800">No products match "{searchQuery}"</h4>
              <p className="text-xs text-stone-500 mt-1">Try another keyword or clear search to browse by category.</p>
            </div>
          )}
        </div>
      ) : catalogLevel === 1 ? (
        /* ─────────────────────────────────────────────────────────────
           LEVEL 1: MAIN CATEGORY CARDS (4 EXACT CATEGORIES)
           ───────────────────────────────────────────────────────────── */
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
          {activeCatalogCategories.map((cat) => {
            const subcats = activeCatalogSubcategories[cat.name] || [];
            const catProducts = products.filter(
              (p) => normalizeCategoryDynamic(p.category) === cat.name
            );
            const activeCount = catProducts.filter((p) => p.status !== "DRAFT").length;
            const totalStock = catProducts.reduce(
              (sum, p) => sum + (Number(p.stock) || 0),
              0
            );

            // Active image & metadata (respecting admin edits)
            const catOverride = categoryOverrides[cat.name] || {};
            const displayImage = catOverride.image || cat.image;
            const displayTamil = catOverride.tamil || cat.tamil;
            const displaySubtitle = catOverride.subtitle || cat.subtitle;
            const displayDesc = catOverride.description || cat.description;

            return (
              <div
                key={cat.id}
                onClick={() => handleSelectCategory(cat.name)}
                className="bg-white rounded-3xl border border-stone-200/90 hover:border-[#409715]/60 transition-all duration-200 p-5 flex flex-col justify-between shadow-2xs hover:shadow-lg cursor-pointer group"
              >
                <div className="space-y-4">
                  {/* Category Image Viewport */}
                  <div className="relative aspect-4/3 rounded-2xl bg-stone-100 overflow-hidden border border-stone-200/80 flex items-center justify-center">
                    <img
                      src={resolveImageUrl(displayImage)}
                      alt={cat.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      onError={(e) => {
                        e.currentTarget.style.display = "none";
                      }}
                    />

                    {/* Badge Top Left */}
                    <span className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-full bg-white/95 backdrop-blur-md text-[10px] font-bold text-stone-700 shadow-xs border border-stone-200/60">
                      Primary Category
                    </span>

                    {/* Badge Top Right */}
                    <span className="absolute top-2.5 right-2.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#ECF9E5] text-[#409715]">
                      Active
                    </span>

                    {/* Change Category Image Quick Action Button */}
                    <PermissionGuard permission="categories.manage">
                      <button
                        type="button"
                        onClick={(e) => handleOpenEditCategory(cat, e)}
                        className="absolute bottom-2.5 left-2.5 px-2.5 py-1 rounded-xl bg-stone-900/80 hover:bg-[#409715] text-white text-[10px] font-bold flex items-center gap-1.5 shadow-md backdrop-blur-md transition-colors cursor-pointer z-10"
                        title="Change Category Cover Photo"
                      >
                        <Camera className="w-3 h-3 text-emerald-300" />
                        <span>Change Image</span>
                      </button>
                    </PermissionGuard>

                    {/* Subcategories Count Overlay */}
                    <span className="absolute bottom-2.5 right-2.5 px-2.5 py-1 rounded-xl bg-stone-900/80 backdrop-blur-md text-white text-[10px] font-bold flex items-center gap-1 shadow-md">
                      <Layers className="w-3 h-3 text-emerald-400" />
                      <span>{subcats.length} {subcats.length === 1 ? "Subcategory" : "Subcategories"}</span>
                    </span>
                  </div>

                  {/* Title & Tamil Name */}
                  <div>
                    <h4 className="text-base font-extrabold text-stone-900 group-hover:text-[#409715] transition-colors tracking-tight leading-snug">
                      {cat.name}
                    </h4>
                    {displayTamil && (
                      <p className="text-xs text-stone-400 font-serif mt-0.5">
                        {displayTamil}
                      </p>
                    )}
                    {displaySubtitle && (
                      <p className="text-xs text-stone-500 font-medium mt-0.5">
                        {displaySubtitle}
                      </p>
                    )}
                  </div>

                  {/* Description */}
                  <p className="text-xs text-stone-600 line-clamp-2 leading-relaxed bg-stone-50 p-2.5 rounded-xl border border-stone-100">
                    {displayDesc}
                  </p>

                  {/* Small Subcategory Pills */}
                  <div className="pt-2 border-t border-stone-100 flex flex-wrap gap-1.5">
                    {subcats.map((sub) => (
                      <span
                        key={sub.id}
                        className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-[#ECF9E5] text-[#409715] border border-[#B5E69A]/60"
                      >
                        {sub.name}
                      </span>
                    ))}
                  </div>

                  {/* Stock & Active Products Summary */}
                  <div className="grid grid-cols-2 gap-2 pt-2 border-t border-stone-100 text-[11px] font-medium text-stone-600">
                    <div className="flex items-center gap-1.5">
                      <Package className="w-3.5 h-3.5 text-[#409715]" />
                      <span>
                        Active: <strong className="text-stone-900">{activeCount} Products</strong>
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <ShieldCheck className="w-3.5 h-3.5 text-stone-400" />
                      <span>Stock: <strong className="text-stone-900">{totalStock} Units</strong></span>
                    </div>
                  </div>
                </div>

                {/* Explore Action Button + Edit Category Button */}
                <div className="mt-5 pt-3.5 border-t border-stone-100 flex items-center gap-2">
                  <div className="flex-1 py-2 px-3 rounded-xl bg-stone-50 group-hover:bg-[#ECF9E5] text-stone-700 group-hover:text-[#409715] text-xs font-extrabold flex items-center justify-center gap-1.5 transition-colors border border-stone-200/80 group-hover:border-[#409715]/30 shadow-2xs">
                    <span>Explore Subcategories</span>
                    <ChevronRight className="w-3.5 h-3.5 stroke-[2.5]" />
                  </div>

                  <PermissionGuard permission="categories.manage">
                    <button
                      type="button"
                      onClick={(e) => handleOpenEditCategory(cat, e)}
                      className="p-2 rounded-xl bg-stone-100 hover:bg-[#ECF9E5] text-stone-600 hover:text-[#409715] border border-stone-200 transition-colors cursor-pointer shrink-0 shadow-2xs"
                      title="Edit Category Cover Image & Info"
                    >
                      <Edit className="w-3.5 h-3.5" />
                    </button>
                  </PermissionGuard>
                </div>
              </div>
            );
          })}
        </div>
      ) : catalogLevel === 2 ? (
        /* ─────────────────────────────────────────────────────────────
           LEVEL 2: SUBCATEGORY CARDS (INSIDE SELECTED CATEGORY)
           ───────────────────────────────────────────────────────────── */
        <div className="space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div>
              <h3 className="text-sm font-extrabold text-stone-800">
                Subcategories under <span className="text-[#409715]">{selectedCategory}</span>
              </h3>
              <span className="text-xs font-semibold text-stone-500">
                Select a subcategory to view products and manage inventory
              </span>
            </div>

            {/* Quick Edit Current Category Image */}
            <PermissionGuard permission="categories.manage">
              {(() => {
                const currentCatObj = activeCatalogCategories.find((c) => c.name === selectedCategory);
                if (!currentCatObj) return null;
                return (
                  <button
                    type="button"
                    onClick={(e) => handleOpenEditCategory(currentCatObj, e)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-stone-200 hover:border-[#409715] text-stone-700 hover:text-[#409715] text-xs font-bold transition-all shadow-2xs cursor-pointer"
                  >
                    <Camera className="w-3.5 h-3.5 text-[#409715]" />
                    <span>Edit {selectedCategory} Cover Photo</span>
                  </button>
                );
              })()}
            </PermissionGuard>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {(activeCatalogSubcategories[selectedCategory] || []).map((subcat) => {
              const subProducts = products.filter(
                (p) =>
                  normalizeCategoryDynamic(p.category) === selectedCategory &&
                  normalizeSubcategoryDynamic(p.subcategory, p.category, p.name) === subcat.name
              );
              const activeCount = subProducts.filter((p) => p.status !== "DRAFT").length;
              const totalStock = subProducts.reduce(
                (sum, p) => sum + (Number(p.stock) || 0),
                0
              );

              // Subcategory custom image override
              const subKey = `${selectedCategory}_${subcat.name}`;
              const subOverride = subcategoryOverrides[subKey] || {};
              const displaySubImage = subOverride.image || subcat.image;
              const displaySubTamil = subOverride.tamil || subcat.tamil;
              const displaySubDesc = subOverride.description || subcat.description;

              return (
                <div
                  key={subcat.id}
                  onClick={() => handleSelectSubcategory(subcat.name)}
                  className="bg-white rounded-3xl border border-stone-200/90 hover:border-[#409715]/60 transition-all duration-200 p-5 flex flex-col justify-between shadow-2xs hover:shadow-lg cursor-pointer group"
                >
                  <div className="space-y-4">
                    {/* Subcategory Image Viewport */}
                    <div className="relative aspect-4/3 rounded-2xl bg-stone-100 overflow-hidden border border-stone-200/80 flex items-center justify-center">
                      <img
                        src={resolveImageUrl(displaySubImage)}
                        alt={subcat.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        onError={(e) => {
                          e.currentTarget.style.display = "none";
                        }}
                      />

                      {/* Parent Category Badge Top Left */}
                      <span className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-full bg-white/95 backdrop-blur-md text-[10px] font-bold text-stone-700 shadow-xs border border-stone-200/60">
                        {subcat.parentCategory}
                      </span>

                      {/* Active Status Badge Top Right */}
                      <span className="absolute top-2.5 right-2.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#ECF9E5] text-[#409715]">
                        Active
                      </span>

                      {/* Change Subcategory Image Quick Action */}
                      <PermissionGuard permission="categories.manage">
                        <button
                          type="button"
                          onClick={(e) => handleOpenEditSubcategory(subcat, e)}
                          className="absolute bottom-2.5 left-2.5 px-2.5 py-1 rounded-xl bg-stone-900/80 hover:bg-[#409715] text-white text-[10px] font-bold flex items-center gap-1.5 shadow-md backdrop-blur-md transition-colors cursor-pointer z-10"
                          title="Change Subcategory Cover Photo"
                        >
                          <Camera className="w-3 h-3 text-emerald-300" />
                          <span>Change Image</span>
                        </button>
                      </PermissionGuard>

                      {/* Product Count Overlay */}
                      <span className="absolute bottom-2.5 right-2.5 px-2.5 py-1 rounded-xl bg-stone-900/80 backdrop-blur-md text-white text-[10px] font-bold flex items-center gap-1 shadow-md">
                        <Package className="w-3 h-3 text-emerald-400" />
                        <span>{subProducts.length} {subProducts.length === 1 ? "Product" : "Products"}</span>
                      </span>
                    </div>

                    {/* Title & Tamil Name */}
                    <div>
                      <h4 className="text-base font-extrabold text-stone-900 group-hover:text-[#409715] transition-colors tracking-tight leading-snug">
                        {subcat.name}
                      </h4>
                      {displaySubTamil && (
                        <p className="text-xs text-stone-400 font-serif mt-0.5">
                          {displaySubTamil}
                        </p>
                      )}
                    </div>

                    {/* Description */}
                    <p className="text-xs text-stone-600 line-clamp-2 leading-relaxed bg-stone-50 p-2.5 rounded-xl border border-stone-100">
                      {displaySubDesc}
                    </p>

                    {/* Sample Inclusions List Pills */}
                    {Array.isArray(subcat.sampleProducts) && (
                      <div className="pt-2 border-t border-stone-100 flex flex-wrap gap-1.5">
                        {subcat.sampleProducts.map((pName, i) => (
                          <span
                            key={i}
                            className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-stone-50 border border-stone-200 text-stone-600"
                          >
                            {pName}
                          </span>
                        ))}
                      </div>
                    )}

                    {/* Stock & Products Metric */}
                    <div className="grid grid-cols-2 gap-2 pt-2 border-t border-stone-100 text-[11px] font-medium text-stone-600">
                      <div className="flex items-center gap-1.5">
                        <Package className="w-3.5 h-3.5 text-[#409715]" />
                        <span>
                          Active: <strong className="text-stone-900">{activeCount} Items</strong>
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <ShieldCheck className="w-3.5 h-3.5 text-stone-400" />
                        <span>Stock: <strong className="text-stone-900">{totalStock} Units</strong></span>
                      </div>
                    </div>
                  </div>

                  {/* View Products Action Button + Edit Button */}
                  <div className="mt-5 pt-3.5 border-t border-stone-100 flex items-center gap-2">
                    <div className="flex-1 py-2 px-3 rounded-xl bg-stone-50 group-hover:bg-[#ECF9E5] text-stone-700 group-hover:text-[#409715] text-xs font-extrabold flex items-center justify-center gap-1.5 transition-colors border border-stone-200/80 group-hover:border-[#409715]/30 shadow-2xs">
                      <span>View Products in Subcategory</span>
                      <ChevronRight className="w-3.5 h-3.5 stroke-[2.5]" />
                    </div>

                    <PermissionGuard permission="categories.manage">
                      <button
                        type="button"
                        onClick={(e) => handleOpenEditSubcategory(subcat, e)}
                        className="p-2 rounded-xl bg-stone-100 hover:bg-[#ECF9E5] text-stone-600 hover:text-[#409715] border border-stone-200 transition-colors cursor-pointer shrink-0 shadow-2xs"
                        title="Edit Subcategory Image & Info"
                      >
                        <Edit className="w-3.5 h-3.5" />
                      </button>
                    </PermissionGuard>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        /* ─────────────────────────────────────────────────────────────
           LEVEL 3: PRODUCT CARDS (INSIDE SELECTED SUBCATEGORY)
           ───────────────────────────────────────────────────────────── */
        <div className="space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div>
              <h3 className="text-sm font-extrabold text-stone-800">
                Products in <span className="text-[#409715]">{selectedSubcategory}</span>
              </h3>
              <p className="text-xs text-stone-500 font-medium">
                Parent Category: {selectedCategory} • All existing editing, pricing, and 7-day availability features enabled
              </p>
            </div>

            <PermissionGuard permission="products.create">
              <button
                type="button"
                onClick={() => handleOpenCreateModal(false)}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#409715] hover:bg-[#337A10] text-white text-xs font-extrabold transition-all cursor-pointer shadow-xs"
              >
                <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                <span>+ Add Product to this Subcategory</span>
              </button>
            </PermissionGuard>
          </div>

          {(() => {
            const level3Products = products.filter(
              (p) =>
                normalizeCategoryDynamic(p.category) === selectedCategory &&
                normalizeSubcategoryDynamic(p.subcategory, p.category, p.name) === selectedSubcategory
            );

            if (level3Products.length === 0) {
              return (
                <div className="py-12 text-center bg-white rounded-3xl border border-stone-200 p-8 space-y-3">
                  <Package className="w-12 h-12 text-stone-300 mx-auto" />
                  <h4 className="text-base font-extrabold text-stone-800">
                    No products added to "{selectedSubcategory}" yet.
                  </h4>
                  <p className="text-xs text-stone-500 max-w-md mx-auto">
                    Click the button below to add the first product into this subcategory with custom pricing, variants, and weekly availability schedule.
                  </p>
                  <button
                    type="button"
                    onClick={() => handleOpenCreateModal(false)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#409715] text-white text-xs font-extrabold hover:bg-[#337A10] transition-colors cursor-pointer shadow-xs"
                  >
                    <Plus className="w-4 h-4 stroke-[2.5]" />
                    <span>+ Add Product Now</span>
                  </button>
                </div>
              );
            }

            return (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {level3Products.map((item) => renderProductCard(item, false))}
              </div>
            );
          })()}
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          3. DEDICATED FOCUSED PRODUCT EDIT MODAL WINDOW
         ───────────────────────────────────────────────────────────── */}
      {editModalOpen && editFormData && (
        <div className="fixed inset-0 z-50 bg-stone-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-5xl w-full border border-stone-200 shadow-2xl p-5 sm:p-7 space-y-6 my-6 max-h-[92vh] flex flex-col animate-in fade-in zoom-in-95 duration-150">
            
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-4 border-b border-stone-100 shrink-0">
              <div className="flex items-center gap-3">
                <span className="p-2.5 bg-[#ECF9E5] text-[#409715] rounded-2xl">
                  <Edit className="w-5 h-5" />
                </span>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-lg font-black text-stone-900">
                      {editFormData.isNew
                        ? (editFormData.isCombo ? "Add Value Added Combo" : "Add New Product")
                        : `Edit: ${editFormData.name || "Product"}`}
                    </h3>
                    {!editFormData.isNew && (
                      <span className="px-2.5 py-0.5 rounded-lg bg-emerald-50 border border-emerald-300 text-emerald-800 font-mono text-xs font-black shadow-2xs">
                        Product ID: #{editFormData.id}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-stone-500 font-medium">
                    All 9 options in one unified view. Edits sync immediately to client storefront and cart.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleCloseEditModal}
                className="p-2 text-stone-400 hover:text-stone-700 hover:bg-stone-100 rounded-xl cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body: 2-Column Responsive Layout */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 overflow-y-auto pr-1 flex-1">
              
              {/* LEFT COLUMN: LIVE STOREFRONT PRODUCT CARD PREVIEW */}
              <div className="lg:col-span-5 space-y-3">
                <div className="flex items-center justify-between px-1">
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-stone-500 flex items-center gap-1.5">
                    <Eye className="w-3.5 h-3.5 text-[#409715]" />
                    <span>Live Customer Card Preview</span>
                  </span>
                  <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
                    Auto-Updates
                  </span>
                </div>

                {/* Simulated Product Card */}
                <div className="bg-white rounded-3xl border border-stone-200 shadow-sm p-4 space-y-3 sticky top-0">
                  {/* Image Viewport */}
                  <div className="relative aspect-4/3 rounded-2xl bg-stone-50 overflow-hidden border border-stone-200/70 flex items-center justify-center p-2">
                    {editFormData.image ? (
                      <div
                        className="w-full h-full flex items-center justify-center transition-transform duration-200"
                        style={{
                          transform: `scale(${Number(editFormData.image_scale || 1)})`,
                          transformOrigin: "center center",
                        }}
                      >
                        <img
                          src={resolveImageUrl(editFormData.image)}
                          alt={editFormData.name}
                          className="max-h-full max-w-full w-auto h-auto object-contain"
                          onError={(e) => {
                            e.currentTarget.style.display = "none";
                          }}
                        />
                      </div>
                    ) : (
                      <Package className="w-10 h-10 text-stone-300" />
                    )}
                    <span className="absolute top-2 left-2 px-2.5 py-0.5 rounded-full bg-white/95 text-[10px] font-bold text-stone-700 shadow-2xs">
                      {editFormData.subcategory || editFormData.category || editFormData.group || "Harvest"}
                    </span>
                    <span className="absolute top-2 right-2 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#ECF9E5] text-[#409715]">
                      {editFormData.status || "ACTIVE"}
                    </span>
                    {editFormData.video_url && (
                      <span className="absolute bottom-2 right-2 px-2 py-1 rounded-lg bg-stone-900/80 text-white text-[10px] font-bold flex items-center gap-1">
                        <Play className="w-3 h-3 fill-white" /> Video Attached
                      </span>
                    )}
                  </div>

                  {/* Quick Card Image Zoom Bar */}
                  {editFormData.image && (
                    <div className="flex items-center justify-between p-2.5 bg-emerald-50/60 rounded-2xl border border-emerald-200/80 text-xs">
                      <div className="flex items-center gap-1.5">
                        <ZoomIn className="w-3.5 h-3.5 text-[#409715]" />
                        <span className="font-extrabold text-[#1D4708] text-[11px]">Card Image Fit:</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setEditFormData((prev) => ({
                            ...prev,
                            image_scale: Math.max(0.5, Number(((prev.image_scale || 1) - 0.05).toFixed(2))),
                          }))}
                          className="w-6 h-6 rounded-lg bg-white border border-stone-200 hover:border-[#409715] hover:bg-stone-50 flex items-center justify-center font-bold text-stone-700 cursor-pointer shadow-2xs transition-all active:scale-95"
                          title="Zoom Out (-5%)"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="font-mono font-bold text-[#409715] text-[11px] w-11 text-center bg-white px-1 py-0.5 rounded border border-emerald-300">
                          {Math.round((editFormData.image_scale || 1) * 100)}%
                        </span>
                        <button
                          type="button"
                          onClick={() => setEditFormData((prev) => ({
                            ...prev,
                            image_scale: Math.min(2.5, Number(((prev.image_scale || 1) + 0.05).toFixed(2))),
                          }))}
                          className="w-6 h-6 rounded-lg bg-white border border-stone-200 hover:border-[#409715] hover:bg-stone-50 flex items-center justify-center font-bold text-stone-700 cursor-pointer shadow-2xs transition-all active:scale-95"
                          title="Zoom In (+5%)"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditFormData((prev) => ({ ...prev, image_scale: 1.0 }))}
                          className="px-2 py-0.5 rounded-lg text-[10px] font-bold text-stone-600 hover:text-stone-900 bg-white border border-stone-200 hover:border-stone-400 cursor-pointer transition-all"
                          title="Reset to 100%"
                        >
                          Reset
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Title & Tamil */}
                  <div>
                    <h4 className="text-sm font-extrabold text-stone-900 leading-snug line-clamp-1">
                      {editFormData.name || "Product Name"}
                    </h4>
                    {editFormData.tamil_name && (
                      <p className="text-xs text-stone-500 font-serif">{editFormData.tamil_name}</p>
                    )}
                  </div>

                  {/* Price & Savings */}
                  {(() => {
                    const activeVar = editFormData.variants?.[0] || {};
                    const curPrice = Number(activeVar.price) || Number(editFormData.price) || 0;
                    const curStrike = Number(activeVar.strike_price) || Number(editFormData.strike_price) || 0;
                    const curSku = activeVar.sku || "";

                    return (
                      <div className="space-y-1.5 pt-1 border-t border-stone-100">
                        <div className="flex items-baseline gap-2">
                          <span className="text-lg font-black text-stone-900">
                            ₹{curPrice}
                          </span>
                          {curStrike > curPrice && (
                            <span className="text-xs text-stone-400 line-through">
                              ₹{curStrike}
                            </span>
                          )}
                          {curStrike > curPrice && (
                            <span className="text-[10px] font-bold text-[#409715] bg-[#ECF9E5] px-2 py-0.5 rounded-md">
                              Save ₹{curStrike - curPrice}
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-2 text-[10px] font-mono text-stone-500 font-semibold">
                          <span>ID: <strong>#{editFormData.id || "NEW"}</strong></span>
                          {curSku && <span>• SKU: <strong>{curSku}</strong></span>}
                        </div>
                      </div>
                    );
                  })()}

                  {/* Description preview */}
                  <p className="text-[11px] text-stone-600 line-clamp-2 bg-stone-50 p-2 rounded-xl">
                    {editFormData.description || "Fresh farm harvest..."}
                  </p>

                  {/* Stock & Validity badges */}
                  <div className="grid grid-cols-2 gap-2 text-[10px] font-medium text-stone-600 pt-1">
                    <div className="flex items-center gap-1">
                      <Package className="w-3 h-3 text-[#409715]" />
                      <span>Stock: <strong>{editFormData.stock || 0}</strong></span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Clock className="w-3 h-3 text-stone-400" />
                      <span className="truncate">{editFormData.validity || "6 Months"}</span>
                    </div>
                  </div>

                  {/* Payment pills */}
                  <div className="flex flex-wrap gap-1 pt-1 text-[9px] font-bold">
                    <span className={`px-2 py-0.5 rounded-md ${editFormData.is_cod_allowed ? "bg-emerald-50 text-emerald-700" : "bg-stone-100 text-stone-400"}`}>
                      {editFormData.is_cod_allowed ? "✓ COD Allowed" : "✕ No COD"}
                    </span>
                    <span className={`px-2 py-0.5 rounded-md ${editFormData.is_online_allowed ? "bg-blue-50 text-blue-700" : "bg-stone-100 text-stone-400"}`}>
                      {editFormData.is_online_allowed ? "✓ Online Allowed" : "✕ No Online"}
                    </span>
                  </div>

                  {/* Live Weekly Availability Badge */}
                  <div className="pt-2 border-t border-stone-100 flex items-center gap-1 text-[10px] font-bold text-[#409715]">
                    <Calendar className="w-3 h-3 shrink-0" />
                    <span>Schedule: {formatAvailableDays(editFormData.available_days)}</span>
                  </div>
                </div>
              </div>

              {/* RIGHT COLUMN: ALL 9 EDITABLE OPTIONS */}
              <div className="lg:col-span-7 space-y-6">

                {/* 1. PRODUCT TITLE & TAMIL TITLE + CATEGORY ASSIGNMENT */}
                <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200/80 space-y-3">
                  <h4 className="text-xs font-extrabold text-stone-900 flex items-center gap-2">
                    <span className="w-5 h-5 rounded-full bg-[#409715] text-white flex items-center justify-center text-[10px] font-black">1</span>
                    <span>Product Title & Tamil Name</span>
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-[11px] font-bold text-stone-700 block mb-1">Title (English) *</label>
                      <input
                        type="text"
                        value={editFormData.name}
                        onChange={(e) => setEditFormData({ ...editFormData, name: e.target.value })}
                        placeholder="e.g. Mara Chekku Groundnut Oil"
                        className="w-full px-3 py-2 text-xs bg-white border border-stone-200 rounded-xl focus:border-[#409715] font-semibold"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-bold text-stone-700 block mb-1">Tamil Title / Subtitle</label>
                      <input
                        type="text"
                        value={editFormData.tamil_name}
                        onChange={(e) => setEditFormData({ ...editFormData, tamil_name: e.target.value })}
                        placeholder="e.g. மரச்செக்கு கடலை எண்ணெய்"
                        className="w-full px-3 py-2 text-xs bg-white border border-stone-200 rounded-xl font-serif"
                      />
                    </div>
                  </div>

                  {/* Category & Subcategory Selection */}
                  {!editFormData.isCombo && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-stone-200/60">
                      <div>
                        <label className="text-[11px] font-bold text-stone-700 block mb-1">Category</label>
                        <select
                          value={editFormData.category}
                          onChange={(e) => {
                            const newCat = e.target.value;
                            const newSubcats = activeCatalogSubcategories[newCat] || [];
                            setEditFormData({
                              ...editFormData,
                              category: newCat,
                              subcategory: newSubcats[0]?.name || "General",
                            });
                          }}
                          className="w-full px-3 py-2 text-xs bg-white border border-stone-200 rounded-xl font-bold text-stone-800 focus:border-[#409715]"
                        >
                          {activeCatalogCategories.map((c) => (
                            <option key={c.id} value={c.name}>
                              {c.name}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="text-[11px] font-bold text-stone-700 block mb-1">Subcategory</label>
                        <select
                          value={editFormData.subcategory}
                          onChange={(e) => setEditFormData({ ...editFormData, subcategory: e.target.value })}
                          className="w-full px-3 py-2 text-xs bg-white border border-stone-200 rounded-xl font-bold text-stone-800 focus:border-[#409715]"
                        >
                          {(activeCatalogSubcategories[editFormData.category] || []).map((sub) => (
                            <option key={sub.id} value={sub.name}>
                              {sub.name}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  )}
                </div>

                {/* 2. DESCRIPTION */}
                <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200/80 space-y-2">
                  <h4 className="text-xs font-extrabold text-stone-900 flex items-center gap-2">
                    <span className="w-5 h-5 rounded-full bg-[#409715] text-white flex items-center justify-center text-[10px] font-black">2</span>
                    <span>Description & Heritage Inclusions</span>
                  </h4>
                  <textarea
                    rows={3}
                    value={editFormData.description}
                    onChange={(e) => setEditFormData({ ...editFormData, description: e.target.value })}
                    placeholder="Enter detailed traditional extraction notes, health benefits, and packaging notes..."
                    className="w-full px-3 py-2 text-xs bg-white border border-stone-200 rounded-xl focus:border-[#409715] leading-relaxed"
                  />
                </div>

                {/* 3. IMAGES & VIDEO UPLOAD FROM DEVICE */}
                <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200/80 space-y-3">
                  <h4 className="text-xs font-extrabold text-stone-900 flex items-center gap-2">
                    <span className="w-5 h-5 rounded-full bg-[#409715] text-white flex items-center justify-center text-[10px] font-black">3</span>
                    <span>Images & Video Upload (From Device)</span>
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {/* Image Upload & Zoom Fit Options */}
                    <div className="p-3 bg-white rounded-xl border border-stone-200 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold text-stone-700 block">Product Image</span>
                        {editFormData.image && (
                          <span className="text-[10px] font-mono font-bold text-[#409715] bg-[#ECF9E5] px-2 py-0.5 rounded-full border border-[#409715]/30">
                            Zoom: {Math.round((editFormData.image_scale || 1) * 100)}%
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="w-14 h-14 rounded-xl bg-stone-100 overflow-hidden shrink-0 border border-stone-200 flex items-center justify-center p-1 relative">
                          {editFormData.image ? (
                            <div
                              className="w-full h-full flex items-center justify-center"
                              style={{
                                transform: `scale(${editFormData.image_scale || 1})`,
                                transformOrigin: "center center",
                              }}
                            >
                              <img src={resolveImageUrl(editFormData.image)} alt="preview" className="max-h-full max-w-full w-auto h-auto object-contain" />
                            </div>
                          ) : (
                            <Package className="w-6 h-6 text-stone-300" />
                          )}
                        </div>
                        <label className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-stone-100 hover:bg-[#ECF9E5] hover:text-[#409715] text-stone-700 text-xs font-bold transition-colors cursor-pointer border border-stone-200/80">
                          <Upload className="w-3.5 h-3.5" />
                          <span>Upload From Device</span>
                          <input type="file" accept="image/*" onChange={handleUploadImageFromDevice} className="hidden" />
                        </label>
                      </div>

                      {/* Super Admin Image Zoom In / Zoom Out Control */}
                      {editFormData.image && (
                        <div className="p-2.5 bg-stone-50 rounded-xl border border-stone-200/90 space-y-2">
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-extrabold text-stone-800 flex items-center gap-1.5 text-[11px]">
                              <ZoomIn className="w-3.5 h-3.5 text-[#409715]" />
                              <span>Card Image Zoom In / Zoom Out</span>
                            </span>
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => setEditFormData((prev) => ({ ...prev, image_scale: 1.0 }))}
                                className="text-[10px] text-stone-500 hover:text-stone-800 font-bold px-1.5 py-0.5 rounded bg-white border border-stone-200 cursor-pointer"
                              >
                                Reset (100%)
                              </button>
                              <span className="font-mono font-bold text-xs text-[#409715] bg-white px-2 py-0.5 rounded border border-[#409715]/30">
                                {Math.round((editFormData.image_scale || 1) * 100)}%
                              </span>
                            </div>
                          </div>

                          {/* Slider with - and + buttons */}
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => setEditFormData((prev) => ({
                                ...prev,
                                image_scale: Math.max(0.5, Number(((prev.image_scale || 1) - 0.05).toFixed(2))),
                              }))}
                              className="w-7 h-7 rounded-lg bg-white border border-stone-200 hover:bg-stone-100 hover:border-[#409715] flex items-center justify-center font-bold text-stone-700 text-sm cursor-pointer shadow-2xs active:scale-95 transition-all"
                              title="Zoom Out (-5%)"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>

                            <input
                              type="range"
                              min="0.5"
                              max="2.5"
                              step="0.05"
                              value={editFormData.image_scale || 1}
                              onChange={(e) => {
                                const val = parseFloat(e.target.value);
                                setEditFormData((prev) => ({ ...prev, image_scale: val }));
                              }}
                              className="flex-1 accent-[#409715] cursor-pointer h-1.5 bg-stone-200 rounded-lg"
                            />

                            <button
                              type="button"
                              onClick={() => setEditFormData((prev) => ({
                                ...prev,
                                image_scale: Math.min(2.5, Number(((prev.image_scale || 1) + 0.05).toFixed(2))),
                              }))}
                              className="w-7 h-7 rounded-lg bg-white border border-stone-200 hover:bg-stone-100 hover:border-[#409715] flex items-center justify-center font-bold text-stone-700 text-sm cursor-pointer shadow-2xs active:scale-95 transition-all"
                              title="Zoom In (+5%)"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          {/* Quick presets */}
                          <div className="flex items-center gap-1.5 pt-0.5 flex-wrap">
                            <span className="text-[10px] text-stone-400 font-bold mr-1">Presets:</span>
                            {[
                              { label: "80%", val: 0.8 },
                              { label: "100%", val: 1.0 },
                              { label: "115%", val: 1.15 },
                              { label: "130%", val: 1.3 },
                              { label: "150%", val: 1.5 },
                            ].map((preset) => {
                              const active = Math.abs((editFormData.image_scale || 1) - preset.val) < 0.02;
                              return (
                                <button
                                  key={preset.label}
                                  type="button"
                                  onClick={() => setEditFormData((prev) => ({ ...prev, image_scale: preset.val }))}
                                  className={`px-2 py-0.5 rounded-md text-[10px] font-bold cursor-pointer transition-all ${
                                    active
                                      ? "bg-[#409715] text-white shadow-2xs"
                                      : "bg-white text-stone-600 border border-stone-200 hover:border-[#409715] hover:text-[#409715]"
                                  }`}
                                >
                                  {preset.label}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Video Upload */}
                    <div className="p-3 bg-white rounded-xl border border-stone-200 space-y-2">
                      <span className="text-[11px] font-bold text-stone-700 block">Product Video / Reel</span>
                      <div className="flex items-center gap-2">
                        <label className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-stone-100 hover:bg-[#ECF9E5] hover:text-[#409715] text-stone-700 text-xs font-bold transition-colors cursor-pointer border border-stone-200/80">
                          <Video className="w-3.5 h-3.5" />
                          <span>Upload Video File</span>
                          <input type="file" accept="video/*" onChange={handleUploadVideoFromDevice} className="hidden" />
                        </label>
                        {editFormData.video_url && (
                          <button
                            type="button"
                            onClick={() => { setActiveVideoUrl(editFormData.video_url); setVideoModalOpen(true); }}
                            className="p-2 rounded-xl bg-stone-900 text-white text-xs font-bold hover:bg-[#409715] transition-colors cursor-pointer"
                            title="Preview Video"
                          >
                            <Play className="w-3.5 h-3.5 fill-white" />
                          </button>
                        )}
                      </div>
                      <input
                        type="text"
                        value={editFormData.video_url || ""}
                        onChange={(e) => setEditFormData({ ...editFormData, video_url: e.target.value })}
                        placeholder="Or paste video / reel URL..."
                        className="w-full px-2.5 py-1.5 text-[11px] bg-stone-50 border border-stone-200 rounded-lg"
                      />
                    </div>
                  </div>
                </div>

                {/* 4. PACKAGING VARIANTS, PRICING & SKU CODES */}
                <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200/80 space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-xs font-extrabold text-stone-900 flex items-center gap-2">
                        <span className="w-5 h-5 rounded-full bg-[#409715] text-white flex items-center justify-center text-[10px] font-black">4</span>
                        <span>Packaging Variants, Pricing & SKU Codes</span>
                      </h4>
                      <p className="text-[11px] text-stone-500 font-medium mt-0.5">
                        Define each pack size with its unique SKU Code, Selling Price, and Strike Out MRP.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleAddNewVariant}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#ECF9E5] text-[#409715] text-xs font-extrabold hover:bg-[#D8F2CA] transition-colors cursor-pointer shrink-0 shadow-2xs"
                    >
                      <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                      <span>+ Add New Variant</span>
                    </button>
                  </div>

                  <div className="space-y-3">
                    {editFormData.variants.map((v, vIdx) => {
                      const sellingPrice = Number(v.price) || 0;
                      const strikeOutPrice = Number(v.strike_price) || 0;
                      const savings = Math.max(0, strikeOutPrice - sellingPrice);
                      const discountPct = strikeOutPrice > sellingPrice && strikeOutPrice > 0
                        ? Math.round(((strikeOutPrice - sellingPrice) / strikeOutPrice) * 100)
                        : 0;

                      return (
                        <div
                          key={v.id || vIdx}
                          className="p-3.5 bg-white rounded-2xl border border-stone-200/90 shadow-2xs hover:border-[#409715] transition-colors space-y-3"
                        >
                          {/* Row 1: Size Label, SKU Code, Stock & Trash */}
                          <div className="grid grid-cols-12 gap-2.5 sm:gap-3 items-center">
                            {/* Size / Pack Label */}
                            <div className="col-span-12 sm:col-span-5">
                              <label className="text-[10px] text-stone-600 font-bold block mb-1">
                                Size / Packaging Label *
                              </label>
                              <input
                                type="text"
                                value={v.variant_name || ""}
                                onChange={(e) => handleUpdateVariantField(v.id, "variant_name", e.target.value)}
                                placeholder="e.g. 1 Litre Glass Bottle, 500g Pouch"
                                className="w-full px-2.5 py-1.5 text-xs bg-stone-50 border border-stone-200 rounded-lg font-bold text-stone-900 focus:outline-none focus:border-[#409715] focus:bg-white"
                              />
                            </div>

                            {/* SKU Code */}
                            <div className="col-span-12 sm:col-span-4">
                              <label className="text-[10px] text-stone-600 font-bold block mb-1 flex items-center justify-between">
                                <span>SKU Code *</span>
                                <span className="text-[9px] text-stone-400 font-mono">System Unique</span>
                              </label>
                              <input
                                type="text"
                                value={v.sku || ""}
                                onChange={(e) => handleUpdateVariantField(v.id, "sku", e.target.value.toUpperCase())}
                                placeholder="e.g. PO-OIL-1L-01"
                                className="w-full px-2.5 py-1.5 text-xs bg-stone-50 border border-stone-200 rounded-lg font-mono font-bold text-stone-800 uppercase focus:outline-none focus:border-[#409715] focus:bg-white"
                              />
                            </div>

                            {/* Stock Qty & Delete */}
                            <div className="col-span-12 sm:col-span-3 flex items-center gap-2">
                              <div className="flex-1">
                                <label className="text-[10px] text-stone-600 font-bold block mb-1">
                                  Stock Units
                                </label>
                                <input
                                  type="number"
                                  min="0"
                                  value={v.quantity != null ? v.quantity : 0}
                                  onChange={(e) => handleUpdateVariantField(v.id, "quantity", Number(e.target.value))}
                                  className="w-full px-2 py-1.5 text-xs bg-stone-50 border border-stone-200 rounded-lg font-semibold text-stone-800 focus:outline-none focus:border-[#409715] focus:bg-white"
                                />
                              </div>

                              <button
                                type="button"
                                onClick={() => handleRemoveVariant(v.id)}
                                className="mt-4 p-2 text-stone-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-colors cursor-pointer shrink-0"
                                title="Remove Variant"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>

                          {/* Row 2: Selling Price vs Strike Out Price */}
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1 border-t border-stone-100">
                            <div>
                              <label className="text-[10px] text-stone-700 font-bold block mb-1 flex items-center justify-between">
                                <span>Selling Price (₹) *</span>
                                <span className="text-[9px] text-[#409715] font-black uppercase tracking-wider">Active Customer Price</span>
                              </label>
                              <div className="relative">
                                <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-xs text-stone-400 font-black">₹</span>
                                <input
                                  type="number"
                                  min="0"
                                  value={v.price != null ? v.price : ""}
                                  onChange={(e) => handleUpdateVariantField(v.id, "price", Number(e.target.value))}
                                  placeholder="0"
                                  className="w-full pl-6 pr-3 py-1.5 text-xs bg-stone-50 border border-stone-200 rounded-xl font-black text-stone-900 focus:outline-none focus:border-[#409715] focus:bg-white"
                                />
                              </div>
                            </div>

                            <div>
                              <label className="text-[10px] text-stone-600 font-bold block mb-1 flex items-center justify-between">
                                <span>Strike Out Price (₹)</span>
                                <span className="text-[9px] text-stone-400 font-medium">Original MRP / Was Price</span>
                              </label>
                              <div className="relative">
                                <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-xs text-stone-400 font-black">₹</span>
                                <input
                                  type="number"
                                  min="0"
                                  value={v.strike_price != null ? v.strike_price : ""}
                                  onChange={(e) => handleUpdateVariantField(v.id, "strike_price", e.target.value === "" ? "" : Number(e.target.value))}
                                  placeholder="0"
                                  className="w-full pl-6 pr-3 py-1.5 text-xs bg-stone-50 border border-stone-200 rounded-xl font-bold text-stone-600 focus:outline-none focus:border-[#409715] focus:bg-white"
                                />
                              </div>
                            </div>
                          </div>

                          {/* Live Discount Indicator */}
                          {savings > 0 && (
                            <div className="flex items-center gap-2 pt-1 border-t border-stone-100 text-[11px] text-[#409715] font-bold">
                              <span className="px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-800 text-[10px] font-black">
                                {discountPct}% OFF
                              </span>
                              <span>Customer saves ₹{savings} (Strikeout ₹{strikeOutPrice} ➔ ₹{sellingPrice})</span>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* 5. STOCK, BUFFER, LOW/HIGH, VALIDITY */}
                <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200/80 space-y-3">
                  <h4 className="text-xs font-extrabold text-stone-900 flex items-center gap-2">
                    <span className="w-5 h-5 rounded-full bg-[#409715] text-white flex items-center justify-center text-[10px] font-black">5</span>
                    <span>Stock, Buffer Stock, Alert Levels & Shelf Life</span>
                  </h4>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    <div>
                      <label className="text-[10px] font-bold text-stone-600 block mb-1">Live Stock</label>
                      <input
                        type="number"
                        value={editFormData.stock}
                        onChange={(e) => setEditFormData({ ...editFormData, stock: Number(e.target.value) })}
                        className="w-full px-2.5 py-1.5 text-xs bg-white border border-stone-200 rounded-xl font-bold"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold text-stone-600 block mb-1">Buffer Stock</label>
                      <input
                        type="number"
                        value={editFormData.buffer_stock}
                        onChange={(e) => setEditFormData({ ...editFormData, buffer_stock: Number(e.target.value) })}
                        className="w-full px-2.5 py-1.5 text-xs bg-white border border-stone-200 rounded-xl font-bold"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold text-stone-600 block mb-1">Low Alert (&lt;)</label>
                      <input
                        type="number"
                        value={editFormData.low_stock_threshold}
                        onChange={(e) => setEditFormData({ ...editFormData, low_stock_threshold: Number(e.target.value) })}
                        className="w-full px-2.5 py-1.5 text-xs bg-white border border-stone-200 rounded-xl font-bold text-amber-600"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold text-stone-600 block mb-1">Validity</label>
                      <input
                        type="text"
                        value={editFormData.validity}
                        onChange={(e) => setEditFormData({ ...editFormData, validity: e.target.value })}
                        placeholder="e.g. 6 Months"
                        className="w-full px-2.5 py-1.5 text-xs bg-white border border-stone-200 rounded-xl font-bold"
                      />
                    </div>
                  </div>
                </div>

                {/* 6. WEEKLY AVAILABILITY & ORDER SCHEDULE (7 DAYS) */}
                <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200/80 space-y-3">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <h4 className="text-xs font-extrabold text-stone-900 flex items-center gap-2">
                      <span className="w-5 h-5 rounded-full bg-[#409715] text-white flex items-center justify-center text-[10px] font-black">6</span>
                      <span>Weekly Availability & Order Schedule (7 Days)</span>
                    </h4>

                    {/* Quick Preset Buttons */}
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setEditFormData({ ...editFormData, available_days: [...DAYS_OF_WEEK] })}
                        className="px-2.5 py-1 rounded-lg text-[10px] font-extrabold bg-[#ECF9E5] text-[#409715] hover:bg-[#D8F2CA] transition-colors cursor-pointer border border-[#B5E69A]/60 shadow-2xs"
                      >
                        All 7 Days
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditFormData({ ...editFormData, available_days: ["Mon", "Tue", "Wed", "Thu", "Fri"] })}
                        className="px-2.5 py-1 rounded-lg text-[10px] font-bold bg-white text-stone-700 hover:bg-stone-100 transition-colors cursor-pointer border border-stone-200 shadow-2xs"
                      >
                        Mon - Fri
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditFormData({ ...editFormData, available_days: ["Sat", "Sun"] })}
                        className="px-2.5 py-1 rounded-lg text-[10px] font-bold bg-white text-stone-700 hover:bg-stone-100 transition-colors cursor-pointer border border-stone-200 shadow-2xs"
                      >
                        Sat - Sun
                      </button>
                    </div>
                  </div>

                  <p className="text-[11px] text-stone-500 font-medium">
                    Select the days of the week when this product is freshly pressed/harvested and available for customer ordering.
                  </p>

                  {/* 7-Day Interactive Day Selector */}
                  <div className="grid grid-cols-7 gap-2 pt-1">
                    {DAYS_OF_WEEK.map((day) => {
                      const isSelected = (editFormData.available_days || []).includes(day);
                      return (
                        <button
                          key={day}
                          type="button"
                          onClick={() => {
                            const current = editFormData.available_days || [];
                            const next = isSelected
                              ? current.filter((d) => d !== day)
                              : [...current, day];
                            setEditFormData({ ...editFormData, available_days: next });
                          }}
                          className={`py-2 px-1 rounded-xl text-xs font-black transition-all flex flex-col items-center justify-center gap-1 border cursor-pointer ${
                            isSelected
                              ? "bg-[#409715] text-white border-[#409715] shadow-xs"
                              : "bg-white text-stone-600 border-stone-200 hover:border-stone-300 hover:bg-stone-100"
                          }`}
                        >
                          <span className="text-[11px] uppercase tracking-wider">{day}</span>
                          <span className="text-[9px] opacity-80 font-normal">{DAYS_FULL_NAME[day].slice(0, 3)}</span>
                          {isSelected ? (
                            <Check className="w-3.5 h-3.5 stroke-[3]" />
                          ) : (
                            <span className="w-3.5 h-3.5 block" />
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {/* Live Availability Status Note */}
                  <div className="flex items-center gap-2 pt-2 border-t border-stone-200/60 text-[11px] font-bold">
                    <Calendar className="w-3.5 h-3.5 text-[#409715]" />
                    <span className="text-stone-700">
                      Active Customer Schedule:{" "}
                      <strong className="text-[#409715]">
                        {formatAvailableDays(editFormData.available_days)}
                      </strong>
                    </span>
                  </div>
                </div>

                {/* 8. PAYMENT OPTIONS (COD & ONLINE) */}
                <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200/80 space-y-3">
                  <h4 className="text-xs font-extrabold text-stone-900 flex items-center gap-2">
                    <span className="w-5 h-5 rounded-full bg-[#409715] text-white flex items-center justify-center text-[10px] font-black">8</span>
                    <span>Payment Gateways (Product Level)</span>
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <label className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all ${editFormData.is_cod_allowed ? "bg-emerald-50/70 border-emerald-300" : "bg-white border-stone-200"}`}>
                      <input
                        type="checkbox"
                        checked={editFormData.is_cod_allowed}
                        onChange={(e) => setEditFormData({ ...editFormData, is_cod_allowed: e.target.checked })}
                        className="w-4 h-4 text-[#409715] rounded-sm accent-[#409715] cursor-pointer"
                      />
                      <div>
                        <p className="text-xs font-extrabold text-stone-800">Cash on Delivery (COD)</p>
                        <span className="text-[10px] text-stone-500">Allow customers to pay upon delivery</span>
                      </div>
                    </label>

                    <label className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all ${editFormData.is_online_allowed ? "bg-blue-50/70 border-blue-300" : "bg-white border-stone-200"}`}>
                      <input
                        type="checkbox"
                        checked={editFormData.is_online_allowed}
                        onChange={(e) => setEditFormData({ ...editFormData, is_online_allowed: e.target.checked })}
                        className="w-4 h-4 text-[#409715] rounded-sm accent-[#409715] cursor-pointer"
                      />
                      <div>
                        <p className="text-xs font-extrabold text-stone-800">Online Payment (Razorpay / UPI)</p>
                        <span className="text-[10px] text-stone-500">Instant UPI, card, and netbanking</span>
                      </div>
                    </label>
                  </div>
                </div>

                {/* 9. DELIVERY PARTNERS */}
                <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200/80 space-y-3">
                  <h4 className="text-xs font-extrabold text-stone-900 flex items-center gap-2">
                    <span className="w-5 h-5 rounded-full bg-[#409715] text-white flex items-center justify-center text-[10px] font-black">9</span>
                    <span>Delivery Partner Selection</span>
                  </h4>
                  <select
                    value={editFormData.delivery_partner}
                    onChange={(e) => setEditFormData({ ...editFormData, delivery_partner: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-xs bg-white border border-stone-200 rounded-xl font-bold text-stone-800 cursor-pointer focus:border-[#409715]"
                  >
                    {DELIVERY_PARTNERS.map((partner) => (
                      <option key={partner} value={partner}>
                        {partner}
                      </option>
                    ))}
                  </select>
                </div>

              </div>
            </div>

            {/* Modal Action Buttons (Fixed Footer) */}
            <div className="pt-4 border-t border-stone-100 flex items-center justify-between shrink-0">
              <button
                type="button"
                onClick={handleCloseEditModal}
                className="px-4 py-2 rounded-xl text-xs font-bold text-stone-600 hover:bg-stone-100 cursor-pointer transition-colors"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleSaveModalForm}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#409715] hover:bg-[#337A10] text-white text-xs font-extrabold shadow-md shadow-[#409715]/25 transition-all cursor-pointer"
              >
                <Check className="w-4 h-4 stroke-[3]" />
                <span>Save Changes & Sync Storefront</span>
              </button>
            </div>

          </div>
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          4. CATEGORY & SUBCATEGORY IMAGE & INFO EDIT MODAL [NEW]
         ───────────────────────────────────────────────────────────── */}
      {editCategoryModalOpen && categoryEditData && (
        <div className="fixed inset-0 z-50 bg-stone-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-xl w-full border border-stone-200 shadow-2xl p-5 sm:p-7 space-y-5 my-6 animate-in fade-in zoom-in-95 duration-150">
            
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-4 border-b border-stone-100">
              <div className="flex items-center gap-3">
                <span className="p-2.5 bg-[#ECF9E5] text-[#409715] rounded-2xl">
                  {categoryEditData.isNew ? <FolderPlus className="w-5 h-5" /> : <Camera className="w-5 h-5" />}
                </span>
                <div>
                  <h3 className="text-lg font-black text-stone-900">
                    {categoryEditData.isNew ? "Add New " : "Edit "}
                    {categoryEditData.type === "category" ? "Category" : "Subcategory"}
                    {!categoryEditData.isNew && " Cover Image & Info"}
                  </h3>
                  <p className="text-xs text-stone-500 font-medium">
                    {categoryEditData.isNew
                      ? categoryEditData.type === "category"
                        ? "Create a new product category with cover photo and Tamil details"
                        : `Create a new subcategory inside "${categoryEditData.parentCategory}"`
                      : `Upload new photo from device or update details for "${categoryEditData.name}"`}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => { setEditCategoryModalOpen(false); setCategoryEditData(null); }}
                className="p-2 text-stone-400 hover:text-stone-700 hover:bg-stone-100 rounded-xl cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="space-y-4">
              {/* Parent Category info when adding subcategory */}
              {categoryEditData.type === "subcategory" && (
                <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200/80 flex items-center justify-between text-xs">
                  <span className="font-bold text-emerald-800">Parent Category:</span>
                  <span className="font-extrabold text-[#409715]">{categoryEditData.parentCategory}</span>
                </div>
              )}

              {/* Cover Image Preview & Upload Controls */}
              <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200/80 space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-extrabold text-stone-900 block">
                    Cover Photograph Preview
                  </label>
                  <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                    Live Sync
                  </span>
                </div>
                
                <div className="relative aspect-16/9 rounded-2xl bg-stone-100 overflow-hidden border border-stone-200 flex items-center justify-center group">
                  {categoryEditData.image ? (
                    <img
                      src={resolveImageUrl(categoryEditData.image)}
                      alt={categoryEditData.name || "Cover"}
                      className="w-full h-full object-cover"
                      onError={(e) => { e.currentTarget.style.display = "none"; }}
                    />
                  ) : (
                    <Package className="w-12 h-12 text-stone-300" />
                  )}
                  
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <label className="px-4 py-2 rounded-xl bg-white text-stone-900 text-xs font-bold flex items-center gap-2 shadow-lg cursor-pointer hover:bg-stone-50">
                      <Upload className="w-4 h-4 text-[#409715]" />
                      <span>{categoryEditData.image ? "Replace Photo From Device" : "Upload Photo From Device"}</span>
                      <input type="file" accept="image/*" onChange={handleUploadCategoryImage} className="hidden" />
                    </label>
                  </div>
                </div>

                <div className="flex items-center gap-3 pt-1">
                  <label className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white hover:bg-[#ECF9E5] hover:text-[#409715] text-stone-800 text-xs font-extrabold transition-colors cursor-pointer border border-stone-200 shadow-2xs">
                    <Upload className="w-4 h-4" />
                    <span>Upload New Photo From Device</span>
                    <input type="file" accept="image/*" onChange={handleUploadCategoryImage} className="hidden" />
                  </label>
                </div>

                <div>
                  <label className="text-[10px] font-bold text-stone-600 block mb-1">
                    Or Paste Image URL / Media Path
                  </label>
                  <input
                    type="text"
                    value={categoryEditData.image || ""}
                    onChange={(e) => setCategoryEditData({ ...categoryEditData, image: e.target.value })}
                    placeholder="https://... or /src/assets/..."
                    className="w-full px-3 py-2 text-xs bg-white border border-stone-200 rounded-xl font-mono"
                  />
                </div>
              </div>

              {/* Text Fields */}
              <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200/80 space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] font-bold text-stone-700 block mb-1">
                      {categoryEditData.type === "category" ? "Category Name *" : "Subcategory Name *"}
                    </label>
                    <input
                      type="text"
                      value={categoryEditData.name || ""}
                      onChange={(e) => setCategoryEditData({ ...categoryEditData, name: e.target.value })}
                      disabled={!categoryEditData.isNew}
                      placeholder={categoryEditData.type === "category" ? "e.g. Cold-Pressed Ghee" : "e.g. Traditional Spices"}
                      className={`w-full px-3 py-2 text-xs border border-stone-200 rounded-xl font-bold ${
                        categoryEditData.isNew
                          ? "bg-white text-stone-800 focus:border-[#409715]"
                          : "bg-stone-100 text-stone-600 cursor-not-allowed"
                      }`}
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-bold text-stone-700 block mb-1">
                      Tamil Title / Subtitle
                    </label>
                    <input
                      type="text"
                      value={categoryEditData.tamil || ""}
                      onChange={(e) => setCategoryEditData({ ...categoryEditData, tamil: e.target.value })}
                      placeholder="e.g. மரச்செக்கு எண்ணெய்"
                      className="w-full px-3 py-2 text-xs bg-white border border-stone-200 rounded-xl font-serif"
                    />
                  </div>
                </div>

                {categoryEditData.type === "category" && (
                  <div>
                    <label className="text-[11px] font-bold text-stone-700 block mb-1">
                      Subtitle / Tagline
                    </label>
                    <input
                      type="text"
                      value={categoryEditData.subtitle || ""}
                      onChange={(e) => setCategoryEditData({ ...categoryEditData, subtitle: e.target.value })}
                      placeholder="e.g. Cold-Pressed Vaagai Wood Chekku Extraction"
                      className="w-full px-3 py-2 text-xs bg-white border border-stone-200 rounded-xl"
                    />
                  </div>
                )}

                <div>
                  <label className="text-[11px] font-bold text-stone-700 block mb-1">
                    Short Description / Extraction Notes
                  </label>
                  <textarea
                    rows={2}
                    value={categoryEditData.description || ""}
                    onChange={(e) => setCategoryEditData({ ...categoryEditData, description: e.target.value })}
                    placeholder="Brief description of extraction methods, organic origin, or health benefits..."
                    className="w-full px-3 py-2 text-xs bg-white border border-stone-200 rounded-xl leading-relaxed"
                  />
                </div>

                {categoryEditData.isNew && categoryEditData.type === "category" && (
                  <div>
                    <label className="text-[11px] font-bold text-stone-700 block mb-1">
                      Initial Subcategories (Optional, Comma-separated)
                    </label>
                    <input
                      type="text"
                      value={categoryEditData.subcategoriesText || ""}
                      onChange={(e) => setCategoryEditData({ ...categoryEditData, subcategoriesText: e.target.value })}
                      placeholder="e.g. Bilona Cow Ghee, Traditional Buffalo Ghee"
                      className="w-full px-3 py-2 text-xs bg-white border border-stone-200 rounded-xl focus:border-[#409715]"
                    />
                    <p className="text-[10px] text-stone-400 mt-1">
                      Leave empty to default to "General Harvests". You can add more subcategories at any time!
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Modal Footer */}
            <div className="pt-4 border-t border-stone-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => { setEditCategoryModalOpen(false); setCategoryEditData(null); }}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-stone-600 hover:bg-stone-100 cursor-pointer transition-colors"
                >
                  Cancel
                </button>

                {!categoryEditData.isNew && (
                  ((categoryEditData.type === "category" && customCategories.some((c) => c.name === categoryEditData.name)) ||
                   (categoryEditData.type === "subcategory" && (customSubcategories[categoryEditData.parentCategory] || []).some((s) => s.name === categoryEditData.name))) && (
                    <button
                      type="button"
                      onClick={handleDeleteCategoryOrSubcategory}
                      className="px-3 py-2 rounded-xl text-xs font-bold text-rose-600 hover:bg-rose-50 border border-rose-200 transition-colors cursor-pointer"
                    >
                      Delete
                    </button>
                  )
                )}
              </div>

              <button
                type="button"
                onClick={handleSaveCategoryEdit}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#409715] hover:bg-[#337A10] text-white text-xs font-extrabold shadow-md shadow-[#409715]/25 transition-all cursor-pointer"
              >
                <Check className="w-4 h-4 stroke-[3]" />
                <span>
                  {categoryEditData.isNew
                    ? categoryEditData.type === "category"
                      ? "Create Category"
                      : "Add Subcategory"
                    : "Save Cover Image & Changes"}
                </span>
              </button>
            </div>

          </div>
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          5. VIDEO PLAYER MODAL
         ───────────────────────────────────────────────────────────── */}
      {videoModalOpen && (
        <div className="fixed inset-0 z-50 bg-stone-900/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-black rounded-3xl max-w-2xl w-full border border-stone-800 p-4 space-y-3 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between text-white pb-2">
              <span className="text-xs font-bold flex items-center gap-2">
                <Play className="w-4 h-4 text-[#86D957]" /> Product Video Preview
              </span>
              <button
                type="button"
                onClick={() => setVideoModalOpen(false)}
                className="p-1 rounded-lg text-stone-400 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="aspect-16/9 rounded-2xl overflow-hidden bg-stone-950">
              <video src={activeVideoUrl} controls autoPlay className="w-full h-full object-contain" />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
