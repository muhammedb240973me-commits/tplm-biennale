import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  X,
  Zap,
  Copy,
  Check,
  RefreshCw,
  LogOut,
  QrCode,
  Share2,
  School,
  MapPin,
} from "lucide-react";
import { EVENT_CONFIG, getRankForXp } from "../config/eventConfig";
import { useAuth } from "../context/AuthContext";

export default function StudentHubDrawer() {
  const { student, hubOpen, closeHub, refreshStudent, logout } = useAuth();
  const [copied, setCopied] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  if (!student) return null;

  const { current, next } = getRankForXp(student.xp || 0);
  const progressPct = next
    ? Math.min(100, Math.round(((student.xp - current.min) / (next.min - current.min)) * 100))
    : 100;

  const referralUrl = `${window.location.origin}/?ref=${student.pass_code}`;
  const whatsappShareUrl = `https://wa.me/?text=${encodeURIComponent(
    `Join me at ${EVENT_CONFIG.title} — "${EVENT_CONFIG.theme}" on ${EVENT_CONFIG.dateDisplay} at ${EVENT_CONFIG.venue}! Register & earn +${EVENT_CONFIG.xp.registrationBonus} Aura XP:\n${referralUrl}`
  )}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(referralUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await refreshStudent(student.pass_code);
    } finally {
      setRefreshing(false);
    }
  };

  return (
    <AnimatePresence>
      {hubOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[85] flex justify-end bg-black/70 backdrop-blur-sm"
          onClick={closeHub}
        >
          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.28, ease: "easeOut" }}
            onClick={(e) => e.stopPropagation()}
            className="flex h-full w-full max-w-sm flex-col overflow-y-auto border-l border-cream/15 bg-obsidian p-5 shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-cream/10 pb-4">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-amberGlow">
                  Logged In Student Hub
                </p>
                <h2 className="font-display text-lg font-bold text-cream">
                  {student.pass_code}
                </h2>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleRefresh}
                  aria-label="Refresh XP"
                  className="rounded-xl border border-cream/15 bg-concrete p-2 text-cream/70 transition hover:text-amberGlow"
                >
                  <RefreshCw className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`} />
                </button>
                <button
                  type="button"
                  onClick={closeHub}
                  aria-label="Close hub"
                  className="rounded-xl border border-cream/15 bg-concrete p-2 text-cream/70 transition hover:text-cream"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Identity Card */}
            <div className="relative mt-5 overflow-hidden rounded-2xl border border-cream/15 bg-concrete p-5">
              <span className="absolute inset-x-0 top-0 h-[3px] spectrum-bar" />
              <p className="font-display text-xl font-bold text-cream">
                {student.full_name}
              </p>
              <p className="mt-0.5 text-xs font-medium text-amberGlow">
                {student.class_level} · {student.stream}
              </p>
              <div className="mt-3 space-y-1.5 text-xs text-cream/65">
                <p className="flex items-center gap-2">
                  <School className="h-3.5 w-3.5 text-cream/40" />
                  {student.school_name}
                </p>
                <p className="flex items-center gap-2">
                  <MapPin className="h-3.5 w-3.5 text-cream/40" />
                  {student.sector} Sector · {student.unit} Unit
                </p>
                {student.phone_masked && (
                  <p className="font-mono text-[11px] text-cream/45">
                    Mobile: {student.phone_masked}
                  </p>
                )}
              </div>
            </div>

            {/* XP Ladder Card */}
            <div className="mt-4 rounded-2xl border border-amberGlow/30 bg-gradient-to-br from-amberGlow/15 to-obsidian p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-amberGlow/80">
                    Total Aura XP
                  </p>
                  <p className="mt-1 flex items-center gap-1.5 font-mono text-3xl font-bold text-cream">
                    <Zap className="h-6 w-6 fill-amberGlow text-amberGlow" />
                    {student.xp}
                  </p>
                </div>
                <span className="rounded-full border border-amberGlow/30 bg-obsidian/70 px-3 py-1 font-mono text-[10px] font-bold text-amberGlow">
                  {current.label}
                </span>
              </div>

              <div className="mt-4">
                <div className="flex justify-between text-[11px] text-cream/60">
                  <span>Progress to next rung</span>
                  <span className="font-mono">
                    {next ? `${student.xp} / ${next.min} XP` : "MAX"}
                  </span>
                </div>
                <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-obsidian">
                  <div
                    className="h-full rounded-full spectrum-bar transition-all duration-500"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Referral Box */}
            <div className="mt-4 rounded-2xl border border-cream/10 bg-concrete/75 p-4">
              <p className="font-display text-sm font-bold text-cream">
                Your Referral Link
              </p>
              <p className="mt-1 text-xs text-cream/55">
                Invite classmates to register with your link. Referral XP & Leaderboard tracking
                activate in Phase 2.
              </p>
              <div className="mt-3 flex items-center gap-2 rounded-xl border border-cream/15 bg-obsidian px-3 py-2">
                <span className="truncate font-mono text-[11px] text-cream/70">
                  {referralUrl}
                </span>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="shrink-0 rounded-lg bg-amberGlow/20 p-1.5 text-amberGlow transition hover:bg-amberGlow/30"
                  aria-label="Copy referral link"
                >
                  {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                </button>
              </div>
              <a
                href={whatsappShareUrl}
                target="_blank"
                rel="noreferrer"
                className="mt-2.5 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600/90 py-2 text-xs font-bold text-white transition hover:bg-emerald-500"
              >
                <Share2 className="h-3.5 w-3.5" />
                Share on WhatsApp
              </a>
            </div>

            {/* Digital Pass Placeholder */}
            <div className="mt-4 rounded-2xl border border-dashed border-cream/20 bg-obsidian/60 p-4 text-center">
              <QrCode className="mx-auto h-7 w-7 text-cream/35" />
              <p className="mt-2 font-display text-sm font-semibold text-cream/80">
                QR Entry Pass — Dropping Soon
              </p>
              <p className="mt-0.5 text-[11px] text-cream/45">
                Your downloadable Story Pass will appear right here linked to{" "}
                <span className="font-mono text-amberGlow">{student.pass_code}</span>.
              </p>
            </div>

            {/* Logout */}
            <div className="mt-auto pt-6">
              <button
                type="button"
                onClick={logout}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-crimson/40 bg-crimson/10 py-2.5 text-xs font-bold uppercase tracking-wider text-red-200 transition hover:bg-crimson/20"
              >
                <LogOut className="h-4 w-4" />
                Logout
              </button>
            </div>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}