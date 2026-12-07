import React from "react";
import { useStore } from "../context/storecontext";
import { resolveImageUrl } from "../utils/resolveImage";
import SectionHeading from "./SectionHeading";

const DEFAULT_BRAND_RENDERERS = {
  blinkit: () => (
    <span className="font-extrabold text-2xl tracking-tight text-stone-800 flex items-center">
      blink<span className="text-[#409715]">it</span>
    </span>
  ),
  zepto: () => (
    <span className="font-black text-2xl tracking-tighter text-stone-800 lowercase">
      zepto
    </span>
  ),
  instamart: () => (
    <span className="font-bold text-xl tracking-tight text-stone-800 flex items-center gap-1">
      <span className="w-2.5 h-2.5 rounded-full bg-[#409715] inline-block" />
      instamart
    </span>
  ),
  amazon: () => (
    <span className="font-black text-2xl tracking-tight text-stone-800 lowercase flex items-baseline">
      amazon
      <span className="text-[#409715] text-xs font-bold ml-0.5">now</span>
    </span>
  ),
  bigbasket: () => (
    <span className="font-bold text-xl tracking-tight text-stone-800 flex items-center">
      <span className="w-5 h-5 rounded-md bg-stone-800 text-white text-[11px] font-black flex items-center justify-center mr-1">
        bb
      </span>
      bigbasket
    </span>
  ),
  "dmart ready": () => (
    <span className="font-extrabold text-xl tracking-wide text-stone-800 uppercase flex items-center">
      D<span className="text-[#409715]">★</span>Mart{" "}
      <span className="text-[10px] font-semibold text-stone-500 ml-1">
        READY
      </span>
    </span>
  ),
  dmart: () => (
    <span className="font-extrabold text-xl tracking-wide text-stone-800 uppercase flex items-center">
      D<span className="text-[#409715]">★</span>Mart{" "}
      <span className="text-[10px] font-semibold text-stone-500 ml-1">
        READY
      </span>
    </span>
  ),
  metro: () => (
    <span className="font-black text-2xl tracking-widest text-stone-800 uppercase">
      METRO
    </span>
  ),
};

const DEFAULT_PARTNERS = [
  { name: "Blinkit", render: DEFAULT_BRAND_RENDERERS.blinkit },
  { name: "Zepto", render: DEFAULT_BRAND_RENDERERS.zepto },
  { name: "Instamart", render: DEFAULT_BRAND_RENDERERS.instamart },
  { name: "Amazon", render: DEFAULT_BRAND_RENDERERS.amazon },
  { name: "BigBasket", render: DEFAULT_BRAND_RENDERERS.bigbasket },
  { name: "DMart Ready", render: DEFAULT_BRAND_RENDERERS["dmart ready"] },
  { name: "Metro", render: DEFAULT_BRAND_RENDERERS.metro },
];

export default function AlsoAvailableOn() {
  const { cmsData } = useStore?.() || {};

  if (cmsData?.quickCommerce?.isActive === false) {
    return null;
  }

  const heading = cmsData?.quickCommerce?.heading || "Also Available On.";
  const subtext =
    cmsData?.quickCommerce?.subtext ||
    "Order our fresh mara chekku harvest directly to your doorstep in 10 minutes";

  // Check if admin has configured custom platforms
  const cmsPlatforms = cmsData?.quickCommerce?.platforms;
  const activePlatforms = Array.isArray(cmsPlatforms) && cmsPlatforms.length > 0
    ? cmsPlatforms.filter((p) => p.active !== false)
    : null;

  const partnerItems = activePlatforms && activePlatforms.length > 0
    ? activePlatforms.map((p) => {
        const key = (p.name || "").toLowerCase().trim();
        const defaultRenderer = DEFAULT_BRAND_RENDERERS[key];
        return {
          name: p.name || "Partner",
          render: () => {
            if (p.logo) {
              return (
                <div className="flex items-center gap-2">
                  <img
                    src={resolveImageUrl(p.logo)}
                    alt={p.name}
                    className="h-8 sm:h-10 max-w-[130px] object-contain filter drop-shadow-2xs"
                  />
                  {p.note && (
                    <span className="text-[10px] font-mono font-bold text-[#409715] hidden sm:inline-block">
                      {p.note}
                    </span>
                  )}
                </div>
              );
            }
            if (defaultRenderer) {
              return defaultRenderer();
            }
            return (
              <div className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-stone-100/90 border border-stone-200/80">
                <span className="font-extrabold text-lg sm:text-xl text-stone-800 tracking-tight">
                  {p.name}
                </span>
                {p.note && (
                  <span className="text-[10px] font-mono text-[#409715] font-bold">
                    • {p.note}
                  </span>
                )}
              </div>
            );
          },
        };
      })
    : DEFAULT_PARTNERS;

  // Repeat for continuous seamless scrolling
  const marqueeList = [...partnerItems, ...partnerItems, ...partnerItems];

  const renderHeading = () => {
    const raw = (heading || "").trim();
    const parts = raw.split(" ");
    if (parts.length <= 1) {
      return (
        <h2
          style={{ fontFamily: "'Newsreader', Georgia, serif" }}
          className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-medium text-stone-950 tracking-tight leading-[1.15]"
        >
          {raw}
        </h2>
      );
    }
    const last = parts.pop();
    return (
      <h2
        style={{ fontFamily: "'Newsreader', Georgia, serif" }}
        className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-medium text-stone-950 tracking-tight leading-[1.15]"
      >
        {parts.join(" ")}{" "}
        <span className="text-[#409715] italic font-normal">{last}</span>
      </h2>
    );
  };

  return (
    <section className="w-full bg-[var(--color-canvas)] py-12 sm:py-16 md:py-20 overflow-hidden select-none">
      {/* Section Header with Micro-Interactions */}
      <SectionHeading
        eyebrow="Quick Doorstep Delivery"
        title={heading || "Also Available On."}
        highlight="Available On."
        subtext={subtext}
        className="mb-10 sm:mb-12"
      />

      {/* Marquee Scroller with Side Edge Blurs */}
      <div className="relative w-full overflow-hidden">
        {/* Soft edge gradient fades */}
        <div className="absolute top-0 bottom-0 left-0 w-16 sm:w-32 bg-gradient-to-r from-[var(--color-canvas)] to-transparent z-10 pointer-events-none" />
        <div className="absolute top-0 bottom-0 right-0 w-16 sm:w-32 bg-gradient-to-l from-[var(--color-canvas)] to-transparent z-10 pointer-events-none" />

        {/* Continuous Marquee Track */}
        <div className="flex w-max items-center animate-partner-scroll hover:[animation-play-state:paused]">
          {marqueeList.map((partner, index) => (
            <div
              key={`${partner.name}-${index}`}
              className="flex items-center justify-center mx-8 sm:mx-12 shrink-0 opacity-75 hover:opacity-100 transition-opacity duration-200 cursor-pointer"
            >
              {partner.render()}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
