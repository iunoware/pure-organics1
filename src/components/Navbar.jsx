import React, { useState, useRef, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ShoppingBag,
  Menu,
  X,
  User,
  LogOut,
  Package,
  ChevronDown,
  ArrowRight,
  Search,
  Truck,
  RotateCcw,
  LayoutGrid,
} from "lucide-react";
import { useStore } from "../context/storecontext";
import PhoneAuthModal from "./PhoneAuthModal";
import { resolveImageUrl } from "../utils/resolveImage";

// Authentic harvest photography fallbacks for the circular category thumbnails & dropdowns
import defaultOilThumb from "../assets/image/img4.png";
import defaultGheeThumb from "../assets/image/img2.jpeg";
import defaultHoneyThumb from "../assets/products/raw-jamun-honey.jpg";
import defaultRiceThumb from "../assets/products/unpolished-kuthiraivali.jpg";
import defaultMilletThumb from "../assets/products/thinai-foxtail-millet.jpg";
import defaultSweetenerThumb from "../assets/products/pure-udangudi-karupatti.jpg";
import defaultSugarThumb from "../assets/products/organic-jaggery-powder.jpg";
import defaultSnackThumb from "../assets/products/varagu-kodo-millet.jpg";
import defaultSeedsThumb from "../assets/products/native-palm-candy.jpg";
import defaultCombosThumb from "../assets/image/img1.jpeg";

// Center navigation items with dropdown menus matching Reference Image 1 & 2
const NAV_MENU_ITEMS = [
  {
    name: "Wood Pressed Oil",
    hasDropdown: true,
    href: "/shop?cat=oils",
    dropdownItems: [
      {
        title: "Wood-Pressed Oils",
        tamil: "மரச்செக்கு எண்ணெய்",
        image: defaultOilThumb,
        url: "/shop?cat=oils",
      },
      {
        title: "Bilona Ghee",
        tamil: "நெய்",
        image: defaultGheeThumb,
        url: "/shop?cat=oils&item=ghee",
      },
      {
        title: "Virgin Coconut Oil",
        tamil: "தூய தேங்காய் எண்ணெய்",
        image: defaultOilThumb,
        url: "/shop?cat=oils&item=coconut",
      },
    ],
  },
  {
    name: "Honey",
    hasDropdown: true,
    href: "/shop?cat=honey",
    dropdownItems: [
      {
        title: "Western Ghats Wild Honey",
        tamil: "மலை தேன்",
        image: defaultHoneyThumb,
        url: "/shop?cat=honey&item=wild",
      },
      {
        title: "Raw Jamun Honey",
        tamil: "நாவல் தேன்",
        image: defaultHoneyThumb,
        url: "/shop?cat=honey&item=jamun",
      },
      {
        title: "Multi-Flora Forest Honey",
        tamil: "இயற்கை தேன்",
        image: defaultHoneyThumb,
        url: "/shop?cat=honey",
      },
    ],
  },
  {
    name: "Heritage Rice",
    hasDropdown: true,
    href: "/shop?cat=grains",
    dropdownItems: [
      {
        title: "Traditional Rice Varieties",
        tamil: "பாரம்பரிய அரிசி",
        image: defaultRiceThumb,
        url: "/shop?cat=grains&item=rice",
      },
      {
        title: "Native Unpolished Millets",
        tamil: "சிறுதானியம்",
        image: defaultMilletThumb,
        url: "/shop?cat=grains&item=millets",
      },
    ],
  },
  {
    name: "Natural Sweetener",
    hasDropdown: true,
    href: "/shop?cat=sweeteners",
    dropdownItems: [
      {
        title: "Pure Udangudi Karupatti",
        tamil: "உடன்குடி கருப்பட்டி",
        image: defaultSweetenerThumb,
        url: "/shop?cat=sweeteners&item=karupatti",
      },
      {
        title: "Organic Country Sugar",
        tamil: "நாட்டுச் சர்க்கரை",
        image: defaultSugarThumb,
        url: "/shop?cat=sweeteners&item=sugar",
      },
    ],
  },
  {
    name: "Value Added Combos",
    hasDropdown: true,
    href: "/shop?cat=combos",
    dropdownItems: [
      {
        title: "Cooking Essentials Trio",
        tamil: "சமையல் எண்ணெய் தொகுப்பு",
        image: defaultCombosThumb,
        url: "/shop?cat=combos&item=cooking",
      },
      {
        title: "Wellness & Immunity Pack",
        tamil: "ஆரோக்கிய காம்போ",
        image: defaultCombosThumb,
        url: "/shop?cat=combos&item=immunity",
      },
    ],
  },
  {
    name: "Shop All",
    hasDropdown: false,
    href: "/shop",
  },
];

