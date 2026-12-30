import React, { useCallback, useEffect, useState } from "react";
import {
  Compass,
  Plus,
  Edit3,
  Trash2,
  Eye,
  EyeOff,
  Clock,
  Zap,
  Image as ImageIcon,
  Upload,
  X,
  AlertCircle,
  CheckCircle2,
  Users,
  Loader2,
  RefreshCw,
} from "lucide-react";
import { supabaseAdmin } from "../../lib/supabase";
import { formatIST } from "../adminUtils";

function toLocalDatetimeInputIST(iso) {
  if (!iso) return "";
  try {
    const d = new Date(iso);
    const pad = (n) => String(n).padStart(2, "0");
    const ist = new Date(d.getTime() + 5.5 * 60 * 60 * 1000);
    return `${ist.getUTCFullYear()}-${pad(ist.getUTCMonth() + 1)}-${pad(
      ist.getUTCDate()
    )}T${pad(ist.getUTCHours())}:${pad(ist.getUTCMinutes())}`;
  } catch {
    return "";
  }
}

function defaultStartEndIST() {
  const now = new Date();
  const start = new Date(now.getTime() + 5 * 60 * 1000);
  const end = new Date(now.getTime() + 24 * 60 * 60 * 1000);
  return {
    start: toLocalDatetimeInputIST(start.toISOString()),
    end: toLocalDatetimeInputIST(end.toISOString()),
  };
}

function makeEmptyLevel(levelNumber, points = 25) {
  return {
    level_number: levelNumber,
    title: "",
    question_text: "",
    image_url: "",
    hint: "",
    answers_text: "",
    points: String(points),
  };
}

function getHuntStatus(hunt) {
  if (!hunt.is_enabled) {
    return { label: "Disabled", cls: "border-cream/15 bg-obsidian text-cream/50" };
  }
  const now = Date.now();
  const s = new Date(hunt.starts_at).getTime();
  const e = new Date(hunt.ends_at).getTime();
  if (now < s) {
    return { label: "Upcoming", cls: "border-sky-500/40 bg-sky-500/15 text-sky-300" };
  }
  if (now > e) {
    return { label: "Ended", cls: "border-crimson/40 bg-crimson/15 text-red-300" };
  }
  return { label: "Live", cls: "border-emerald-500/40 bg-emerald-500/15 text-emerald-300" };
}

