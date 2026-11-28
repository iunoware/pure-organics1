// ─────────────────────────────────────────────────────────────
// VALAM (PURE ORGANICS) 3-LEVEL CATALOG TAXONOMY & DEFINITIONS
// Level 1: Categories ➔ Level 2: Subcategories ➔ Level 3: Products
// ─────────────────────────────────────────────────────────────

// High-resolution Product & Category Media Assets
import prodPeanutOil from "../assets/products/oils/daily cooking oil/Cold-Pressed Peanut Oil.png";
import prodGingellyOil from "../assets/products/oils/daily cooking oil/Vaagai Wood Gingelly Oil.png";
import prodCoconutOil from "../assets/products/oils/daily cooking oil/Raw Virgin Coconut Oil.png";
import prodCastorOil from "../assets/products/oils/hair oil/Pure Castor Oil (Amanakku).png";
import prodHerbalHairOil from "../assets/products/oils/hair oil/Herbal Hair Oil Infusion.png";

import prodKavuniRice from "../assets/products/Heritage Rice & Millets/Traditional Rice Varieties/Karuppu Kavuni Black Rice.png";
import prodMappillaiSamba from "../assets/products/Heritage Rice & Millets/Traditional Rice Varieties/Mappillai Samba Red Rice.png";
import prodPoongarRice from "../assets/products/Heritage Rice & Millets/Traditional Rice Varieties/Poongar Rice for Women.png";
import prodThinaiPng from "../assets/products/Heritage Rice & Millets/Millets/Thinai (Foxtail Millet.png";
import prodKuthiraivaliPng from "../assets/products/Heritage Rice & Millets/Millets/Unpolished Kuthiraivali (Barnyard).png";
import prodVaraguPng from "../assets/products/Heritage Rice & Millets/Millets/Varagu (Kodo Millet).png";

import prodUdangudiPng from "../assets/products/Natural Sweeteners/Palm Jaggery Harvests/Pure Udangudi Karupatti.png";
import prodNattuSakkaraiPng from "../assets/products/Natural Sweeteners/Palm Jaggery Harvests/Organic Jaggery Powder (Nattu Sakkarai).png";
import prodPalmCandyPng from "../assets/products/Natural Sweeteners/Unrefined Sugar/Native Palm Candy (Panakarkandu).png";

import prodWildHoneyPng from "../assets/products/Forest Raw Honey/Unheated Wild Honey/Western Ghats Wild Honey.png";
import prodJamunHoneyPng from "../assets/products/Forest Raw Honey/Unheated Wild Honey/Raw Jamun Honey.png";
import gheeFallback from "../assets/image/img2.jpeg";
import seedsFallback from "../assets/products/native-palm-candy.jpg";
import snacksFallback from "../assets/products/varagu-kodo-millet.jpg";

export const DAYS_OF_WEEK = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export const DAYS_FULL_NAME = {
  Mon: "Monday",
  Tue: "Tuesday",
  Wed: "Wednesday",
  Thu: "Thursday",
  Fri: "Friday",
  Sat: "Saturday",
  Sun: "Sunday",
};

/**
 * Format available days array into a user-friendly string
 */
export function formatAvailableDays(days) {
  if (!Array.isArray(days) || days.length === 0) {
    return "Everyday (All 7 Days)";
  }
  if (days.length === 7) {
    return "All 7 Days (Daily)";
  }
  if (
    days.length === 5 &&
    days.includes("Mon") &&
    days.includes("Tue") &&
    days.includes("Wed") &&
    days.includes("Thu") &&
    days.includes("Fri")
  ) {
    return "Weekdays Only (Mon - Fri)";
  }
  if (days.length === 2 && days.includes("Sat") && days.includes("Sun")) {
    return "Weekends Only (Sat - Sun)";
  }
  return days.join(", ");
}

/**
 * Normalize any legacy category string to the canonical 4 Main Categories
 */
export function normalizeCategory(cat = "") {
  const c = String(cat || "").toLowerCase().trim();
  if (c.includes("oil") || c.includes("ghee")) return "Wood-Pressed Oils";
  if (c.includes("rice") || c.includes("millet") || c.includes("heirloom") || c.includes("heritage") || c.includes("grain")) {
    return "Heritage Rice & Millets";
  }
  if (c.includes("sweet") || c.includes("jaggery") || c.includes("sugar") || c.includes("karupatti")) {
    return "Natural Sweeteners";
  }
  if (c.includes("honey")) return "Forest Raw Honey";
  if (c.includes("value") || c.includes("combo") || c.includes("pack")) return "Value Added";
  if (c.includes("spice") || c.includes("masala")) return "Spices & Masalas";
  if (c.includes("snack") || c.includes("noruwai") || c.includes("murukku")) return "Traditional Snacks";
  if (c.includes("seed") || c.includes("nut")) return "Seeds & Nuts";
  return cat || "Wood-Pressed Oils";
}

