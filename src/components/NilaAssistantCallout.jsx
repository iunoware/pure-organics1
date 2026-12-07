import React from "react";
import { Link } from "react-router-dom";
import { MessageCircle, Sparkles, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";
import { useStore } from "../context/storecontext";
import { resolveImageUrl } from "../utils/resolveImage";

const DEFAULT_QUERIES = [
  "Which oil for daily cooking?",
  "Karuppu Kavuni benefits",
  "Cold-press vs regular oils",
];

export default function NilaAssistantCallout() {
  const { cmsData } = useStore?.() || {};

  const heading =
    cmsData?.nilaCallout?.heading ||
    "Meet Nila — Your Traditional Nutrition Guide";
  const subtext =
    cmsData?.nilaCallout?.subtext ||
    "Ask Nila for guidance on picking the right cooking oils, preparing Karuppu Kavuni rice, or understanding our cold-press process.";
  const chatButtonText =
    cmsData?.nilaCallout?.chatButtonText || "Chat With Nila";
  const catalogButtonText =
    cmsData?.nilaCallout?.catalogButtonText || "Browse Catalog";
  const rawMascot = cmsData?.nilaCallout?.mascotImage;
  const mascot = rawMascot ? resolveImageUrl(rawMascot) : "";

  const handleOpenNilaChat = () => {
    // 1. Dispatch custom event for Nila Assistant
    window.dispatchEvent(new CustomEvent("open-nila-chat"));

    // 2. Fallback to trigger chat trigger button if mounted
    const chatBtn =
      document.querySelector('[aria-label="Open Chat"]') ||
      document.querySelector("#nila-chat-trigger") ||
      document.querySelector(".nila-chat-btn");

    if (chatBtn) {
      chatBtn.click();
    }
  };

  return (
    <section className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 my-8 select-none font-sans">
      <div className="relative rounded-3xl bg-gradient-to-br from-[#409715] via-[#337A10] to-[#2B680D] text-white p-6 sm:p-10 lg:p-12 overflow-hidden shadow-2xl border border-white/20">
        {/* Ambient Warm Glows */}
        <div className="pointer-events-none absolute -top-24 -left-24 w-80 h-80 rounded-full bg-white/15 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-28 -right-28 w-96 h-96 rounded-full bg-[#ECF9E5]/10 blur-3xl" />

        <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between gap-8 lg:gap-10">
          {/* ================= LEFT: TEXT & QUESTIONS ================= */}
          <div className="space-y-4 max-w-xl text-center lg:text-left w-full">
            <div
              style={{
                color: "#FFFFFF",
                borderColor: "rgba(255, 255, 255, 0.45)",
                backgroundColor: "rgba(255, 255, 255, 0.14)",
              }}
              className="inline-flex items-center gap-2 text-[11px] sm:text-xs font-mono font-bold uppercase tracking-wider px-3.5 py-1 rounded-full border"
            >
              <MessageCircle className="w-3.5 h-3.5" style={{ color: "#FFFFFF" }} />
              <span>Ask Nila • Traditional Nutrition Guide</span>
            </div>

            <div
              style={{
                fontFamily: "'Newsreader', Georgia, serif",
                color: "#FFFFFF",
              }}
              className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-medium tracking-tight leading-tight"
            >
              {heading}
            </div>

            <p className="text-xs sm:text-sm md:text-base text-white/90 leading-relaxed font-normal">
              {subtext}
            </p>

            {/* Quick Prompt Chips */}
            <div className="flex flex-wrap justify-center lg:justify-start gap-2 pt-2">
              {DEFAULT_QUERIES.map((chip, idx) => (
                <motion.button
                  key={idx}
                  type="button"
                  whileHover={{ scale: 1.05, y: -2 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={handleOpenNilaChat}
                  className="text-[11px] sm:text-xs font-medium px-3.5 py-1.5 rounded-xl bg-white/15 border border-white/25 text-white hover:border-white hover:text-[#1D4708] hover:bg-white transition-all cursor-pointer text-left"
                >
                  {chip}
                </motion.button>
              ))}
            </div>
          </div>

          {/* ================= RIGHT: BIG NILA CHARACTER + ACTION BUTTONS ================= */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-6 sm:gap-8 w-full lg:w-auto shrink-0 mt-4 lg:mt-0">
            {/* BIG NILA CHARACTER WITH 3D AMBIENT FLOAT */}
            <div className="relative flex items-center justify-center shrink-0">
              <motion.div
                animate={{ y: [0, -10, 0] }}
                transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
                className="relative w-44 h-44 sm:w-56 sm:h-56 md:w-64 md:h-64 flex items-center justify-center will-change-transform"
              >
                {mascot ? (
                  <img
                    src={mascot}
                    alt="Nila Assistant"
                    className="w-full h-full object-contain filter drop-shadow-[0_15px_25px_rgba(0,0,0,0.4)] transform transition-transform duration-300 hover:scale-105"
                    loading="lazy"
                    onError={(e) => {
                      e.currentTarget.style.display = "none";
                    }}
                  />
                ) : (
                  <div className="w-36 h-36 sm:w-44 sm:h-44 rounded-full bg-gradient-to-tr from-white/25 via-white/15 to-white/5 border-2 border-white/40 backdrop-blur-md flex flex-col items-center justify-center p-4 shadow-[0_0_50px_rgba(255,255,255,0.2)]">
                    <div className="w-16 h-16 rounded-full bg-white/20 flex items-center justify-center mb-2">
                      <Sparkles className="w-8 h-8 text-white animate-pulse" />
                    </div>
                    <span className="text-xs font-mono font-bold tracking-widest text-white uppercase">
                      Nila AI
                    </span>
                  </div>
                )}
              </motion.div>

              {/* Online Indicator Badge */}
              <span className="absolute bottom-2 right-4 flex h-4 w-4">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75" />
                <span className="relative inline-flex rounded-full h-4 w-4 bg-[#ECF9E5] border-2 border-[#1D4708]" />
              </span>
            </div>

            {/* Buttons Stack */}
            <div className="flex flex-col gap-3 w-full sm:w-48 md:w-52 shrink-0">
              <button
                type="button"
                onClick={handleOpenNilaChat}
                className="w-full inline-flex items-center justify-center gap-2 px-6 py-4 rounded-full bg-white hover:bg-[#ECF9E5] text-[#1D4708] text-xs sm:text-sm font-extrabold uppercase tracking-wider transition-all shadow-lg active:scale-95 cursor-pointer"
              >
                <Sparkles className="w-4 h-4 text-[#409715]" />
                <span>{chatButtonText}</span>
              </button>

              <Link
                to="/shop"
                className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-[#1D4708]/35 hover:bg-[#1D4708]/55 border border-white/30 text-white text-xs sm:text-sm font-bold uppercase tracking-wider transition-all active:scale-95 cursor-pointer text-center"
              >
                <span>{catalogButtonText}</span>
                <ArrowRight className="w-3.5 h-3.5 text-white" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
