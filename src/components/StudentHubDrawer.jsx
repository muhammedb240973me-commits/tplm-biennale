import React, { useEffect, useState } from "react";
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
  Compass,
  ArrowRight,
} from "lucide-react";
import { EVENT_CONFIG, getRankForXp } from "../config/eventConfig";
import { useAuth } from "../context/AuthContext";
import { supabase, isSupabaseConfigured } from "../lib/supabase";

export default function StudentHubDrawer({ onOpenHunt }) {
  const { student, hubOpen, closeHub, refreshStudent, logout } = useAuth();
  const [copied, setCopied] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [activeHunts, setActiveHunts] = useState([]);

  useEffect(() => {
    if (!hubOpen || !student?.pass_code || !isSupabaseConfigured || !supabase) {
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        const { data, error } = await supabase.rpc("get_active_treasure_hunts", {
          p_pass_code: student.pass_code,
        });
        if (!cancelled && !error && Array.isArray(data)) {
          setActiveHunts(data);
        }
      } catch {
        // fail silently
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [hubOpen, student?.pass_code]);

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
            <div className="relative mt-5 shrink-0 overflow-hidden rounded-2xl border border-cream/15 bg-concrete p-5">
              <span className="absolute inset-x-0 top-0 h-[3px] spectrum-bar" />
              <p className="break-words font-display text-xl font-bold text-cream">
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

            {/* Featured Treasure Hunt Card(s) — shown only when Admin enables a hunt */}
            {activeHunts.map((hunt) => {
              const isLive = hunt.status === "live";
              const isUpcoming = hunt.status === "upcoming";
              const completed =
                hunt.total_levels > 0 && hunt.cleared_count >= hunt.total_levels;

              return (
                <div
                  key={hunt.id}
                  className="relative mt-4 shrink-0 overflow-hidden rounded-2xl border border-amberGlow/40 bg-gradient-to-br from-crimson/15 via-concrete to-obsidian p-4"
                >
                  <span className="absolute inset-x-0 top-0 h-[2px] spectrum-bar" />
                  <div className="flex items-start justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-amberGlow">
                      <Compass className="h-3.5 w-3.5" />
                      Treasure Hunt
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 font-mono text-[9px] font-bold uppercase tracking-wider ${
                        isLive
                          ? "bg-emerald-500/20 text-emerald-300"
                          : isUpcoming
                          ? "bg-sky-500/20 text-sky-300"
                          : "bg-cream/10 text-cream/55"
                      }`}
                    >
                      {completed ? "Completed" : hunt.status}
                    </span>
                  </div>

                  <h3 className="mt-1.5 font-display text-base font-bold text-cream">
                    {hunt.title}
                  </h3>
                  <p className="mt-0.5 text-[11px] text-cream/65">
                    {hunt.total_levels} levels · Up to{" "}
                    <strong className="font-mono text-amberGlow">{hunt.total_xp} XP</strong>{" "}
                    ({hunt.points_per_level} XP/round)
                  </p>

                  <div className="mt-2.5 flex items-center justify-between text-[11px] text-cream/60">
                    <span>
                      Cleared: <strong className="font-mono text-cream">{hunt.cleared_count}/{hunt.total_levels}</strong>
                    </span>
                    <span className="font-mono text-amberGlow">+{hunt.earned_xp} XP</span>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      closeHub();
                      onOpenHunt?.(hunt.id);
                    }}
                    className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-amberGlow py-2.5 text-xs font-bold uppercase tracking-wider text-obsidian shadow-amber transition hover:brightness-110"
                  >
                    {completed ? "View Completed Hunt" : isLive ? (hunt.cleared_count > 0 ? "Continue Hunt" : "Join Hunt") : "View Hunt"}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              );
            })}

            {/* Official WhatsApp Updates Group */}
            {EVENT_CONFIG.whatsappGroupUrl?.trim() && (
              <div className="mt-4 rounded-2xl border border-emerald-500/35 bg-gradient-to-br from-emerald-500/15 to-obsidian p-4">
                <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-emerald-400">
                  Official Updates
                </p>
                <p className="mt-1 font-display text-sm font-bold text-cream">
                  Don’t Miss Clue Drops & Announcements
                </p>
                <p className="mt-1 text-xs text-cream/65">
                  All quiz alerts, treasure hunt clues, and Biennale updates are posted first in the official group.
                </p>
                <a
                  href={EVENT_CONFIG.whatsappGroupUrl.trim()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 py-2.5 text-xs font-bold text-white transition hover:bg-emerald-500"
                >
                  <svg
                    width="15"
                    height="15"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    aria-hidden="true"
                  >
                    <path d="M20.52 3.48A11.86 11.86 0 0 0 12.06 0C5.5 0 .16 5.34.16 11.9c0 2.1.55 4.15 1.6 5.96L0 24l6.33-1.66a11.88 11.88 0 0 0 5.73 1.46h.01c6.55 0 11.9-5.34 11.9-11.9 0-3.18-1.24-6.17-3.45-8.42zM12.07 21.79h-.01a9.87 9.87 0 0 1-5.03-1.38l-.36-.21-3.75.98 1-3.66-.24-.38a9.85 9.85 0 0 1-1.51-5.24c0-5.45 4.44-9.89 9.9-9.89 2.64 0 5.13 1.03 7 2.9a9.82 9.82 0 0 1 2.89 7c0 5.45-4.44 9.88-9.89 9.88zm5.42-7.41c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.16-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.48-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.61-.92-2.21-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.08c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.23 1.36.2 1.87.12.57-.08 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35z" />
                  </svg>
                  Join WhatsApp Group for Updates
                </a>
              </div>
            )}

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