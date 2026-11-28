import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Play, ChevronLeft, ChevronRight, Image as ImageIcon } from "lucide-react";
import { useStore } from "../context/storecontext";
import { resolveImageUrl, isVideoUrl } from "../utils/resolveImage";

export default function FestiveAndHero() {
  const { cmsData, festiveBanner } = useStore();
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isHovered, setIsHovered] = useState(false);

  // Touch swipe tracking
  const [touchStart, setTouchStart] = useState(null);
  const [touchEnd, setTouchEnd] = useState(null);
  const minSwipeDistance = 45;

  const festiveConfig = cmsData?.festive || festiveBanner || {};
  const isVisible = festiveConfig.isActive !== false;

  // Extract separate media sources for the 2-slide sequence
  // Slide 1: Video (plays first)
  const rawVideo =
    festiveConfig.bannerVideo ||
    (isVideoUrl(festiveConfig.bannerImage) ? festiveConfig.bannerImage : "");
  const resolvedVideo = rawVideo ? resolveImageUrl(rawVideo) : "";

  // Slide 2: Banner Photo (auto-scrolls next)
  const rawImage = !isVideoUrl(festiveConfig.bannerImage)
    ? festiveConfig.bannerImage
    : "";
  const resolvedImage = rawImage ? resolveImageUrl(rawImage) : "";

  // Build active slide collection
  const slides = [];
  if (resolvedVideo) {
    slides.push({
      id: "slide-video",
      type: "video",
      src: resolvedVideo,
      label: "Mill Heritage Video",
      badgeText: "01 Video",
    });
  }
  if (resolvedImage) {
    slides.push({
      id: "slide-banner",
      type: "image",
      src: resolvedImage,
      label: festiveConfig.title || "Festive Harvest Sale",
      badgeText: "02 Festive Banner",
    });
  }

  // Auto-scroll timing and controls
  const autoScrollInterval =
    Number(festiveConfig.autoScrollInterval) > 0
      ? Number(festiveConfig.autoScrollInterval) * 1000
      : 6000;
  const isAutoScrollEnabled = festiveConfig.autoScrollEnabled !== false;

  // Safe slide index boundaries
  const safeCurrentSlide = slides.length > 0 ? currentSlide % slides.length : 0;

  // Auto-scroll effect: advances to the next slide after the configured interval
  useEffect(() => {
    if (!isAutoScrollEnabled || slides.length <= 1 || isHovered) return;

    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, autoScrollInterval);

    return () => clearInterval(timer);
  }, [isAutoScrollEnabled, slides.length, isHovered, autoScrollInterval]);

  // Touch swipe handlers
  const handleTouchStart = (e) => {
    setTouchEnd(null);
    setTouchStart(e.targetTouches[0].clientX);
  };

  const handleTouchMove = (e) => {
    setTouchEnd(e.targetTouches[0].clientX);
  };

  const handleTouchEnd = () => {
    if (!touchStart || !touchEnd || slides.length <= 1) return;
    const distance = touchStart - touchEnd;
    const isLeftSwipe = distance > minSwipeDistance;
    const isRightSwipe = distance < -minSwipeDistance;

    if (isLeftSwipe) {
      // Swiped left -> advance right to next slide
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    } else if (isRightSwipe) {
      // Swiped right -> go to previous slide
      setCurrentSlide((prev) => (prev === 0 ? slides.length - 1 : prev - 1));
    }
  };

  if (!isVisible) {
    return null;
  }

  const hasMedia = slides.length > 0;

  return (
    <>
      <section
        className="w-full relative z-0 bg-[#081c0f] m-0 p-0 leading-none select-none overflow-hidden group"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        <div className="w-full max-w-[1920px] mx-auto m-0 p-0 relative overflow-hidden">
          {hasMedia ? (
            <div className="relative w-full overflow-hidden">
              {/* Carousel Track with smooth hardware-accelerated translateX */}
              <div
                className="flex w-full transition-transform duration-700 ease-[cubic-bezier(0.25,1,0.5,1)] will-change-transform"
                style={{ transform: `translateX(-${safeCurrentSlide * 100}%)` }}
              >
                {slides.map((slide) => (
                  <div
                    key={slide.id}
                    className="w-full min-w-full flex-shrink-0 relative overflow-hidden"
                  >
                    {slide.type === "video" ? (
                      <div className="w-full relative m-0 p-0 leading-none overflow-hidden max-h-[82vh] flex items-center justify-center bg-black">
                        <video
                          src={slide.src}
                          autoPlay
                          loop
                          muted
                          playsInline
                          className="w-full h-auto max-h-[82vh] min-h-[300px] sm:min-h-[440px] md:min-h-[520px] object-cover object-center block m-0 p-0"
                        />
                      </div>
                    ) : (
                      <Link
                        to={festiveConfig.ctaLink || "/shop"}
                        className="block w-full m-0 p-0 cursor-pointer relative leading-none"
                      >
                        <img
                          src={slide.src}
                          alt={festiveConfig.caption || festiveConfig.title || "Festive Hero Banner"}
                          className="w-full h-auto max-h-[82vh] min-h-[300px] sm:min-h-[440px] md:min-h-[520px] object-contain sm:object-cover object-center block m-0 p-0 transition-transform duration-700 ease-out group-hover:scale-[1.01]"
                        />
                      </Link>
                    )}
                  </div>
                ))}
              </div>

              {/* Previous / Next chevrons for Desktop (Visible on hover when 2 slides exist) */}
              {slides.length > 1 && (
                <>
                  <button
                    type="button"
                    aria-label="Previous Slide"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      setCurrentSlide((prev) => (prev === 0 ? slides.length - 1 : prev - 1));
                    }}
                    className="hidden sm:flex absolute left-3 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-black/60 hover:bg-black/90 text-white items-center justify-center backdrop-blur-md border border-white/20 shadow-xl opacity-0 group-hover:opacity-100 transition-all hover:scale-110 active:scale-95 cursor-pointer pointer-events-auto"
                  >
                    <ChevronLeft className="w-5 h-5 ml-[-1px]" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next Slide"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      setCurrentSlide((prev) => (prev + 1) % slides.length);
                    }}
                    className="hidden sm:flex absolute right-3 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-black/60 hover:bg-black/90 text-white items-center justify-center backdrop-blur-md border border-white/20 shadow-xl opacity-0 group-hover:opacity-100 transition-all hover:scale-110 active:scale-95 cursor-pointer pointer-events-auto"
                  >
                    <ChevronRight className="w-5 h-5 mr-[-1px]" />
                  </button>
                </>
              )}


            </div>
          ) : (
            /* Clean Editorial Hero Layout when no photo or video is uploaded (preserves structure) */
            <div className="w-full min-h-[320px] sm:min-h-[440px] md:min-h-[500px] bg-gradient-to-br from-emerald-950 via-[#0a2315] to-[#081c0f] flex items-center justify-center p-6 sm:p-12 text-center text-white relative">
              <div className="max-w-3xl mx-auto space-y-4">
                {festiveConfig.discountBadge && (
                  <span className="inline-block px-3 py-1 rounded-full bg-[#E7FFE4] text-[#008000] text-xs font-black uppercase tracking-wider shadow-sm">
                    {festiveConfig.discountBadge}
                  </span>
                )}
                <h1 className="text-2xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-white leading-tight">
                  {festiveConfig.title || "Artisanal Cold-Pressed Harvests"}
                </h1>
                {festiveConfig.caption && (
                  <p className="text-xs sm:text-base text-stone-300 max-w-2xl mx-auto font-medium leading-relaxed">
                    {festiveConfig.caption}
                  </p>
                )}
                <div className="pt-2">
                  <Link
                    to={festiveConfig.ctaLink || "/shop"}
                    className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#008000] hover:bg-[#076D08] text-white text-xs sm:text-sm font-bold transition-all shadow-lg hover:scale-105 active:scale-95"
                  >
                    <span>{festiveConfig.ctaText || "Shop Collection"}</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            </div>
          )}


        </div>
      </section>
    </>
  );
}
