import React, { useCallback, useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  Compass,
  Zap,
  Lock,
  CheckCircle2,
  Lightbulb,
  Send,
  AlertCircle,
  Trophy,
  Clock,
  ZoomIn,
  X,
  LogIn,
  Loader2,
} from "lucide-react";
import { supabase, isSupabaseConfigured } from "../lib/supabase";
import { useAuth } from "../context/AuthContext";
import { useEventConfig } from "../context/ConfigContext";

function formatISTShort(dateInput) {
  if (!dateInput) return "";
  try {
    return new Date(dateInput).toLocaleString("en-IN", {
      timeZone: "Asia/Kolkata",
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  } catch {
    return "";
  }
}

export default function TreasureHuntPage({ search, onNavigate }) {
  const { student, openAuth, openHub, refreshStudent } = useAuth();
  const { config } = useEventConfig();

  const urlHuntId = new URLSearchParams(search || "").get("hunt") || "";

  const [hunts, setHunts] = useState([]);
  const [selectedHuntId, setSelectedHuntId] = useState(urlHuntId);
  const [huntState, setHuntState] = useState(null);
  const [activeLevelNum, setActiveLevelNum] = useState(null);

  const [answer, setAnswer] = useState("");
  const [showHint, setShowHint] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState(null); // { kind: "ok" | "wrong" | "err", msg, xp }
  const [loadingList, setLoadingList] = useState(true);
  const [loadingState, setLoadingState] = useState(false);
  const [lightboxUrl, setLightboxUrl] = useState(null);

  const loadHunts = useCallback(async () => {
    if (!isSupabaseConfigured || !supabase) {
      setLoadingList(false);
      return;
    }
    setLoadingList(true);
    try {
      const { data, error } = await supabase.rpc("get_active_treasure_hunts", {
        p_pass_code: student?.pass_code || null,
      });
      if (!error && Array.isArray(data)) {
        setHunts(data);
        setSelectedHuntId((prev) => {
          if (urlHuntId && data.some((h) => h.id === urlHuntId)) return urlHuntId;
          if (prev && data.some((h) => h.id === prev)) return prev;
          const live = data.find((h) => h.status === "live");
          return live?.id || data[0]?.id || "";
        });
      }
    } finally {
      setLoadingList(false);
    }
  }, [student?.pass_code, urlHuntId]);

  const loadHuntState = useCallback(
    async (huntId, keepLevelSelection = false) => {
      if (!huntId || !isSupabaseConfigured || !supabase) {
        setHuntState(null);
        return;
      }
      setLoadingState(true);
      try {
        const { data, error } = await supabase.rpc("get_treasure_hunt_state", {
          p_hunt_id: huntId,
          p_pass_code: student?.pass_code || null,
        });
        if (!error && data) {
          setHuntState(data);
          setActiveLevelNum((prev) => {
            if (keepLevelSelection && prev && data.levels?.some((l) => l.level_number === prev)) {
              return prev;
            }
            if (data.current_level) return data.current_level;
            return data.levels?.[data.levels.length - 1]?.level_number || 1;
          });
        } else {
          setHuntState(null);
        }
      } finally {
        setLoadingState(false);
      }
    },
    [student?.pass_code]
  );

  useEffect(() => {
    loadHunts();
  }, [loadHunts]);

  useEffect(() => {
    if (selectedHuntId) {
      setFeedback(null);
      setShowHint(false);
      setAnswer("");
      loadHuntState(selectedHuntId, false);
    }
  }, [selectedHuntId, loadHuntState]);

  const activeLevel =
    huntState?.levels?.find((l) => l.level_number === activeLevelNum) ||
    huntState?.levels?.[0] ||
    null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!student || !huntState || !activeLevel || !answer.trim()) return;

    setSubmitting(true);
    setFeedback(null);
    try {
      const { data, error } = await supabase.rpc("submit_treasure_hunt_answer", {
        p_hunt_id: huntState.id,
        p_level_number: activeLevel.level_number,
        p_pass_code: student.pass_code,
        p_answer: answer.trim(),
      });

      if (error) {
        setFeedback({ kind: "err", msg: error.message || "Could not check answer." });
        return;
      }

      if (!data?.ok) {
        setFeedback({ kind: "err", msg: data?.message || "Round unavailable right now." });
        await loadHuntState(huntState.id, true);
        return;
      }

      if (data.is_correct) {
        setAnswer("");
        setShowHint(false);
        setFeedback({
          kind: "ok",
          msg: data.message || "Correct answer!",
          xp: data.awarded_xp || 0,
          completed: Boolean(data.hunt_completed),
        });
        await Promise.all([
          refreshStudent(student.pass_code),
          loadHunts(),
          loadHuntState(huntState.id, true),
        ]);
      } else {
        setFeedback({
          kind: "wrong",
          msg: data.message || "Not quite right — try again!",
          attempts: data.attempts,
        });
        setHuntState((prev) =>
          prev
            ? {
                ...prev,
                levels: prev.levels.map((l) =>
                  l.level_number === activeLevel.level_number
                    ? { ...l, attempts: data.attempts }
                    : l
                ),
              }
            : prev
        );
      }
    } catch (err) {
      setFeedback({ kind: "err", msg: err.message || "Network error. Please retry." });
    } finally {
      setSubmitting(false);
    }
  };

  const goToNextLevel = () => {
    if (!huntState) return;
    setFeedback(null);
    setShowHint(false);
    setAnswer("");
    if (huntState.current_level) {
      setActiveLevelNum(huntState.current_level);
    }
  };

  const progressPct =
    huntState?.total_levels > 0
      ? Math.round((huntState.cleared_count / huntState.total_levels) * 100)
      : 0;

  return (
    <div className="min-h-screen bg-obsidian concrete-grain text-cream">
      {/* Top Bar */}
      <header className="sticky top-0 z-40 border-b border-cream/10 bg-obsidian/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <button
            type="button"
            onClick={() => onNavigate("/")}
            className="inline-flex items-center gap-1.5 rounded-full border border-cream/15 bg-concrete px-3.5 py-1.5 text-xs font-semibold text-cream/85 transition hover:border-amberGlow hover:text-amberGlow"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Home
          </button>

          <p className="hidden font-mono text-[11px] uppercase tracking-[0.22em] text-amberGlow sm:block">
            {config.shortTitle} · Treasure Hunt
          </p>

          {student ? (
            <button
              type="button"
              onClick={openHub}
              className="inline-flex items-center gap-1.5 rounded-full border border-amberGlow/40 bg-concrete px-3 py-1.5 font-mono text-xs font-bold text-amberGlow"
            >
              <Zap className="h-3.5 w-3.5 fill-current" />
              {student.xp} XP
            </button>
          ) : (
            <button
              type="button"
              onClick={() => openAuth("login")}
              className="inline-flex items-center gap-1.5 rounded-full bg-amberGlow px-3.5 py-1.5 text-xs font-bold text-obsidian"
            >
              <LogIn className="h-3.5 w-3.5" />
              Login
            </button>
          )}
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-10">
        {loadingList ? (
          <div className="py-16 text-center text-sm text-cream/60">
            <Loader2 className="mx-auto mb-3 h-6 w-6 animate-spin text-amberGlow" />
            Loading treasure hunts...
          </div>
        ) : hunts.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-cream/20 bg-concrete/70 p-10 text-center">
            <Compass className="mx-auto h-10 w-10 text-amberGlow/70" />
            <h1 className="mt-3 font-display text-2xl font-bold text-cream">
              No Active Hunt Right Now
            </h1>
            <p className="mt-2 text-sm text-cream/60">
              Stay tuned in the official WhatsApp group — the next treasure hunt drops soon!
            </p>
            <button
              type="button"
              onClick={() => onNavigate("/")}
              className="mt-6 rounded-full bg-amberGlow px-6 py-2.5 text-xs font-bold uppercase tracking-wider text-obsidian"
            >
              Back to Biennale
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Multi-hunt selector pills (shown if more than one hunt is enabled) */}
            {hunts.length > 1 && (
              <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
                {hunts.map((h) => (
                  <button
                    key={h.id}
                    type="button"
                    onClick={() => {
                      setSelectedHuntId(h.id);
                      window.history.replaceState({}, "", `/treasure-hunt?hunt=${h.id}`);
                    }}
                    className={`shrink-0 rounded-full border px-4 py-1.5 text-xs font-bold transition ${
                      selectedHuntId === h.id
                        ? "border-amberGlow bg-amberGlow text-obsidian"
                        : "border-cream/15 bg-concrete text-cream/75 hover:border-cream/30"
                    }`}
                  >
                    {h.title}
                  </button>
                ))}
              </div>
            )}

            {loadingState && !huntState ? (
              <div className="py-12 text-center text-sm text-cream/55">
                Loading clues...
              </div>
            ) : huntState ? (
              <>
                {/* Hunt Hero Banner */}
                <section className="relative overflow-hidden rounded-3xl border border-cream/15 bg-concrete/85 p-5 sm:p-7">
                  <span className="absolute inset-x-0 top-0 h-[3px] spectrum-bar" />
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-widest ${
                        huntState.status === "live"
                          ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-300"
                          : huntState.status === "upcoming"
                          ? "border-sky-500/40 bg-sky-500/15 text-sky-300"
                          : "border-crimson/40 bg-crimson/15 text-red-300"
                      }`}
                    >
                      {huntState.status === "live" && (
                        <span className="h-1.5 w-1.5 animate-ping rounded-full bg-emerald-400" />
                      )}
                      {huntState.status}
                    </span>

                    <span className="inline-flex items-center gap-1 rounded-full bg-amberGlow/15 px-3 py-1 font-mono text-xs font-bold text-amberGlow">
                      <Zap className="h-3.5 w-3.5 fill-current" />
                      Up to {huntState.total_xp} XP
                    </span>
                  </div>

                  <h1 className="mt-3 font-display text-2xl font-bold text-cream sm:text-4xl">
                    {huntState.title}
                  </h1>
                  {huntState.description && (
                    <p className="mt-2 max-w-2xl text-sm leading-relaxed text-cream/70">
                      {huntState.description}
                    </p>
                  )}

                  <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs text-cream/60">
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5 text-amberGlow" />
                      {formatISTShort(huntState.starts_at)} — {formatISTShort(huntState.ends_at)} IST
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Compass className="h-3.5 w-3.5 text-amberGlow" />
                      {huntState.total_levels} Levels · Unlimited Tries
                    </span>
                  </div>

                  {student && (
                    <div className="mt-5">
                      <div className="mb-1.5 flex justify-between text-xs">
                        <span className="text-cream/70">
                          Progress:{" "}
                          <strong className="font-mono text-cream">
                            {huntState.cleared_count} / {huntState.total_levels}
                          </strong>{" "}
                          cleared
                        </span>
                        <span className="font-mono font-bold text-amberGlow">
                          +{huntState.earned_xp} XP earned
                        </span>
                      </div>
                      <div className="h-2 overflow-hidden rounded-full bg-obsidian">
                        <div
                          className="h-full rounded-full spectrum-bar transition-all duration-500"
                          style={{ width: `${progressPct}%` }}
                        />
                      </div>
                    </div>
                  )}
                </section>

                {/* Not logged in gate */}
                {!student ? (
                  <div className="rounded-3xl border border-amberGlow/35 bg-gradient-to-br from-amberGlow/15 to-obsidian p-7 text-center">
                    <Lock className="mx-auto h-9 w-9 text-amberGlow" />
                    <h2 className="mt-3 font-display text-xl font-bold text-cream">
                      Sign In to Enter the Hunt
                    </h2>
                    <p className="mx-auto mt-1.5 max-w-md text-sm text-cream/65">
                      Log in with your registered mobile number (or register now for +
                      {config.xp.registrationBonus} starter XP) so every round you crack awards
                      XP directly to your account.
                    </p>
                    <div className="mt-5 flex flex-wrap justify-center gap-3">
                      <button
                        type="button"
                        onClick={() => openAuth("login")}
                        className="rounded-full border border-cream/25 bg-obsidian px-6 py-2.5 text-xs font-bold uppercase tracking-wider text-cream hover:border-amberGlow"
                      >
                        Student Login
                      </button>
                      <button
                        type="button"
                        onClick={() => openAuth("register")}
                        className="rounded-full bg-amberGlow px-6 py-2.5 text-xs font-bold uppercase tracking-wider text-obsidian shadow-amber"
                      >
                        Register & Play
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    {/* Level Rungs Switcher */}
                    <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
                      {huntState.levels.map((lvl) => {
                        const isSelected = activeLevel?.level_number === lvl.level_number;
                        return (
                          <button
                            key={lvl.level_number}
                            type="button"
                            disabled={!lvl.is_unlocked}
                            onClick={() => {
                              setActiveLevelNum(lvl.level_number);
                              setFeedback(null);
                              setShowHint(false);
                              setAnswer("");
                            }}
                            className={`flex shrink-0 items-center gap-2 rounded-2xl border px-4 py-2.5 text-xs font-bold transition ${
                              isSelected
                                ? "border-amberGlow bg-amberGlow/20 text-amberGlow"
                                : lvl.is_solved
                                ? "border-emerald-500/35 bg-emerald-500/10 text-emerald-300"
                                : lvl.is_unlocked
                                ? "border-cream/20 bg-concrete text-cream"
                                : "cursor-not-allowed border-cream/10 bg-obsidian/60 text-cream/35"
                            }`}
                          >
                            {lvl.is_solved ? (
                              <CheckCircle2 className="h-3.5 w-3.5" />
                            ) : lvl.is_unlocked ? (
                              <Zap className="h-3.5 w-3.5" />
                            ) : (
                              <Lock className="h-3.5 w-3.5" />
                            )}
                            <span>L{lvl.level_number}</span>
                            <span className="font-mono text-[10px] opacity-80">
                              +{lvl.points}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    {/* Hunt Completed Banner */}
                    {huntState.completed && (
                      <div className="rounded-3xl border border-emerald-500/40 bg-gradient-to-r from-emerald-500/15 via-obsidian to-amberGlow/15 p-6 text-center">
                        <Trophy className="mx-auto h-10 w-10 text-amberGlow" />
                        <h2 className="mt-2 font-display text-2xl font-bold text-cream">
                          All Levels Cleared!
                        </h2>
                        <p className="mt-1 text-sm text-cream/70">
                          You earned <strong className="text-amberGlow">+{huntState.earned_xp} XP</strong>{" "}
                          across {huntState.total_levels} rounds. You can revisit your solved clues
                          below anytime.
                        </p>
                      </div>
                    )}

                    {/* Upcoming / Ended Notices */}
                    {huntState.status === "upcoming" && (
                      <div className="rounded-2xl border border-sky-500/35 bg-sky-500/10 p-5 text-center text-sm text-sky-200">
                        This hunt unlocks on{" "}
                        <strong className="font-mono">
                          {formatISTShort(huntState.starts_at)} IST
                        </strong>
                        . Come back then for Round 1!
                      </div>
                    )}

                    {huntState.status === "ended" && !huntState.completed && (
                      <div className="rounded-2xl border border-crimson/35 bg-crimson/10 p-5 text-center text-sm text-red-200">
                        This hunt closed on{" "}
                        <strong className="font-mono">
                          {formatISTShort(huntState.ends_at)} IST
                        </strong>
                        . Your cleared XP ({huntState.earned_xp} XP) is safely saved!
                      </div>
                    )}

                    {/* Active Level Card */}
                    {activeLevel && activeLevel.is_unlocked && (
                      <motion.section
                        key={`${huntState.id}-${activeLevel.level_number}`}
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.25 }}
                        className="rounded-3xl border border-cream/15 bg-concrete/85 p-5 sm:p-7"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-cream/10 pb-4">
                          <div>
                            <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-amberGlow">
                              Level {activeLevel.level_number} of {huntState.total_levels}
                            </p>
                            <h2 className="mt-0.5 font-display text-xl font-bold text-cream">
                              {activeLevel.title}
                            </h2>
                          </div>
                          <span className="inline-flex items-center gap-1 rounded-full bg-amberGlow px-3 py-1 font-mono text-xs font-bold text-obsidian">
                            <Zap className="h-3.5 w-3.5 fill-current" />
                            {activeLevel.points} XP
                          </span>
                        </div>

                        {/* Clue Statement */}
                        {activeLevel.question_text && (
                          <p className="mt-5 whitespace-pre-wrap text-base leading-relaxed text-cream sm:text-lg">
                            {activeLevel.question_text}
                          </p>
                        )}

                        {/* Clue Image */}
                        {activeLevel.image_url && (
                          <div className="mt-5">
                            <button
                              type="button"
                              onClick={() => setLightboxUrl(activeLevel.image_url)}
                              className="group relative block w-full overflow-hidden rounded-2xl border border-cream/15 bg-obsidian"
                            >
                              <img
                                src={activeLevel.image_url}
                                alt={`Clue for Level ${activeLevel.level_number}`}
                                className="mx-auto max-h-[380px] w-full object-contain"
                              />
                              <span className="absolute bottom-3 right-3 inline-flex items-center gap-1 rounded-full bg-black/75 px-3 py-1 text-[11px] font-semibold text-cream/90 backdrop-blur">
                                <ZoomIn className="h-3.5 w-3.5" />
                                Tap to zoom
                              </span>
                            </button>
                          </div>
                        )}

                        {/* Optional Hint */}
                        {activeLevel.hint && (
                          <div className="mt-4">
                            <button
                              type="button"
                              onClick={() => setShowHint((v) => !v)}
                              className="inline-flex items-center gap-1.5 text-xs font-semibold text-amberGlow/90 hover:text-amberGlow"
                            >
                              <Lightbulb className="h-3.5 w-3.5" />
                              {showHint ? "Hide Hint" : "Need a Hint?"}
                            </button>
                            {showHint && (
                              <p className="mt-2 rounded-xl border border-amberGlow/30 bg-amberGlow/10 px-3.5 py-2.5 text-xs leading-relaxed text-amber-100">
                                {activeLevel.hint}
                              </p>
                            )}
                          </div>
                        )}

                        {/* Feedback Banner */}
                        <AnimatePresence>
                          {feedback && (
                            <motion.div
                              initial={{ opacity: 0, y: -6 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0 }}
                              className={`mt-5 rounded-2xl border p-4 text-sm ${
                                feedback.kind === "ok"
                                  ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-100"
                                  : feedback.kind === "wrong"
                                  ? "border-amberGlow/40 bg-amberGlow/10 text-amber-100"
                                  : "border-crimson/40 bg-crimson/15 text-red-200"
                              }`}
                            >
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <span className="inline-flex items-center gap-2 font-semibold">
                                  {feedback.kind === "ok" ? (
                                    <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                                  ) : (
                                    <AlertCircle className="h-4 w-4 text-amberGlow" />
                                  )}
                                  {feedback.msg}
                                </span>
                                {feedback.kind === "ok" && feedback.xp > 0 && (
                                  <span className="rounded-full bg-amberGlow px-2.5 py-0.5 font-mono text-xs font-bold text-obsidian">
                                    +{feedback.xp} XP
                                  </span>
                                )}
                              </div>
                              {feedback.kind === "ok" && !feedback.completed && huntState.current_level && (
                                <button
                                  type="button"
                                  onClick={goToNextLevel}
                                  className="mt-3 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold uppercase tracking-wider text-white hover:bg-emerald-500"
                                >
                                  Go to Level {huntState.current_level} →
                                </button>
                              )}
                            </motion.div>
                          )}
                        </AnimatePresence>

                        {/* Answer Form or Solved Badge */}
                        {activeLevel.is_solved ? (
                          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-500/35 bg-emerald-500/10 p-4">
                            <div>
                              <p className="inline-flex items-center gap-1.5 text-sm font-bold text-emerald-300">
                                <CheckCircle2 className="h-4 w-4" />
                                Round Cleared!
                              </p>
                              <p className="mt-0.5 text-xs text-cream/65">
                                Solved in {activeLevel.attempts}{" "}
                                {activeLevel.attempts === 1 ? "attempt" : "attempts"} · Earned +
                                {activeLevel.xp_awarded} XP
                              </p>
                            </div>
                            {huntState.current_level && (
                              <button
                                type="button"
                                onClick={goToNextLevel}
                                className="rounded-xl bg-amberGlow px-4 py-2 text-xs font-bold uppercase tracking-wider text-obsidian"
                              >
                                Next Level →
                              </button>
                            )}
                          </div>
                        ) : (
                          <form onSubmit={handleSubmit} className="mt-5 space-y-3">
                            <label className="block text-xs font-semibold uppercase tracking-wider text-cream/65">
                              Your Answer
                            </label>
                            <div className="flex flex-col gap-2.5 sm:flex-row">
                              <input
                                type="text"
                                required
                                autoComplete="off"
                                placeholder="Type your answer and submit..."
                                value={answer}
                                onChange={(e) => setAnswer(e.target.value)}
                                className="flex-1 rounded-xl border border-cream/20 bg-obsidian px-4 py-3 text-sm text-cream placeholder:text-cream/35 focus:border-amberGlow focus:outline-none"
                              />
                              <button
                                type="submit"
                                disabled={submitting}
                                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-amberGlow px-6 py-3 text-xs font-bold uppercase tracking-wider text-obsidian shadow-amber transition hover:brightness-110 disabled:opacity-60"
                              >
                                {submitting ? (
                                  <Loader2 className="h-4 w-4 animate-spin" />
                                ) : (
                                  <Send className="h-4 w-4" />
                                )}
                                {submitting ? "Checking..." : "Submit"}
                              </button>
                            </div>
                            <p className="text-[11px] text-cream/45">
                              Unlimited tries until you get it right. Case & extra spaces don’t
                              matter.
                              {activeLevel.attempts > 0 && (
                                <span className="ml-2 font-mono text-amberGlow/85">
                                  Attempts: {activeLevel.attempts}
                                </span>
                              )}
                            </p>
                          </form>
                        )}
                      </motion.section>
                    )}
                  </>
                )}
              </>
            ) : null}
          </div>
        )}
      </main>

      {/* Lightbox Zoom */}
      {lightboxUrl && (
        <div
          className="fixed inset-0 z-[95] flex items-center justify-center bg-black/90 p-4"
          onClick={() => setLightboxUrl(null)}
        >
          <button
            type="button"
            onClick={() => setLightboxUrl(null)}
            className="absolute right-4 top-4 rounded-full bg-concrete p-2.5 text-cream"
            aria-label="Close image"
          >
            <X className="h-5 w-5" />
          </button>
          <img
            src={lightboxUrl}
            alt="Zoomed clue"
            className="max-h-[90vh] max-w-full rounded-xl object-contain"
          />
        </div>
      )}
    </div>
  );
}