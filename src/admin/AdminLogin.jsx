import React, { useState } from "react";
import { Lock, AlertCircle, ArrowLeft, ShieldCheck } from "lucide-react";
import { supabaseAdmin, isSupabaseConfigured } from "../lib/supabase";
import { useEventConfig } from "../context/ConfigContext";

export default function AdminLogin({ externalError, onLoggedIn }) {
  const { config } = useEventConfig();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!isSupabaseConfigured || !supabaseAdmin) {
      setError("Supabase keys are missing in .env.local.");
      return;
    }

    setLoading(true);
    try {
      const { data, error: authErr } = await supabaseAdmin.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (authErr) {
        setError(authErr.message || "Invalid email or password.");
        return;
      }
      if (data?.session) {
        onLoggedIn(data.session);
      }
    } catch (err) {
      setError(err.message || "Login failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const displayError = error || externalError;

  return (
    <div className="flex min-h-screen items-center justify-center bg-obsidian concrete-grain px-4 py-10 text-cream">
      <div className="relative w-full max-w-md overflow-hidden rounded-3xl border border-cream/15 bg-concrete/90 p-6 shadow-2xl backdrop-blur sm:p-8">
        <span className="absolute inset-x-0 top-0 h-[3px] spectrum-bar" />

        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-amberGlow/30 bg-amberGlow/15 text-amberGlow">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-amberGlow">
              Organizer Console
            </p>
            <h1 className="font-display text-xl font-bold text-cream">
              {config.shortTitle} Admin
            </h1>
          </div>
        </div>

        <p className="mt-4 text-sm text-cream/65">
          Sign in with your authorized Supabase Admin account to manage delegates, analytics, and
          public page settings.
        </p>

        {displayError && (
          <div className="mt-4 flex items-start gap-2 rounded-xl border border-crimson/40 bg-crimson/15 p-3 text-xs text-red-200">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-crimson" />
            <span>{displayError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-cream/70">
              Admin Email
            </label>
            <input
              type="email"
              required
              autoComplete="email"
              placeholder="organizer@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl border border-cream/15 bg-obsidian px-3.5 py-2.5 text-sm text-cream placeholder:text-cream/30 focus:border-amberGlow focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-cream/70">
              Password
            </label>
            <input
              type="password"
              required
              autoComplete="current-password"
              placeholder="Enter password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-xl border border-cream/15 bg-obsidian px-3.5 py-2.5 text-sm text-cream placeholder:text-cream/30 focus:border-amberGlow focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-amberGlow py-3 text-sm font-bold uppercase tracking-wider text-obsidian shadow-amber transition hover:brightness-110 disabled:opacity-60"
          >
            <Lock className="h-4 w-4" />
            {loading ? "Signing In..." : "Sign In to Dashboard"}
          </button>
        </form>

        <a
          href="/"
          className="mt-6 inline-flex items-center gap-1.5 text-xs font-semibold text-cream/55 transition hover:text-amberGlow"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Public Website
        </a>
      </div>
    </div>
  );
}