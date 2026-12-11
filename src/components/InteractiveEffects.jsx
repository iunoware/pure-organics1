import React, { useEffect, useState } from "react";
import { motion, AnimatePresence, useScroll, useSpring } from "framer-motion";

/**
 * 1. Crisp / Dropping Cards Loading Animation
 */
export function CrispLoader() {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setVisible(false), 850);
    return () => clearTimeout(timer);
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-gradient-to-b from-[#0d3b66] to-[#05182b] text-white"
          initial={{ opacity: 1 }}
          exit={{ y: "-100%", transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] } }}
        >
          <div className="flex flex-col items-center gap-4">
            <div className="flex gap-2">
              {[0, 1, 2].map((i) => (
                <motion.div
                  key={i}
                  className="w-4 h-10 rounded-full bg-sky-300/90"
                  initial={{ y: -30, opacity: 0 }}
                  animate={{ y: [0, -10, 0], opacity: 1 }}
                  transition={{
                    duration: 0.6,
                    delay: i * 0.12,
                    repeat: Infinity,
                    repeatType: "reverse",
                  }}
                />
              ))}
            </div>
            <motion.p
              initial={{ opacity: 0, letterSpacing: "0.3em" }}
              animate={{ opacity: 1, letterSpacing: "0.18em" }}
              className="text-xs sm:text-sm uppercase font-semibold text-sky-100"
            >
              Pure Organics • All Over Tamil Nadu
            </motion.p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/**
 * 2. Draw Path on Scroll (Top Scroll Progress Bar)
 */
export function ScrollWaveProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 24,
    restDelta: 0.001,
  });

  return (
    <motion.div
      className="fixed top-0 left-0 right-0 h-1 bg-gradient-to-r from-emerald-500 via-sky-400 to-blue-600 origin-left z-[90] pointer-events-none"
      style={{ scaleX }}
    />
  );
}

/**
 * 3. Custom Animated Cursor + Cursor-Following Spotlight
 */
export function OceanCursorAndSpotlight() {
  const [pos, setPos] = useState({ x: -100, y: -100 });
  const [isHoveringInteractive, setIsHoveringInteractive] = useState(false);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    // Only enable on non-touch fine-pointer devices
    if (typeof window !== "undefined" && window.matchMedia("(pointer: fine)").matches) {
      setEnabled(true);
    }
  }, []);

  useEffect(() => {
    if (!enabled) return;

    const onMove = (e) => {
      setPos({ x: e.clientX, y: e.clientY });
      const target = e.target;
      if (target && target.closest("a, button, [role='button'], input, select")) {
        setIsHoveringInteractive(true);
      } else {
        setIsHoveringInteractive(false);
      }
    };

    window.addEventListener("mousemove", onMove, { passive: true });
    return () => window.removeEventListener("mousemove", onMove);
  }, [enabled]);

  if (!enabled) return null;

  return (
    <>
      {/* Cursor-following soft spotlight */}
      <div
        className="pointer-events-none fixed inset-0 z-10 transition-opacity duration-300"
        style={{
          background: `radial-gradient(420px circle at ${pos.x}px ${pos.y}px, rgba(56, 189, 248, 0.08), transparent 70%)`,
        }}
      />

      {/* Custom animated cursor ring */}
      <motion.div
        className="pointer-events-none fixed top-0 left-0 z-[95] rounded-full border border-sky-500/70 mix-blend-difference"
        animate={{
          x: pos.x - (isHoveringInteractive ? 20 : 12),
          y: pos.y - (isHoveringInteractive ? 20 : 12),
          width: isHoveringInteractive ? 40 : 24,
          height: isHoveringInteractive ? 40 : 24,
          backgroundColor: isHoveringInteractive
            ? "rgba(56, 189, 248, 0.18)"
            : "transparent",
        }}
        transition={{ type: "spring", stiffness: 450, damping: 28, mass: 0.4 }}
      />
    </>
  );
}

/**
 * 4. Big Typo Scroll Preview (Infinite) & Gradient Wave Text
 */
export function OceanTypoMarquee() {
  const items = [
    "ALL OVER TAMIL NADU",
    "•",
    "PURE & ORGANIC",
    "•",
    "COLD-PRESSED & UNPOLISHED",
    "•",
    "DIRECT FROM FARM TO HOME",
    "•",
  ];

  return (
    <div className="relative w-full overflow-hidden bg-gradient-to-r from-[#0d3b66] via-[#134e7a] to-[#0d3b66] py-4 border-y border-sky-400/20 select-none">
      <motion.div
        className="flex whitespace-nowrap gap-8 text-lg sm:text-2xl font-extrabold tracking-widest uppercase bg-gradient-to-r from-sky-200 via-white to-emerald-200 bg-clip-text text-transparent"
        animate={{ x: ["0%", "-50%"] }}
        transition={{ duration: 22, repeat: Infinity, ease: "linear" }}
      >
        {[...items, ...items, ...items, ...items].map((text, idx) => (
          <span key={idx} className="shrink-0">
            {text}
          </span>
        ))}
      </motion.div>
    </div>
  );
}