// Fallback 10 circular categories matching the exact layout and spacing of Dheeran Reference Image 1
const DEFAULT_CIRCULAR_CATEGORIES = [
  {
    id: "oils",
    name: "Oils",
    image: defaultOilThumb,
    target_link: "/shop?cat=oils",
    enabled: true,
  },
  {
    id: "ghee",
    name: "Ghee",
    image: defaultGheeThumb,
    target_link: "/shop?cat=oils&item=ghee",
    enabled: true,
  },
  {
    id: "honey",
    name: "Honey",
    image: defaultHoneyThumb,
    target_link: "/shop?cat=honey",
    enabled: true,
  },
  {
    id: "rice",
    name: "Rice",
    image: defaultRiceThumb,
    target_link: "/shop?cat=grains&item=rice",
    enabled: true,
  },
  {
    id: "combos",
    name: "Value Packs",
    image: defaultCombosThumb,
    target_link: "/shop?cat=combos",
    enabled: true,
  },
  {
    id: "jaggery",
    name: "Jaggery",
    image: defaultSweetenerThumb,
    target_link: "/shop?cat=sweeteners&item=karupatti",
    enabled: true,
  },
  {
    id: "masalas",
    name: "Masalas",
    image: defaultSeedsThumb,
    target_link: "/shop?cat=spices",
    enabled: true,
  },
  {
    id: "noruwai",
    name: "Noruwai",
    image: defaultSnackThumb,
    target_link: "/shop?cat=snacks",
    enabled: true,
  },
  {
    id: "seeds",
    name: "Seeds",
    image: defaultMilletThumb,
    target_link: "/shop?cat=seeds",
    enabled: true,
  },
  {
    id: "sugar",
    name: "Country Sugar",
    image: defaultSugarThumb,
    target_link: "/shop?cat=sweeteners&item=sugar",
    enabled: true,
  },
];