/**
 * Normalize or auto-infer subcategory based on product name, category, and existing subcategory
 */
export function normalizeSubcategory(sub = "", cat = "", prodName = "") {
  const s = String(sub || "").toLowerCase().trim();
  const n = String(prodName || "").toLowerCase().trim();
  const c = normalizeCategory(cat);

  if (c === "Wood-Pressed Oils") {
    if (
      s.includes("hair") ||
      s.includes("body") ||
      n.includes("castor") ||
      n.includes("hair") ||
      n.includes("amanakku")
    ) {
      return "Hair & Body Care";
    }
    return "Daily Cooking Oils";
  }

  if (c === "Heritage Rice & Millets") {
    if (
      s.includes("millet") ||
      n.includes("millet") ||
      n.includes("thinai") ||
      n.includes("varagu") ||
      n.includes("kuthiraivali") ||
      n.includes("foxtail") ||
      n.includes("kodo") ||
      n.includes("barnyard")
    ) {
      return "Native Millets";
    }
    return "Traditional Red & Black Rice";
  }

  if (c === "Natural Sweeteners") {
    return "Palm Jaggery Harvests";
  }

  if (c === "Forest Raw Honey") {
    return "Unheated Wild Harvest";
  }

  return sub || "General";
}

// ─────────────────────────────────────────────────────────────
// LEVEL 1: MAIN CATEGORIES CONFIGURATION (4 EXACT CATEGORIES)
// ─────────────────────────────────────────────────────────────
export const CATALOG_CATEGORIES = [
  {
    id: "wood-pressed-oils",
    name: "Wood-Pressed Oils",
    tamil: "மரச்செக்கு எண்ணெய்",
    subtitle: "Cold-Pressed Vaagai Wood Chekku Extraction",
    description: "Traditional stone & Vaagai wood pressed single-origin cooking and body oils under 45°C.",
    image: prodPeanutOil,
    subcategories: ["Daily Cooking Oils", "Hair & Body Care"],
  },
  {
    id: "heritage-rice-millets",
    name: "Heritage Rice & Millets",
    tamil: "பாரம்பரிய அரிசி & சிறுதானியம்",
    subtitle: "Ancient Grains & Diabetic Friendly Low GI Staples",
    description: "GI-proven traditional seed varieties preserved by organic farmer clusters across Tamil Nadu.",
    image: prodKavuniRice,
    subcategories: ["Traditional Red & Black Rice", "Native Millets"],
  },
  {
    id: "natural-sweeteners",
    name: "Natural Sweeteners",
    tamil: "இயற்கை இனிப்புகள்",
    subtitle: "GI-Tagged Palm Jaggery & Raw Mineral Sugar",
    description: "Unrefined mineral-rich sweeteners ethically crafted from native Palmyra palm harvests.",
    image: prodUdangudiPng,
    subcategories: ["Palm Jaggery Harvests"],
  },
  {
    id: "forest-raw-honey",
    name: "Forest Raw Honey",
    tamil: "காட்டு தேன்",
    subtitle: "Unheated Wild Tribal Forest Harvests",
    description: "Pure multi-floral wild honey collected ethically from tribal hives in the Western Ghats.",
    image: prodWildHoneyPng,
    subcategories: ["Unheated Wild Harvest"],
  },
];

