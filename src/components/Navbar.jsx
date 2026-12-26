import React, { useEffect, useState } from "react";
import { Menu, X, Zap, User, LogIn } from "lucide-react";
import { EVENT_CONFIG } from "../config/eventConfig";
import { useAuth } from "../context/AuthContext";

const NAV_LINKS = [
  { href: "#manifesto", label: "Manifesto" },
  { href: "#program", label: "Program" },
  { href: "#arena", label: "Aura Arena" },
  { href: "#venue", label: "Venue" },
];

export default function Navbar() {
  const { student, openAuth, openHub } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const firstName = student?.full_name?.split(" ")[0] || "Student";

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        scrolled
          ? "border-b border-cream/10 bg-obsidian/85 py-2.5 backdrop-blur-xl"
          : "bg-gradient-to-b from-obsidian/90 to-transparent py-4"
      }`}
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 sm:px-6">
        {/* Brand Logo */}
        <a href="#top" className="flex items-center gap-2.5">
          {!imgError ? (
            <img
              src={EVENT_CONFIG.assets.logoWhite}
              alt={EVENT_CONFIG.title}
              onError={() => setImgError(true)}
              className="h-9 w-auto object-contain mix-blend-screen sm:h-10"
            />
          ) : (
            <div className="flex items-center gap-2">
              <span className="h-3 w-3 rounded-full spectrum-bar" />
              <span className="font-display text-sm font-bold tracking-tight text-cream sm:text-base">
                {EVENT_CONFIG.shortTitle}
              </span>
            </div>
          )}
        </a>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-7 md:flex">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-xs font-semibold uppercase tracking-[0.16em] text-cream/70 transition hover:text-amberGlow"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Actions */}
        <div className="hidden items-center gap-2.5 md:flex">
          {student ? (
            <button
              type="button"
              onClick={openHub}
              className="flex items-center gap-2.5 rounded-full border border-amberGlow/40 bg-concrete/90 px-3.5 py-1.5 text-sm font-semibold text-cream transition hover:border-amberGlow"
            >
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-amberGlow/20 text-amberGlow">
                <User className="h-3.5 w-3.5" />
              </span>
              <span>{firstName}</span>
              <span className="inline-flex items-center gap-1 rounded-full bg-amberGlow px-2 py-0.5 font-mono text-[11px] font-bold text-obsidian">
                <Zap className="h-3 w-3 fill-current" />
                {student.xp} XP
              </span>
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={() => openAuth("login")}
                className="flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold uppercase tracking-wider text-cream/80 transition hover:text-cream"
              >
                <LogIn className="h-3.5 w-3.5" />
                Login
              </button>
              <button
                type="button"
                onClick={() => openAuth("register")}
                className="rounded-full bg-amberGlow px-4 py-2 text-xs font-bold uppercase tracking-wider text-obsidian shadow-amber transition hover:brightness-110"
              >
                Register +{EVENT_CONFIG.xp.registrationBonus} XP
              </button>
            </>
          )}
        </div>

        {/* Mobile Controls */}
        <div className="flex items-center gap-2 md:hidden">
          {student && (
            <button
              type="button"
              onClick={openHub}
              className="inline-flex items-center gap-1 rounded-full border border-amberGlow/40 bg-concrete px-2.5 py-1 font-mono text-[11px] font-bold text-amberGlow"
            >
              <Zap className="h-3 w-3 fill-current" />
              {student.xp}
            </button>
          )}
          <button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            aria-label="Toggle menu"
            className="rounded-xl border border-cream/15 bg-concrete/80 p-2 text-cream"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown */}
      {menuOpen && (
        <div className="border-b border-cream/10 bg-obsidian/98 px-4 pb-5 pt-3 backdrop-blur-xl md:hidden">
          <div className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className="rounded-xl px-3 py-2.5 text-sm font-semibold text-cream/85 transition hover:bg-concrete"
              >
                {link.label}
              </a>
            ))}
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2.5 border-t border-cream/10 pt-3">
            {student ? (
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  openHub();
                }}
                className="col-span-2 flex items-center justify-center gap-2 rounded-xl bg-amberGlow py-2.5 text-sm font-bold text-obsidian"
              >
                <User className="h-4 w-4" />
                Open My Hub ({student.xp} XP)
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    openAuth("login");
                  }}
                  className="rounded-xl border border-cream/20 py-2.5 text-sm font-semibold text-cream"
                >
                  Login
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    openAuth("register");
                  }}
                  className="rounded-xl bg-amberGlow py-2.5 text-sm font-bold text-obsidian"
                >
                  Register
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}