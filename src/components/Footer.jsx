import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  Phone,
  Mail,
  MapPin,
  Clock,
  X,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { useStore } from "../context/storecontext";
import { resolveImageUrl } from "../utils/resolveImage";

export default function Footer() {
  const { footerConfig, cmsData } = useStore() || {};
  const [activePolicy, setActivePolicy] = useState(null);

  const config = {
    brandName:
      cmsData?.footer?.brandName ||
      footerConfig?.brandName ||
      "Valgam Agro Products",
    tagline:
      cmsData?.footer?.tagline ||
      footerConfig?.farmTagline ||
      "From our soil to your home — pure, organic and trusted.",
    phone:
      cmsData?.footer?.phone ||
      footerConfig?.contactPhone ||
      "+91 94870 91074",
    email:
      cmsData?.footer?.email ||
      footerConfig?.contactEmail ||
      "care@valgam.in",
    address:
      cmsData?.footer?.address ||
      footerConfig?.farmAddress ||
      "Vaagai Mill Compound, Tenkasi Main Road, Ambasamudram – 627401, Tamil Nadu",
    copyright:
      cmsData?.footer?.copyright ||
      "© 2026 Valgam Agro Products. All Rights Reserved.",
    logo:
      cmsData?.footer?.storeLogo ||
      cmsData?.footer?.logo ||
      cmsData?.navbar?.logo ||
      "/valam-logo.jpeg",
  };

  const rawPhoneDigits = config.phone.replace(/\D/g, "").slice(-10);

  const POLICY_DETAILS = {
    privacy: {
      title: "Privacy Policy",
      content:
        "At Valgam Agro Products, we honor and respect your privacy. Personal information collected during checkout, such as your delivery address, mobile number, and email, is used solely to dispatch your fresh harvest orders and share real-time parcel tracking. We do not sell, rent, or share personal data with unauthorized third parties.",
    },
    terms: {
      title: "Terms of Service",
      content:
        "By accessing and placing orders on Valgam Agro Products, you agree to our standard terms of service. All cold-pressed oils, unpolished native millets, and raw forest honeys are small-batch culinary farm harvests. Prices, delivery partner availability, and seasonal yields are subject to real-time harvest stock.",
    },
    shipping: {
      title: "Shipping & Delivery Policy",
      content:
        "Orders are freshly bottled and dispatched within 24 to 48 hours directly from our mill in Ambasamudram. We partner with ST Courier Express (fragile glass-safe parcels) and Delhivery Surface for safe, damage-free doorstep delivery across Tamil Nadu and all states in India.",
    },
    refund: {
      title: "Refund & Replacement Policy",
      content:
        "Customer satisfaction is our utmost priority. If an item arrives damaged, leaking, or defective during transit, notify us within 48 hours of delivery with parcel photos. We will immediately initiate a free replacement or 100% refund to your original payment method.",
    },
  };

  const handleOpenNila = () => {
    window.dispatchEvent(new CustomEvent("open-nila-chat"));
  };

  return (
    <>
      <footer className="relative bg-gradient-to-b from-[#409715] to-[#2F720F] text-white pt-16 pb-10 mt-16 font-sans select-none border-t border-[#337A10]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* ── TOP BANNER: BIG SERIF HEADLINE & SCRIPT SUBTITLE ── */}
          <div className="flex flex-col sm:flex-row sm:items-baseline justify-between border-b border-white/25 pb-8 mb-12 gap-4">
            <div
              style={{
                fontFamily: "'Newsreader', Georgia, serif",
                color: "#FFFFFF",
              }}
              className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight leading-none"
            >
              Rooted in Nature. Built on Trust.
            </div>
            <p
              style={{
                fontFamily: "'Newsreader', Georgia, serif",
                color: "#ECF9E5",
              }}
              className="italic text-xl sm:text-2xl md:text-3xl tracking-wide font-medium"
            >
              From our farm to your family.
            </p>
          </div>

          {/* ── 4-COLUMN MAIN FOOTER CONTENT ── */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8 pb-12">
            {/* COLUMN 1: BRAND LOGO (VISIBLY BIG) & TRUST BADGES (Cols: 4) */}
            <div className="lg:col-span-4 space-y-4 text-left">
              {/* Visibly Big Logo in White Rounded Card */}
              <Link to="/" className="inline-block group">
                <div className="bg-white rounded-2xl p-3 sm:p-4 shadow-xl inline-flex items-center justify-center border border-white/20 max-w-[280px] transition-transform duration-200 group-hover:scale-105">
                  <img
                    src={resolveImageUrl(config.logo)}
                    alt={config.brandName}
                    className="h-16 sm:h-20 md:h-24 w-auto max-w-full object-contain"
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = "/valam-logo.jpeg";
                    }}
                  />
                </div>
              </Link>

              {/* Tagline */}
              <p
                style={{ color: "#FFFFFF" }}
                className="text-sm leading-relaxed max-w-sm pt-1"
              >
                {config.tagline}
              </p>

              {/* 4 Trust Badges in Pill Containers */}
              <div className="flex flex-wrap gap-2 pt-2">
                {[
                  "100% Secure Payments",
                  "Cash on Delivery",
                  "Fast Delivery",
                  "Quality Assured",
                ].map((badge) => (
                  <span
                    key={badge}
                    style={{
                      color: "#FFFFFF",
                      borderColor: "rgba(255, 255, 255, 0.45)",
                      backgroundColor: "rgba(255, 255, 255, 0.14)",
                    }}
                    className="px-3.5 py-1 rounded-full border text-xs font-semibold shadow-xs"
                  >
                    {badge}
                  </span>
                ))}
              </div>
            </div>

            {/* COLUMN 2: SHOP (Actual Catalog Categories from our store) (Cols: 3) */}
            <div className="lg:col-span-3 space-y-3.5 text-left">
              <div
                style={{ color: "#ECF9E5" }}
                className="text-xs font-extrabold uppercase tracking-widest mb-4"
              >
                SHOP
              </div>
              <ul className="space-y-2.5 text-sm font-medium">
                <li>
                  <Link
                    to="/shop"
                    style={{ color: "#FFFFFF" }}
                    className="hover:!text-[#ECF9E5] hover:underline transition-colors block"
                  >
                    Shop All Harvests
                  </Link>
                </li>
                <li>
                  <Link
                    to="/shop?category=Wood-Pressed%20Oils"
                    style={{ color: "#FFFFFF" }}
                    className="hover:!text-[#ECF9E5] hover:underline transition-colors block"
                  >
                    Wood-Pressed Oils
                  </Link>
                </li>
                <li>
                  <Link
                    to="/shop?category=Wood-Pressed%20Oils"
                    style={{ color: "#FFFFFF" }}
                    className="hover:!text-[#ECF9E5] hover:underline transition-colors block"
                  >
                    Bilona Cow Ghee
                  </Link>
                </li>
                <li>
                  <Link
                    to="/shop?category=Heirloom%20Rice%20%26%20Millets"
                    style={{ color: "#FFFFFF" }}
                    className="hover:!text-[#ECF9E5] hover:underline transition-colors block"
                  >
                    Heritage Rice &amp; Millets
                  </Link>
                </li>
                <li>
                  <Link
                    to="/shop?category=Natural%20Sweetners"
                    style={{ color: "#FFFFFF" }}
                    className="hover:!text-[#ECF9E5] hover:underline transition-colors block"
                  >
                    Natural Sweeteners (Karupatti)
                  </Link>
                </li>
                <li>
                  <Link
                    to="/shop?category=Forest%20Raw%20Honey"
                    style={{ color: "#FFFFFF" }}
                    className="hover:!text-[#ECF9E5] hover:underline transition-colors block"
                  >
                    Forest Raw Honey
                  </Link>
                </li>
                <li>
                  <Link
                    to="/shop?category=Value%20Added"
                    style={{ color: "#FFFFFF" }}
                    className="hover:!text-[#ECF9E5] hover:underline transition-colors block"
                  >
                    Value Added Combos
                  </Link>
                </li>
              </ul>
            </div>

            {/* COLUMN 3: COMPANY & POLICIES (Cols: 2) */}
            <div className="lg:col-span-2 space-y-6 text-left">
              {/* COMPANY SECTION */}
              <div className="space-y-3">
                <div
                  style={{ color: "#ECF9E5" }}
                  className="text-xs font-extrabold uppercase tracking-widest mb-3"
                >
                  COMPANY
                </div>
                <ul className="space-y-2.5 text-sm font-medium">
                  <li>
                    <a
                      href="#mill-heritage"
                      style={{ color: "#FFFFFF" }}
                      className="hover:!text-[#ECF9E5] hover:underline transition-colors block"
                    >
                      Our Mill Heritage
                    </a>
                  </li>
                  <li>
                    <Link
                      to="/track"
                      style={{ color: "#FFFFFF" }}
                      className="hover:!text-[#ECF9E5] hover:underline transition-colors block"
                    >
                      Track Order
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/orders"
                      style={{ color: "#FFFFFF" }}
                      className="hover:!text-[#ECF9E5] hover:underline transition-colors block"
                    >
                      My Orders
                    </Link>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={handleOpenNila}
                      style={{ color: "#FFFFFF" }}
                      className="hover:!text-[#ECF9E5] hover:underline transition-colors text-left flex items-center gap-1.5 cursor-pointer"
                    >
                      <span>Ask Nila Assistant</span>
                      <Sparkles className="w-3.5 h-3.5 text-[#ECF9E5]" />
                    </button>
                  </li>
                </ul>
              </div>

              {/* POLICIES SECTION */}
              <div className="space-y-3 pt-1">
                <div
                  style={{ color: "#ECF9E5" }}
                  className="text-xs font-extrabold uppercase tracking-widest mb-3"
                >
                  POLICIES
                </div>
                <ul className="space-y-2.5 text-sm font-medium">
                  <li>
                    <button
                      type="button"
                      onClick={() => setActivePolicy("privacy")}
                      style={{ color: "#FFFFFF" }}
                      className="hover:!text-[#ECF9E5] hover:underline transition-colors text-left cursor-pointer"
                    >
                      Privacy Policy
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => setActivePolicy("terms")}
                      style={{ color: "#FFFFFF" }}
                      className="hover:!text-[#ECF9E5] hover:underline transition-colors text-left cursor-pointer"
                    >
                      Terms of Service
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => setActivePolicy("shipping")}
                      style={{ color: "#FFFFFF" }}
                      className="hover:!text-[#ECF9E5] hover:underline transition-colors text-left cursor-pointer"
                    >
                      Shipping Policy
                    </button>
                  </li>
                  <li>
                    <Link
                      to="/returns"
                      style={{ color: "#FFFFFF" }}
                      className="hover:!text-[#ECF9E5] hover:underline transition-colors block text-left"
                    >
                      Refund Policy
                    </Link>
                  </li>
                </ul>
              </div>
            </div>

            {/* COLUMN 4: CONTACT US (Cols: 3) */}
            <div className="lg:col-span-3 space-y-4 text-left">
              <div
                style={{ color: "#ECF9E5" }}
                className="text-xs font-extrabold uppercase tracking-widest mb-4"
              >
                CONTACT US
              </div>
              <div className="space-y-3.5 text-sm font-medium">
                {/* Phone */}
                <div className="flex items-center gap-3">
                  <Phone className="w-4 h-4 text-[#ECF9E5] shrink-0" />
                  <a
                    href={`tel:${config.phone.replace(/\s+/g, "")}`}
                    style={{ color: "#FFFFFF" }}
                    className="hover:!text-[#ECF9E5] transition-colors font-mono font-semibold"
                  >
                    {config.phone}
                  </a>
                </div>

                {/* Email */}
                <div className="flex items-center gap-3">
                  <Mail className="w-4 h-4 text-[#ECF9E5] shrink-0" />
                  <a
                    href={`mailto:${config.email}`}
                    style={{ color: "#FFFFFF" }}
                    className="hover:!text-[#ECF9E5] transition-colors font-medium"
                  >
                    {config.email}
                  </a>
                </div>

                {/* Address */}
                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-[#ECF9E5] shrink-0 mt-1" />
                  <span
                    style={{ color: "#FFFFFF" }}
                    className="leading-relaxed text-xs sm:text-sm font-normal"
                  >
                    {config.address}
                  </span>
                </div>

                {/* Operating Hours */}
                <div className="flex items-center gap-3">
                  <Clock className="w-4 h-4 text-[#ECF9E5] shrink-0" />
                  <span
                    style={{ color: "#ECF9E5" }}
                    className="text-xs sm:text-sm font-normal"
                  >
                    Mon – Sat: 9:00 AM – 7:00 PM
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* ── BOTTOM COPYRIGHT BAR ── */}
          <div className="border-t border-white/25 pt-6 flex items-center justify-center text-xs text-center">
            <p style={{ color: "#ECF9E5" }} className="font-normal">
              {config.copyright}
            </p>
          </div>
        </div>
      </footer>

      {/* ── FLOATING WHATSAPP BUTTON (Bottom-Left to avoid overlapping Ask Nila) ── */}
      <a
        href={`https://wa.me/91${rawPhoneDigits}?text=${encodeURIComponent(
          "Vanakkam Valgam Agro! I would like to inquire about your fresh wood-pressed oils and natural farm harvests."
        )}`}
        target="_blank"
        rel="noopener noreferrer"
        className="fixed bottom-6 left-6 z-[999] w-13 h-13 sm:w-14 sm:h-14 rounded-full bg-[#25D366] text-white flex items-center justify-center shadow-[0_8px_30px_rgb(0,0,0,0.3)] hover:scale-110 active:scale-95 hover:shadow-[#25D366]/50 transition-all duration-300 cursor-pointer"
        title="Chat with us on WhatsApp"
        aria-label="WhatsApp Support"
      >
        <svg
          className="w-7 h-7 sm:w-8 sm:h-8 fill-current"
          viewBox="0 0 24 24"
        >
          <path d="M12.031 6.172c-3.181 0-5.767 2.586-5.768 5.766-.001 1.298.38 2.27 1.019 3.287l-.582 2.128 2.182-.573c.978.58 1.911.928 3.145.929 3.178 0 5.767-2.587 5.768-5.766 0-3.18-2.587-5.771-5.764-5.771zm3.392 8.244c-.144.405-.837.774-1.17.824-.299.045-.677.063-1.092-.069-.252-.08-.575-.187-.988-.365-1.739-.751-2.874-2.502-2.961-2.617-.087-.116-.708-.94-.708-1.793s.448-1.273.607-1.446c.159-.173.346-.217.462-.217l.332.007c.106.005.249-.04.39.298.144.347.491 1.2.534 1.287.043.087.072.188.014.304-.058.116-.087.188-.173.289l-.26.304c-.087.086-.177.18-.076.354.101.174.449.741.964 1.201.662.591 1.221.774 1.394.86.173.086.275.072.376-.044.101-.116.433-.506.549-.68.116-.173.231-.145.39-.086s1.011.477 1.184.564.289.13.332.202c.045.072.045.419-.099.824zm-3.396-10.416c-5.514 0-10 4.486-10 10 0 1.761.458 3.417 1.258 4.862l-1.334 4.877 5.011-1.314c1.402.766 3.003 1.204 4.707 1.204 5.514 0 10-4.486 10-10s-4.486-10.629-9.642-9.629z" />
        </svg>
      </a>

      {/* ── INTERACTIVE POLICY MODAL ── */}
      {activePolicy && (
        <div className="fixed inset-0 z-[10000] bg-stone-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-7 shadow-2xl border border-stone-200 text-stone-900 space-y-4 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-stone-100">
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="w-5 h-5 text-[#409715]" />
                <h3 className="font-serif text-lg sm:text-xl font-bold text-[#1D4708]">
                  {POLICY_DETAILS[activePolicy]?.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActivePolicy(null)}
                className="p-1.5 text-stone-400 hover:text-stone-700 hover:bg-stone-100 rounded-xl cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
              {POLICY_DETAILS[activePolicy]?.content}
            </p>

            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={() => setActivePolicy(null)}
                className="px-5 py-2 rounded-full bg-[#409715] hover:bg-[#1D4708] text-white text-xs font-bold transition-colors cursor-pointer"
              >
                Understood & Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
