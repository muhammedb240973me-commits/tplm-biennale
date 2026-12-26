import React, { useEffect, useState } from "react";
import { Save, RotateCcw, Plus, Trash2, AlertCircle, CheckCircle2 } from "lucide-react";
import { supabaseAdmin } from "../../lib/supabase";
import { EVENT_CONFIG } from "../../config/eventConfig";
import { useEventConfig } from "../../context/ConfigContext";

function toLocalDatetimeInput(iso) {
  if (!iso) return "";
  try {
    const d = new Date(iso);
    const pad = (n) => String(n).padStart(2, "0");
    // Convert to IST (+05:30) for editing
    const ist = new Date(d.getTime() + 5.5 * 60 * 60 * 1000);
    return `${ist.getUTCFullYear()}-${pad(ist.getUTCMonth() + 1)}-${pad(
      ist.getUTCDate()
    )}T${pad(ist.getUTCHours())}:${pad(ist.getUTCMinutes())}`;
  } catch {
    return "";
  }
}

export default function SettingsPage({ adminUserId }) {
  const { config, applyLocalOverride } = useEventConfig();

  const [draft, setDraft] = useState(null);
  const [sectorsList, setSectorsList] = useState([]);
  const [newSectorName, setNewSectorName] = useState("");
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState({ type: "", msg: "" });

  const hydrateFromConfig = (cfg) => {
    setDraft({
      kicker: cfg.kicker || "",
      title: cfg.title || "",
      shortTitle: cfg.shortTitle || "",
      theme: cfg.theme || "",
      organizer: cfg.organizer || "",
      organizerShort: cfg.organizerShort || "",
      tagline: cfg.tagline || "",
      dateLocalIST: toLocalDatetimeInput(cfg.dateISO),
      dateDisplay: cfg.dateDisplay || "",
      dayDisplay: cfg.dayDisplay || "",
      timeDisplay: cfg.timeDisplay || "",
      venue: cfg.venue || "",
      venueSubtext: cfg.venueSubtext || "",
      mapsUrl: cfg.mapsUrl || "",
      instagramHandle: cfg.instagramHandle || "",
      instagramUrl: cfg.instagramUrl || "",
      helplineLabel: cfg.helplineLabel || "",
      helplinePhone: cfg.helplinePhone || "",
      whatsappGroupUrl: cfg.whatsappGroupUrl || "",
      rocketEnabled: Boolean(cfg.rocketIntro?.enabled),
      rocketOncePerSession: Boolean(cfg.rocketIntro?.showOncePerSession),
      rocketCountdownText: cfg.rocketIntro?.countdownText || "",
      registrationBonus: Number(cfg.xp?.registrationBonus ?? 25),
      referralBonus: Number(cfg.xp?.referralBonus ?? 15),
      registrationOpen: cfg.features?.registrationOpen !== false,
      ticketGeneration: Boolean(cfg.features?.ticketGeneration),
      leaderboard: Boolean(cfg.features?.leaderboard),
      liveArenaGames: Boolean(cfg.features?.liveArenaGames),
      classesText: (cfg.registration?.classes || []).join(", "),
      streamsText: (cfg.registration?.streams || []).join("\n"),
      tickerText: (cfg.tickerItems || []).join("\n"),
      manifestoHeading: cfg.manifesto?.heading || "",
      manifestoParagraphsText: (cfg.manifesto?.paragraphs || []).join("\n\n"),
      arenaModules: (cfg.arenaModules || []).map((m) => ({ ...m })),
    });

    const secObj = cfg.registration?.sectors || {};
    const tgtObj = cfg.sectorTargets || {};
    setSectorsList(
      Object.entries(secObj).map(([name, units]) => ({
        name,
        unitsText: Array.isArray(units) ? units.join(", ") : "",
        target: tgtObj[name] ? String(tgtObj[name]) : "",
      }))
    );
  };

  useEffect(() => {
    hydrateFromConfig(config);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!draft) return null;

  const handleAddSector = () => {
    const trimmed = newSectorName.trim();
    if (!trimmed) return;
    if (sectorsList.some((s) => s.name.toLowerCase() === trimmed.toLowerCase())) {
      setStatus({ type: "err", msg: `Sector "${trimmed}" already exists.` });
      return;
    }
    setSectorsList((prev) => [
      ...prev,
      { name: trimmed, unitsText: "Other", target: "" },
    ]);
    setNewSectorName("");
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setStatus({ type: "", msg: "" });

    try {
      const sectorsObj = {};
      const sectorTargets = {};
      for (const s of sectorsList) {
        const cleanName = s.name.trim();
        if (!cleanName) continue;
        const units = s.unitsText
          .split(",")
          .map((u) => u.trim())
          .filter(Boolean);
        sectorsObj[cleanName] = units.length > 0 ? units : ["Other"];
        const numTarget = parseInt(s.target, 10);
        if (!Number.isNaN(numTarget) && numTarget > 0) {
          sectorTargets[cleanName] = numTarget;
        }
      }

      const dateISO = draft.dateLocalIST
        ? `${draft.dateLocalIST}:00+05:30`
        : config.dateISO;

      const overridePayload = {
        kicker: draft.kicker.trim(),
        title: draft.title.trim(),
        shortTitle: draft.shortTitle.trim(),
        theme: draft.theme.trim(),
        organizer: draft.organizer.trim(),
        organizerShort: draft.organizerShort.trim(),
        tagline: draft.tagline.trim(),
        dateISO,
        dateDisplay: draft.dateDisplay.trim(),
        dayDisplay: draft.dayDisplay.trim(),
        timeDisplay: draft.timeDisplay.trim(),
        venue: draft.venue.trim(),
        venueSubtext: draft.venueSubtext.trim(),
        mapsUrl: draft.mapsUrl.trim(),
        instagramHandle: draft.instagramHandle.trim().replace(/^@/, ""),
        instagramUrl: draft.instagramUrl.trim(),
        helplineLabel: draft.helplineLabel.trim(),
        helplinePhone: draft.helplinePhone.trim(),
        whatsappGroupUrl: draft.whatsappGroupUrl.trim(),
        rocketIntro: {
          enabled: draft.rocketEnabled,
          showOncePerSession: draft.rocketOncePerSession,
          countdownText: draft.rocketCountdownText.trim(),
        },
        xp: {
          ...config.xp,
          registrationBonus: Math.max(0, Number(draft.registrationBonus) || 0),
          referralBonus: Math.max(0, Number(draft.referralBonus) || 0),
        },
        features: {
          registrationOpen: draft.registrationOpen,
          ticketGeneration: draft.ticketGeneration,
          leaderboard: draft.leaderboard,
          liveArenaGames: draft.liveArenaGames,
        },
        tickerItems: draft.tickerText
          .split("\n")
          .map((l) => l.trim())
          .filter(Boolean),
        manifesto: {
          ...config.manifesto,
          heading: draft.manifestoHeading.trim(),
          paragraphs: draft.manifestoParagraphsText
            .split(/\n\s*\n/)
            .map((p) => p.trim())
            .filter(Boolean),
        },
        arenaModules: draft.arenaModules,
        registration: {
          classes: draft.classesText
            .split(",")
            .map((c) => c.trim())
            .filter(Boolean),
          streams: draft.streamsText
            .split("\n")
            .map((s) => s.trim())
            .filter(Boolean),
          sectors: sectorsObj,
        },
        sectorTargets,
      };

      const { error } = await supabaseAdmin
        .from("site_settings")
        .upsert({
          id: 1,
          config_json: overridePayload,
          updated_at: new Date().toISOString(),
          updated_by: adminUserId || null,
        });

      if (error) throw error;
      applyLocalOverride(overridePayload);
      setStatus({ type: "ok", msg: "Public page settings saved & live!" });
    } catch (err) {
      setStatus({ type: "err", msg: err.message || "Failed to save settings." });
    } finally {
      setSaving(false);
    }
  };

  const handleResetDefaults = async () => {
    if (
      !window.confirm(
        "Reset live database settings back to src/config/eventConfig.js defaults?"
      )
    ) {
      return;
    }
    setSaving(true);
    try {
      const { error } = await supabaseAdmin
        .from("site_settings")
        .upsert({
          id: 1,
          config_json: {},
          updated_at: new Date().toISOString(),
          updated_by: adminUserId || null,
        });
      if (error) throw error;
      applyLocalOverride({});
      hydrateFromConfig(EVENT_CONFIG);
      setStatus({ type: "ok", msg: "Reset to eventConfig.js defaults." });
    } catch (err) {
      setStatus({ type: "err", msg: err.message || "Reset failed." });
    } finally {
      setSaving(false);
    }
  };

  const fieldCls =
    "w-full rounded-xl border border-cream/15 bg-obsidian px-3.5 py-2.5 text-sm text-cream placeholder:text-cream/30 focus:border-amberGlow focus:outline-none";
  const labelCls = "mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-cream/65";

  return (
    <form onSubmit={handleSave} className="space-y-6 pb-20">
      {status.msg && (
        <div
          className={`flex items-center gap-2 rounded-xl border px-4 py-3 text-xs font-semibold ${
            status.type === "err"
              ? "border-crimson/40 bg-crimson/15 text-red-200"
              : "border-emerald-500/40 bg-emerald-500/15 text-emerald-200"
          }`}
        >
          {status.type === "err" ? (
            <AlertCircle className="h-4 w-4 shrink-0" />
          ) : (
            <CheckCircle2 className="h-4 w-4 shrink-0" />
          )}
          <span>{status.msg}</span>
        </div>
      )}

      {/* Event Identity */}
      <section className="rounded-2xl border border-cream/10 bg-concrete/80 p-5 space-y-4">
        <h2 className="font-display text-base font-bold text-cream">Event Identity</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className={labelCls}>Kicker</label>
            <input
              className={fieldCls}
              value={draft.kicker}
              onChange={(e) => setDraft({ ...draft, kicker: e.target.value })}
            />
          </div>
          <div>
            <label className={labelCls}>Title</label>
            <input
              className={fieldCls}
              value={draft.title}
              onChange={(e) => setDraft({ ...draft, title: e.target.value })}
            />
          </div>
          <div>
            <label className={labelCls}>Short Title</label>
            <input
              className={fieldCls}
              value={draft.shortTitle}
              onChange={(e) => setDraft({ ...draft, shortTitle: e.target.value })}
            />
          </div>
          <div>
            <label className={labelCls}>Theme</label>
            <input
              className={fieldCls}
              value={draft.theme}
              onChange={(e) => setDraft({ ...draft, theme: e.target.value })}
            />
          </div>
          <div>
            <label className={labelCls}>Organizer (Full)</label>
            <input
              className={fieldCls}
              value={draft.organizer}
              onChange={(e) => setDraft({ ...draft, organizer: e.target.value })}
            />
          </div>
          <div>
            <label className={labelCls}>Organizer (Short)</label>
            <input
              className={fieldCls}
              value={draft.organizerShort}
              onChange={(e) => setDraft({ ...draft, organizerShort: e.target.value })}
            />
          </div>
          <div className="sm:col-span-2">
            <label className={labelCls}>Hero Tagline</label>
            <textarea
              rows={2}
              className={fieldCls}
              value={draft.tagline}
              onChange={(e) => setDraft({ ...draft, tagline: e.target.value })}
            />
          </div>
        </div>
      </section>

      {/* Date & Venue */}
      <section className="rounded-2xl border border-cream/10 bg-concrete/80 p-5 space-y-4">
        <h2 className="font-display text-base font-bold text-cream">Date, Countdown & Venue</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="lg:col-span-2">
            <label className={labelCls}>Countdown Target (IST)</label>
            <input
              type="datetime-local"
              className={fieldCls}
              value={draft.dateLocalIST}
              onChange={(e) => setDraft({ ...draft, dateLocalIST: e.target.value })}
            />
          </div>
          <div>
            <label className={labelCls}>Date Display</label>
            <input
              className={fieldCls}
              value={draft.dateDisplay}
              onChange={(e) => setDraft({ ...draft, dateDisplay: e.target.value })}
            />
          </div>
          <div>
            <label className={labelCls}>Day Display</label>
            <input
              className={fieldCls}
              value={draft.dayDisplay}
              onChange={(e) => setDraft({ ...draft, dayDisplay: e.target.value })}
            />
          </div>
          <div>
            <label className={labelCls}>Time Display</label>
            <input
              className={fieldCls}
              value={draft.timeDisplay}
              onChange={(e) => setDraft({ ...draft, timeDisplay: e.target.value })}
            />
          </div>
          <div>
            <label className={labelCls}>Venue Name</label>
            <input
              className={fieldCls}
              value={draft.venue}
              onChange={(e) => setDraft({ ...draft, venue: e.target.value })}
            />
          </div>
          <div className="lg:col-span-2">
            <label className={labelCls}>Venue Subtext</label>
            <input
              className={fieldCls}
              value={draft.venueSubtext}
              onChange={(e) => setDraft({ ...draft, venueSubtext: e.target.value })}
            />
          </div>
          <div className="sm:col-span-2 lg:col-span-4">
            <label className={labelCls}>Google Maps URL</label>
            <input
              type="url"
              className={fieldCls}
              value={draft.mapsUrl}
              onChange={(e) => setDraft({ ...draft, mapsUrl: e.target.value })}
            />
          </div>
        </div>
      </section>

      {/* WhatsApp & Contact */}
      <section className="rounded-2xl border border-cream/10 bg-concrete/80 p-5 space-y-4">
        <h2 className="font-display text-base font-bold text-cream">
          WhatsApp Group, Socials & Helpline
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className={labelCls}>Official WhatsApp Group Invite URL</label>
            <input
              type="url"
              placeholder="https://chat.whatsapp.com/..."
              className={fieldCls}
              value={draft.whatsappGroupUrl}
              onChange={(e) => setDraft({ ...draft, whatsappGroupUrl: e.target.value })}
            />
          </div>
          <div>
            <label className={labelCls}>Helpline Label</label>
            <input
              className={fieldCls}
              value={draft.helplineLabel}
              onChange={(e) => setDraft({ ...draft, helplineLabel: e.target.value })}
            />
          </div>
          <div>
            <label className={labelCls}>Helpline Phone</label>
            <input
              className={fieldCls}
              value={draft.helplinePhone}
              onChange={(e) => setDraft({ ...draft, helplinePhone: e.target.value })}
            />
          </div>
          <div>
            <label className={labelCls}>Instagram Handle</label>
            <input
              className={fieldCls}
              value={draft.instagramHandle}
              onChange={(e) => setDraft({ ...draft, instagramHandle: e.target.value })}
            />
          </div>
          <div>
            <label className={labelCls}>Instagram URL</label>
            <input
              type="url"
              className={fieldCls}
              value={draft.instagramUrl}
              onChange={(e) => setDraft({ ...draft, instagramUrl: e.target.value })}
            />
          </div>
        </div>
      </section>

      {/* Flags, Intro & XP */}
      <section className="rounded-2xl border border-cream/10 bg-concrete/80 p-5 space-y-4">
        <h2 className="font-display text-base font-bold text-cream">
          Feature Switches, Rocket Intro & XP
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {[
            { key: "registrationOpen", label: "Registrations Open" },
            { key: "rocketEnabled", label: "Rocket Launch Intro" },
            { key: "rocketOncePerSession", label: "Intro Once Per Session" },
            { key: "ticketGeneration", label: "Ticket Generation Flag" },
            { key: "leaderboard", label: "Leaderboard Flag" },
            { key: "liveArenaGames", label: "Live Arena Games Flag" },
          ].map((sw) => (
            <label
              key={sw.key}
              className="flex cursor-pointer items-center justify-between rounded-xl border border-cream/10 bg-obsidian px-3.5 py-2.5 text-xs font-semibold text-cream/85"
            >
              <span>{sw.label}</span>
              <input
                type="checkbox"
                checked={Boolean(draft[sw.key])}
                onChange={(e) => setDraft({ ...draft, [sw.key]: e.target.checked })}
                className="h-4 w-4 accent-[#E89D24]"
              />
            </label>
          ))}
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className={labelCls}>Rocket Intro Tagline</label>
            <input
              className={fieldCls}
              value={draft.rocketCountdownText}
              onChange={(e) => setDraft({ ...draft, rocketCountdownText: e.target.value })}
            />
          </div>
          <div>
            <label className={labelCls}>Signup Bonus XP</label>
            <input
              type="number"
              min="0"
              max="200"
              className={fieldCls}
              value={draft.registrationBonus}
              onChange={(e) => setDraft({ ...draft, registrationBonus: e.target.value })}
            />
          </div>
          <div>
            <label className={labelCls}>Referral Bonus XP</label>
            <input
              type="number"
              min="0"
              max="200"
              className={fieldCls}
              value={draft.referralBonus}
              onChange={(e) => setDraft({ ...draft, referralBonus: e.target.value })}
            />
          </div>
        </div>
      </section>

      {/* Registration Options & Sectors/Units/Targets */}
      <section className="rounded-2xl border border-cream/10 bg-concrete/80 p-5 space-y-4">
        <h2 className="font-display text-base font-bold text-cream">
          Registration Form Options & Sector Targets
        </h2>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className={labelCls}>Classes (comma-separated)</label>
            <input
              className={fieldCls}
              value={draft.classesText}
              onChange={(e) => setDraft({ ...draft, classesText: e.target.value })}
            />
          </div>
          <div>
            <label className={labelCls}>Streams (one per line)</label>
            <textarea
              rows={4}
              className={fieldCls}
              value={draft.streamsText}
              onChange={(e) => setDraft({ ...draft, streamsText: e.target.value })}
            />
          </div>
        </div>

        <div className="space-y-3 border-t border-cream/10 pt-4">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
            <p className="text-xs font-semibold uppercase tracking-wider text-cream/70">
              Sectors, Units (comma-separated) & Optional Target
            </p>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="New sector name"
                value={newSectorName}
                onChange={(e) => setNewSectorName(e.target.value)}
                className="rounded-xl border border-cream/15 bg-obsidian px-3 py-1.5 text-xs text-cream focus:border-amberGlow focus:outline-none"
              />
              <button
                type="button"
                onClick={handleAddSector}
                className="inline-flex items-center gap-1 rounded-xl bg-amberGlow/20 px-3 py-1.5 text-xs font-bold text-amberGlow hover:bg-amberGlow/30"
              >
                <Plus className="h-3.5 w-3.5" /> Add
              </button>
            </div>
          </div>

          {sectorsList.map((sec, idx) => (
            <div
              key={`${sec.name}-${idx}`}
              className="grid gap-2.5 rounded-xl border border-cream/10 bg-obsidian/70 p-3 sm:grid-cols-12 sm:items-center"
            >
              <div className="sm:col-span-3">
                <span className="text-[10px] uppercase tracking-wider text-cream/40">
                  Sector
                </span>
                <p className="font-semibold text-sm text-cream">{sec.name}</p>
              </div>
              <div className="sm:col-span-6">
                <label className="text-[10px] uppercase tracking-wider text-cream/40">
                  Units (comma-separated)
                </label>
                <input
                  value={sec.unitsText}
                  onChange={(e) => {
                    const copy = [...sectorsList];
                    copy[idx] = { ...copy[idx], unitsText: e.target.value };
                    setSectorsList(copy);
                  }}
                  className="mt-0.5 w-full rounded-lg border border-cream/15 bg-concrete px-2.5 py-1.5 text-xs text-cream focus:border-amberGlow focus:outline-none"
                />
              </div>
              <div className="flex items-end gap-2 sm:col-span-3">
                <div className="flex-1">
                  <label className="text-[10px] uppercase tracking-wider text-cream/40">
                    Target
                  </label>
                  <input
                    type="number"
                    min="0"
                    placeholder="Optional"
                    value={sec.target}
                    onChange={(e) => {
                      const copy = [...sectorsList];
                      copy[idx] = { ...copy[idx], target: e.target.value };
                      setSectorsList(copy);
                    }}
                    className="mt-0.5 w-full rounded-lg border border-cream/15 bg-concrete px-2.5 py-1.5 font-mono text-xs text-cream focus:border-amberGlow focus:outline-none"
                  />
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setSectorsList((prev) => prev.filter((_, i) => i !== idx))
                  }
                  className="rounded-lg border border-crimson/30 bg-crimson/10 p-2 text-red-300"
                  title="Remove sector"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Manifesto, Ticker & Arena Module Status */}
      <section className="rounded-2xl border border-cream/10 bg-concrete/80 p-5 space-y-4">
        <h2 className="font-display text-base font-bold text-cream">
          Content, Ticker & Arena Cards
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className={labelCls}>Manifesto Heading</label>
            <input
              className={fieldCls}
              value={draft.manifestoHeading}
              onChange={(e) => setDraft({ ...draft, manifestoHeading: e.target.value })}
            />
            <label className={`${labelCls} mt-4`}>
              Manifesto Paragraphs (blank line between)
            </label>
            <textarea
              rows={5}
              className={fieldCls}
              value={draft.manifestoParagraphsText}
              onChange={(e) =>
                setDraft({ ...draft, manifestoParagraphsText: e.target.value })
              }
            />
          </div>
          <div>
            <label className={labelCls}>Marquee Ticker Items (one per line)</label>
            <textarea
              rows={7}
              className={fieldCls}
              value={draft.tickerText}
              onChange={(e) => setDraft({ ...draft, tickerText: e.target.value })}
            />
          </div>
        </div>

        <div className="border-t border-cream/10 pt-4">
          <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-cream/70">
            Aura Arena Module Statuses
          </p>
          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {draft.arenaModules.map((mod, idx) => (
              <div
                key={mod.id}
                className="rounded-xl border border-cream/10 bg-obsidian/70 p-3 space-y-2"
              >
                <p className="text-sm font-bold text-cream">{mod.title}</p>
                <select
                  value={mod.status}
                  onChange={(e) => {
                    const copy = [...draft.arenaModules];
                    copy[idx] = { ...copy[idx], status: e.target.value };
                    setDraft({ ...draft, arenaModules: copy });
                  }}
                  className="w-full rounded-lg border border-cream/15 bg-concrete px-2.5 py-1.5 text-xs text-cream"
                >
                  <option value="coming_soon">Coming Soon (Locked)</option>
                  <option value="ready">Ready</option>
                  <option value="live">Live</option>
                </select>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Sticky Save Bar */}
      <div className="sticky bottom-3 z-20 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amberGlow/35 bg-obsidian/95 p-3.5 shadow-2xl backdrop-blur-xl">
        <button
          type="button"
          onClick={handleResetDefaults}
          disabled={saving}
          className="inline-flex items-center gap-1.5 rounded-xl border border-cream/15 px-3.5 py-2 text-xs font-semibold text-cream/70 hover:text-cream"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset Defaults
        </button>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-xl bg-amberGlow px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-obsidian shadow-amber transition hover:brightness-110 disabled:opacity-60"
        >
          <Save className="h-4 w-4" />
          {saving ? "Saving..." : "Save & Publish Live"}
        </button>
      </div>
    </form>
  );
}