import React, { useState } from "react";
import { RotateCcw, MapPin, Calendar } from "lucide-react";
import { EVENT_CONFIG } from "../config/eventConfig";

export default function Footer({ onReplayIntro }) {
  const [imgError, setImgError] = useState(false);

  return (
    <footer className="border-t border-cream/10 bg-black/40 py-12">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col items-start justify-between gap-8 md:flex-row md:items-center">
          <div>
            {!imgError ? (
              <img
                src={EVENT_CONFIG.assets.logoWhite}
                alt={EVENT_CONFIG.title}
                onError={() => setImgError(true)}
                className="h-12 w-auto object-contain mix-blend-screen"
              />
            ) : (
              <p className="font-display text-lg font-bold text-cream">
                {EVENT_CONFIG.title}
              </p>
            )}
            <p className="mt-3 text-xs font-semibold uppercase tracking-[0.22em] text-cream/65">
              {EVENT_CONFIG.organizer}
            </p>
            <div className="mt-2 flex flex-wrap gap-4 text-xs text-cream/50">
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5 text-amberGlow" />
                {EVENT_CONFIG.dateDisplay} · {EVENT_CONFIG.timeDisplay}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-amberGlow" />
                {EVENT_CONFIG.venue}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <a
              href={EVENT_CONFIG.instagramUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-cream/15 bg-concrete px-4 py-2 text-xs font-semibold text-cream/85 transition hover:border-amberGlow hover:text-amberGlow"
            >
              {/* Inline SVG icon keeps build independent of Lucide brand icon versions */}
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
              </svg>
              @{EVENT_CONFIG.instagramHandle}
            </a>

            {EVENT_CONFIG.rocketIntro.enabled && (
              <button
                type="button"
                onClick={onReplayIntro}
                className="inline-flex items-center gap-1.5 rounded-full border border-cream/15 px-4 py-2 text-xs font-semibold text-cream/65 transition hover:border-amberGlow hover:text-amberGlow"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Replay Launch
              </button>
            )}
          </div>
        </div>

        <div className="mt-8 flex flex-col justify-between gap-2 border-t border-cream/10 pt-5 text-[11px] text-cream/40 sm:flex-row">
          <span>
            © 2027 {EVENT_CONFIG.organizerShort}. All rights reserved.
          </span>
          <span>
            Theme: “{EVENT_CONFIG.theme}” · Higher Secondary Students’ Biennale
          </span>
        </div>
      </div>
    </footer>
  );
}