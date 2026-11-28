import React, { useState } from "react";
import { ShieldCheck, Droplet, MapPin, FlaskConical, Clock, Award, Sparkles } from "lucide-react";
import PurityCertificateModal from "./PurityCertificateModal";
import { useStore } from "../context/storecontext";
import { resolveImageUrl, isVideoUrl } from "../utils/resolveImage";

const FALLBACK_BADGE_ICONS = [Droplet, MapPin, FlaskConical, Clock, Award, Sparkles];

export default function TrustBadgeMarquee() {
  const { cmsData } = useStore?.() || {};
  const [isCertificateOpen, setIsCertificateOpen] = useState(false);

  // 1. Dynamic Trust Pillars from CMS
  const badges = Array.isArray(cmsData?.trustBadges) && cmsData.trustBadges.length > 0
    ? cmsData.trustBadges
    : [];

  // 2. Dynamic Marquee Configuration from CMS
  const marqueeConfig = cmsData?.trustMarquee || {};
  const showMarquee = marqueeConfig.showMarquee !== false;

  // Certificates list for the scrolling marquee:
  // Uses dedicated certificates configured in CMS Studio, or automatically scrolls badges
  const certItems = Array.isArray(marqueeConfig.certificates) && marqueeConfig.certificates.length > 0
    ? marqueeConfig.certificates
    : badges.map((b) => ({ id: b.id, image: b.image, name: b.title, videoUrl: b.videoUrl }));

  // Repeat for continuous seamless CSS animation loop
  const trackItems = certItems.length > 0 ? [...certItems, ...certItems, ...certItems] : [];

  if (badges.length === 0 && (!showMarquee || trackItems.length === 0)) {
    return null;
  }

  return (
    <>
      {/* 1. Continuous Moving Trust Pillars Marquee */}
      {badges.length > 0 && (
        <div className="relative w-full bg-[var(--color-surface)] border-b border-stone-200/80 py-3 sm:py-4 overflow-hidden select-none">
          {/* Edge Fades */}
          <div className="pointer-events-none absolute inset-y-0 left-0 w-8 sm:w-20 bg-gradient-to-r from-[var(--color-surface)] to-transparent z-10" />
          <div className="pointer-events-none absolute inset-y-0 right-0 w-8 sm:w-20 bg-gradient-to-l from-[var(--color-surface)] to-transparent z-10" />

          {/* Continuous Moving Track */}
          <div className="flex w-max items-center animate-trust-marquee hover:[animation-play-state:paused]">
            {[...badges, ...badges, ...badges, ...badges].map((badge, idx) => {
              const FallbackIcon = FALLBACK_BADGE_ICONS[idx % FALLBACK_BADGE_ICONS.length] || ShieldCheck;
              const isBadgeVideo = badge.image && isVideoUrl(badge.image);
              return (
                <div
                  key={`pillar-${badge.id || idx}-${idx}`}
                  className="flex items-center gap-2.5 sm:gap-3 px-4 sm:px-6 py-1.5 shrink-0 hover:bg-stone-50/80 rounded-xl transition-colors cursor-pointer"
                >
                  <div className="shrink-0 w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-emerald-50 text-[#008000] flex items-center justify-center border border-emerald-100 overflow-hidden shadow-2xs">
                    {badge.image ? (
                      isBadgeVideo ? (
                        <video
                          src={resolveImageUrl(badge.image)}
                          autoPlay
                          loop
                          muted
                          playsInline
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <img
                          src={resolveImageUrl(badge.image)}
                          alt={badge.title || "Trust Badge"}
                          className="w-full h-full object-cover"
                        />
                      )
                    ) : (
                      <FallbackIcon className="w-4 h-4 sm:w-5 sm:h-5 text-[#008000]" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <h4 className="text-xs sm:text-sm font-bold text-stone-900 truncate">
                      {badge.title}
                    </h4>
                    <p className="text-[10px] sm:text-xs text-stone-500 font-medium truncate">
                      {badge.subtitle}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 2. Seamless Marquee of Laboratory & NABL Certifications (Layout preserved, 100% dynamic) */}
      {showMarquee && trackItems.length > 0 && (
        <section className="relative w-full bg-[var(--color-canvas)] py-4 sm:py-6 overflow-hidden select-none">
          {/* Left and Right Edge Gradient Fades for a seamless look */}
          <div className="pointer-events-none absolute inset-y-0 left-0 w-12 sm:w-24 md:w-32 bg-gradient-to-r from-[var(--color-canvas)] to-transparent z-10" />
          <div className="pointer-events-none absolute inset-y-0 right-0 w-12 sm:w-24 md:w-32 bg-gradient-to-l from-[var(--color-canvas)] to-transparent z-10" />

          {/* Marquee Track with Interactive Click */}
          <div className="flex w-max items-center gap-8 sm:gap-14 md:gap-20 animate-trust-marquee hover:[animation-play-state:paused]">
            {trackItems.map((item, index) => {
              const isItemVideo = item.image && isVideoUrl(item.image);
              return (
                <div
                  key={index}
                  onClick={() => {
                    if (marqueeConfig.showPurityModal !== false) setIsCertificateOpen(true);
                  }}
                  title={item.name || "Click to inspect purity certification"}
                  className="shrink-0 flex items-center justify-center h-14 w-24 sm:h-20 sm:w-32 md:h-24 md:w-40 px-2 transition-all duration-300 hover:scale-110 cursor-pointer group relative"
                >
                  {item.image ? (
                    isItemVideo ? (
                      <video
                        src={resolveImageUrl(item.image)}
                        autoPlay
                        loop
                        muted
                        playsInline
                        className="max-h-full max-w-full object-contain pointer-events-none rounded-lg"
                      />
                    ) : (
                      <img
                        src={resolveImageUrl(item.image)}
                        alt={item.name || "Certification & Trust Badge"}
                        className="max-h-full max-w-full object-contain pointer-events-none filter drop-shadow-xs opacity-90 group-hover:opacity-100 group-hover:drop-shadow-md transition-all"
                        loading="lazy"
                      />
                    )
                  ) : (
                    <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-stone-200 shadow-2xs text-stone-800 text-xs font-bold font-mono">
                      <ShieldCheck className="w-4 h-4 text-[#008000]" />
                      <span>{item.name || "Verified Batch"}</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Subtle Interactive Verification Trigger Strip */}
          <div className="mt-2 flex justify-center">
            <button
              type="button"
              onClick={() => {
                if (marqueeConfig.showPurityModal !== false) setIsCertificateOpen(true);
              }}
              className="inline-flex items-center gap-1.5 text-[10px] sm:text-[11px] font-mono text-[#008000] hover:text-[#005000] bg-emerald-50/80 hover:bg-emerald-100/80 border border-emerald-200/80 px-3 py-1 rounded-full transition-all cursor-pointer shadow-2xs group"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-[#008000] group-hover:scale-110 transition-transform" />
              <span className="font-bold">
                {marqueeConfig.buttonText || "Verified Lab Reports & Quality Certifications"}
              </span>
              <span className="text-stone-400">• {marqueeConfig.buttonSubtext || "Tap to Inspect"}</span>
            </button>
          </div>
        </section>
      )}

      {/* Purity & Certificate Modal */}
      {marqueeConfig.showPurityModal !== false && (
        <PurityCertificateModal
          isOpen={isCertificateOpen}
          onClose={() => setIsCertificateOpen(false)}
        />
      )}
    </>
  );
}
