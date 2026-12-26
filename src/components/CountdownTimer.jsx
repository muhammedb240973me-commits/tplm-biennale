import React, { useEffect, useState } from "react";
import { EVENT_CONFIG } from "../config/eventConfig";

function computeRemaining(targetISO) {
  const target = new Date(targetISO).getTime();
  const now = Date.now();
  const diff = target - now;

  if (diff <= 0) {
    return { expired: true, days: 0, hours: 0, minutes: 0, seconds: 0 };
  }

  return {
    expired: false,
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
  };
}

export default function CountdownTimer() {
  const [time, setTime] = useState(() => computeRemaining(EVENT_CONFIG.dateISO));

  useEffect(() => {
    const id = setInterval(() => {
      setTime(computeRemaining(EVENT_CONFIG.dateISO));
    }, 1000);
    return () => clearInterval(id);
  }, []);

  if (time.expired) {
    return (
      <div className="inline-flex items-center gap-2 rounded-2xl border border-amberGlow/40 bg-amberGlow/10 px-5 py-3 font-display text-sm font-semibold tracking-wide text-amberGlow">
        <span className="h-2 w-2 animate-ping rounded-full bg-amberGlow" />
        WE ARE LIVE AT {EVENT_CONFIG.venue.toUpperCase()}
      </div>
    );
  }

  const units = [
    { label: "Days", value: String(time.days).padStart(2, "0") },
    { label: "Hours", value: String(time.hours).padStart(2, "0") },
    { label: "Mins", value: String(time.minutes).padStart(2, "0") },
    { label: "Secs", value: String(time.seconds).padStart(2, "0") },
  ];

  return (
    <div className="inline-grid grid-cols-4 gap-2 sm:gap-3">
      {units.map((u) => (
        <div
          key={u.label}
          className="relative flex min-w-[66px] flex-col items-center justify-center overflow-hidden rounded-2xl border border-cream/10 bg-concrete/80 px-3 py-3 backdrop-blur-md sm:min-w-[84px] sm:px-4 sm:py-3.5"
        >
          <span className="absolute inset-x-0 top-0 h-[2px] spectrum-bar opacity-70" />
          <span className="font-mono text-2xl font-bold tabular-nums tracking-tight text-cream sm:text-3xl">
            {u.value}
          </span>
          <span className="mt-0.5 text-[10px] font-medium uppercase tracking-[0.2em] text-cream/55">
            {u.label}
          </span>
        </div>
      ))}
    </div>
  );
}