import { useState, useRef, useEffect, useCallback, useMemo } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  ShoppingBag,
  Coins,
  Sparkles,
  CheckCircle2,
  Gift,
  Package,
} from "lucide-react";
import { useStore } from "../context/storecontext";
import { resolveImageUrl, isVideoUrl } from "../utils/resolveImage";
import UnboxComboModal from "./UnboxComboModal";
import SectionHeading from "./SectionHeading";

// MONTHLY WHOLE-HOUSEHOLD RATION PACKS
const MONTHLY_COMBOS = [
  {
    id: "monthly-mega-pantry",
    name: "Full Home Monthly Ration Kit",
    subtitle: "Complete 30-Day Family Supply",
    items:
      "Groundnut Oil (3L) + Sesame Oil (2L) + Coconut Oil (1L) + Bilona Cow Ghee (500ml) + Karuppu Kavuni Rice (2kg) + Nattu Sakkarai (2kg)",
    price: 3499,
    originalPrice: 3950,
    savings: "Save ₹451",
    badge: "Most Popular",
    serves: "Family of 4 to 5",
    image: "",
  },
  {
    id: "monthly-oil-trio",
    name: "Monthly Essential Oil Quota",
    subtitle: "Chekku Cold-Pressed Trio",
    items:
      "Wood-Pressed Groundnut Oil (2L) + Sesame Gingelly Oil (1L) + Wood Chekku Coconut Oil (1L)",
    price: 2199,
    originalPrice: 2450,
    savings: "Save ₹251",
    badge: "Monthly Best Seller",
    serves: "Standard 30-day kitchen use",
    image: "",
  },
  {
    id: "monthly-health-sweetener",
    name: "White Sugar Replacement Box",
    subtitle: "Unprocessed Sweetener Supply",
    items:
      "Artisanal Palm Jaggery / Karupatti (1kg) + Nattu Sakkarai (2kg) + Pure Forest Raw Honey (500g)",
    price: 1150,
    originalPrice: 1320,
    savings: "Save ₹170",
    badge: "100% Chemical-Free",
    serves: "1 Month Tea, Coffee & Baking",
    image: "",
  },
];

// WEEKLY BATCH OFFERS & STARTER SETS
const WEEKLY_COMBOS = [
  {
    id: "weekly-oil-pair",
    name: "Weekly Chekku Cooking Duo",
    subtitle: "Fresh From Farm Pressing",
    items: "Groundnut Oil (1L Glass Bottle) + Sesame Oil (500ml Glass Bottle)",
    price: 580,
    originalPrice: 650,
    savings: "Save ₹70",
    badge: "Weekly Deal",
    image: "",
  },
  {
    id: "weekly-snack-breakfast",
    name: "Heritage Breakfast Grain Pair",
    subtitle: "Stone-Ground Nutritious Mix",
    items: "Karuppu Kavuni Black Rice (1kg) + Multi-Millet Idli Podi (250g)",
    price: 380,
    originalPrice: 430,
    savings: "Save ₹50",
    badge: "Fresh Batch",
    image: "",
  },
];

// VALUE-ADDED FESTIVE & PANTRY COMBOS
const VALUE_COMBOS = [
  {
    id: "combo-traditional-trio",
    name: "Pure Chekku Heritage Trio",
    subtitle: "Wood Pressed Essentials",
    items: "Groundnut Oil (1L) + Sesame Oil (1L) + Coconut Oil (1L)",
    price: 940,
    originalPrice: 1040,
    savings: "Save ₹100",
    badge: "Kitchen Staple",
    image: "",
  },
  {
    id: "combo-village-sweetener",
    name: "Village Sweetener & Honey Set",
    subtitle: "Artisanal Sweet Collection",
    items: "Pure Wild Forest Honey (500g) + Palm Jaggery (1kg)",
    price: 620,
    originalPrice: 700,
    savings: "Save ₹80",
    badge: "Raw Harvest",
    image: "",
  },
  {
    id: "combo-festive-laddu-ghee",
    name: "Festive Sweet-Making Combo",
    subtitle: "Ghee & Natural Sugar",
    items:
      "Pure Bilona Cow Ghee (500ml) + Artisanal Palm Jaggery (1kg) + Cardamom Podi",
    price: 880,
    originalPrice: 990,
    savings: "Save ₹110",
    badge: "Festive Fav",
    image: "",
  },
];