export default function TreasureHuntAdminPage() {
  const [hunts, setHunts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState({ type: "", msg: "" });
  const [busyId, setBusyId] = useState(null);

  // Create / Edit Modal
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [uploadingIdx, setUploadingIdx] = useState(null);
  const [formError, setFormError] = useState("");
  const [form, setForm] = useState(() => {
    const { start, end } = defaultStartEndIST();
    return {
      title: "",
      description: "",
      startsAtIST: start,
      endsAtIST: end,
      pointsPerLevel: "25",
      levelCount: 4,
      isEnabled: false,
      levels: [1, 2, 3, 4].map((n) => makeEmptyLevel(n, 25)),
    };
  });

  // Progress Modal
  const [progressHunt, setProgressHunt] = useState(null);
  const [progressRows, setProgressRows] = useState([]);
  const [loadingProgress, setLoadingProgress] = useState(false);

  const showNotice = (type, msg) => {
    setNotice({ type, msg });
    setTimeout(() => setNotice({ type: "", msg: "" }), 4000);
  };

  const fetchHunts = useCallback(async () => {
    if (!supabaseAdmin) return;
    setLoading(true);
    try {
      const { data: huntRows, error: hErr } = await supabaseAdmin
        .from("treasure_hunts")
        .select("*")
        .order("created_at", { ascending: false });
      if (hErr) throw hErr;

      const { data: levelRows, error: lErr } = await supabaseAdmin
        .from("treasure_hunt_levels")
        .select("*")
        .order("level_number", { ascending: true });
      if (lErr) throw lErr;

      const { data: progRows, error: pErr } = await supabaseAdmin
        .from("treasure_hunt_progress")
        .select("hunt_id, registration_id, solved");
      if (pErr) throw pErr;

      const levelMap = new Map();
      (levelRows || []).forEach((lvl) => {
        if (!levelMap.has(lvl.hunt_id)) levelMap.set(lvl.hunt_id, []);
        levelMap.get(lvl.hunt_id).push(lvl);
      });

      const statsMap = new Map();
      (progRows || []).forEach((p) => {
        if (!statsMap.has(p.hunt_id)) {
          statsMap.set(p.hunt_id, { players: new Set(), solvedRounds: 0 });
        }
        const entry = statsMap.get(p.hunt_id);
        entry.players.add(p.registration_id);
        if (p.solved) entry.solvedRounds += 1;
      });

      const merged = (huntRows || []).map((h) => {
        const lvls = levelMap.get(h.id) || [];
        const st = statsMap.get(h.id);
        return {
          ...h,
          levels: lvls,
          total_xp: lvls.reduce((sum, l) => sum + (Number(l.points) || 0), 0),
          player_count: st ? st.players.size : 0,
          solved_rounds: st ? st.solvedRounds : 0,
        };
      });

      setHunts(merged);
    } catch (err) {
      showNotice("err", err.message || "Failed to load treasure hunts.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchHunts();
  }, [fetchHunts]);

  const openCreateModal = () => {
    const { start, end } = defaultStartEndIST();
    setEditingId(null);
    setFormError("");
    setForm({
      title: "",
      description: "",
      startsAtIST: start,
      endsAtIST: end,
      pointsPerLevel: "25",
      levelCount: 4,
      isEnabled: false,
      levels: [1, 2, 3, 4].map((n) => makeEmptyLevel(n, 25)),
    });
    setModalOpen(true);
  };

  const openEditModal = (hunt) => {
    setEditingId(hunt.id);
    setFormError("");
    const existingLevels = (hunt.levels || []).map((l, idx) => ({
      level_number: idx + 1,
      title: l.title || "",
      question_text: l.question_text || "",
      image_url: l.image_url || "",
      hint: l.hint || "",
      answers_text: Array.isArray(l.accepted_answers)
        ? l.accepted_answers.join(", ")
        : "",
      points: String(l.points ?? hunt.points_per_level ?? 25),
    }));

    setForm({
      title: hunt.title || "",
      description: hunt.description || "",
      startsAtIST: toLocalDatetimeInputIST(hunt.starts_at),
      endsAtIST: toLocalDatetimeInputIST(hunt.ends_at),
      pointsPerLevel: String(hunt.points_per_level ?? 25),
      levelCount: existingLevels.length || hunt.total_levels || 4,
      isEnabled: Boolean(hunt.is_enabled),
      levels:
        existingLevels.length > 0
          ? existingLevels
          : [1, 2, 3, 4].map((n) => makeEmptyLevel(n, hunt.points_per_level ?? 25)),
    });
    setModalOpen(true);
  };

  const handleLevelCountChange = (rawVal) => {
    const count = Math.max(1, Math.min(12, parseInt(rawVal, 10) || 1));
    const defaultPts = Math.max(0, parseInt(form.pointsPerLevel, 10) || 0);
    setForm((prev) => {
      const nextLevels = [...prev.levels];
      if (count > nextLevels.length) {
        for (let i = nextLevels.length + 1; i <= count; i++) {
          nextLevels.push(makeEmptyLevel(i, defaultPts));
        }
      } else {
        nextLevels.length = count;
      }
      return { ...prev, levelCount: count, levels: nextLevels };
    });
  };

  const applyDefaultPointsToAll = () => {
    const pts = Math.max(0, parseInt(form.pointsPerLevel, 10) || 0);
    setForm((prev) => ({
      ...prev,
      levels: prev.levels.map((l) => ({ ...l, points: String(pts) })),
    }));
  };

  const updateLevelField = (idx, field, value) => {
    setForm((prev) => {
      const copy = [...prev.levels];
      copy[idx] = { ...copy[idx], [field]: value };
      return { ...prev, levels: copy };
    });
  };

  const handleUploadClueImage = async (idx, file) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setFormError(`Level ${idx + 1}: Please choose a valid image file.`);
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setFormError(`Level ${idx + 1}: Image must be under 5 MB.`);
      return;
    }

    setFormError("");
    setUploadingIdx(idx);
    try {
      const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
      const filePath = `clues/${Date.now()}-lvl${idx + 1}-${Math.random()
        .toString(36)
        .slice(2, 8)}.${ext}`;

      const { error: upErr } = await supabaseAdmin.storage
        .from("treasure-hunt-clues")
        .upload(filePath, file, { cacheControl: "3600", upsert: false });

      if (upErr) throw upErr;

      const { data: pubData } = supabaseAdmin.storage
        .from("treasure-hunt-clues")
        .getPublicUrl(filePath);

      if (!pubData?.publicUrl) {
        throw new Error("Could not generate public image URL.");
      }

      updateLevelField(idx, "image_url", pubData.publicUrl);
    } catch (err) {
      setFormError(err.message || "Failed to upload image.");
    } finally {
      setUploadingIdx(null);
    }
  };

  const handleSaveHunt = async (e) => {
    e.preventDefault();
    setFormError("");

    if (!form.title.trim()) {
      setFormError("Please enter a hunt title.");
      return;
    }
    if (!form.startsAtIST || !form.endsAtIST) {
      setFormError("Please select both start and end date/time.");
      return;
    }
    const startsISO = `${form.startsAtIST}:00+05:30`;
    const endsISO = `${form.endsAtIST}:00+05:30`;
    if (new Date(endsISO) <= new Date(startsISO)) {
      setFormError("End date & time must be after the start date & time.");
      return;
    }

    const payloadLevels = [];
    for (let i = 0; i < form.levels.length; i++) {
      const lvl = form.levels[i];
      const q = lvl.question_text.trim();
      const img = lvl.image_url.trim();
      const answers = lvl.answers_text
        .split(",")
        .map((a) => a.trim())
        .filter(Boolean);

      if (!q && !img) {
        setFormError(`Level ${i + 1}: Add a question statement, an image, or both.`);
        return;
      }
      if (answers.length === 0) {
        setFormError(`Level ${i + 1}: Add at least one accepted answer.`);
        return;
      }

      payloadLevels.push({
        title: lvl.title.trim(),
        question_text: q,
        image_url: img || null,
        hint: lvl.hint.trim(),
        accepted_answers: answers,
        points: Math.max(0, parseInt(lvl.points, 10) || 0),
      });
    }

    setSaving(true);
    try {
      const { error } = await supabaseAdmin.rpc("admin_save_treasure_hunt", {
        p_hunt_id: editingId || null,
        p_title: form.title.trim(),
        p_description: form.description.trim(),
        p_starts_at: startsISO,
        p_ends_at: endsISO,
        p_points_per_level: Math.max(0, parseInt(form.pointsPerLevel, 10) || 0),
        p_is_enabled: form.isEnabled,
        p_levels: payloadLevels,
      });
      if (error) throw error;

      setModalOpen(false);
      await fetchHunts();
      showNotice(
        "ok",
        editingId ? "Treasure hunt updated." : "Treasure hunt created successfully!"
      );
    } catch (err) {
      setFormError(err.message || "Could not save treasure hunt.");
    } finally {
      setSaving(false);
    }
  };

  const handleToggleEnabled = async (hunt) => {
    setBusyId(hunt.id);
    try {
      const next = !hunt.is_enabled;
      const { error } = await supabaseAdmin
        .from("treasure_hunts")
        .update({ is_enabled: next, updated_at: new Date().toISOString() })
        .eq("id", hunt.id);
      if (error) throw error;
      await fetchHunts();
      showNotice(
        "ok",
        `"${hunt.title}" is now ${next ? "ENABLED in Student Hub" : "DISABLED (hidden)"}.`
      );
    } catch (err) {
      showNotice("err", err.message || "Failed to toggle hunt status.");
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteHunt = async (hunt) => {
    if (
      !window.confirm(
        `Delete "${hunt.title}" and all its rounds & progress records? (Already-awarded XP stays in xp_events.)`
      )
    ) {
      return;
    }
    setBusyId(hunt.id);
    try {
      const { error } = await supabaseAdmin
        .from("treasure_hunts")
        .delete()
        .eq("id", hunt.id);
      if (error) throw error;
      await fetchHunts();
      showNotice("ok", `Deleted "${hunt.title}".`);
    } catch (err) {
      showNotice("err", err.message || "Failed to delete hunt.");
    } finally {
      setBusyId(null);
    }
  };

  const openProgressModal = async (hunt) => {
    setProgressHunt(hunt);
    setProgressRows([]);
    setLoadingProgress(true);
    try {
      const { data, error } = await supabaseAdmin.rpc(
        "admin_get_treasure_hunt_progress",
        { p_hunt_id: hunt.id }
      );
      if (error) throw error;
      setProgressRows(Array.isArray(data) ? data : []);
    } catch (err) {
      showNotice("err", err.message || "Could not load participant progress.");
    } finally {
      setLoadingProgress(false);
    }
  };

  const draftTotalXp = form.levels.reduce(
    (sum, l) => sum + Math.max(0, parseInt(l.points, 10) || 0),
    0
  );

  const inputCls =
    "w-full rounded-xl border border-cream/15 bg-obsidian px-3.5 py-2.5 text-sm text-cream placeholder:text-cream/30 focus:border-amberGlow focus:outline-none";
  const labelCls =
    "mb-1 block text-[11px] font-semibold uppercase tracking-wider text-cream/65";

  return (
    <div className="space-y-5">
      {/* Header Bar */}
      <div className="flex flex-col justify-between gap-3 rounded-2xl border border-cream/10 bg-concrete/80 p-4 sm:flex-row sm:items-center">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-amberGlow">
            Live Pre-Event Engine
          </p>
          <p className="mt-0.5 text-sm text-cream/70">
            Create multi-level hunts with text or image clues. Enabled hunts appear directly inside
            every student’s Hub.
          </p>
        </div>
        <div className="flex shrink-0 gap-2">
          <button
            type="button"
            onClick={fetchHunts}
            className="inline-flex items-center gap-1.5 rounded-xl border border-cream/15 bg-obsidian px-3 py-2.5 text-xs font-semibold text-cream/80 hover:border-amberGlow hover:text-amberGlow"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            Sync
          </button>
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center gap-2 rounded-xl bg-amberGlow px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-obsidian shadow-amber transition hover:brightness-110"
          >
            <Plus className="h-4 w-4" />
            Create a Hunt
          </button>
        </div>
      </div>

      {notice.msg && (
        <div
          className={`flex items-center gap-2 rounded-xl border px-4 py-3 text-xs font-semibold ${
            notice.type === "err"
              ? "border-crimson/40 bg-crimson/15 text-red-200"
              : "border-emerald-500/40 bg-emerald-500/15 text-emerald-200"
          }`}
        >
          {notice.type === "err" ? (
            <AlertCircle className="h-4 w-4 shrink-0" />
          ) : (
            <CheckCircle2 className="h-4 w-4 shrink-0" />
          )}
          <span>{notice.msg}</span>
        </div>
      )}

      {/* Hunts List */}
      {loading ? (
        <div className="rounded-2xl border border-cream/10 bg-concrete/60 p-10 text-center text-sm text-cream/55">
          Loading treasure hunts...
        </div>
      ) : hunts.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-cream/20 bg-concrete/60 p-10 text-center">
          <Compass className="mx-auto h-10 w-10 text-amberGlow/70" />
          <h2 className="mt-3 font-display text-xl font-bold text-cream">
            No Treasure Hunts Yet
          </h2>
          <p className="mt-1 text-sm text-cream/55">
            Click <strong>Create a Hunt</strong> to set duration, XP per round, levels, clues, and
            answers.
          </p>
          <button
            type="button"
            onClick={openCreateModal}
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-amberGlow px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-obsidian"
          >
            <Plus className="h-4 w-4" />
            Create Your First Hunt
          </button>
        </div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {hunts.map((hunt) => {
            const st = getHuntStatus(hunt);
            return (
              <div
                key={hunt.id}
                className="relative overflow-hidden rounded-2xl border border-cream/10 bg-concrete/85 p-5"
              >
                <span className="absolute inset-x-0 top-0 h-[2px] spectrum-bar opacity-70" />

                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <span
                      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider ${st.cls}`}
                    >
                      {st.label}
                    </span>
                    <h3 className="mt-2 font-display text-lg font-bold text-cream">
                      {hunt.title}
                    </h3>
                    {hunt.description && (
                      <p className="mt-1 line-clamp-2 text-xs text-cream/60">
                        {hunt.description}
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    disabled={busyId === hunt.id}
                    onClick={() => handleToggleEnabled(hunt)}
                    className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl border px-3 py-1.5 text-[11px] font-bold transition ${
                      hunt.is_enabled
                        ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25"
                        : "border-cream/20 bg-obsidian text-cream/70 hover:border-amberGlow hover:text-amberGlow"
                    }`}
                  >
                    {hunt.is_enabled ? (
                      <>
                        <Eye className="h-3.5 w-3.5" /> Enabled
                      </>
                    ) : (
                      <>
                        <EyeOff className="h-3.5 w-3.5" /> Enable
                      </>
                    )}
                  </button>
                </div>

                {/* Metadata Grid */}
                <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl border border-cream/10 bg-obsidian/70 p-3 text-center">
                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-cream/45">
                      Levels
                    </p>
                    <p className="mt-0.5 font-mono text-sm font-bold text-cream">
                      {hunt.levels?.length || hunt.total_levels}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-cream/45">
                      Total XP
                    </p>
                    <p className="mt-0.5 font-mono text-sm font-bold text-amberGlow">
                      {hunt.total_xp} XP
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-cream/45">
                      Players
                    </p>
                    <p className="mt-0.5 font-mono text-sm font-bold text-sky-300">
                      {hunt.player_count}
                    </p>
                  </div>
                </div>

                <div className="mt-3 space-y-1 text-xs text-cream/65">
                  <p className="flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5 shrink-0 text-amberGlow" />
                    <span>
                      {formatIST(hunt.starts_at)} → {formatIST(hunt.ends_at)}
                    </span>
                  </p>
                  <p className="flex items-center gap-1.5">
                    <Zap className="h-3.5 w-3.5 shrink-0 text-amberGlow" />
                    <span>
                      {hunt.points_per_level} XP default/round · {hunt.solved_rounds} rounds
                      cleared total
                    </span>
                  </p>
                </div>

                {/* Actions */}
                <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-cream/10 pt-3.5">
                  <button
                    type="button"
                    onClick={() => openProgressModal(hunt)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-sky-500/35 bg-sky-500/10 px-3 py-1.5 text-xs font-semibold text-sky-300 hover:bg-sky-500/20"
                  >
                    <Users className="h-3.5 w-3.5" />
                    Progress
                  </button>
                  <button
                    type="button"
                    onClick={() => openEditModal(hunt)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-cream/15 bg-obsidian px-3 py-1.5 text-xs font-semibold text-cream/85 hover:border-amberGlow hover:text-amberGlow"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    Edit
                  </button>
                  <button
                    type="button"
                    disabled={busyId === hunt.id}
                    onClick={() => handleDeleteHunt(hunt)}
                    className="ml-auto inline-flex items-center gap-1 rounded-xl border border-crimson/35 bg-crimson/10 px-3 py-1.5 text-xs font-semibold text-red-300 hover:bg-crimson/20"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ───────── CREATE / EDIT HUNT MODAL ───────── */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-2 backdrop-blur-sm sm:p-4"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="relative max-h-[94vh] w-full max-w-3xl overflow-y-auto rounded-3xl border border-cream/15 bg-concrete p-5 shadow-2xl sm:p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <span className="absolute inset-x-0 top-0 h-[3px] spectrum-bar" />

            <div className="flex items-start justify-between gap-3 border-b border-cream/10 pb-4">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-amberGlow">
                  {editingId ? "Edit Treasure Hunt" : "Create Treasure Hunt"}
                </p>
                <h2 className="mt-0.5 font-display text-xl font-bold text-cream">
                  Hunt Setup & Levels
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-xl border border-cream/15 bg-obsidian p-2 text-cream/70"
                aria-label="Close modal"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {formError && (
              <div className="mt-4 flex items-start gap-2 rounded-xl border border-crimson/40 bg-crimson/15 p-3 text-xs text-red-200">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-crimson" />
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleSaveHunt} className="mt-5 space-y-5">
              {/* General Info */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className={labelCls}>Hunt Title *</label>
                  <input
                    required
                    placeholder="e.g., Aura Hunt #1 — The Four Rungs"
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    className={inputCls}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className={labelCls}>Short Description (Optional)</label>
                  <textarea
                    rows={2}
                    placeholder="Solve all 4 clues to earn XP on every round!"
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    className={inputCls}
                  />
                </div>

                {/* a) Duration */}
                <div>
                  <label className={labelCls}>From Date & Time (IST) *</label>
                  <input
                    type="datetime-local"
                    required
                    value={form.startsAtIST}
                    onChange={(e) => setForm({ ...form, startsAtIST: e.target.value })}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>To Date & Time (IST) *</label>
                  <input
                    type="datetime-local"
                    required
                    value={form.endsAtIST}
                    onChange={(e) => setForm({ ...form, endsAtIST: e.target.value })}
                    className={inputCls}
                  />
                </div>

                {/* b) Points (XP) & c) Number of Levels */}
                <div>
                  <label className={labelCls}>Points per Round (XP) *</label>
                  <div className="flex gap-2">
                    <input
                      type="number"
                      min="0"
                      max="500"
                      required
                      value={form.pointsPerLevel}
                      onChange={(e) =>
                        setForm({ ...form, pointsPerLevel: e.target.value })
                      }
                      className={`${inputCls} font-mono`}
                    />
                    <button
                      type="button"
                      onClick={applyDefaultPointsToAll}
                      className="shrink-0 rounded-xl border border-amberGlow/40 bg-amberGlow/10 px-3 text-[11px] font-bold text-amberGlow hover:bg-amberGlow/20"
                    >
                      Apply All
                    </button>
                  </div>
                </div>

                <div>
                  <label className={labelCls}>Number of Levels (1–12) *</label>
                  <input
                    type="number"
                    min="1"
                    max="12"
                    required
                    value={form.levelCount}
                    onChange={(e) => handleLevelCountChange(e.target.value)}
                    className={`${inputCls} font-mono`}
                  />
                </div>
              </div>

              <label className="flex cursor-pointer items-center justify-between rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs font-semibold text-emerald-200">
                <span>
                  Enable immediately (shows card in Student Hub & lets students join)
                </span>
                <input
                  type="checkbox"
                  checked={form.isEnabled}
                  onChange={(e) => setForm({ ...form, isEnabled: e.target.checked })}
                  className="h-4 w-4 accent-[#10B981]"
                />
              </label>

              {/* d) Questions & e) Answers for Each Level */}
              <div className="space-y-4 border-t border-cream/10 pt-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-base font-bold text-cream">
                    Level Questions & Answers
                  </h3>
                  <span className="rounded-full bg-amberGlow/15 px-3 py-1 font-mono text-[11px] font-bold text-amberGlow">
                    Total Hunt XP: {draftTotalXp} XP
                  </span>
                </div>

                {form.levels.map((lvl, idx) => (
                  <div
                    key={idx}
                    className="space-y-3 rounded-2xl border border-cream/15 bg-obsidian/75 p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono text-xs font-bold uppercase tracking-wider text-amberGlow">
                        Level {idx + 1}
                      </span>
                      <div className="flex items-center gap-2">
                        <label className="text-[10px] uppercase tracking-wider text-cream/50">
                          Round XP
                        </label>
                        <input
                          type="number"
                          min="0"
                          max="500"
                          required
                          value={lvl.points}
                          onChange={(e) => updateLevelField(idx, "points", e.target.value)}
                          className="w-20 rounded-lg border border-cream/15 bg-concrete px-2 py-1 font-mono text-xs text-amberGlow focus:border-amberGlow focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2">
                      <div>
                        <label className={labelCls}>Round Title (Optional)</label>
                        <input
                          placeholder={`Round ${idx + 1}`}
                          value={lvl.title}
                          onChange={(e) => updateLevelField(idx, "title", e.target.value)}
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <label className={labelCls}>Optional Hint</label>
                        <input
                          placeholder="Shown when student taps Show Hint"
                          value={lvl.hint}
                          onChange={(e) => updateLevelField(idx, "hint", e.target.value)}
                          className={inputCls}
                        />
                      </div>
                    </div>

                    <div>
                      <label className={labelCls}>
                        Question Statement (Text, Image, or Both)
                      </label>
                      <textarea
                        rows={2}
                        placeholder="Type the riddle, clue, or question statement..."
                        value={lvl.question_text}
                        onChange={(e) =>
                          updateLevelField(idx, "question_text", e.target.value)
                        }
                        className={inputCls}
                      />
                    </div>

                    {/* Image Upload or Direct URL */}
                    <div className="space-y-2 rounded-xl border border-dashed border-cream/15 bg-concrete/40 p-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-cream/65">
                          <ImageIcon className="h-3.5 w-3.5 text-amberGlow" />
                          Clue Image (Optional)
                        </span>
                        <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-amberGlow/20 px-3 py-1.5 text-[11px] font-bold text-amberGlow hover:bg-amberGlow/30">
                          {uploadingIdx === idx ? (
                            <>
                              <Loader2 className="h-3.5 w-3.5 animate-spin" /> Uploading...
                            </>
                          ) : (
                            <>
                              <Upload className="h-3.5 w-3.5" /> Upload Image
                            </>
                          )}
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            disabled={uploadingIdx !== null}
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              e.target.value = "";
                              handleUploadClueImage(idx, file);
                            }}
                          />
                        </label>
                      </div>

                      <input
                        type="url"
                        placeholder="...or paste a direct image URL (https://...)"
                        value={lvl.image_url}
                        onChange={(e) => updateLevelField(idx, "image_url", e.target.value)}
                        className="w-full rounded-lg border border-cream/10 bg-obsidian px-3 py-1.5 text-xs text-cream placeholder:text-cream/30 focus:border-amberGlow focus:outline-none"
                      />

                      {lvl.image_url && (
                        <div className="relative mt-2 w-fit overflow-hidden rounded-xl border border-cream/15">
                          <img
                            src={lvl.image_url}
                            alt={`Level ${idx + 1} clue`}
                            className="max-h-36 w-auto object-contain"
                          />
                          <button
                            type="button"
                            onClick={() => updateLevelField(idx, "image_url", "")}
                            className="absolute right-1.5 top-1.5 rounded-full bg-black/75 p-1 text-cream hover:text-crimson"
                            aria-label="Remove clue image"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      )}
                    </div>

                    <div>
                      <label className={labelCls}>
                        Accepted Answer(s) *{" "}
                        <span className="normal-case text-cream/40">
                          (separate alternates with commas — case & spacing ignored)
                        </span>
                      </label>
                      <input
                        required
                        placeholder="e.g., Palappettippara, Palappetti Para"
                        value={lvl.answers_text}
                        onChange={(e) =>
                          updateLevelField(idx, "answers_text", e.target.value)
                        }
                        className={`${inputCls} border-emerald-500/35`}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="sticky bottom-0 flex justify-end gap-2.5 border-t border-cream/10 bg-concrete/95 pt-4 backdrop-blur">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-cream/15 px-4 py-2.5 text-xs font-semibold text-cream/75"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving || uploadingIdx !== null}
                  className="inline-flex items-center gap-2 rounded-xl bg-amberGlow px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-obsidian shadow-amber hover:brightness-110 disabled:opacity-60"
                >
                  {saving ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" /> Saving...
                    </>
                  ) : editingId ? (
                    "Save Hunt Changes"
                  ) : (
                    "Create Treasure Hunt"
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ───────── PROGRESS MODAL ───────── */}
      {progressHunt && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 backdrop-blur-sm"
          onClick={() => setProgressHunt(null)}
        >
          <div
            className="max-h-[88vh] w-full max-w-3xl overflow-y-auto rounded-3xl border border-cream/15 bg-concrete p-5 sm:p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b border-cream/10 pb-3">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-sky-400">
                  Participant Progress
                </p>
                <h3 className="font-display text-lg font-bold text-cream">
                  {progressHunt.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setProgressHunt(null)}
                className="rounded-xl border border-cream/15 bg-obsidian p-2 text-cream/70"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {loadingProgress ? (
              <p className="py-10 text-center text-sm text-cream/55">Loading progress...</p>
            ) : progressRows.length === 0 ? (
              <p className="py-10 text-center text-sm text-cream/50">
                No students have attempted this hunt yet.
              </p>
            ) : (
              <div className="mt-4 overflow-x-auto">
                <table className="w-full min-w-[580px] text-left text-xs">
                  <thead>
                    <tr className="border-b border-cream/10 text-[10px] uppercase tracking-wider text-cream/45">
                      <th className="pb-2 pr-3">Student</th>
                      <th className="pb-2 px-3">Sector / Unit</th>
                      <th className="pb-2 px-3">Cleared</th>
                      <th className="pb-2 px-3">Attempts</th>
                      <th className="pb-2 px-3">XP Earned</th>
                      <th className="pb-2 pl-3 text-right">Last Active</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-cream/5">
                    {progressRows.map((row) => (
                      <tr key={row.registration_id}>
                        <td className="py-3 pr-3">
                          <p className="font-semibold text-cream">{row.full_name}</p>
                          <p className="font-mono text-[10px] text-amberGlow">
                            {row.pass_code}
                          </p>
                        </td>
                        <td className="py-3 px-3 text-cream/70">
                          {row.sector} / {row.unit}
                        </td>
                        <td className="py-3 px-3 font-mono font-bold text-emerald-400">
                          {row.solved_count} / {progressHunt.levels?.length || progressHunt.total_levels}
                        </td>
                        <td className="py-3 px-3 font-mono text-cream/70">
                          {row.total_attempts}
                        </td>
                        <td className="py-3 px-3 font-mono font-bold text-amberGlow">
                          +{row.earned_xp} XP
                        </td>
                        <td className="py-3 pl-3 text-right text-[11px] text-cream/50">
                          {formatIST(row.last_activity)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}