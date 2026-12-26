import React, { useEffect, useState } from "react";

export default function ScrollProgressLadder() {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      setProgress(docHeight > 0 ? Math.min(1, Math.max(0, scrollTop / docHeight)) : 0);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const rungs = 7;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed right-5 top-1/2 z-30 hidden -translate-y-1/2 flex-col items-center lg:flex"
    >
      <span className="mb-2 font-mono text-[9px] uppercase tracking-widest text-cream/40">
        Aura
      </span>
      <div className="relative flex h-44 w-7 flex-col justify-between py-1">
        {/* Two rails */}
        <span className="absolute bottom-0 left-0 top-0 w-[2px] rounded-full bg-cream/15" />
        <span className="absolute bottom-0 right-0 top-0 w-[2px] rounded-full bg-cream/15" />
        {[...Array(rungs)].map((_, i) => {
          const threshold = (rungs - i) / rungs;
          const active = progress >= threshold - 0.14;
          return (
            <span
              key={i}
              className={`h-[3px] w-full rounded-full transition-all duration-300 ${
                active
                  ? "bg-amberGlow shadow-[0_0_10px_rgba(232,157,36,0.9)]"
                  : "bg-cream/20"
              }`}
            />
          );
        })}
      </div>
      <span className="mt-2 font-mono text-[9px] text-amberGlow/80">
        {Math.round(progress * 100)}%
      </span>
    </div>
  );
}