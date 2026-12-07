import React, { useState } from "react";
import { Leaf } from "lucide-react";

export default function SectionHeading({
  eyebrow,
  title,
  highlight,
  subtext,
  centered = true,
  className = "",
  children,
}) {
  const [isHovered, setIsHovered] = useState(false);

  // Parse title and highlight word
  let prefix = "";
  let highlightWord = "";
  let suffix = "";

  if (typeof title === "string") {
    if (highlight && title.includes(highlight)) {
      const parts = title.split(highlight);
      prefix = parts[0];
      highlightWord = highlight;
      suffix = parts.slice(1).join(highlight);
    } else {
      const words = title.trim().split(" ");
      if (words.length > 1) {
        highlightWord = words.pop();
        prefix = words.join(" ") + " ";
      } else {
        highlightWord = title;
      }
    }
  }

  return (
    <div
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={`group/heading select-none max-w-3xl px-4 transition-all duration-500 ${
        centered ? "mx-auto text-center" : "text-left"
      } ${className}`}
    >
      {/* ── 1. Interactive Eyebrow Pill with Live Harvest Pulse ── */}
      {eyebrow && (
        <div
          className={`inline-flex items-center gap-2 mb-3 px-3.5 py-1 rounded-full bg-emerald-50/85 border border-emerald-200/70 backdrop-blur-md shadow-2xs transition-all duration-300 group-hover/heading:bg-[#ECF9E5] group-hover/heading:border-[#409715]/40 group-hover/heading:scale-105 cursor-pointer ${
            centered ? "justify-center" : "justify-start"
          }`}
        >
          {/* Live Ping Beacon */}
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#409715] opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-[#409715]" />
          </span>
          <span className="text-[10px] sm:text-xs font-mono font-bold uppercase tracking-[0.22em] text-[#409715] transition-all duration-300 group-hover/heading:tracking-[0.28em]">
            {eyebrow}
          </span>
        </div>
      )}

      {/* ── 2. Interactive Main Heading with Micro-Interactions ── */}
      <h2
        style={{ fontFamily: "'Newsreader', Georgia, serif" }}
        className="relative text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-medium text-stone-950 tracking-tight leading-[1.18] transition-transform duration-300 group-hover/heading:-translate-y-1 cursor-default"
      >
        {typeof title !== "string" ? (
          title
        ) : (
          <>
            <span>{prefix}</span>
            <span className="relative inline-block font-normal italic text-[#409715] transition-colors duration-300 group-hover/heading:text-[#337A10]">
              {/* Floating Botanical Leaf Sprout on Hover */}
              <span className="absolute -top-3.5 sm:-top-5 -right-3.5 sm:-right-5 pointer-events-none transition-all duration-500 ease-out opacity-0 translate-y-2 scale-50 rotate-[-20deg] group-hover/heading:opacity-100 group-hover/heading:translate-y-0 group-hover/heading:scale-110 group-hover/heading:rotate-[15deg]">
                <Leaf className="w-4 h-4 sm:w-5 sm:h-5 text-[#409715] fill-emerald-100 drop-shadow-xs" />
              </span>

              {highlightWord}

              {/* Hand-Drawn SVG Brush Wave Underline */}
              <svg
                className="absolute left-0 -bottom-1 sm:-bottom-1.5 w-full h-2.5 sm:h-3 text-[#409715]/60 overflow-visible pointer-events-none"
                viewBox="0 0 100 12"
                fill="none"
                preserveAspectRatio="none"
              >
                <path
                  d="M 2 7 Q 25 1 50 7 T 98 6"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  className="transition-all duration-700 ease-out"
                  style={{
                    strokeDasharray: 100,
                    strokeDashoffset: isHovered ? 0 : 35,
                  }}
                />
              </svg>
            </span>
            {suffix && <span>{suffix}</span>}
          </>
        )}
      </h2>

      {/* ── 3. Subtext with subtle contrast refinement ── */}
      {subtext && (
        <p className="mt-3 sm:mt-4 text-sm sm:text-base md:text-lg text-stone-600 font-normal leading-relaxed max-w-xl mx-auto px-2 transition-colors duration-300 group-hover/heading:text-stone-800">
          {subtext}
        </p>
      )}

      {children && <div className="mt-4">{children}</div>}
    </div>
  );
}
