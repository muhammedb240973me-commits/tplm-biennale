import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { EVENT_CONFIG } from "../config/eventConfig";

export default function RocketIntro({ visible, onComplete }) {
  const [phase, setPhase] = useState("ignite"); // "ignite" -> "launch" -> "reveal"

  useEffect(() => {
    if (!visible) return;
    setPhase("ignite");

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced) {
      onComplete();
      return;
    }

    const t1 = setTimeout(() => setPhase("launch"), 950);
    const t2 = setTimeout(() => setPhase("reveal"), 2150);
    const t3 = setTimeout(() => onComplete(), 2750);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [visible, onComplete]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="rocket-intro"
          initial={{ opacity: 1 }}
          animate={{ opacity: phase === "reveal" ? 0 : 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.55, ease: "easeInOut" }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden bg-obsidian"
        >
          {/* Ambient golden horizon + starfield */}
          <div className="pointer-events-none absolute inset-0 golden-horizon opacity-90" />
          <div className="pointer-events-none absolute inset-0 concrete-grain" />

          {/* Subtle rising speed streaks during liftoff */}
          <div className="pointer-events-none absolute inset-0">
            {[...Array(18)].map((_, i) => (
              <motion.span
                key={i}
                initial={{ y: "-10vh", opacity: 0.15 + (i % 4) * 0.1 }}
                animate={
                  phase === "launch" || phase === "reveal"
                    ? { y: "110vh", opacity: [0.3, 0.9, 0] }
                    : { y: "0vh", opacity: 0.25 }
                }
                transition={{
                  duration: phase === "launch" ? 0.55 + (i % 5) * 0.1 : 2,
                  delay: (i % 6) * 0.06,
                  ease: "easeIn",
                  repeat: phase === "ignite" ? 0 : Infinity,
                }}
                style={{ left: `${(i * 5.8 + 4) % 96}%`, top: `${(i * 11) % 70}%` }}
                className={`absolute block w-[2px] rounded-full bg-cream/70 ${
                  phase === "launch" ? "h-16 bg-gradient-to-b from-transparent via-amberGlow to-cream" : "h-1"
                }`}
              />
            ))}
          </div>

          {/* Skip button */}
          <button
            type="button"
            onClick={onComplete}
            className="absolute right-5 top-5 z-20 rounded-full border border-cream/20 bg-concrete/70 px-4 py-1.5 font-mono text-xs uppercase tracking-wider text-cream/80 backdrop-blur transition hover:border-amberGlow hover:text-amberGlow"
          >
            Skip Intro →
          </button>

          {/* Center text tag */}
          <motion.div
            animate={
              phase === "ignite"
                ? { opacity: 1, y: 0 }
                : { opacity: 0, y: 24 }
            }
            transition={{ duration: 0.4 }}
            className="absolute top-[16%] px-4 text-center"
          >
            <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-amberGlow">
              {EVENT_CONFIG.rocketIntro.countdownText}
            </p>
            <h1 className="mt-2 font-display text-2xl font-bold tracking-tight text-cream sm:text-4xl">
              {EVENT_CONFIG.title}
            </h1>
            <p className="mt-1 text-xs uppercase tracking-[0.24em] text-cream/60">
              {EVENT_CONFIG.theme} · {EVENT_CONFIG.dateDisplay}
            </p>
          </motion.div>

          {/* Exhaust glow pool on launchpad */}
          <motion.div
            animate={
              phase === "ignite"
                ? { scale: [0.9, 1.35, 1.1], opacity: [0.4, 0.9, 0.7] }
                : { scale: 3.2, opacity: 0 }
            }
            transition={{ duration: phase === "ignite" ? 0.5 : 0.9, repeat: phase === "ignite" ? Infinity : 0 }}
            className="pointer-events-none absolute bottom-[18%] h-24 w-56 rounded-full bg-amberGlow/45 blur-3xl"
          />

          {/* The Rocket */}
          <motion.div
            initial={{ y: "18vh", scale: 0.95 }}
            animate={
              phase === "ignite"
                ? { y: "14vh", scale: 1 }
                : { y: "-125vh", scale: 0.85 }
            }
            transition={
              phase === "ignite"
                ? { duration: 0.6, ease: "easeOut" }
                : { duration: 1.05, ease: [0.64, 0, 0.78, 0] }
            }
            className="relative z-10 flex flex-col items-center"
          >
            <div className={phase === "ignite" ? "animate-rumble" : ""}>
              <svg
                width="96"
                height="156"
                viewBox="0 0 96 156"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-label="Launching rocket"
                className="drop-shadow-[0_0_24px_rgba(232,157,36,0.45)]"
              >
                <defs>
                  <linearGradient id="bodyGrad" x1="24" y1="12" x2="72" y2="112" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#F4F2EC" />
                    <stop offset="55%" stopColor="#D6D3CB" />
                    <stop offset="100%" stopColor="#6D6A62" />
                  </linearGradient>
                  <linearGradient id="noseGrad" x1="28" y1="8" x2="68" y2="48" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#EF4444" />
                    <stop offset="100%" stopColor="#E89D24" />
                  </linearGradient>
                  <linearGradient id="finGrad" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#9333EA" />
                    <stop offset="100%" stopColor="#0EA5E9" />
                  </linearGradient>
                </defs>
                {/* Left & Right Fins */}
                <path d="M28 84L10 112L28 108V84Z" fill="url(#finGrad)" />
                <path d="M68 84L86 112L68 108V84Z" fill="url(#finGrad)" />
                {/* Fuselage */}
                <path
                  d="M48 8C62 24 70 46 70 76V108H26V76C26 46 34 24 48 8Z"
                  fill="url(#bodyGrad)"
                />
                {/* Nose cone */}
                <path
                  d="M48 8C57.5 19 64 31 67.5 46H28.5C32 31 38.5 19 48 8Z"
                  fill="url(#noseGrad)"
                />
                {/* Aura Window */}
                <circle cx="48" cy="68" r="11" fill="#121315" stroke="#0EA5E9" strokeWidth="3" />
                <circle cx="45" cy="65" r="3" fill="#F4F2EC" fillOpacity="0.85" />
                {/* Center band */}
                <rect x="26" y="92" width="44" height="5" fill="#D62828" />
                {/* Nozzle */}
                <path d="M36 108H60L64 120H32L36 108Z" fill="#242528" />
              </svg>

              {/* Dynamic flame cone */}
              <motion.div
                animate={{
                  scaleY: phase === "ignite" ? [0.85, 1.35, 1] : [1.8, 2.8, 2.2],
                  scaleX: phase === "ignite" ? [0.9, 1.15, 0.95] : [1.1, 0.85, 1.1],
                }}
                transition={{ duration: 0.14, repeat: Infinity }}
                className="mx-auto -mt-8 flex origin-top flex-col items-center"
              >
                <div className="h-24 w-9 rounded-b-full bg-gradient-to-b from-cream via-amberGlow to-crimson blur-[2px]" />
                <div className="h-16 w-4 -mt-12 rounded-b-full bg-cream/90 blur-[1px]" />
              </motion.div>
            </div>
          </motion.div>

          {/* Bottom horizon line */}
          <div className="pointer-events-none absolute bottom-10 left-0 right-0 flex justify-center">
            <div className="h-[1px] w-3/4 max-w-md bg-gradient-to-r from-transparent via-amberGlow/50 to-transparent" />
          </div>
          <p className="absolute bottom-4 font-mono text-[10px] uppercase tracking-[0.26em] text-cream/40">
            {EVENT_CONFIG.organizerShort}
          </p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}