// ─────────────────────────────────────────────────────────────
// LEVEL 2: SUBCATEGORIES CONFIGURATION
// ─────────────────────────────────────────────────────────────
export const CATALOG_SUBCATEGORIES = {
  "Wood-Pressed Oils": [
    {
      id: "daily-cooking-oils",
      name: "Daily Cooking Oils",
      tamil: "தினசரி சமையல் எண்ணெய்",
      parentCategory: "Wood-Pressed Oils",
      description: "Vaagai Wood Gingelly Oil, Cold-Pressed Peanut Oil, and Raw Virgin Coconut Oil.",
      image: prodGingellyOil,
      sampleProducts: [
        "Vaagai Wood Gingelly Oil",
        "Cold-Pressed Peanut Oil",
        "Raw Virgin Coconut Oil",
      ],
    },
    {
      id: "hair-body-care",
      name: "Hair & Body Care",
      tamil: "கூந்தல் & உடல் பராமரிப்பு",
      parentCategory: "Wood-Pressed Oils",
      description: "Pure Castor Oil (Amanakku), Herbal Hair Oil Infusion.",
      image: prodCastorOil,
      sampleProducts: [
        "Pure Castor Oil (Amanakku)",
        "Herbal Hair Oil Infusion",
      ],
    },
  ],
  "Heritage Rice & Millets": [
    {
      id: "traditional-red-black-rice",
      name: "Traditional Red & Black Rice",
      tamil: "பாரம்பரிய சிவப்பு & கருப்பு அரிசி",
      parentCategory: "Heritage Rice & Millets",
      description: "Karuppu Kavuni Black Rice, Mappillai Samba Red Rice, Poongar Rice for Women.",
      image: prodKavuniRice,
      sampleProducts: [
        "Karuppu Kavuni Black Rice",
        "Mappillai Samba Red Rice",
        "Poongar Rice for Women",
      ],
    },
    {
      id: "native-millets",
      name: "Native Millets",
      tamil: "பாரம்பரிய சிறுதானியங்கள்",
      parentCategory: "Heritage Rice & Millets",
      description: "Unpolished Kuthiraivali, Varagu (Kodo Millet), Thinai (Foxtail Millet).",
      image: prodThinaiPng,
      sampleProducts: [
        "Unpolished Kuthiraivali",
        "Varagu (Kodo Millet)",
        "Thinai (Foxtail Millet)",
      ],
    },
  ],
  "Natural Sweeteners": [
    {
      id: "palm-jaggery-harvests",
      name: "Palm Jaggery Harvests",
      tamil: "பனை கருப்பட்டி அறுவடை",
      parentCategory: "Natural Sweeteners",
      description: "Pure Udangudi Karupatti, Organic Jaggery Powder (Nattu Sakkarai), Native Palm Candy (Panakarkandu).",
      image: prodUdangudiPng,
      sampleProducts: [
        "Pure Udangudi Karupatti",
        "Organic Jaggery Powder (Nattu Sakkarai)",
        "Native Palm Candy (Panakarkandu)",
      ],
    },
  ],
  "Forest Raw Honey": [
    {
      id: "unheated-wild-harvest",
      name: "Unheated Wild Harvest",
      tamil: "சூடாக்கப்படாத இயற்கை காட்டுத்தேன்",
      parentCategory: "Forest Raw Honey",
      description: "Western Ghats Wild Honey, Raw Jamun Honey.",
      image: prodWildHoneyPng,
      sampleProducts: [
        "Western Ghats Wild Honey",
        "Raw Jamun Honey",
      ],
    },
  ],
};

