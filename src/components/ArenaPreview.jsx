import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  Sparkles,
  Compass,
  Zap,
  MessageSquareQuote,
  Share2,
  Trophy,
  Lock,
  Copy,
  Check,
  ArrowUpRight,
} from "lucide-react";
import { EVENT_CONFIG } from "../config/eventConfig";
import { useAuth } from "../context/AuthContext";

const ICON_MAP = {
  "archetype-quiz": Sparkles,
  "treasure-hunt": Compass,
  "daily-quizzes": Zap,
  "etched-wall": MessageSquareQuote,
  "referral-ladder": Share2,
  leaderboard: Trophy,
};

const ACCENT_MAP = {
  amber: "from-amberGlow/80 via-amberGlow/30 to-transparent",
  crimson: "from-crimson/80 via-crimson/30 to-transparent",
  cyan: "from-sky-400/80 via-sky-400/30 to-transparent",
  violet: "from-purple-500/80 via-purple-500/30 to-transparent",
};

export default function ArenaPreview() {
  const { student, openAuth, openHub } = useAuth();
  const [copied, setCopied] = useState(false);

  const referralLink = student
    ? `${window.location.origin}/?ref=${student.pass_code}`
    : "";

  const handleCopy = async () => {
    if (!referralLink) return;
    try {
      await navigator.clipboard.writeText(referralLink);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback ignored
    }
  };

  return (
    <section id="arena" className="relative border-t border-cream/10 py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* Header */}
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.26em] text-amberGlow">
              Pre-Event Experience
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-cream sm:text-5xl">
              The Aura Arena
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-cream/65 sm:text-base">
              Don’t just register and wait. Every quiz, clue drop, and referral stacks XP onto your
              account before doors open on {EVENT_CONFIG.dateDisplay}.
            </p>
          </div>
          {!student ? (
            <button
              type="button"
              onClick={() => openAuth("register")}
              className="inline-flex w-fit items-center gap-2 rounded-full bg-amberGlow px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-obsidian shadow-amber transition hover:brightness-110"
            >
              Claim +{EVENT_CONFIG.xp.registrationBonus} Starter XP
              <ArrowUpRight className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={openHub}
              className="inline-flex w-fit items-center gap-2 rounded-full border border-amberGlow/40 bg-concrete px-5 py-2.5 font-mono text-xs font-bold text-amberGlow transition hover:border-amberGlow"
            >
              <Zap className="h-3.5 w-3.5 fill-current" />
              Your Balance: {student.xp} XP
            </button>
          )}
        </div>

        {/* Modular Grid */}
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {EVENT_CONFIG.arenaModules.map((mod, idx) => {
            const Icon = ICON_MAP[mod.id] || Sparkles;
            const isReady = mod.status === "ready" || mod.status === "live";
            const accent = ACCENT_MAP[mod.accent] || ACCENT_MAP.amber;

            return (
              <motion.article
                key={mod.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.45, delay: idx * 0.05 }}
                className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-cream/10 bg-slateCard/75 p-5 backdrop-blur transition hover:border-cream/25 sm:p-6"
              >
                <span className={`absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r ${accent}`} />

                <div>
                  <div className="flex items-start justify-between gap-3">
                    <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-cream/10 bg-obsidian/80 text-amberGlow">
                      <Icon className="h-5 w-5" />
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-wider ${
                        isReady
                          ? "bg-amberGlow/15 text-amberGlow"
                          : "border border-cream/15 bg-obsidian/50 text-cream/50"
                      }`}
                    >
                      {isReady ? (
                        mod.xpReward
                      ) : (
                        <>
                          <Lock className="h-2.5 w-2.5" />
                          Soon
                        </>
                      )}
                    </span>
                  </div>

                  <p className="mt-4 font-mono text-[10px] uppercase tracking-[0.22em] text-cream/45">
                    {mod.category}
                  </p>
                  <h3 className="mt-1 font-display text-lg font-bold text-cream">
                    {mod.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-cream/65">
                    {mod.description}
                  </p>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-cream/10 pt-4">
                  <span className="font-mono text-[11px] font-semibold text-amberGlow/90">
                    Reward: {mod.xpReward}
                  </span>

                  {mod.id === "referral-ladder" && student ? (
                    <button
                      type="button"
                      onClick={handleCopy}
                      className="inline-flex items-center gap-1.5 rounded-full bg-amberGlow px-3 py-1 text-[11px] font-bold text-obsidian transition hover:brightness-110"
                    >
                      {copied ? (
                        <>
                          <Check className="h-3 w-3" /> Copied
                        </>
                      ) : (
                        <>
                          <Copy className="h-3 w-3" /> Copy Link
                        </>
                      )}
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => (student ? openHub() : openAuth("register"))}
                      className="text-xs font-semibold text-cream/70 transition hover:text-amberGlow"
                    >
                      {student ? "Track XP →" : "Reserve Spot →"}
                    </button>
                  )}
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}