export default function Navbar() {
  const {
    cart = [],
    openCart,
    customerSession,
    isPhoneVerified,
    logoutCustomer,
    settings,
    storeSettings,
    cmsData,
  } = useStore();

  const navigate = useNavigate();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [customerDropdownOpen, setCustomerDropdownOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [openDropdown, setOpenDropdown] = useState(null);
  const [isScrolled, setIsScrolled] = useState(false);

  const customerRef = useRef(null);
  const dropdownTimeoutRef = useRef(null);

  // Passive scroll listener so sticky navbar gains shadow and clean backdrop when scrolled
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 15);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Close dropdowns on outside click
  useEffect(() => {
    function handleClickOutside(event) {
      if (customerRef.current && !customerRef.current.contains(event.target)) {
        setCustomerDropdownOpen(false);
      }
      setOpenDropdown(null);
    }
    document.addEventListener("click", handleClickOutside);
    return () => document.removeEventListener("click", handleClickOutside);
  }, []);

  const rawLogo =
    cmsData?.navbar?.logo ||
    settings?.logoUrl ||
    storeSettings?.logo ||
    "";
  const logoImage = rawLogo ? resolveImageUrl(rawLogo) : "";

  const totalCartItems = cart.reduce(
    (total, item) => total + (item.qty || 1),
    0
  );

  const handleLogout = () => {
    logoutCustomer();
    setCustomerDropdownOpen(false);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const query = searchQuery.trim();
    if (query) {
      navigate(`/shop?search=${encodeURIComponent(query)}`);
      setSearchOpen(false);
      setSearchQuery("");
    }
  };

  // Hover handlers for top menu dropdowns
  const handleMouseEnter = (name) => {
    if (dropdownTimeoutRef.current) clearTimeout(dropdownTimeoutRef.current);
    setOpenDropdown(name);
  };

  const handleMouseLeave = () => {
    dropdownTimeoutRef.current = setTimeout(() => {
      setOpenDropdown(null);
    }, 200);
  };

  // Resolve circular category list from CMS or fallbacks
  const rawCmsCategories = cmsData?.departmentSection?.departments;
  const circularCategories =
    Array.isArray(rawCmsCategories) && rawCmsCategories.length > 0
      ? rawCmsCategories
          .map((c, i) => {
            const def = DEFAULT_CIRCULAR_CATEGORIES[i] || {};
            return {
              id: c.id || def.id || i + 1,
              name: c.name || def.name || `Category ${i + 1}`,
              image: c.image ? resolveImageUrl(c.image) : def.image || "",
              target_link:
                c.target_link ||
                def.target_link ||
                `/shop?cat=${(c.name || "").toLowerCase().replace(/[^a-z0-9]/g, "_")}`,
              enabled: c.enabled !== false,
            };
          })
          .filter((c) => c.enabled)
      : DEFAULT_CIRCULAR_CATEGORIES;

  return (
    <>
      {/* ── STICKY TOP NAVBAR (Row 1: Logo, 6 Center Links, Search, Account, Bag) ── */}
      <header
        className={`sticky top-0 z-[9999] w-full font-sans text-stone-900 select-none transition-all duration-200 ${
          isScrolled
            ? "bg-white/95 backdrop-blur-md shadow-md shadow-stone-900/5 border-b border-stone-200/80"
            : "bg-white border-b border-stone-200/60 shadow-none"
        }`}
      >
        {/* ── ROW 1: BRAND LOGO + TOP CENTER LINKS (WITH POPUP MENUS) + SEARCH & CART ── */}
        <div className="w-full px-3 sm:px-6 lg:px-8 py-2 sm:py-2.5 flex items-center justify-between max-w-7xl mx-auto gap-2 sm:gap-6">
          
          {/* LEFT: BRAND LOGO (ZOOMED IN) */}
          <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
            {/* Mobile Hamburger Button */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="lg:hidden p-1.5 sm:p-2 rounded-xl text-stone-700 hover:bg-stone-100 transition-colors cursor-pointer"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? (
                <X className="w-5 h-5 stroke-[2.5]" />
              ) : (
                <Menu className="w-5 h-5 stroke-[2.5]" />
              )}
            </button>

            <Link
              to="/"
              className="flex items-center group cursor-pointer py-1"
            >
              {logoImage ? (
                <img
                  src={logoImage}
                  alt={cmsData?.navbar?.brandName || "Pure Organics"}
                  className="h-10 sm:h-12 md:h-14 lg:h-16 w-auto max-w-[130px] sm:max-w-[220px] md:max-w-[270px] object-contain transition-transform duration-200 group-hover:scale-105"
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                  }}
                />
              ) : (
                <div className="flex items-center gap-2.5">
                  <div className="w-11 h-11 rounded-2xl bg-[#008000] flex items-center justify-center text-white font-serif font-bold text-xl shadow-xs">
                    V
                  </div>
                  <div className="flex flex-col">
                    <span className="font-serif font-bold text-2xl tracking-tight text-stone-900 group-hover:text-[#008000] transition-colors leading-tight">
                      {cmsData?.navbar?.brandName || "Pure Organics"}
                    </span>
                    <span className="text-[10px] font-mono uppercase tracking-widest text-[#008000] font-semibold">
                      Farm Harvests
                    </span>
                  </div>
                </div>
              )}
            </Link>
          </div>

          {/* CENTER: CLEAN TOP MENU LINKS WITH DROPDOWNS (Matching Reference Image 1 & 2) */}
          <nav className="hidden lg:flex items-center gap-4 xl:gap-6 2xl:gap-8 relative">
            {NAV_MENU_ITEMS.map((item) => {
              const isOpen = item.hasDropdown && openDropdown === item.name;

              return (
                <div
                  key={item.name}
                  className="relative"
                  onMouseEnter={() => item.hasDropdown && handleMouseEnter(item.name)}
                  onMouseLeave={() => item.hasDropdown && handleMouseLeave()}
                >
                  <Link
                    to={item.href}
                    className={`text-[13px] xl:text-[14px] font-medium tracking-normal transition-all whitespace-nowrap cursor-pointer flex items-center gap-1 px-3 py-1.5 rounded-full ${
                      isOpen
                        ? "bg-stone-100 text-stone-900 font-semibold"
                        : "text-stone-800 hover:text-[#008000]"
                    }`}
                  >
                    <span>{item.name}</span>
                    {item.hasDropdown && (
                      <ChevronDown
                        className={`w-3.5 h-3.5 transition-transform duration-200 ${
                          isOpen ? "rotate-180 text-[#008000]" : "text-stone-400 opacity-70"
                        }`}
                      />
                    )}
                  </Link>

                  {/* EXACT DROPDOWN POPUP MENU CARD (Matching Reference Image 2) */}
                  {isOpen && (
                    <div className="absolute top-full left-0 mt-2 w-72 bg-white rounded-2xl shadow-xl shadow-stone-400/25 border border-stone-100 p-2.5 z-[1000] space-y-1 animate-in fade-in slide-in-from-top-1 duration-150">
                      {item.dropdownItems.map((sub, sIdx) => (
                        <Link
                          key={sIdx}
                          to={sub.url}
                          onClick={() => setOpenDropdown(null)}
                          className="flex items-center gap-3.5 p-2 rounded-xl hover:bg-stone-50 transition-colors group/sub cursor-pointer"
                        >
                          <div className="w-11 h-11 rounded-lg overflow-hidden bg-stone-50 shrink-0 border border-stone-100 flex items-center justify-center p-0.5">
                            <img
                              src={sub.image}
                              alt={sub.title}
                              className="w-full h-full object-contain group-hover/sub:scale-105 transition-transform"
                            />
                          </div>
                          <div className="min-w-0 text-left">
                            <p className="text-[13px] font-bold text-stone-900 group-hover/sub:text-[#008000] transition-colors leading-snug">
                              {sub.title}
                            </p>
                            <p className="text-[11px] text-stone-400 font-normal leading-tight mt-0.5">
                              {sub.tamil}
                            </p>
                          </div>
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </nav>

          {/* RIGHT: MINIMALIST SEARCH, CUSTOMER ACCOUNT, AND CART BAG */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {/* Minimalist Search Icon */}
            <button
              type="button"
              onClick={() => setSearchOpen((prev) => !prev)}
              className="p-2 rounded-xl text-stone-800 hover:text-[#008000] hover:bg-stone-200/40 transition-colors cursor-pointer"
              aria-label="Search Products"
              title="Search"
            >
              <Search className="w-5 h-5 stroke-[1.8]" />
            </button>

            {/* Minimalist Customer Profile Icon Button (matching clean reference style) */}
            <div ref={customerRef} className="relative">
              {isPhoneVerified && customerSession ? (
                <>
                  <button
                    type="button"
                    onClick={() => setCustomerDropdownOpen((prev) => !prev)}
                    className="p-2 rounded-xl text-stone-800 hover:text-[#008000] hover:bg-stone-200/40 transition-colors cursor-pointer relative"
                    aria-label="Account Menu"
                    title={customerSession.full_name || "Account"}
                  >
                    <User className="w-5 h-5 stroke-[1.8]" />
                    <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#008000] ring-2 ring-white" />
                  </button>

                  {/* Account Dropdown Menu */}
                  {customerDropdownOpen && (
                    <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl border border-stone-200/90 shadow-xl p-2.5 z-[1000] space-y-1 animate-in fade-in">
                      <div className="px-3 py-2 border-b border-stone-100 mb-1">
                        <p className="text-sm font-bold text-stone-900 truncate">
                          {customerSession.full_name || "Patron"}
                        </p>
                        <p className="text-xs text-stone-400 font-normal">
                          {customerSession.phone}
                        </p>
                      </div>

                      <Link
                        to="/track"
                        onClick={() => setCustomerDropdownOpen(false)}
                        className="w-full flex items-center gap-3 px-3 py-2 text-xs sm:text-sm font-semibold text-stone-800 hover:bg-[#E7FFE4] hover:text-[#008000] rounded-xl transition-colors"
                      >
                        <Truck className="w-4 h-4 text-[#008000] shrink-0" />
                        <span>Track Order</span>
                      </Link>

                      <Link
                        to="/orders"
                        onClick={() => setCustomerDropdownOpen(false)}
                        className="w-full flex items-center gap-3 px-3 py-2 text-xs sm:text-sm font-semibold text-stone-800 hover:bg-[#E7FFE4] hover:text-[#008000] rounded-xl transition-colors"
                      >
                        <Package className="w-4 h-4 text-[#008000] shrink-0" />
                        <span>My Orders</span>
                      </Link>

                      <Link
                        to="/returns"
                        onClick={() => setCustomerDropdownOpen(false)}
                        className="w-full flex items-center gap-3 px-3 py-2 text-xs sm:text-sm font-semibold text-stone-800 hover:bg-[#E7FFE4] hover:text-[#008000] rounded-xl transition-colors"
                      >
                        <RotateCcw className="w-4 h-4 text-[#008000] shrink-0" />
                        <span>Return & Refund</span>
                      </Link>

                      <div className="pt-1 border-t border-stone-100 mt-1">
                        <button
                          type="button"
                          onClick={handleLogout}
                          className="w-full flex items-center gap-3 px-3 py-2 text-xs sm:text-sm font-semibold text-rose-600 hover:bg-rose-50 rounded-xl transition-colors cursor-pointer"
                        >
                          <LogOut className="w-4 h-4 shrink-0" />
                          <span>Sign Out</span>
                        </button>
                      </div>
                    </div>
                  )}
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => setIsAuthOpen(true)}
                  className="p-2 rounded-xl text-stone-800 hover:text-[#008000] hover:bg-stone-200/40 transition-colors cursor-pointer"
                  aria-label="Sign In"
                  title="Sign In / Register"
                >
                  <User className="w-5 h-5 stroke-[1.8]" />
                </button>
              )}
            </div>

            {/* Shopping Bag Icon with Cart Count Badge (matching Reference Image 1) */}
            <button
              type="button"
              onClick={openCart}
              className="relative p-2 rounded-xl text-stone-800 hover:text-[#008000] hover:bg-stone-200/40 transition-colors cursor-pointer"
              aria-label="Open Shopping Bag"
              title="Cart Bag"
            >
              <ShoppingBag className="w-6 h-6 stroke-[1.6]" />
              <span className="absolute -top-1 -right-1 bg-[#D97706] text-white text-[10px] font-bold rounded-full min-w-[18px] h-[18px] px-1 flex items-center justify-center shadow-xs">
                {totalCartItems}
              </span>
            </button>
          </div>
        </div>

        {/* ── EXPANDABLE MINIMALIST SEARCH DRAWER ── */}
        {searchOpen && (
          <form
            onSubmit={handleSearchSubmit}
            className="w-full bg-white border-t border-stone-200 px-4 sm:px-6 lg:px-8 py-2.5 animate-in fade-in slide-in-from-top-1 duration-150"
          >
            <div className="max-w-3xl mx-auto flex items-center gap-2">
              <Search className="w-4 h-4 text-stone-400 shrink-0" />
              <input
                type="text"
                placeholder="Search cold-pressed oils, raw wild honey, heritage grains, natural sweeteners..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="flex-1 bg-transparent text-xs sm:text-sm text-stone-900 placeholder-stone-400 focus:outline-none"
                autoFocus
              />
              <button
                type="submit"
                className="px-3 py-1 bg-[#008000] hover:bg-[#003403] text-white text-xs font-bold rounded-lg cursor-pointer transition-colors"
              >
                Search
              </button>
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="p-1 text-stone-400 hover:text-stone-700 text-xs cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </form>
        )}

        {/* ── MOBILE SLIDE-OUT MENU DRAWER ── */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-stone-200 bg-white p-5 space-y-4 animate-in slide-in-from-top-3 duration-200 max-h-[85vh] overflow-y-auto">
            {isPhoneVerified && customerSession ? (
              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 bg-stone-50 rounded-2xl border border-stone-200/70">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-full bg-[#008000] text-white flex items-center justify-center text-xs font-black shrink-0">
                      {(customerSession.full_name || "U").charAt(0).toUpperCase()}
                    </div>
                    <div className="text-left">
                      <p className="text-xs font-bold text-stone-900 truncate">
                        {customerSession.full_name || "Patron"}
                      </p>
                      <p className="text-[10px] text-stone-400 font-normal">
                        {customerSession.phone}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      handleLogout();
                      setMobileMenuOpen(false);
                    }}
                    className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-xl transition-colors cursor-pointer"
                    title="Sign Out"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <Link
                    to="/track"
                    onClick={() => setMobileMenuOpen(false)}
                    className="p-2.5 bg-stone-50 hover:bg-[#E7FFE4] hover:text-[#008000] rounded-2xl text-xs font-bold text-stone-800 text-center flex flex-col items-center justify-center gap-1 transition-colors"
                  >
                    <Truck className="w-4 h-4 text-[#008000]" />
                    <span className="text-[11px]">Track</span>
                  </Link>
                  <Link
                    to="/orders"
                    onClick={() => setMobileMenuOpen(false)}
                    className="p-2.5 bg-stone-50 hover:bg-[#E7FFE4] hover:text-[#008000] rounded-2xl text-xs font-bold text-stone-800 text-center flex flex-col items-center justify-center gap-1 transition-colors"
                  >
                    <Package className="w-4 h-4 text-[#008000]" />
                    <span className="text-[11px]">Orders</span>
                  </Link>
                  <Link
                    to="/returns"
                    onClick={() => setMobileMenuOpen(false)}
                    className="p-2.5 bg-stone-50 hover:bg-[#E7FFE4] hover:text-[#008000] rounded-2xl text-xs font-bold text-stone-800 text-center flex flex-col items-center justify-center gap-1 transition-colors"
                  >
                    <RotateCcw className="w-4 h-4 text-[#008000]" />
                    <span className="text-[11px]">Returns</span>
                  </Link>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setIsAuthOpen(true);
                }}
                className="w-full flex items-center justify-center gap-2 p-3 bg-[#008000] hover:bg-[#003403] text-white rounded-2xl text-xs font-bold shadow-xs cursor-pointer transition-colors"
              >
                <User className="w-4 h-4" />
                <span>Sign In / Register</span>
              </button>
            )}

            {/* Mobile Navigation Links */}
            <div className="space-y-1 pt-2 border-t border-stone-100">
              <p className="text-[10px] font-bold text-stone-400 uppercase tracking-wider mb-2">
                Categories
              </p>
              {circularCategories.map((cat, idx) => (
                <Link
                  key={cat.id || idx}
                  to={cat.target_link}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-between p-2.5 rounded-xl text-xs font-bold text-stone-700 hover:bg-[#E7FFE4] hover:text-[#008000] transition-colors"
                >
                  <span>{cat.name}</span>
                  <ArrowRight className="w-3.5 h-3.5 text-stone-400" />
                </Link>
              ))}
              <Link
                to="/shop"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-between p-2.5 rounded-xl text-xs font-bold text-[#008000] bg-[#E7FFE4] transition-colors"
              >
                <span>Shop All Products</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#008000]" />
              </Link>
            </div>
          </div>
        )}
      </header>

      {/* ── ROW 2: NON-STICKY VISUAL CIRCULAR CATEGORY STRIP (Scrolls naturally with page) ── */}
      <div className="w-full bg-white border-b border-stone-200/60 font-sans text-stone-900 select-none relative z-10 transition-colors">
        <div className="w-full px-4 sm:px-6 lg:px-8 pt-1.5 pb-3.5 overflow-x-auto scrollbar-none scroll-smooth">
          <div className="flex items-center justify-start xl:justify-center gap-3 sm:gap-4 md:gap-5 lg:gap-6 xl:gap-7 max-w-7xl mx-auto min-w-max xl:min-w-0">
            {circularCategories.map((cat, idx) => (
              <Link
                key={cat.id || idx}
                to={cat.target_link}
                className="group flex flex-col items-center text-center cursor-pointer transition-transform duration-200 hover:-translate-y-0.5"
              >
                {/* Circular Product Thumbnail with fine warm ring border */}
                <div className="w-16 h-16 sm:w-18 sm:h-18 md:w-20 md:h-20 lg:w-[82px] lg:h-[82px] rounded-full p-[3px] bg-white border border-[#E8DFD5] group-hover:border-[#008000] shadow-2xs group-hover:shadow-md transition-all duration-300 group-hover:scale-105 shrink-0 flex items-center justify-center">
                  <div className="w-full h-full rounded-full overflow-hidden bg-white flex items-center justify-center">
                    {cat.image ? (
                      <img
                        src={cat.image}
                        alt={cat.name}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500 ease-out"
                        loading="eager"
                      />
                    ) : (
                      <div className="w-full h-full rounded-full bg-emerald-50 text-[#008000] flex items-center justify-center font-bold text-xs sm:text-sm">
                        {cat.name.charAt(0)}
                      </div>
                    )}
                  </div>
                </div>

                {/* Centered Category Label */}
                <span className="mt-2 text-xs sm:text-[13px] font-semibold text-stone-800 group-hover:text-[#008000] transition-colors leading-tight text-center max-w-[85px] sm:max-w-[95px] line-clamp-2">
                  {cat.name}
                </span>
              </Link>
            ))}

            {/* SOLID-COLORED CIRCULAR "SHOP ALL" BUTTON ON THE FAR RIGHT */}
            <Link
              to="/shop"
              className="group flex flex-col items-center text-center cursor-pointer transition-transform duration-200 hover:-translate-y-0.5"
            >
              <div className="w-16 h-16 sm:w-18 sm:h-18 md:w-20 md:h-20 lg:w-[82px] lg:h-[82px] rounded-full bg-[#008000] hover:bg-[#003403] text-white flex items-center justify-center shadow-xs hover:shadow-md transition-all duration-300 group-hover:scale-105 shrink-0 border border-[#008000]">
                <LayoutGrid className="w-6 h-6 sm:w-7 sm:h-7 text-white stroke-[2]" />
              </div>
              <span className="mt-2 text-xs sm:text-[13px] font-semibold text-stone-800 group-hover:text-[#008000] transition-colors leading-tight text-center">
                Shop all
              </span>
            </Link>
          </div>
        </div>
      </div>

      {/* Customer Phone OTP Modal */}
      <PhoneAuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        onSuccess={() => setIsAuthOpen(false)}
      />
    </>
  );
}