// ─────────────────────────────────────────────────────────────
// LEVEL 3: SEED PRODUCTS CATALOG (16 CANONICAL PRODUCTS)
// ─────────────────────────────────────────────────────────────
export const INITIAL_CATALOG_PRODUCTS = [
  // ── Wood-Pressed Oils > Daily Cooking Oils ──
  {
    id: 1,
    name: "Vaagai Wood Gingelly Oil",
    tamil: "வாகை மரச்செக்கு நல்லெண்ணெய்",
    category: "Wood-Pressed Oils",
    subcategory: "Daily Cooking Oils",
    brand: "Pure Organics",
    description: "Slow-pressed in authentic Vaagai wood mortar with native palm jaggery. Unrefined, nutrient-dense, and non-pungent aroma.",
    image: prodGingellyOil,
    video_url: "",
    price: 420,
    originalPrice: 490,
    strike_price: 490,
    stock: 35,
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
      { id: 101, variant_name: "1 Litre Glass Bottle", sku: "PO-OIL-GIN-1L", price: 420, strike_price: 490, quantity: 35 },
      { id: 102, variant_name: "500ml Glass Bottle", sku: "PO-OIL-GIN-500M", price: 220, strike_price: 260, quantity: 20 },
      { id: 103, variant_name: "5 Litre Can", sku: "PO-OIL-GIN-5L", price: 1980, strike_price: 2300, quantity: 10 },
    ],
  },
  {
    id: 2,
    name: "Cold-Pressed Peanut Oil",
    tamil: "மரச்செக்கு கடலை எண்ணெய்",
    category: "Wood-Pressed Oils",
    subcategory: "Daily Cooking Oils",
    brand: "Pure Organics",
    description: "Stone and Vaagai cold-pressed groundnut oil below 45°C. Retains natural nutty aroma, unrefined, zero chemical solvent extraction.",
    image: prodPeanutOil,
    video_url: "",
    price: 340,
    originalPrice: 390,
    strike_price: 390,
    stock: 40,
    buffer_stock: 10,
    low_stock_threshold: 5,
    high_stock_threshold: 100,
    validity: "6 Months from MFD",
    is_cod_allowed: true,
    is_online_allowed: true,
    delivery_partner: "ST Courier Express (Glass Safe Fragile)",
    status: "ACTIVE",
    available_days: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    variants: [
      { id: 201, variant_name: "1 Litre Glass Bottle", sku: "PO-OIL-PNT-1L", price: 340, strike_price: 390, quantity: 40 },
      { id: 202, variant_name: "500ml Bottle", sku: "PO-OIL-PNT-500M", price: 180, strike_price: 210, quantity: 25 },
      { id: 203, variant_name: "5 Litre Can", sku: "PO-OIL-PNT-5L", price: 1650, strike_price: 1850, quantity: 15 },
    ],
  },
  {
    id: 3,
    name: "Raw Virgin Coconut Oil",
    tamil: "மரச்செக்கு தேங்காய் எண்ணெய்",
    category: "Wood-Pressed Oils",
    subcategory: "Daily Cooking Oils",
    brand: "Pure Organics",
    description: "Cold-pressed from sun-dried sulfur-free Pollachi copra. 100% water-clear liquid, rich in lauric acid and medium-chain triglycerides.",
    image: prodCoconutOil,
    video_url: "",
    price: 360,
    originalPrice: 410,
    strike_price: 410,
    stock: 45,
    buffer_stock: 10,
    low_stock_threshold: 6,
    high_stock_threshold: 90,
    validity: "12 Months from MFD",
    is_cod_allowed: true,
    is_online_allowed: true,
    delivery_partner: "ST Courier Express (Glass Safe Fragile)",
    status: "ACTIVE",
    available_days: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    variants: [
      { id: 301, variant_name: "1 Litre Glass Bottle", sku: "PO-OIL-COC-1L", price: 360, strike_price: 410, quantity: 45 },
      { id: 302, variant_name: "500ml Bottle", sku: "PO-OIL-COC-500M", price: 195, strike_price: 230, quantity: 30 },
    ],
  },

  // ── Wood-Pressed Oils > Hair & Body Care ──
  {
    id: 4,
    name: "Pure Castor Oil (Amanakku)",
    tamil: "தூய ஆமணக்கு எண்ணெய்",
    category: "Wood-Pressed Oils",
    subcategory: "Hair & Body Care",
    brand: "Pure Organics",
    description: "Traditional cold-pressed unrefined castor oil. Deeply conditions dry hair roots, cools eye strain, and promotes scalp thick growth.",
    image: prodCastorOil,
    video_url: "",
    price: 220,
    originalPrice: 260,
    strike_price: 260,
    stock: 30,
    buffer_stock: 6,
    low_stock_threshold: 4,
    high_stock_threshold: 60,
    validity: "12 Months from MFD",
    is_cod_allowed: true,
    is_online_allowed: true,
    delivery_partner: "ST Courier Express (Glass Safe Fragile)",
    status: "ACTIVE",
    available_days: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    variants: [
      { id: 401, variant_name: "500ml Glass Bottle", sku: "PO-OIL-CST-500M", price: 220, strike_price: 260, quantity: 30 },
      { id: 402, variant_name: "250ml Glass Bottle", sku: "PO-OIL-CST-250M", price: 125, strike_price: 150, quantity: 20 },
    ],
  },
  {
    id: 5,
    name: "Herbal Hair Oil Infusion",
    tamil: "மூலிகை கூந்தல் எண்ணெய்",
    category: "Wood-Pressed Oils",
    subcategory: "Hair & Body Care",
    brand: "Pure Organics",
    description: "Infused with Bhringraj, Amla, Hibiscus, Fenugreek, and Vetiver roots in cold-pressed coconut oil. Nourishes roots and prevents premature graying.",
    image: prodHerbalHairOil,
    video_url: "",
    price: 380,
    originalPrice: 450,
    strike_price: 450,
    stock: 25,
    buffer_stock: 5,
    low_stock_threshold: 4,
    high_stock_threshold: 50,
    validity: "12 Months from MFD",
    is_cod_allowed: true,
    is_online_allowed: true,
    delivery_partner: "ST Courier Express (Glass Safe Fragile)",
    status: "ACTIVE",
    available_days: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    variants: [
      { id: 501, variant_name: "250ml Applicator Bottle", sku: "PO-OIL-HRB-250M", price: 380, strike_price: 450, quantity: 25 },
      { id: 502, variant_name: "100ml Travel Pack", sku: "PO-OIL-HRB-100M", price: 195, strike_price: 230, quantity: 18 },
    ],
  },

  // ── Heritage Rice & Millets > Traditional Red & Black Rice ──
  {
    id: 6,
    name: "Karuppu Kavuni Black Rice",
    tamil: "கருப்பு கவுனி பாரம்பரிய அரிசி",
    category: "Heritage Rice & Millets",
    subcategory: "Traditional Red & Black Rice",
    brand: "Pure Organics",
    description: "Royal Chola forbidden heirloom rice. Anthocyanin powerhouse, unpolished with low glycemic index for diabetic wellness and stamina.",
    image: prodKavuniRice,
    video_url: "",
    price: 190,
    originalPrice: 230,
    strike_price: 230,
    stock: 65,
    buffer_stock: 15,
    low_stock_threshold: 10,
    high_stock_threshold: 150,
    validity: "12 Months from Packing",
    is_cod_allowed: true,
    is_online_allowed: true,
    delivery_partner: "Delhivery Surface (Bulk & Grains)",
    status: "ACTIVE",
    available_days: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    variants: [
      { id: 601, variant_name: "1kg Vacuum Pack", sku: "PO-RIC-KAV-1K", price: 190, strike_price: 230, quantity: 65 },
      { id: 602, variant_name: "5kg Family Sack", sku: "PO-RIC-KAV-5K", price: 900, strike_price: 1100, quantity: 20 },
    ],
  },
  {
    id: 7,
    name: "Mappillai Samba Red Rice",
    tamil: "மாப்பிள்ளை சம்பா அரிசி",
    category: "Heritage Rice & Millets",
    subcategory: "Traditional Red & Black Rice",
    brand: "Pure Organics",
    description: "Legendary bridegroom red rice renowned for physical endurance, nerve vitality, and muscle strength. Unpolished fiber-rich whole grain.",
    image: prodMappillaiSamba,
    video_url: "",
    price: 160,
    originalPrice: 190,
    strike_price: 190,
    stock: 50,
    buffer_stock: 12,
    low_stock_threshold: 8,
    high_stock_threshold: 120,
    validity: "12 Months from Packing",
    is_cod_allowed: true,
    is_online_allowed: true,
    delivery_partner: "Delhivery Surface (Bulk & Grains)",
    status: "ACTIVE",
    available_days: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    variants: [
      { id: 701, variant_name: "1kg Vacuum Pack", sku: "PO-RIC-MAP-1K", price: 160, strike_price: 190, quantity: 50 },
      { id: 702, variant_name: "5kg Sack", sku: "PO-RIC-MAP-5K", price: 760, strike_price: 900, quantity: 18 },
    ],
  },
  {
    id: 8,
    name: "Poongar Rice for Women",
    tamil: "பூங்கார் பாரம்பரிய அரிசி",
    category: "Heritage Rice & Millets",
    subcategory: "Traditional Red & Black Rice",
    brand: "Pure Organics",
    description: "Traditional red rice specially recommended for women's reproductive health, hormonal balance, postnatal recovery, and lactation.",
    image: prodPoongarRice,
    video_url: "",
    price: 165,
    originalPrice: 195,
    strike_price: 195,
    stock: 40,
    buffer_stock: 10,
    low_stock_threshold: 6,
    high_stock_threshold: 100,
    validity: "12 Months from Packing",
    is_cod_allowed: true,
    is_online_allowed: true,
    delivery_partner: "Delhivery Surface (Bulk & Grains)",
    status: "ACTIVE",
    available_days: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    variants: [
      { id: 801, variant_name: "1kg Vacuum Pack", sku: "PO-RIC-PNG-1K", price: 165, strike_price: 195, quantity: 40 },
      { id: 802, variant_name: "5kg Sack", sku: "PO-RIC-PNG-5K", price: 780, strike_price: 920, quantity: 15 },
    ],
  },

  // ── Heritage Rice & Millets > Native Millets ──
  {
    id: 9,
    name: "Unpolished Kuthiraivali (Barnyard Millet)",
    tamil: "குதிரைவாலி அரிசி",
    category: "Heritage Rice & Millets",
    subcategory: "Native Millets",
    brand: "Pure Organics",
    description: "Gluten-free traditional grain rich in bio-available iron and digestible fiber. Perfect lightweight healthy replacement for white rice.",
    image: prodKuthiraivaliPng,
    video_url: "",
    price: 150,
    originalPrice: 185,
    strike_price: 185,
    stock: 45,
    buffer_stock: 10,
    low_stock_threshold: 5,
    high_stock_threshold: 100,
    validity: "9 Months from Packing",
    is_cod_allowed: true,
    is_online_allowed: true,
    delivery_partner: "Delhivery Surface (Bulk & Grains)",
    status: "ACTIVE",
    available_days: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    variants: [
      { id: 901, variant_name: "1kg Vacuum Pack", sku: "PO-MLT-KUT-1K", price: 150, strike_price: 185, quantity: 45 },
    ],
  },
  {
    id: 10,
    name: "Varagu (Kodo Millet)",
    tamil: "வரகு அரிசி",
    category: "Heritage Rice & Millets",
    subcategory: "Native Millets",
    brand: "Pure Organics",
    description: "Heirloom unpolished kodo millet. High protein & antioxidant profile, low glycemic staple for heart health and metabolic vitality.",
    image: prodVaraguPng,
    video_url: "",
    price: 145,
    originalPrice: 180,
    strike_price: 180,
    stock: 50,
    buffer_stock: 10,
    low_stock_threshold: 6,
    high_stock_threshold: 120,
    validity: "9 Months from Packing",
    is_cod_allowed: true,
    is_online_allowed: true,
    delivery_partner: "Delhivery Surface (Bulk & Grains)",
    status: "ACTIVE",
    available_days: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    variants: [
      { id: 1001, variant_name: "1kg Vacuum Pack", sku: "PO-MLT-VRG-1K", price: 145, strike_price: 180, quantity: 50 },
    ],
  },
  {
    id: 11,
    name: "Thinai (Foxtail Millet)",
    tamil: "திணை அரிசி",
    category: "Heritage Rice & Millets",
    subcategory: "Native Millets",
    brand: "Pure Organics",
    description: "Heirloom unpolished ancient grain. Rich in dietary fiber, iron, and minerals. Ideal for energizing porridge, pongal, and upma.",
    image: prodThinaiPng,
    video_url: "",
    price: 140,
    originalPrice: 175,
    strike_price: 175,
    stock: 45,
    buffer_stock: 10,
    low_stock_threshold: 6,
    high_stock_threshold: 120,
    validity: "9 Months from Packing",
    is_cod_allowed: true,
    is_online_allowed: true,
    delivery_partner: "Delhivery Surface (Bulk & Grains)",
    status: "ACTIVE",
    available_days: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    variants: [
      { id: 1101, variant_name: "1kg Vacuum Pack", sku: "PO-MLT-THN-1K", price: 140, strike_price: 175, quantity: 45 },
    ],
  },

  // ── Natural Sweeteners > Palm Jaggery Harvests ──
  {
    id: 12,
    name: "Pure Udangudi Karupatti",
    tamil: "உடன்குடி பனை கருப்பட்டி",
    category: "Natural Sweeteners",
    subcategory: "Palm Jaggery Harvests",
    brand: "Pure Organics",
    description: "GI-tagged authentic palm jaggery from Udangudi. 100% natural, unbleached, traditional calcium-rich sweetener boiled in wood pans.",
    image: prodUdangudiPng,
    video_url: "",
    price: 320,
    originalPrice: 380,
    strike_price: 380,
    stock: 40,
    buffer_stock: 8,
    low_stock_threshold: 5,
    high_stock_threshold: 80,
    validity: "9 Months from Packing",
    is_cod_allowed: true,
    is_online_allowed: true,
    delivery_partner: "ST Courier Express (Glass Safe Fragile)",
    status: "ACTIVE",
    available_days: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    variants: [
      { id: 1201, variant_name: "1kg Kottaan Box", sku: "PO-SWT-KAR-1K", price: 320, strike_price: 380, quantity: 40 },
      { id: 1202, variant_name: "500g Pack", sku: "PO-SWT-KAR-500M", price: 170, strike_price: 200, quantity: 25 },
    ],
  },
  {
    id: 13,
    name: "Organic Jaggery Powder (Nattu Sakkarai)",
    tamil: "நாட்டுச் சர்க்கரை",
    category: "Natural Sweeteners",
    subcategory: "Palm Jaggery Harvests",
    brand: "Pure Organics",
    description: "Sulphur-free, unrefined country cane sugar. Great substitute for white refined sugar in filter coffee, tea, and festive sweets.",
    image: prodNattuSakkaraiPng,
    video_url: "",
    price: 130,
    originalPrice: 160,
    strike_price: 160,
    stock: 60,
    buffer_stock: 12,
    low_stock_threshold: 8,
    high_stock_threshold: 150,
    validity: "12 Months from Packing",
    is_cod_allowed: true,
    is_online_allowed: true,
    delivery_partner: "Delhivery Surface (Bulk & Grains)",
    status: "ACTIVE",
    available_days: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    variants: [
      { id: 1301, variant_name: "1kg Standup Pouch", sku: "PO-SWT-SAK-1K", price: 130, strike_price: 160, quantity: 60 },
      { id: 1302, variant_name: "5kg Bag", sku: "PO-SWT-SAK-5K", price: 620, strike_price: 750, quantity: 20 },
    ],
  },
  {
    id: 14,
    name: "Native Palm Candy (Panakarkandu)",
    tamil: "பனங்கற்கண்டு",
    category: "Natural Sweeteners",
    subcategory: "Palm Jaggery Harvests",
    brand: "Pure Organics",
    description: "100% pure crystallized palm tree nectar. Soothes throat irritation, rich in minerals, perfect natural sweetener for warm turmeric milk.",
    image: prodPalmCandyPng,
    video_url: "",
    price: 250,
    originalPrice: 290,
    strike_price: 290,
    stock: 35,
    buffer_stock: 8,
    low_stock_threshold: 5,
    high_stock_threshold: 75,
    validity: "12 Months from Packing",
    is_cod_allowed: true,
    is_online_allowed: true,
    delivery_partner: "ST Courier Express (Glass Safe Fragile)",
    status: "ACTIVE",
    available_days: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    variants: [
      { id: 1401, variant_name: "250g Jar", sku: "PO-SWT-PNK-250G", price: 250, strike_price: 290, quantity: 35 },
      { id: 1402, variant_name: "500g Jar", sku: "PO-SWT-PNK-500G", price: 470, strike_price: 550, quantity: 20 },
    ],
  },

  // ── Forest Raw Honey > Unheated Wild Harvest ──
  {
    id: 15,
    name: "Western Ghats Wild Honey",
    tamil: "மேற்குத் தொடர்ச்சி மலைத்தேன்",
    category: "Forest Raw Honey",
    subcategory: "Unheated Wild Harvest",
    brand: "Pure Organics",
    description: "Raw unfiltered honey ethically collected from tribal forest hives in the Western Ghats. Unheated, naturally enzymatically active.",
    image: prodWildHoneyPng,
    video_url: "",
    price: 450,
    originalPrice: 520,
    strike_price: 520,
    stock: 28,
    buffer_stock: 5,
    low_stock_threshold: 4,
    high_stock_threshold: 60,
    validity: "24 Months from Bottling",
    is_cod_allowed: true,
    is_online_allowed: true,
    delivery_partner: "ST Courier Express (Glass Safe Fragile)",
    status: "ACTIVE",
    available_days: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    variants: [
      { id: 1501, variant_name: "500g Glass Jar", sku: "PO-HNY-WGT-500G", price: 450, strike_price: 520, quantity: 28 },
      { id: 1502, variant_name: "1kg Family Jar", sku: "PO-HNY-WGT-1K", price: 850, strike_price: 990, quantity: 12 },
    ],
  },
  {
    id: 16,
    name: "Raw Jamun Honey",
    tamil: "நாவல் பழ காட்டுத் தேன்",
    category: "Forest Raw Honey",
    subcategory: "Unheated Wild Harvest",
    brand: "Pure Organics",
    description: "Single-origin raw honey collected from wild Jamun tree blossoms. Deep rich amber nectar, low glycemic index, loved for diabetes wellness.",
    image: prodJamunHoneyPng,
    video_url: "",
    price: 490,
    originalPrice: 560,
    strike_price: 560,
    stock: 24,
    buffer_stock: 5,
    low_stock_threshold: 4,
    high_stock_threshold: 50,
    validity: "24 Months from Bottling",
    is_cod_allowed: true,
    is_online_allowed: true,
    delivery_partner: "ST Courier Express (Glass Safe Fragile)",
    status: "ACTIVE",
    available_days: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    variants: [
      { id: 1601, variant_name: "500g Glass Bottle", sku: "PO-HNY-JMN-500G", price: 490, strike_price: 560, quantity: 24 },
      { id: 1602, variant_name: "1kg Family Jar", sku: "PO-HNY-JMN-1K", price: 920, strike_price: 1050, quantity: 10 },
    ],
  },

  // ── A2 Bilona Cow Ghee ──
  {
    id: 17,
    name: "A2 Bilona Cow Ghee",
    tamil: "பாரம்பரிய நாட்டு மாட்டு ஆவின் நெய்",
    category: "Wood-Pressed Oils",
    subcategory: "Pure Cow Ghee",
    brand: "Pure Organics",
    description: "Cultured A2 curd hand-churned in traditional wooden bilona and slow-simmered on firewood. Granular golden texture with divine aroma.",
    image: gheeFallback,
    video_url: "",
    price: 650,
    originalPrice: 750,
    strike_price: 750,
    stock: 25,
    buffer_stock: 5,
    low_stock_threshold: 3,
    high_stock_threshold: 40,
    validity: "12 Months from MFD",
    is_cod_allowed: true,
    is_online_allowed: true,
    delivery_partner: "ST Courier Express (Glass Safe Fragile)",
    status: "ACTIVE",
    available_days: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    variants: [
      { id: 1701, variant_name: "500ml Glass Jar", sku: "PO-GHE-500M", price: 650, strike_price: 750, quantity: 25 },
      { id: 1702, variant_name: "1 Litre Glass Jar", sku: "PO-GHE-1L", price: 1250, strike_price: 1450, quantity: 12 },
    ],
  },

  // ── Spices & Masalas ──
  {
    id: 18,
    name: "Stone-Ground Sambar Masala",
    tamil: "பாரம்பரிய நாட்டு சாம்பார் பொடி",
    category: "Spices & Masalas",
    subcategory: "Traditional Podi & Spices",
    brand: "Pure Organics",
    description: "Hand-roasted native spices stone-ground on slow granite mills to retain essential volatile oils and aroma.",
    image: seedsFallback,
    video_url: "",
    price: 140,
    originalPrice: 170,
    strike_price: 170,
    stock: 45,
    buffer_stock: 8,
    low_stock_threshold: 5,
    high_stock_threshold: 80,
    validity: "9 Months from MFD",
    is_cod_allowed: true,
    is_online_allowed: true,
    delivery_partner: "Standard Express",
    status: "ACTIVE",
    available_days: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    variants: [
      { id: 1801, variant_name: "250g Pouch", sku: "PO-SPC-SAM-250G", price: 140, strike_price: 170, quantity: 45 },
      { id: 1802, variant_name: "500g Pouch", sku: "PO-SPC-SAM-500G", price: 260, strike_price: 320, quantity: 20 },
    ],
  },
  {
    id: 19,
    name: "Native Pure Turmeric Powder",
    tamil: "நாட்டு விரலி மஞ்சள் தூள்",
    category: "Spices & Masalas",
    subcategory: "Traditional Podi & Spices",
    brand: "Pure Organics",
    description: "Sun-dried organic Salem finger turmeric, stone-powdered with high natural curcumin content and zero artificial dyes.",
    image: seedsFallback,
    video_url: "",
    price: 120,
    originalPrice: 150,
    strike_price: 150,
    stock: 50,
    buffer_stock: 10,
    low_stock_threshold: 5,
    high_stock_threshold: 100,
    validity: "12 Months from MFD",
    is_cod_allowed: true,
    is_online_allowed: true,
    delivery_partner: "Standard Express",
    status: "ACTIVE",
    available_days: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    variants: [
      { id: 1901, variant_name: "250g Pouch", sku: "PO-SPC-TRM-250G", price: 120, strike_price: 150, quantity: 50 },
    ],
  },

  // ── Traditional Snacks (Noruwai) ──
  {
    id: 20,
    name: "Handmade Traditional Kai Murukku",
    tamil: "பாரம்பரிய கை முறுக்கு",
    category: "Traditional Snacks",
    subcategory: "Noruwai & Savories",
    brand: "Pure Organics",
    description: "Crisp hand-twisted murukku prepared with organic native rice flour and cold-pressed gingelly oil.",
    image: snacksFallback,
    video_url: "",
    price: 130,
    originalPrice: 160,
    strike_price: 160,
    stock: 35,
    buffer_stock: 6,
    low_stock_threshold: 4,
    high_stock_threshold: 60,
    validity: "45 Days from MFD",
    is_cod_allowed: true,
    is_online_allowed: true,
    delivery_partner: "Standard Express",
    status: "ACTIVE",
    available_days: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    variants: [
      { id: 2001, variant_name: "200g Box", sku: "PO-SNK-MUR-200G", price: 130, strike_price: 160, quantity: 35 },
    ],
  },
  {
    id: 21,
    name: "Native Millet Ribbon Pakoda",
    tamil: "சிறுதானிய ரிப்பன் பக்கோடா",
    category: "Traditional Snacks",
    subcategory: "Noruwai & Savories",
    brand: "Pure Organics",
    description: "Golden savory crunchy ribbons prepared from unpolished thinai and kuthiraivali flours.",
    image: snacksFallback,
    video_url: "",
    price: 125,
    originalPrice: 155,
    strike_price: 155,
    stock: 30,
    buffer_stock: 5,
    low_stock_threshold: 4,
    high_stock_threshold: 50,
    validity: "45 Days from MFD",
    is_cod_allowed: true,
    is_online_allowed: true,
    delivery_partner: "Standard Express",
    status: "ACTIVE",
    available_days: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    variants: [
      { id: 2101, variant_name: "200g Box", sku: "PO-SNK-PAK-200G", price: 125, strike_price: 155, quantity: 30 },
    ],
  },

  // ── Seeds & Nuts ──
  {
    id: 22,
    name: "Raw Black Sesame Seeds (Karuppu Ellu)",
    tamil: "நாட்டு கருப்பு எள்ளு",
    category: "Seeds & Nuts",
    subcategory: "Native Farm Seeds",
    brand: "Pure Organics",
    description: "Direct-estate cleaned native black sesame rich in natural calcium and healthy iron.",
    image: seedsFallback,
    video_url: "",
    price: 110,
    originalPrice: 140,
    strike_price: 140,
    stock: 40,
    buffer_stock: 8,
    low_stock_threshold: 5,
    high_stock_threshold: 70,
    validity: "12 Months from MFD",
    is_cod_allowed: true,
    is_online_allowed: true,
    delivery_partner: "Standard Express",
    status: "ACTIVE",
    available_days: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    variants: [
      { id: 2201, variant_name: "250g Vacuum Pack", sku: "PO-SED-ELL-250G", price: 110, strike_price: 140, quantity: 40 },
    ],
  },
  {
    id: 23,
    name: "Native Raw Peanuts (Kadalai)",
    tamil: "நாட்டு நிலக்கடலை",
    category: "Seeds & Nuts",
    subcategory: "Native Farm Seeds",
    brand: "Pure Organics",
    description: "Native TMV-7 variety sun-dried peanuts with sweet natural crunch.",
    image: prodPeanutOil,
    video_url: "",
    price: 120,
    originalPrice: 150,
    strike_price: 150,
    stock: 45,
    buffer_stock: 10,
    low_stock_threshold: 5,
    high_stock_threshold: 80,
    validity: "6 Months from MFD",
    is_cod_allowed: true,
    is_online_allowed: true,
    delivery_partner: "Standard Express",
    status: "ACTIVE",
    available_days: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    variants: [
      { id: 2301, variant_name: "500g Pack", sku: "PO-SED-PNT-500G", price: 120, strike_price: 150, quantity: 45 },
    ],
  },
];