export default function GiftingAndLists() {
  const { addToCart, cmsData } = useStore();
  const scratchImageSrc = cmsData?.combosSection?.scratchCardImage ? resolveImageUrl(cmsData.combosSection.scratchCardImage) : "";
  const [activeTab, setActiveTab] = useState("monthly");
  const [selectedUnboxCombo, setSelectedUnboxCombo] = useState(null);

  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const [isRevealed, setIsRevealed] = useState(false);
  const isScratching = useRef(false);
  const lastPoint = useRef(null);
  const [scratchProgress, setScratchProgress] = useState(0);

  const hasUserInteracted = useRef(false);
  const swipeCountRef = useRef(0);
  const [hasInteracted, setHasInteracted] = useState(false);

  const [isSectionVisible, setIsSectionVisible] = useState(false);
  const [isAutoDemonstrating, setIsAutoDemonstrating] = useState(false);
  const [demoCoinPos, setDemoCoinPos] = useState({
    x: -100,
    y: -100,
    opacity: 0,
  });
  const autoAnimFrameRef = useRef(null);

  const [cursorPos, setCursorPos] = useState({ x: -100, y: -100 });
  const [isHovering, setIsHovering] = useState(false);
  const [isPressed, setIsPressed] = useState(false);
  const [wipes, setWipes] = useState([]);

  // Full-bleed responsive canvas cover fill
  const renderCanvasImage = useCallback(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container || isRevealed) return;

    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    const rect = container.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    canvas.style.width = `${rect.width}px`;
    canvas.style.height = `${rect.height}px`;

    const drawFallbackCover = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
      grad.addColorStop(0, "#064e3b");
      grad.addColorStop(0.5, "#047857");
      grad.addColorStop(1, "#022c22");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.save();
      ctx.fillStyle = "#fbbf24";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = `bold ${Math.round(18 * dpr)}px serif`;
      ctx.fillText("VALAM EXCLUSIVE HARVEST", canvas.width / 2, canvas.height / 2 - 16 * dpr);
      ctx.font = `${Math.round(12 * dpr)}px sans-serif`;
      ctx.fillStyle = "#CAFFC4";
      ctx.fillText("Scratch to unbox hidden festival bundle", canvas.width / 2, canvas.height / 2 + 14 * dpr);
      ctx.restore();
    };

    if (scratchImageSrc) {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.src = scratchImageSrc;

      img.onload = () => {
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        const imgRatio = img.width / img.height;
        const canvasRatio = canvas.width / canvas.height;

        let drawW, drawH, drawX, drawY;

        if (canvasRatio > imgRatio) {
          drawW = canvas.width;
          drawH = canvas.width / imgRatio;
          drawX = 0;
          drawY = (canvas.height - drawH) / 2;
        } else {
          drawH = canvas.height;
          drawW = canvas.height * imgRatio;
          drawX = (canvas.width - drawW) / 2;
          drawY = 0;
        }

        ctx.drawImage(img, drawX, drawY, drawW, drawH);
      };

      img.onerror = () => {
        drawFallbackCover();
      };
    } else {
      drawFallbackCover();
    }
  }, [isRevealed, scratchImageSrc]);

  useEffect(() => {
    renderCanvasImage();
    const handleResize = () => {
      if (!isRevealed) renderCanvasImage();
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [renderCanvasImage, isRevealed]);

  const rubSpot = (ctx, x, y, radius) => {
    ctx.save();
    ctx.globalCompositeOperation = "destination-out";

    const gradient = ctx.createRadialGradient(x, y, radius * 0.2, x, y, radius);
    gradient.addColorStop(0, "rgba(0, 0, 0, 1)");
    gradient.addColorStop(0.65, "rgba(0, 0, 0, 0.75)");
    gradient.addColorStop(1, "rgba(0, 0, 0, 0)");

    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  const addWipeGlow = (x, y) => {
    const newWipe = {
      id: Math.random(),
      x,
      y,
      size: Math.random() * 20 + 16,
    };
    setWipes((prev) => [...prev.slice(-8), newWipe]);
  };

  const checkScratchProgress = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || isRevealed) return;

    try {
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const pixels = imageData.data;
      let transparentCount = 0;
      const step = 128;

      for (let i = 3; i < pixels.length; i += 4 * step) {
        if (pixels[i] < 40) {
          transparentCount++;
        }
      }

      const totalSampled = pixels.length / (4 * step);
      const percent = Math.round((transparentCount / totalSampled) * 100);
      setScratchProgress(percent);

      if (percent >= 10 || swipeCountRef.current >= 3) {
        setIsRevealed(true);
      }
    } catch (e) {
      // Guard against canvas taint SecurityError on external/cross-origin images
      console.warn("Scratch canvas getImageData skipped:", e);
    }
  }, [isRevealed]);

  useEffect(() => {
    const target = containerRef.current;
    if (!target) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const [entry] = entries;
        if (entry.isIntersecting) {
          setIsSectionVisible(true);
          if (!hasUserInteracted.current && !isRevealed) {
            setIsAutoDemonstrating(true);
          }
        } else {
          setIsSectionVisible(false);
          setIsAutoDemonstrating(false);
          setDemoCoinPos((prev) => ({ ...prev, opacity: 0 }));
          if (autoAnimFrameRef.current) {
            cancelAnimationFrame(autoAnimFrameRef.current);
          }
        }
      },
      {
        threshold: 0.25,
      },
    );

    observer.observe(target);

    return () => {
      observer.disconnect();
    };
  }, [isRevealed, scratchImageSrc]);

  useEffect(() => {
    if (
      !isSectionVisible ||
      !isAutoDemonstrating ||
      isRevealed ||
      hasUserInteracted.current
    ) {
      if (autoAnimFrameRef.current) {
        cancelAnimationFrame(autoAnimFrameRef.current);
      }
      return;
    }

    let startTime = null;
    const duration = 2800;

    const animateAutoDemo = (timestamp) => {
      if (hasUserInteracted.current || isRevealed) return;

      if (!startTime) startTime = timestamp;
      const elapsed = timestamp - startTime;
      const progress = Math.min(elapsed / duration, 1);

      const canvas = canvasRef.current;
      const container = containerRef.current;

      if (canvas && container && progress > 0.05) {
        const ctx = canvas.getContext("2d", { willReadFrequently: true });
        const rect = container.getBoundingClientRect();
        const dpr = Math.min(window.devicePixelRatio || 1, 2);

        const startX = rect.width * 0.3;
        const endX = rect.width * 0.7;
        const baseY = rect.height * 0.5;

        const currentX = startX + (endX - startX) * progress;
        const currentY =
          baseY + Math.sin(progress * Math.PI * 2) * (rect.height * 0.06);

        const canvasX = currentX * dpr;
        const canvasY = currentY * dpr;
        const radius = Math.max(34, Math.min(rect.width * 0.07, 56)) * dpr;

        rubSpot(ctx, canvasX, canvasY, radius);

        setDemoCoinPos({
          x: currentX,
          y: currentY,
          opacity: progress < 0.9 ? 1 : 1 - (progress - 0.9) * 10,
        });
      }

      if (progress < 1) {
        autoAnimFrameRef.current = requestAnimationFrame(animateAutoDemo);
      } else {
        checkScratchProgress();
        setDemoCoinPos((prev) => ({ ...prev, opacity: 0 }));
      }
    };

    autoAnimFrameRef.current = requestAnimationFrame(animateAutoDemo);

    return () => {
      if (autoAnimFrameRef.current) {
        cancelAnimationFrame(autoAnimFrameRef.current);
      }
    };
  }, [isSectionVisible, isAutoDemonstrating, isRevealed, checkScratchProgress]);

  const stopAutoDemo = () => {
    hasUserInteracted.current = true;
    setHasInteracted(true);
    setIsAutoDemonstrating(false);
    if (autoAnimFrameRef.current) {
      cancelAnimationFrame(autoAnimFrameRef.current);
    }
    setDemoCoinPos((prev) => ({ ...prev, opacity: 0 }));
  };

  const wipe = (clientX, clientY) => {
    const canvas = canvasRef.current;
    if (!canvas || isRevealed) return;

    stopAutoDemo();

    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const currX = (clientX - rect.left) * dpr;
    const currY = (clientY - rect.top) * dpr;
    const radius = Math.max(70, Math.min(rect.width * 0.16, 130)) * dpr;

    if (lastPoint.current) {
      const prevX = lastPoint.current.x;
      const prevY = lastPoint.current.y;
      const dist = Math.hypot(currX - prevX, currY - prevY);
      const step = radius * 0.35;
      const numSteps = Math.max(1, Math.floor(dist / step));

      for (let i = 0; i <= numSteps; i++) {
        const interpX = prevX + ((currX - prevX) * i) / numSteps;
        const interpY = prevY + ((currY - prevY) * i) / numSteps;
        rubSpot(ctx, interpX, interpY, radius);
      }
    } else {
      rubSpot(ctx, currX, currY, radius);
    }

    lastPoint.current = { x: currX, y: currY };
    addWipeGlow(clientX - rect.left, clientY - rect.top);
    checkScratchProgress();
  };

  const handleMouseDown = (e) => {
    isScratching.current = true;
    swipeCountRef.current += 1;
    if (swipeCountRef.current >= 3) { setIsRevealed(true); return; }
    setIsPressed(true);
    lastPoint.current = null;
    wipe(e.clientX, e.clientY);
  };

  const handleMouseMove = (e) => {
    if (containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      setCursorPos({
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
      });
    }
    if (!isScratching.current) return;
    wipe(e.clientX, e.clientY);
  };

  const handleMouseUp = () => {
    isScratching.current = false;
    setIsPressed(false);
    lastPoint.current = null;
  };

  const handleMouseEnter = () => {
    setIsHovering(true);
  };

  const handleMouseLeave = () => {
    isScratching.current = false;
    setIsHovering(false);
    setIsPressed(false);
    lastPoint.current = null;
  };

  const handleTouchStart = (e) => {
    isScratching.current = true;
    swipeCountRef.current += 1;
    if (swipeCountRef.current >= 3) { setIsRevealed(true); return; }
    setIsPressed(true);
    lastPoint.current = null;
    const touch = e.touches[0];
    if (containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      setCursorPos({
        x: touch.clientX - rect.left,
        y: touch.clientY - rect.top,
      });
    }
    wipe(touch.clientX, touch.clientY);
  };

  const handleTouchMove = (e) => {
    if (!isScratching.current) return;
    if (e.cancelable) e.preventDefault();
    const touch = e.touches[0];
    if (containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      setCursorPos({
        x: touch.clientX - rect.left,
        y: touch.clientY - rect.top,
      });
    }
    wipe(touch.clientX, touch.clientY);
  };

  const handleTouchEnd = () => {
    isScratching.current = false;
    setIsPressed(false);
    lastPoint.current = null;
  };

  const handleAddComboToCart = (combo) => {
    if (typeof addToCart === "function") {
      addToCart({
        id: combo.id,
        name: combo.name,
        price: combo.price,
        unit: combo.badge || "Combo Pack",
        image: combo.image,
        isCombo: true,
      });
    }
  };

  // Dynamic CMS synchronization for all 8+ individual combo packs across the 3 categories
  const monthlyList = useMemo(() => {
    const cmsList =
      cmsData?.combosSection?.monthlyCombos ||
      cmsData?.combosSection?.allCombos?.filter((c) => c.group === "monthly");
    if (Array.isArray(cmsList) && cmsList.length > 0) {
      return cmsList.map((custom, idx) => {
        const def = MONTHLY_COMBOS.find((m) => String(m.id) === String(custom.id)) || MONTHLY_COMBOS[idx] || {};
        return {
          id: custom.id || def.id || `monthly-${idx}`,
          name: custom.name || def.name || "Monthly Ration Kit",
          subtitle: custom.subtitle || def.subtitle || "",
          items: custom.items || def.items || "",
          price: custom.price !== undefined && custom.price !== "" ? Number(custom.price) : def.price || 0,
          originalPrice:
            custom.originalPrice !== undefined && custom.originalPrice !== ""
              ? Number(custom.originalPrice)
              : def.originalPrice || 0,
          savings: custom.savings || def.savings || "",
          badge: custom.badge || def.badge || "",
          serves: custom.serves || def.serves || "",
          image: typeof custom.image === "string" && custom.image.trim() !== "" ? custom.image : (def.image || ""),
        };
      });
    }
    return MONTHLY_COMBOS;
  }, [cmsData?.combosSection]);

  const weeklyList = useMemo(() => {
    const cmsList =
      cmsData?.combosSection?.weeklyCombos ||
      cmsData?.combosSection?.allCombos?.filter((c) => c.group === "weekly");
    if (Array.isArray(cmsList) && cmsList.length > 0) {
      return cmsList.map((custom, idx) => {
        const def = WEEKLY_COMBOS.find((w) => String(w.id) === String(custom.id)) || WEEKLY_COMBOS[idx] || {};
        return {
          id: custom.id || def.id || `weekly-${idx}`,
          name: custom.name || def.name || "Weekly Duo Pack",
          subtitle: custom.subtitle || def.subtitle || "",
          items: custom.items || def.items || "",
          price: custom.price !== undefined && custom.price !== "" ? Number(custom.price) : def.price || 0,
          originalPrice:
            custom.originalPrice !== undefined && custom.originalPrice !== ""
              ? Number(custom.originalPrice)
              : def.originalPrice || 0,
          savings: custom.savings || def.savings || "",
          badge: custom.badge || def.badge || "",
          image: typeof custom.image === "string" && custom.image.trim() !== "" ? custom.image : (def.image || ""),
        };
      });
    }
    return WEEKLY_COMBOS;
  }, [cmsData?.combosSection]);

  const valueList = useMemo(() => {
    const cmsList =
      cmsData?.combosSection?.valueCombos ||
      cmsData?.combosSection?.allCombos?.filter((c) => c.group === "value" || (c.group !== "monthly" && c.group !== "weekly"));
    if (Array.isArray(cmsList) && cmsList.length > 0) {
      return cmsList.map((custom, idx) => {
        const def = VALUE_COMBOS.find((v) => String(v.id) === String(custom.id)) || VALUE_COMBOS[idx] || {};
        return {
          id: custom.id || def.id || `value-${idx}`,
          name: custom.name || def.name || "Value Heritage Pack",
          subtitle: custom.subtitle || def.subtitle || "",
          items: custom.items || def.items || "",
          price: custom.price !== undefined && custom.price !== "" ? Number(custom.price) : def.price || 0,
          originalPrice:
            custom.originalPrice !== undefined && custom.originalPrice !== ""
              ? Number(custom.originalPrice)
              : def.originalPrice || 0,
          savings: custom.savings || def.savings || "",
          badge: custom.badge || def.badge || "",
          image: typeof custom.image === "string" && custom.image.trim() !== "" ? custom.image : (def.image || ""),
        };
      });
    }
    return VALUE_COMBOS;
  }, [cmsData?.combosSection]);

  const displayedCombos =
    activeTab === "monthly"
      ? monthlyList
      : activeTab === "weekly"
        ? weeklyList
        : valueList;

  return (
    <div
      ref={containerRef}
      className="relative w-screen max-w-full -mx-[calc((100vw-100%)/2)] left-0 right-0 overflow-hidden select-none font-sans"
    >
      {/* =========================================================================
          THE INNER COMPONENT: FULL BLEED REVEAL (NO HORIZONTAL MARGINS)
         ========================================================================= */}
      <section className="w-full bg-[var(--color-canvas)] py-8 sm:py-14 px-3 sm:px-6 md:px-10 lg:px-12 text-stone-900">
        <div className="w-full mx-auto space-y-6 sm:space-y-8">
          {/* Header Bar */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-stone-200 pb-5 text-left">
            <SectionHeading
              eyebrow="All-in-One Home Solutions"
              title="Pantry Bundles & Curated Combos"
              highlight="Curated Combos"
              centered={false}
              className="p-0 max-w-none"
            />

            {/* Filter Tabs: Horizontal scrolling on mobile devices */}
            <div className="flex items-center gap-1.5 p-1 bg-stone-200/80 rounded-xl overflow-x-auto max-w-full self-start md:self-auto shrink-0 scrollbar-none">
              <button
                type="button"
                onClick={() => setActiveTab("monthly")}
                className={`px-3 sm:px-4 py-1.5 text-xs sm:text-sm font-bold rounded-lg transition-all whitespace-nowrap cursor-pointer ${
                  activeTab === "monthly"
                    ? "bg-white text-stone-950 shadow-xs"
                    : "text-stone-600 hover:text-stone-950"
                }`}
              >
                Monthly Ration Kits
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("weekly")}
                className={`px-3 sm:px-4 py-1.5 text-xs sm:text-sm font-bold rounded-lg transition-all whitespace-nowrap cursor-pointer ${
                  activeTab === "weekly"
                    ? "bg-white text-stone-950 shadow-xs"
                    : "text-stone-600 hover:text-stone-950"
                }`}
              >
                Weekly Combos
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("value")}
                className={`px-3 sm:px-4 py-1.5 text-xs sm:text-sm font-bold rounded-lg transition-all whitespace-nowrap cursor-pointer ${
                  activeTab === "value"
                    ? "bg-white text-stone-950 shadow-xs"
                    : "text-stone-600 hover:text-stone-950"
                }`}
              >
                Value Added Combos
              </button>
            </div>
          </div>

          {/* Combo Cards: Horizontal swipe slider on mobile (<md), unchanged grid on tablet/laptop */}
          <div className="flex flex-nowrap overflow-x-auto snap-x snap-mandatory gap-4 -mx-3 px-3 sm:-mx-6 sm:px-6 pt-1 pb-4 scrollbar-none md:grid md:grid-cols-2 lg:grid-cols-3 md:gap-6 md:items-stretch md:mx-0 md:px-0 md:pt-0 md:pb-0 md:overflow-visible">
            {displayedCombos.map((combo) => {
              const comboImg = combo.image ? resolveImageUrl(combo.image) : "";
              return (
                <div
                  key={combo.id}
                  className="w-[82vw] max-w-[330px] sm:w-[48vw] sm:max-w-[340px] shrink-0 snap-start md:w-auto md:max-w-none md:shrink bg-white border border-stone-200/90 hover:border-[#008000] rounded-2xl p-4 sm:p-5 transition-all text-left shadow-xs hover:shadow-md flex flex-col justify-between group overflow-hidden"
                >
                  <div className="space-y-3 sm:space-y-4">
                    <div
                      onClick={() => setSelectedUnboxCombo(combo)}
                      className="w-full h-40 sm:h-48 md:h-52 rounded-xl bg-stone-50 border border-stone-100 overflow-hidden flex items-center justify-center p-2 relative cursor-pointer"
                      title="Click to unbox bundle manifest"
                    >
                      {comboImg ? (
                        isVideoUrl(comboImg) ? (
                          <video
                            src={comboImg}
                            autoPlay
                            loop
                            muted
                            playsInline
                            className="w-full h-full object-cover rounded-lg group-hover:scale-105 transition-transform duration-300"
                          />
                        ) : (
                          <img
                            src={comboImg}
                            alt={combo.name}
                            className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
                            loading="lazy"
                            onError={(e) => {
                              e.currentTarget.style.display = "none";
                            }}
                          />
                        )
                      ) : (
                        <div className="w-full h-full bg-gradient-to-br from-emerald-50 via-stone-50 to-emerald-100/40 flex flex-col items-center justify-center text-emerald-800 p-4 text-center">
                          <Package size={36} className="stroke-[1.5] text-emerald-700 mb-2 group-hover:scale-110 transition-transform" />
                          <span className="text-xs font-medium text-stone-700">{combo.subtitle || combo.name}</span>
                        </div>
                      )}
                      <span className="absolute top-2 right-2 text-[10px] font-mono font-bold bg-[#008000] text-white px-2.5 py-0.5 rounded-full shadow-xs">
                        {combo.badge}
                      </span>
                    </div>

                    <div>
                      <h4
                        style={{ fontFamily: "'Newsreader', Georgia, serif" }}
                        className="text-base sm:text-lg lg:text-xl font-medium text-stone-950 group-hover:text-[#008000] transition-colors leading-snug"
                      >
                        {combo.name}
                      </h4>
                      {combo.subtitle && (
                        <span className="text-[11px] font-mono text-stone-500 block mt-0.5">
                          {combo.subtitle} {combo.serves && `• ${combo.serves}`}
                        </span>
                      )}
                    </div>

                    <p className="text-xs text-stone-600 leading-relaxed font-normal bg-[#F0F7F0] p-3 rounded-xl border border-stone-200/60 line-clamp-3">
                      {combo.items}
                    </p>
                  </div>

                <div className="pt-3 sm:pt-4 mt-3 sm:mt-4 border-t border-stone-100 flex items-center justify-between gap-2">
                  <div className="flex flex-wrap items-baseline gap-1.5 sm:gap-2">
                    <span className="text-base sm:text-lg font-bold text-stone-950">
                      ₹{combo.price}
                    </span>
                    <span className="text-xs text-stone-400 line-through">
                      ₹{combo.originalPrice}
                    </span>
                    <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded">
                      {combo.savings}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => setSelectedUnboxCombo(combo)}
                      className="px-2.5 py-1.5 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-700 text-[10px] font-mono font-bold transition-all cursor-pointer"
                    >
                      Unbox
                    </button>
                    <button
                      type="button"
                      onClick={() => handleAddComboToCart(combo)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 sm:px-4 sm:py-2 rounded-full bg-stone-900 hover:bg-[#008000] text-white hover:text-stone-950 text-xs font-bold transition-all shadow-xs cursor-pointer active:scale-95 shrink-0"
                    >
                      <ShoppingBag className="w-3.5 h-3.5" />
                      <span>Add Pack</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

          {/* Footer Callout */}
          <div className="pt-4 border-t border-stone-200 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-stone-600">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>
                Wood-Chekku cold-pressed • 100% pure ingredients • Zero
                chemicals
              </span>
            </div>
            <Link
              to="/catalog"
              className="inline-flex items-center gap-1 font-bold uppercase tracking-wider text-stone-900 hover:text-[#008000] transition-colors"
            >
              <span>Explore Entire Catalog</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* =========================================================================
          FULL-BLEED CANVAS OVERLAY
         ========================================================================= */}
      {!isRevealed && (
        <div
          className={`absolute inset-0 z-30 touch-none select-none transition-opacity duration-700 ${
            scratchProgress >= 10 || isRevealed
              ? "opacity-0 pointer-events-none"
              : "opacity-100 cursor-none"
          }`}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseEnter={handleMouseEnter}
          onMouseLeave={handleMouseLeave}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
        >
          <canvas ref={canvasRef} className="w-full h-full block touch-none" />

          {/* 1. AUTO-DEMO FLOATING COIN & HINT */}
          {isAutoDemonstrating &&
            demoCoinPos.opacity > 0 &&
            !hasInteracted && (
              <div
                style={{
                  left: `${demoCoinPos.x}px`,
                  top: `${demoCoinPos.y}px`,
                  opacity: demoCoinPos.opacity,
                }}
                className="absolute pointer-events-none -translate-x-1/2 -translate-y-1/2 z-40 transition-opacity duration-300 flex flex-col items-center"
              >
                <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-gradient-to-tr from-amber-600 via-amber-300 to-yellow-100 border-2 border-yellow-200 ring-4 ring-amber-400/40 shadow-2xl flex items-center justify-center -rotate-12 animate-pulse">
                  <Coins className="w-6 h-6 sm:w-7 sm:h-7 text-amber-950" />
                </div>
                <div className="mt-2 sm:mt-3 px-3 py-1 rounded-full bg-stone-950/85 backdrop-blur-md border border-amber-300/40 text-amber-300 text-[10px] sm:text-xs font-bold tracking-wide shadow-lg whitespace-nowrap flex items-center gap-1.5">
                  <Sparkles className="w-3 h-3 text-amber-400" />
                  <span>Rub here to uncover packs!</span>
                </div>
              </div>
            )}

          {/* 2. SOFT WIPE GLOW */}
          {wipes.map((w) => (
            <div
              key={w.id}
              style={{
                left: `${w.x}px`,
                top: `${w.y}px`,
                width: `${w.size * 2}px`,
                height: `${w.size * 2}px`,
              }}
              className="absolute pointer-events-none -translate-x-1/2 -translate-y-1/2 rounded-full bg-radial from-amber-300/30 via-yellow-100/10 to-transparent blur-md transition-opacity duration-500 opacity-60"
            />
          ))}

          {/* 3. ACTIVE USER WIPING TOOL */}
          {isHovering && !isRevealed && !isAutoDemonstrating && (
            <div
              style={{
                left: `${cursorPos.x}px`,
                top: `${cursorPos.y}px`,
                transform: `translate(-50%, -50%) ${
                  isPressed ? "scale(0.92) rotate(-22deg)" : "rotate(-10deg)"
                }`,
              }}
              className="absolute pointer-events-none transition-transform duration-75 z-50 flex items-center justify-center drop-shadow-[0_10px_16px_rgba(0,0,0,0.35)]"
            >
              <div className="relative w-11 h-11 sm:w-14 sm:h-14 rounded-full bg-gradient-to-tr from-amber-600 via-amber-300 to-yellow-100 border-2 border-yellow-200 ring-2 ring-amber-600/50 shadow-inner flex items-center justify-center">
                <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full border border-dashed border-amber-800/40 flex items-center justify-center">
                  <Coins className="w-4 h-4 sm:w-5 sm:h-5 text-amber-950" />
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Unbox Combo Manifest Modal */}
      <UnboxComboModal
        isOpen={Boolean(selectedUnboxCombo)}
        onClose={() => setSelectedUnboxCombo(null)}
        combo={selectedUnboxCombo}
        onAddToCart={handleAddComboToCart}
      />
    </div>
  );
}
