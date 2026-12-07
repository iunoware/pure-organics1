import React, { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Play, ExternalLink, X } from "lucide-react";
import { useStore } from "../context/storecontext";
import { resolveImageUrl, isVideoUrl, isInstagramUrl, getInstagramEmbedUrl } from "../utils/resolveImage";
import SectionHeading from "./SectionHeading";

// Authentic local mill harvest photography fallbacks
import img1 from "../assets/image/img1.jpeg"; // Stage 04: Glass Bottles
import img2 from "../assets/image/img2.jpeg"; // Stage 03: Settling Tanks
import img3 from "../assets/image/img3.jpeg"; // Stage 01: Sun Drying
import img4 from "../assets/image/img4.png";  // Stage 02: Wood Press

function InstagramIcon({ className = "w-3.5 h-3.5" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

const DEFAULT_STAGES = [
  {
    step: "01",
    title: "Sun Drying",
    tag: "Native Harvest",
    desc: "Native TMV-7 groundnuts and black sesame sun-dried on clean cotton mats under open Tamil Nadu sunlight to reach natural 6% seed moisture.",
    image: img3,
    archClass: "translate-y-3 sm:translate-y-5 md:translate-y-6 lg:translate-y-12",
  },
  {
    step: "02",
    title: "Vaagai Press",
    tag: "Sub-38°C Cold",
    desc: "Crushed slowly in solid Albizia lebbeck (Vaagai) wood mortars rotating at 14 RPM below 38°C to retain vital antioxidants and natural aroma.",
    image: img4,
    archClass: "-translate-y-1.5 sm:-translate-y-2 md:-translate-y-2 lg:-translate-y-4",
  },
  {
    step: "03",
    title: "Settling Tanks",
    tag: "4 Days Rest",
    desc: "No chemical bleaching or high-speed centrifuges. Natural gravity sedimentation for 48 hours in stillness preserves pure nutritional richness.",
    image: img2,
    archClass: "-translate-y-1.5 sm:-translate-y-2 md:-translate-y-2 lg:-translate-y-4",
  },
  {
    step: "04",
    title: "Glass Bottling",
    tag: "Fresh Batch",
    desc: "Poured by hand into UV-resistant glass bottles to shield living enzymes from oxidation and keep oil pure until it reaches your kitchen.",
    image: img1,
    archClass: "translate-y-3 sm:translate-y-5 md:translate-y-6 lg:translate-y-12",
  },
];

export default function MillHeritage() {
  const { cmsData } = useStore();
  const [isVisible, setIsVisible] = useState(false);
  const [activeModalCard, setActiveModalCard] = useState(null);
  const sectionRef = useRef(null);

  // If section is explicitly disabled by Super Admin, do not render
  const isSectionEnabled = cmsData?.millHeritage?.enabled !== false;

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsVisible(entry.isIntersecting);
      },
      { threshold: 0.12 }
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => observer.disconnect();
  }, []);

  // Body scroll locking when Lightbox modal is open
  useEffect(() => {
    if (activeModalCard) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [activeModalCard]);

  // Handle ESC key to dismiss modal
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        setActiveModalCard(null);
      }
    };
    if (activeModalCard) {
      window.addEventListener("keydown", handleKeyDown);
    }
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeModalCard]);

  if (!isSectionEnabled) return null;

  // Resolve craft stages with CMS overrides and default fallbacks
  const stages = DEFAULT_STAGES.map((st, i) => {
    const custom = cmsData?.millHeritage?.cards?.[i];
    const isCardEnabled = custom ? custom.enabled !== false : true;

    // Detect media format choice: "image" | "video" | "reel"
    const mediaType =
      custom?.mediaType ||
      (custom?.reelUrl ? "reel" : (custom?.video || isVideoUrl(custom?.image)) ? "video" : "image");

    const image =
      custom?.image && typeof custom.image === "string" && custom.image.trim() !== ""
        ? resolveImageUrl(custom.image)
        : st.image;

    const video =
      custom?.video && typeof custom.video === "string" && custom.video.trim() !== ""
        ? resolveImageUrl(custom.video)
        : isVideoUrl(custom?.image)
        ? resolveImageUrl(custom.image)
        : "";

    const reelUrl =
      custom?.reelUrl && typeof custom.reelUrl === "string" ? custom.reelUrl.trim() : "";

    const isVideo = mediaType === "video" && Boolean(video);
    const isReel = (mediaType === "reel" || (!video && Boolean(reelUrl))) && Boolean(reelUrl);
    const embedUrl = isReel ? getInstagramEmbedUrl(reelUrl) : "";

    return {
      step: st.step,
      title: custom?.title?.trim() || st.title,
      tag: custom?.tag?.trim() || st.tag,
      desc: custom?.desc?.trim() || st.desc || "",
      image,
      video,
      reelUrl,
      mediaType,
      isVideo,
      isReel,
      embedUrl,
      enabled: isCardEnabled,
      archClass: st.archClass,
    };
  }).filter((card) => card.enabled);

  // Heading & Subtitle resolution
  const rawHeading = cmsData?.millHeritage?.heading?.trim() || "Explore Our Mill Heritage.";
  const subtext =
    cmsData?.millHeritage?.subtext?.trim() ||
    "Every harvest begins with traditional stone sun-drying and ends with cold Vaagai wood pressing below 38°C.";

  // Determine highlight word for the SectionHeading component
  const highlightWord = rawHeading.includes("Heritage") ? "Heritage." : "";

  return (
    <section
      ref={sectionRef}
      className="relative w-full bg-[#FAF9F5] border-y border-stone-200/90 pt-12 sm:pt-16 md:pt-20 lg:pt-24 pb-14 sm:pb-18 md:pb-24 lg:pb-28 overflow-hidden select-none font-sans"
    >
      <div className="w-full max-w-6xl mx-auto px-3 sm:px-6 lg:px-8">
        {/* 1. STATIONARY 4-CARD CANOPY ARCH (Consistent 4-card arched row across Mobiles, Tablets, Laptops) */}
        <div className="w-full flex justify-center pt-2 pb-8 sm:pt-3 sm:pb-12 md:pt-0 md:pb-14">
          <div className="grid grid-cols-4 gap-1.5 sm:gap-3.5 md:gap-5 lg:gap-6 w-full max-w-5xl items-center justify-items-center">
            {stages.map((card, idx) => {
              return (
                <div
                  key={card.step || idx}
                  onClick={() => setActiveModalCard(card)}
                  className={`relative w-full max-w-[245px] h-40 min-[400px]:h-48 sm:h-64 md:h-92 lg:h-[400px] rounded-2xl sm:rounded-3xl md:rounded-[2.6rem] overflow-hidden shadow-lg border border-stone-200/90 hover:border-[#409715]/60 bg-stone-100 group transition-all duration-500 ease-out hover:scale-[1.025] hover:shadow-2xl hover:ring-4 hover:ring-[#409715]/15 ${
                    card.archClass
                  } cursor-pointer`}
                >
                  {/* Media Layer: Reel Embed Playing in Grid / Video / Image */}
                  {card.isReel && card.embedUrl ? (
                    <div className="absolute inset-0 w-full h-full overflow-hidden bg-black flex items-center justify-center">
                      {card.image && (
                        <img
                          src={card.image}
                          alt={card.title}
                          className="absolute inset-0 w-full h-full object-cover object-center filter blur-xs opacity-40 scale-105 pointer-events-none"
                        />
                      )}
                      <iframe
                        src={card.embedUrl}
                        loading="lazy"
                        className="w-full h-full min-h-[110%] scale-[1.12] pointer-events-none border-0 object-cover z-10"
                        title={card.title}
                        allow="encrypted-media; picture-in-picture"
                        scrolling="no"
                      />
                    </div>
                  ) : card.isVideo ? (
                    <video
                      src={card.video}
                      autoPlay
                      loop
                      muted
                      playsInline
                      className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700 ease-out"
                    />
                  ) : (
                    <img
                      src={card.image}
                      alt={card.title}
                      className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700 ease-out"
                      loading="lazy"
                    />
                  )}

                  {/* Top-Right Green-Themed Badge for Video or Reel */}
                  {card.isVideo && (
                    <div className="absolute top-1.5 right-1.5 sm:top-3.5 sm:right-3.5 z-20 flex items-center gap-0.5 sm:gap-1 bg-[#409715] text-white text-[7px] sm:text-[9px] font-mono font-bold px-1.5 py-0.5 sm:px-2.5 sm:py-1 rounded-full shadow-xs border border-white/20">
                      <Play className="w-2 h-2 sm:w-2.5 sm:h-2.5 fill-white" />
                      <span>VIDEO</span>
                    </div>
                  )}

                  {card.isReel && (
                    <div className="absolute top-1.5 right-1.5 sm:top-3.5 sm:right-3.5 z-20 flex items-center gap-1 sm:gap-1.5 bg-[#409715] hover:bg-[#1D4708] text-white text-[7px] sm:text-[9px] font-mono font-bold px-1.5 py-0.5 sm:px-2.5 sm:py-1 rounded-full shadow-md border border-white/20 group-hover:scale-105 transition-transform">
                      <InstagramIcon className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-white" />
                      <span>REEL</span>
                      <Play className="w-2 h-2 sm:w-2.5 sm:h-2.5 fill-white" />
                    </div>
                  )}

                  {/* Bottom Contrast Vignette */}
                  <div className="absolute inset-0 bg-gradient-to-t from-stone-950/90 via-stone-950/25 to-transparent pointer-events-none" />

                  {/* Floating Craft Stage Label (Green theme) */}
                  <div className="absolute inset-x-0 bottom-0 p-1.5 sm:p-3.5 md:p-5 text-left text-white flex flex-col justify-end gap-0.5 sm:gap-1 pointer-events-none z-10">
                    <div className="flex items-center justify-between gap-1 w-full">
                      <span className="text-[8px] sm:text-[10px] md:text-[11px] font-mono uppercase tracking-wider sm:tracking-widest text-emerald-400 font-bold block truncate">
                        STAGE {card.step}
                      </span>
                      <span className="hidden sm:inline-block text-[8px] md:text-[10px] font-mono text-stone-100 bg-white/20 backdrop-blur-xs px-2 py-0.5 rounded-full border border-white/20 truncate max-w-[110px]">
                        {card.tag}
                      </span>
                    </div>

                    <h3
                      style={{ fontFamily: "'Newsreader', Georgia, serif" }}
                      className="text-[10px] min-[400px]:text-[11px] sm:text-base md:text-lg lg:text-xl font-medium text-white tracking-tight leading-tight sm:leading-snug line-clamp-2"
                    >
                      {card.title}
                    </h3>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* 2. CENTERED SECTION HEADING & EXPLORE BUTTON (Standard Home Page Green Theme) */}
        <div
          className={`transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            isVisible
              ? "opacity-100 translate-y-0 scale-100"
              : "opacity-0 translate-y-6 scale-95"
          }`}
        >
          <SectionHeading
            eyebrow="TRADITIONAL MARA CHEKKU PROCESS"
            title={rawHeading}
            highlight={highlightWord}
            subtext={subtext}
          >
            <div className="mt-6 sm:mt-8 flex justify-center">
              <Link
                to="/shop?cat=oils"
                className="relative inline-flex items-center justify-center gap-2 px-7 sm:px-9 py-3 sm:py-3.5 rounded-full bg-[#409715] hover:bg-[#1D4708] text-white text-[11px] sm:text-xs font-bold uppercase tracking-wider transition-all duration-300 shadow-lg hover:shadow-emerald-950/25 cursor-pointer ring-4 ring-[#409715]/15 hover:ring-[#409715]/30 active:scale-95 group"
              >
                <span>EXPLORE MARA CHEKKU OILS</span>
                <ArrowRight className="w-3.5 h-3.5 text-white group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>
          </SectionHeading>
        </div>
      </div>

      {/* 3. INTERACTIVE REEL & STAGE STORY LIGHTBOX POPUP MODAL */}
      {activeModalCard && (
        <div
          className="fixed inset-0 z-[100000] flex items-center justify-center p-3 sm:p-5 bg-black/85 backdrop-blur-md font-sans select-none animate-in fade-in duration-200"
          onClick={() => setActiveModalCard(null)}
        >
          <div
            className="relative w-full max-w-[420px] h-[88vh] max-h-[780px] bg-stone-950 text-white rounded-3xl overflow-hidden shadow-2xl border border-white/15 flex flex-col justify-between"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Top Header Bar */}
            <div className="relative z-30 px-4 py-3 bg-gradient-to-b from-black/90 via-black/60 to-transparent flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono font-bold bg-[#409715] text-white px-2.5 py-0.5 rounded-full border border-emerald-400/40 uppercase tracking-wider">
                  STAGE {activeModalCard.step}
                </span>
                <span className="text-xs font-semibold text-stone-200 truncate max-w-[170px] sm:max-w-[220px]">
                  {activeModalCard.title}
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                {activeModalCard.reelUrl && (
                  <a
                    href={activeModalCard.reelUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/25 backdrop-blur-md flex items-center justify-center text-white transition-all cursor-pointer border border-white/10"
                    title="Open on Instagram"
                  >
                    <InstagramIcon className="w-3.5 h-3.5" />
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => setActiveModalCard(null)}
                  className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/25 backdrop-blur-md flex items-center justify-center text-white transition-all cursor-pointer border border-white/10"
                  aria-label="Close"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Media Surface */}
            <div className="relative flex-1 w-full h-full overflow-hidden bg-black flex items-center justify-center min-h-0">
              {activeModalCard.isReel && activeModalCard.embedUrl ? (
                <iframe
                  src={activeModalCard.embedUrl}
                  title={activeModalCard.title}
                  className="w-full h-full border-0"
                  allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
                  allowFullScreen
                  scrolling="no"
                />
              ) : activeModalCard.isVideo && activeModalCard.video ? (
                <video
                  src={activeModalCard.video}
                  controls
                  autoPlay
                  playsInline
                  className="w-full h-full object-contain"
                />
              ) : (
                <div className="relative w-full h-full">
                  <img
                    src={activeModalCard.image}
                    alt={activeModalCard.title}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                </div>
              )}
            </div>

            {/* Bottom Information & CTA */}
            <div className="relative z-30 p-4 sm:p-5 bg-gradient-to-t from-black via-black/85 to-transparent space-y-2 text-left shrink-0">
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono text-emerald-400 font-bold uppercase tracking-wider">
                  {activeModalCard.tag}
                </span>
              </div>
              <h3
                style={{ fontFamily: "'Newsreader', Georgia, serif" }}
                className="text-xl sm:text-2xl font-medium text-white tracking-tight leading-snug"
              >
                {activeModalCard.title}
              </h3>
              {activeModalCard.desc && (
                <p className="text-xs text-stone-300 font-normal leading-relaxed line-clamp-3">
                  {activeModalCard.desc}
                </p>
              )}
              <Link
                to="/shop?cat=oils"
                onClick={() => setActiveModalCard(null)}
                className="w-full mt-2 py-2.5 px-4 rounded-full bg-[#409715] hover:bg-[#1D4708] text-white text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg transition-all cursor-pointer active:scale-95"
              >
                <span>Explore Mara Chekku Oils</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
