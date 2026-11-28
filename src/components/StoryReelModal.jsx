import React, { useState, useEffect, useRef } from "react";
import { resolveImageUrl } from "../utils/resolveImage";
import {
  X,
  Play,
  Pause,
  Volume2,
  VolumeX,
  Sparkles,
  ShieldCheck,
  ShoppingBag,
  ArrowRight,
  RotateCcw,
} from "lucide-react";

export default function StoryReelModal({ isOpen, onClose, reel, onAddToCart }) {
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(true);
  const [progress, setProgress] = useState(0);
  const [videoError, setVideoError] = useState(false);
  const [added, setAdded] = useState(false);

  const videoRef = useRef(null);
  const animFrameRef = useRef(null);
  const startTimeRef = useRef(null);
  const pausedTimeRef = useRef(0);

  const durationSec = reel?.duration || 12;

  // Reset progress when modal opens or reel changes
  useEffect(() => {
    if (isOpen) {
      setProgress(0);
      setIsPlaying(true);
      setVideoError(false);
      setAdded(false);
      startTimeRef.current = performance.now();
      pausedTimeRef.current = 0;
    } else {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    }
  }, [isOpen, reel]);

  // Handle ESC key to close
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") onClose?.();
      if (e.key === " " && isOpen) {
        e.preventDefault();
        togglePlayPause();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, isPlaying]);

  // Progress timer loop
  useEffect(() => {
    if (!isOpen || !isPlaying) return;

    const tick = (now) => {
      if (!startTimeRef.current) startTimeRef.current = now;
      const elapsed = (now - startTimeRef.current + pausedTimeRef.current) / 1000;
      const pct = Math.min((elapsed / durationSec) * 100, 100);
      setProgress(pct);

      if (pct >= 100) {
        // Loop story reel
        startTimeRef.current = performance.now();
        pausedTimeRef.current = 0;
        setProgress(0);
        if (videoRef.current) {
          videoRef.current.currentTime = 0;
          videoRef.current.play().catch(() => {});
        }
      }
      animFrameRef.current = requestAnimationFrame(tick);
    };

    animFrameRef.current = requestAnimationFrame(tick);
    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [isOpen, isPlaying, durationSec]);

  if (!isOpen || !reel) return null;

  const togglePlayPause = () => {
    if (isPlaying) {
      pausedTimeRef.current += performance.now() - (startTimeRef.current || performance.now());
      setIsPlaying(false);
      if (videoRef.current) videoRef.current.pause();
    } else {
      startTimeRef.current = performance.now();
      setIsPlaying(true);
      if (videoRef.current && !videoError) videoRef.current.play().catch(() => {});
    }
  };

  const toggleMute = (e) => {
    e.stopPropagation();
    setIsMuted(!isMuted);
    if (videoRef.current) videoRef.current.muted = !isMuted;
  };

  const handleAction = (e) => {
    e.stopPropagation();
    if (reel.product && onAddToCart) {
      onAddToCart(reel.product);
      setAdded(true);
      setTimeout(() => setAdded(false), 2000);
    } else if (reel.link) {
      window.location.href = reel.link;
    } else {
      onClose?.();
    }
  };

  return (
    <div
      className="fixed inset-0 z-[100000] flex items-center justify-center p-0 sm:p-4 bg-stone-950/85 backdrop-blur-md select-none font-sans overflow-hidden animate-fade-in"
      onClick={onClose}
    >
      {/* 9:16 Vertical Reel Player Container */}
      <div
        className="relative w-full h-full sm:h-[92vh] sm:max-h-[820px] sm:max-w-[420px] sm:rounded-3xl bg-black overflow-hidden shadow-2xl border border-white/10 flex flex-col justify-between"
        onClick={(e) => e.stopPropagation()}
      >
        {/* MEDIA SURFACE: Real video or animated Ken Burns media */}
        <div
          className="absolute inset-0 cursor-pointer overflow-hidden"
          onClick={togglePlayPause}
        >
          {reel.videoUrl && !videoError ? (
            <video
              ref={videoRef}
              src={resolveImageUrl(reel.videoUrl)}
              poster={resolveImageUrl(reel.coverImage)}
              autoPlay
              loop
              playsInline
              muted={isMuted}
              onError={() => setVideoError(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="relative w-full h-full overflow-hidden">
              <img
                src={resolveImageUrl(reel.coverImage)}
                alt={reel.title}
                className={`w-full h-full object-cover transition-transform duration-[12000ms] ease-out ${
                  isPlaying ? "scale-120" : "scale-105"
                }`}
              />
              {/* Cinematic Vignette */}
              <div className="absolute inset-0 bg-gradient-to-t from-stone-950 via-stone-950/30 to-stone-950/70" />
            </div>
          )}

          {/* Gradients for UI Readability */}
          <div className="absolute inset-x-0 top-0 h-36 bg-gradient-to-b from-black/80 via-black/40 to-transparent pointer-events-none" />
          <div className="absolute inset-x-0 bottom-0 h-64 bg-gradient-to-t from-black via-black/75 to-transparent pointer-events-none" />

          {/* Centered Pause Icon Indicator if Paused */}
          {!isPlaying && (
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="w-16 h-16 rounded-full bg-black/60 backdrop-blur-md border border-white/20 flex items-center justify-center text-white shadow-2xl scale-110 transition-transform">
                <Play className="w-8 h-8 ml-1 fill-white" />
              </div>
            </div>
          )}
        </div>

        {/* TOP CONTROLS: Progress Bar & Story Meta */}
        <div className="relative z-20 pt-3 px-3.5 sm:pt-4 sm:px-4 space-y-2.5">
          {/* Progress Bar */}
          <div className="w-full h-1 bg-white/25 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-emerald-400 to-[#CAFFC4] transition-all duration-100 ease-linear rounded-full"
              style={{ width: `${progress}%` }}
            />
          </div>

          {/* Story Header */}
          <div className="flex items-center justify-between text-white">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-full bg-emerald-950 border border-emerald-500/50 p-0.5 overflow-hidden flex items-center justify-center shrink-0">
                <img
                  src={resolveImageUrl(reel.coverImage)}
                  alt="Avatar"
                  className="w-full h-full object-cover rounded-full"
                />
              </div>
              <div className="text-left">
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-bold text-white tracking-wide">
                    Pure Organics
                  </span>
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                </div>
                <span className="text-[10px] text-stone-300 font-mono block">
                  {reel.batch || "Vaagai Mara Chekku • Live Story"}
                </span>
              </div>
            </div>

            {/* Actions: Sound & Close */}
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={toggleMute}
                className="w-8 h-8 rounded-full bg-black/50 hover:bg-black/80 backdrop-blur-md border border-white/20 flex items-center justify-center text-white transition-all cursor-pointer"
                aria-label={isMuted ? "Unmute" : "Mute"}
              >
                {isMuted ? (
                  <VolumeX className="w-4 h-4 text-stone-300" />
                ) : (
                  <Volume2 className="w-4 h-4 text-emerald-400" />
                )}
              </button>

              <button
                type="button"
                onClick={onClose}
                className="w-8 h-8 rounded-full bg-black/50 hover:bg-black/80 backdrop-blur-md border border-white/20 flex items-center justify-center text-white transition-all cursor-pointer"
                aria-label="Close Story Reel"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* BOTTOM METADATA & CONVERSION ACTION */}
        <div className="relative z-20 p-4 sm:p-5 text-left text-white space-y-3">
          {/* Tag and Regional Authenticity Label */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[10px] font-mono font-bold bg-[#008000] text-[#CAFFC4] px-2.5 py-0.5 rounded-full border border-emerald-400/40 uppercase tracking-wider">
              {reel.tag || "Mara Chekku Heritage"}
            </span>
            {reel.tamilTitle && (
              <span className="text-[11px] font-medium text-amber-300 bg-amber-950/60 border border-amber-500/30 px-2 py-0.5 rounded-full">
                {reel.tamilTitle}
              </span>
            )}
          </div>

          {/* Reel Headline */}
          <div>
            <h3
              style={{ fontFamily: "'Newsreader', Georgia, serif" }}
              className="text-xl sm:text-2xl font-medium text-white tracking-tight leading-snug"
            >
              {reel.title}
            </h3>
            {reel.subtitle && (
              <p className="text-xs text-stone-300 font-normal leading-relaxed mt-1 line-clamp-2">
                {reel.subtitle}
              </p>
            )}
            {reel.artisan && (
              <div className="flex items-center gap-1.5 mt-2 text-[10px] text-emerald-300 font-mono">
                <Sparkles className="w-3 h-3 text-emerald-400" />
                <span>{reel.artisan}</span>
              </div>
            )}
          </div>

          {/* Primary Reel CTA Button */}
          <button
            type="button"
            onClick={handleAction}
            className="w-full py-3 px-4 rounded-full bg-[#008000] hover:bg-[#006000] text-white text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg shadow-emerald-950/50 transition-all cursor-pointer active:scale-95 border border-emerald-400/30"
          >
            {added ? (
              <>
                <ShieldCheck className="w-4 h-4 text-emerald-200" />
                <span>Added to Basket!</span>
              </>
            ) : reel.product ? (
              <>
                <ShoppingBag className="w-4 h-4" />
                <span>{reel.ctaText || "Add Fresh Batch • ₹" + (reel.product.price || "")}</span>
              </>
            ) : (
              <>
                <span>{reel.ctaText || "Explore Mara Chekku Harvests"}</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
