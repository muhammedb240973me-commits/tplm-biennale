import React, { useEffect, useState, useCallback } from "react";
import { motion } from "framer-motion";
import {
  Calendar,
  Clock,
  MapPin,
  ArrowRight,
  Zap,
  Users,
  School,
  Layers,
  ExternalLink,
  Rocket,
} from "lucide-react";
import { EVENT_CONFIG } from "./config/eventConfig";
import { AuthProvider, useAuth } from "./context/AuthContext";
import RocketIntro from "./components/RocketIntro";
import ScrollProgressLadder from "./components/ScrollProgressLadder";
import Navbar from "./components/Navbar";
import CountdownTimer from "./components/CountdownTimer";
import ArenaPreview from "./components/ArenaPreview";
import AuthModal from "./components/AuthModal";
import StudentHubDrawer from "./components/StudentHubDrawer";
import Footer from "./components/Footer";
import { ConfigProvider, useEventConfig } from "./context/ConfigContext";
import AdminApp from "./admin/AdminApp";
import TreasureHuntPage from "./pages/TreasureHuntPage";

const INTRO_SESSION_KEY = "hsb_rocket_seen_v1";

function BiennaleSite({ onNavigate }) {
  const { student, stats, openAuth, openHub } = useAuth();
  const [heroLogoError, setHeroLogoError] = useState(false);

  const { config } = useEventConfig();

  const [showIntro, setShowIntro] = useState(() => {
    if (!EVENT_CONFIG.rocketIntro.enabled) return false;
    if (!EVENT_CONFIG.rocketIntro.showOncePerSession) return true;
    try {
      return sessionStorage.getItem(INTRO_SESSION_KEY) !== "1";
    } catch {
      return true;
    }
  });

  const handleIntroComplete = useCallback(() => {
    setShowIntro(false);
    try {
      sessionStorage.setItem(INTRO_SESSION_KEY, "1");
    } catch {
      // ignore
    }
  }, []);

  const handleReplayIntro = useCallback(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
    setShowIntro(true);
  }, []);

  useEffect(() => {
    document.body.style.overflow = showIntro ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [showIntro]);

  return (
    <div id="top" className="relative min-h-screen bg-obsidian concrete-grain text-cream">
      <RocketIntro visible={showIntro} onComplete={handleIntroComplete} />
      <ScrollProgressLadder />
      <Navbar />

      <main>
        {/* ───────── HERO ───────── */}
        <section className="relative flex min-h-screen items-center overflow-hidden pt-24 pb-16 sm:pt-28">
          <div className="pointer-events-none absolute inset-0 golden-horizon" />
          {/* Subtle architectural diagonal lines */}
          <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(244,242,236,0.03)_1px,transparent_1px),linear-gradient(to_bottom,rgba(244,242,236,0.03)_1px,transparent_1px)] bg-[size:56px_56px]" />

          <div className="relative mx-auto w-full max-w-6xl px-4 sm:px-6">
            <div className="grid items-center gap-10 lg:grid-cols-12">
              <div className="lg:col-span-7">
                {/* Organizer + Theme Pill */}
                <motion.div
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5 }}
                  className="inline-flex flex-wrap items-center gap-2 rounded-full border border-cream/15 bg-concrete/80 px-3.5 py-1.5 backdrop-blur"
                >
                  <span className="rounded-full bg-crimson px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-white">
                    {EVENT_CONFIG.theme}
                  </span>
                  <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-cream/75">
                    {EVENT_CONFIG.organizerShort}
                  </span>
                </motion.div>

                {/* Hero Display Logo / Title */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.08 }}
                  className="mt-6"
                >
                  {!heroLogoError ? (
                    <img
                      src={EVENT_CONFIG.assets.logoWhite}
                      alt={`${EVENT_CONFIG.kicker} ${EVENT_CONFIG.title}`}
                      onError={() => setHeroLogoError(true)}
                      className="w-full max-w-md object-contain mix-blend-screen sm:max-w-lg"
                    />
                  ) : (
                    <div>
                      <p className="font-mono text-sm uppercase tracking-[0.34em] text-cream/65">
                        {EVENT_CONFIG.kicker}
                      </p>
                      <h1 className="mt-1 font-display text-5xl font-bold leading-[0.98] tracking-tight text-cream sm:text-7xl">
                        {EVENT_CONFIG.title}
                      </h1>
                    </div>
                  )}
                  <h1 className="sr-only">
                    {EVENT_CONFIG.kicker} {EVENT_CONFIG.title} — {EVENT_CONFIG.theme}
                  </h1>
                </motion.div>

                <motion.p
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.55, delay: 0.16 }}
                  className="mt-5 max-w-xl text-base leading-relaxed text-cream/75 sm:text-lg"
                >
                  {EVENT_CONFIG.tagline}
                </motion.p>

                {/* Key Event Meta */}
                <motion.div
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.55, delay: 0.22 }}
                  className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm font-medium text-cream/85"
                >
                  <span className="inline-flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-amberGlow" />
                    {EVENT_CONFIG.dateDisplay} ({EVENT_CONFIG.dayDisplay})
                  </span>
                  <span className="inline-flex items-center gap-2">
                    <Clock className="h-4 w-4 text-amberGlow" />
                    {EVENT_CONFIG.timeDisplay}
                  </span>
                  <span className="inline-flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-amberGlow" />
                    {EVENT_CONFIG.venue}
                  </span>
                </motion.div>

                {/* CTAs */}
                <motion.div
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.55, delay: 0.3 }}
                  className="mt-8 flex flex-wrap items-center gap-3"
                >
                  {student ? (
                    <button
                      type="button"
                      onClick={openHub}
                      className="inline-flex items-center gap-2 rounded-full bg-amberGlow px-6 py-3.5 text-sm font-bold uppercase tracking-wider text-obsidian shadow-amber transition hover:brightness-110"
                    >
                      <Zap className="h-4 w-4 fill-current" />
                      My Hub · {student.xp} XP
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => openAuth("register")}
                      className="inline-flex items-center gap-2 rounded-full bg-amberGlow px-6 py-3.5 text-sm font-bold uppercase tracking-wider text-obsidian shadow-amber transition hover:brightness-110"
                    >
                      Register & Earn +{EVENT_CONFIG.xp.registrationBonus} XP
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  )}

                  <a
                    href="#arena"
                    className="inline-flex items-center gap-2 rounded-full border border-cream/20 bg-concrete/60 px-6 py-3.5 text-sm font-semibold text-cream backdrop-blur transition hover:border-amberGlow hover:text-amberGlow"
                  >
                    Explore Aura Arena
                  </a>
                </motion.div>
              </div>

              {/* Right Column: Countdown + Live Snapshot */}
              <motion.div
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.65, delay: 0.25 }}
                className="lg:col-span-5"
              >
                <div className="relative overflow-hidden rounded-3xl border border-cream/15 bg-concrete/70 p-6 backdrop-blur-xl sm:p-7">
                  <span className="absolute inset-x-0 top-0 h-[3px] spectrum-bar" />
                  <p className="font-mono text-[11px] uppercase tracking-[0.26em] text-amberGlow">
                    Countdown to Ignition
                  </p>
                  <p className="mt-1 text-xs text-cream/55">
                    Doors open {EVENT_CONFIG.dateDisplay}, {EVENT_CONFIG.timeDisplay}
                  </p>

                  <div className="mt-5 flex justify-center sm:justify-start">
                    <CountdownTimer />
                  </div>

                  {/* Mini Hero Highlights */}
                  <div className="mt-6 grid grid-cols-3 gap-2 border-t border-cream/10 pt-5">
                    {EVENT_CONFIG.heroPills.map((item) => (
                      <div key={item.label}>
                        <p className="text-[10px] uppercase tracking-wider text-cream/45">
                          {item.label}
                        </p>
                        <p className="mt-0.5 font-display text-xs font-bold text-cream sm:text-sm">
                          {item.value}
                        </p>
                      </div>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={handleReplayIntro}
                    className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl border border-cream/10 bg-obsidian/60 py-2 text-[11px] font-mono uppercase tracking-widest text-cream/55 transition hover:border-amberGlow/40 hover:text-amberGlow"
                  >
                    <Rocket className="h-3.5 w-3.5" />
                    Replay Launch Animation
                  </button>
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* ───────── MARQUEE TICKER ───────── */}
        <div className="overflow-hidden border-y border-cream/10 bg-concrete/90 py-3">
          <div className="animate-marquee gap-10 whitespace-nowrap font-mono text-xs font-bold uppercase tracking-[0.26em] text-cream/70">
            {[...EVENT_CONFIG.tickerItems, ...EVENT_CONFIG.tickerItems].map((item, i) => (
              <span key={i} className="inline-flex items-center gap-10">
                <span>{item}</span>
                <span className="h-1.5 w-1.5 rounded-full bg-amberGlow" />
              </span>
            ))}
          </div>
        </div>

        {/* ───────── LIVE STATS RIBBON ───────── */}
        <section className="py-10 sm:py-12">
          <div className="mx-auto grid max-w-6xl grid-cols-2 gap-3 px-4 sm:grid-cols-4 sm:gap-4 sm:px-6">
            {[
              {
                label: "Students Registered",
                value: stats.total_registered || "—",
                icon: Users,
              },
              {
                label: "Aura XP Awarded",
                value: stats.total_xp_awarded ? `${stats.total_xp_awarded}+` : "—",
                icon: Zap,
              },
              {
                label: "Schools Joining",
                value: stats.schools_represented || "—",
                icon: School,
              },
              {
                label: "Active Sectors",
                value: stats.active_sectors || "—",
                icon: Layers,
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.label}
                  className="rounded-2xl border border-cream/10 bg-slateCard/60 p-4 backdrop-blur sm:p-5"
                >
                  <Icon className="h-4 w-4 text-amberGlow" />
                  <p className="mt-2 font-mono text-2xl font-bold text-cream sm:text-3xl">
                    {item.value}
                  </p>
                  <p className="mt-0.5 text-[11px] uppercase tracking-wider text-cream/50">
                    {item.label}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* ───────── MANIFESTO (ETCHED CONCRETE WALL) ───────── */}
        <section
          id="manifesto"
          className="relative overflow-hidden border-t border-cream/10 py-24 sm:py-32"
        >
          {/* Poster-inspired carved wall text behind */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 flex flex-col justify-center gap-4 overflow-hidden px-4 font-display text-4xl font-bold leading-none tracking-tight sm:text-6xl"
          >
            {EVENT_CONFIG.manifesto.etchedBackgroundLines.map((line, i) => (
              <p
                key={i}
                className="etched-text whitespace-nowrap select-none"
                style={{ transform: `translateX(${i % 2 === 0 ? "-3%" : "2%"})` }}
              >
                {line}
              </p>
            ))}
          </div>

          <div className="relative mx-auto max-w-4xl px-4 sm:px-6">
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.6 }}
              className="rounded-3xl border border-cream/15 bg-obsidian/85 p-7 backdrop-blur-md sm:p-12"
            >
              <p className="font-mono text-xs uppercase tracking-[0.26em] text-amberGlow">
                {EVENT_CONFIG.manifesto.label}
              </p>
              <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-cream sm:text-5xl">
                {EVENT_CONFIG.manifesto.heading}
              </h2>
              <div className="mt-6 space-y-4 text-base leading-relaxed text-cream/75 sm:text-lg">
                {EVENT_CONFIG.manifesto.paragraphs.map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </div>
              <div className="mt-8 inline-flex items-center gap-3">
                <span className="h-[2px] w-10 bg-amberGlow" />
                <span className="font-display text-lg font-bold spectrum-text">
                  {EVENT_CONFIG.theme}
                </span>
              </div>
            </motion.div>
          </div>
        </section>

        {/* ───────── PROGRAM EXPERIENCE TIMELINE ───────── */}
        <section id="program" className="border-t border-cream/10 py-20 sm:py-28">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <p className="font-mono text-xs uppercase tracking-[0.26em] text-amberGlow">
              Inside The Evening
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-cream sm:text-5xl">
              Program Journey
            </h2>

            <div className="mt-10 grid gap-4 md:grid-cols-2">
              {EVENT_CONFIG.programHighlights.map((slot, idx) => (
                <motion.div
                  key={slot.index}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ duration: 0.45, delay: idx * 0.06 }}
                  className="relative overflow-hidden rounded-2xl border border-cream/10 bg-concrete/80 p-6 transition hover:border-amberGlow/40"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold text-amberGlow">
                      {slot.index} / {slot.time}
                    </span>
                    <span className="rounded-full border border-cream/15 bg-obsidian px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-widest text-cream/65">
                      {slot.tag}
                    </span>
                  </div>
                  <h3 className="mt-3 font-display text-xl font-bold text-cream">
                    {slot.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-cream/65">
                    {slot.description}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* ───────── AURA ARENA (GAMES / QUIZZES / HUNT) ───────── */}
        <ArenaPreview />

        {/* ───────── VENUE & FINAL CALL TO ACTION ───────── */}
        <section id="venue" className="border-t border-cream/10 py-20 sm:py-28">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="relative overflow-hidden rounded-3xl border border-amberGlow/30 bg-gradient-to-br from-concrete via-obsidian to-obsidian p-7 sm:p-12">
              <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-amberGlow/15 blur-3xl" />

              <div className="relative grid items-center gap-8 md:grid-cols-12">
                <div className="md:col-span-7">
                  <p className="font-mono text-xs uppercase tracking-[0.26em] text-amberGlow">
                    Save The Date & Venue
                  </p>
                  <h2 className="mt-2 font-display text-3xl font-bold text-cream sm:text-5xl">
                    {EVENT_CONFIG.venue}
                  </h2>
                  <p className="mt-2 text-sm text-cream/65 sm:text-base">
                    {EVENT_CONFIG.venueSubtext}
                  </p>
                  <p className="mt-4 font-mono text-sm font-bold text-cream">
                    {EVENT_CONFIG.dayDisplay}, {EVENT_CONFIG.dateDisplay} ·{" "}
                    {EVENT_CONFIG.timeDisplay}
                  </p>

                  <div className="mt-6 flex flex-wrap gap-3">
                    <a
                      href={EVENT_CONFIG.mapsUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 rounded-full border border-cream/20 bg-obsidian/80 px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-cream transition hover:border-amberGlow hover:text-amberGlow"
                    >
                      <MapPin className="h-3.5 w-3.5 text-amberGlow" />
                      Open in Maps
                      <ExternalLink className="h-3 w-3" />
                    </a>

                    {!student && (
                      <button
                        type="button"
                        onClick={() => openAuth("register")}
                        className="inline-flex items-center gap-2 rounded-full bg-amberGlow px-6 py-2.5 text-xs font-bold uppercase tracking-wider text-obsidian shadow-amber transition hover:brightness-110"
                      >
                        Register Now (+{EVENT_CONFIG.xp.registrationBonus} XP)
                      </button>
                    )}
                  </div>
                </div>

                <div className="md:col-span-5">
                  <div className="rounded-2xl border border-cream/10 bg-obsidian/70 p-5">
                    <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-cream/50">
                      Organized By
                    </p>
                    <p className="mt-1 font-display text-lg font-bold text-cream">
                      {EVENT_CONFIG.organizer}
                    </p>
                    <p className="mt-4 font-mono text-[10px] uppercase tracking-[0.24em] text-cream/50">
                      {EVENT_CONFIG.helplineLabel}
                    </p>
                    <p className="mt-1 font-mono text-sm font-bold text-amberGlow">
                      {EVENT_CONFIG.helplinePhone}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer onReplayIntro={handleReplayIntro} />
      <AuthModal />
      <StudentHubDrawer
        onOpenHunt={(huntId) =>
          onNavigate(huntId ? `/treasure-hunt?hunt=${huntId}` : "/treasure-hunt")
        }
      />
    </div>
  );
}

function AppRouter() {
  const [loc, setLoc] = useState(() => ({
    pathname: window.location.pathname,
    search: window.location.search,
  }));

  useEffect(() => {
    const onPop = () =>
      setLoc({
        pathname: window.location.pathname,
        search: window.location.search,
      });
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  const navigate = useCallback((to) => {
    window.history.pushState({}, "", to);
    const url = new URL(to, window.location.origin);
    setLoc({ pathname: url.pathname, search: url.search });
    window.scrollTo({ top: 0, behavior: "instant" });
  }, []);

  const isAdminRoute =
    loc.pathname === "/admin" || loc.pathname.startsWith("/admin/");

  if (isAdminRoute) {
    return <AdminApp pathname={loc.pathname} />;
  }

  const isTreasureHuntRoute =
    loc.pathname === "/treasure-hunt" ||
    loc.pathname.startsWith("/treasure-hunt/");

  return (
    <AuthProvider>
      {isTreasureHuntRoute ? (
        <>
          <TreasureHuntPage search={loc.search} onNavigate={navigate} />
          <AuthModal />
          <StudentHubDrawer
            onOpenHunt={(huntId) =>
              navigate(huntId ? `/treasure-hunt?hunt=${huntId}` : "/treasure-hunt")
            }
          />
        </>
      ) : (
        <BiennaleSite onNavigate={navigate} />
      )}
    </AuthProvider>
  );
}

export default function App() {
  return (
    <ConfigProvider>
      <AppRouter />
    </ConfigProvider>
  );
}