import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";

const MARINE_CREATURES = [
  {
    id: "nautilus",
    name: "Porcelain Nautilus",
    src: "/ocean/nautilus.png",
    size: "w-16 h-16 sm:w-20 sm:h-20",
    initial: { x: "6vw", y: "18vh" },
    animateX: ["6vw", "18vw", "10vw", "6vw"],
    animateY: ["18vh", "32vh", "24vh", "18vh"],
    duration: 24,
    depth: 0.03,
    rotate: [-6, 8, -4, -6],
  },
  {
    id: "conch",
    name: "Royal Conch Shell",
    src: "/ocean/conch.png",
    size: "w-16 h-16 sm:w-20 sm:h-20",
    initial: { x: "82vw", y: "22vh" },
    animateX: ["82vw", "70vw", "86vw", "82vw"],
    animateY: ["22vh", "14vh", "30vh", "22vh"],
    duration: 28,
    depth: -0.025,
    rotate: [5, -8, 6, 5],
  },
  {
    id: "jellyfish",
    name: "Cobalt Jellyfish",
    src: "/ocean/jellyfish.jpg",
    size: "w-16 h-20 sm:w-20 sm:h-24",
    initial: { x: "14vw", y: "55vh" },
    animateX: ["14vw", "24vw", "10vw", "14vw"],
    animateY: ["55vh", "42vh", "62vh", "55vh"],
    duration: 22,
    depth: 0.04,
    rotate: [-4, 4, -3, -4],
  },
  {
    id: "crab",
    name: "Filigree Blue Crab",
    src: "/ocean/crab.jpg",
    size: "w-16 h-16 sm:w-20 sm:h-20",
    initial: { x: "76vw", y: "68vh" },
    animateX: ["76vw", "62vw", "82vw", "76vw"],
    animateY: ["68vh", "74vh", "64vh", "68vh"],
    duration: 26,
    depth: -0.03,
    rotate: [-3, 5, -2, -3],
  },
  {
    id: "angelfish",
    name: "Azure Angelfish",
    src: "/ocean/angelfish.jpg",
    size: "w-16 h-16 sm:w-20 sm:h-20",
    initial: { x: "42vw", y: "14vh" },
    animateX: ["42vw", "58vw", "34vw", "42vw"],
    animateY: ["14vh", "22vh", "12vh", "14vh"],
    duration: 30,
    depth: 0.035,
    rotate: [-5, 5, -5, -5],
  },
  {
    id: "seahorse",
    name: "Silver Seahorse",
    src: "/ocean/seahorse.jpg",
    size: "w-14 h-20 sm:w-18 sm:h-24",
    initial: { x: "88vw", y: "46vh" },
    animateX: ["88vw", "78vw", "90vw", "88vw"],
    animateY: ["46vh", "56vh", "40vh", "46vh"],
    duration: 25,
    depth: -0.035,
    rotate: [4, -6, 3, 4],
  },
  {
    id: "starfish",
    name: "Pearl Starfish",
    src: "/ocean/starfish.jpg",
    size: "w-14 h-14 sm:w-18 sm:h-18",
    initial: { x: "26vw", y: "78vh" },
    animateX: ["26vw", "38vw", "20vw", "26vw"],
    animateY: ["78vh", "70vh", "84vh", "78vh"],
    duration: 29,
    depth: 0.025,
    rotate: [0, 18, -12, 0],
  },
  {
    id: "turtle",
    name: "Porcelain Sea Turtle",
    src: "/ocean/turtle.jpg",
    size: "w-20 h-20 sm:w-24 sm:h-24",
    initial: { x: "54vw", y: "52vh" },
    animateX: ["54vw", "40vw", "64vw", "54vw"],
    animateY: ["52vh", "64vh", "44vh", "52vh"],
    duration: 32,
    depth: -0.04,
    rotate: [-8, 6, -4, -8],
  },
];

export default function RoamingMarineLife() {
  const [mouse, setMouse] = useState({ x: 0, y: 0 });
  const [zoomed, setZoomed] = useState(null);

  useEffect(() => {
    const handleMove = (e) => {
      const nx = e.clientX - window.innerWidth / 2;
      const ny = e.clientY - window.innerHeight / 2;
      setMouse({ x: nx, y: ny });
    };
    window.addEventListener("mousemove", handleMove, { passive: true });
    return () => window.removeEventListener("mousemove", handleMove);
  }, []);

  return (
    <>
      <div
        className="fixed inset-0 pointer-events-none z-20 overflow-hidden"
        aria-hidden="true"
      >
        {MARINE_CREATURES.map((creature) => (
          <motion.div
            key={creature.id}
            className="absolute top-0 left-0 pointer-events-auto cursor-pointer group"
            initial={creature.initial}
            animate={{
              x: creature.animateX,
              y: creature.animateY,
              rotate: creature.rotate,
            }}
            transition={{
              duration: creature.duration,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            style={{
              translateX: mouse.x * creature.depth,
              translateY: mouse.y * creature.depth,
            }}
            whileHover={{ scale: 1.25, zIndex: 40 }}
            onClick={() => setZoomed(creature)}
            title={`Click to zoom: ${creature.name}`}
          >
            <img
              src={creature.src}
              alt={creature.name}
              className={`${creature.size} object-contain rounded-full opacity-55 group-hover:opacity-95 transition-opacity duration-300 mix-blend-multiply drop-shadow-[0_6px_14px_rgba(13,59,102,0.22)]`}
            />
          </motion.div>
        ))}
      </div>

      {/* Click-to-Zoom Modal for Roaming Marine Creatures */}
      <AnimatePresence>
        {zoomed && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-sm p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setZoomed(null)}
          >
            <motion.div
              className="relative bg-gradient-to-b from-[#0d3b66] to-[#05182b] border border-sky-400/30 rounded-3xl p-6 max-w-sm w-full text-center text-white shadow-2xl"
              initial={{ scale: 0.75, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.8, opacity: 0, y: 20 }}
              transition={{ type: "spring", stiffness: 260, damping: 22 }}
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => setZoomed(null)}
                className="absolute top-3 right-3 p-2 rounded-full bg-white/10 hover:bg-white/20 transition-colors cursor-pointer"
                aria-label="Close zoom"
              >
                <X className="w-4 h-4" />
              </button>
              <img
                src={zoomed.src}
                alt={zoomed.name}
                className="w-56 h-56 mx-auto object-contain rounded-2xl mb-4"
              />
              <h3 className="text-lg font-bold tracking-wide text-sky-100">
                {zoomed.name}
              </h3>
              <p className="text-xs text-sky-200/80 mt-1">
                Oceanic Heritage • Serving All Over Tamil Nadu
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
