import React, { useEffect, useMemo, useState } from "react";
import {
  Search,
  Download,
  Edit3,
  Trash2,
  Zap,
  CheckCircle2,
  Clock,
  X,
  AlertCircle,
} from "lucide-react";
import { supabaseAdmin } from "../../lib/supabase";
import { useEventConfig } from "../../context/ConfigContext";
import { downloadDelegatesCSV, formatIST, normalizePhoneClient } from "../adminUtils";

export default function DelegatesPage({
  delegates,
  initialSectorFilter = "ALL",
  onDataChanged,
}) {
  const { config } = useEventConfig();
  const [search, setSearch] = useState("");
  const [sectorFilter, setSectorFilter] = useState(initialSectorFilter);
  const [unitFilter, setUnitFilter] = useState("ALL");
  const [classFilter, setClassFilter] = useState("ALL");
  const [streamFilter, setStreamFilter] = useState("ALL");
  const [checkinFilter, setCheckinFilter] = useState("ALL");
  const [sortBy, setSortBy] = useState("newest");

  const [editing, setEditing] = useState(null);
  const [editForm, setEditForm] = useState({});
  const [xpTarget, setXpTarget] = useState(null);
  const [xpDelta, setXpDelta] = useState("10");
  const [xpNote, setXpNote] = useState("");
  const [busyId, setBusyId] = useState(null);
  const [feedback, setFeedback] = useState({ type: "", msg: "" });

  useEffect(() => {
    if (initialSectorFilter) {
      setSectorFilter(initialSectorFilter);
      setUnitFilter("ALL");
    }
  }, [initialSectorFilter]);

  const sectors = useMemo(() => {
    const set = new Set(Object.keys(config.registration.sectors || {}));
    delegates.forEach((d) => d.sector && set.add(d.sector));
    return Array.from(set);
  }, [config.registration.sectors, delegates]);

  const unitsForFilter = useMemo(() => {
    if (sectorFilter === "ALL") return [];
    const set = new Set(config.registration.sectors?.[sectorFilter] || []);
    delegates
      .filter((d) => d.sector === sectorFilter && d.unit)
      .forEach((d) => set.add(d.unit));
    return Array.from(set);
  }, [sectorFilter, config.registration.sectors, delegates]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = delegates.filter((d) => {
      if (sectorFilter !== "ALL" && d.sector !== sectorFilter) return false;
      if (unitFilter !== "ALL" && d.unit !== unitFilter) return false;
      if (classFilter !== "ALL" && d.class_level !== classFilter) return false;
      if (streamFilter !== "ALL" && d.stream !== streamFilter) return false;
      if (checkinFilter === "IN" && !d.checked_in) return false;
      if (checkinFilter === "PENDING" && d.checked_in) return false;

      if (q) {
        const hay = [
          d.full_name,
          d.pass_code,
          d.phone,
          d.school_name,
          d.sector,
          d.unit,
          d.referred_by || "",
        ]
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const sorted = [...list];
    if (sortBy === "newest") {
      sorted.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    } else if (sortBy === "oldest") {
      sorted.sort((a, b) => new Date(a.created_at) - new Date(b.created_at));
    } else if (sortBy === "name") {
      sorted.sort((a, b) => (a.full_name || "").localeCompare(b.full_name || ""));
    } else if (sortBy === "xp") {
      sorted.sort((a, b) => (b.xp || 0) - (a.xp || 0));
    } else if (sortBy === "pass") {
      sorted.sort((a, b) => (a.pass_code || "").localeCompare(b.pass_code || ""));
    }
    return sorted;
  }, [delegates, search, sectorFilter, unitFilter, classFilter, streamFilter, checkinFilter, sortBy]);

  const showNotice = (type, msg) => {
    setFeedback({ type, msg });
    setTimeout(() => setFeedback({ type: "", msg: "" }), 3500);
  };

  const handleToggleCheckin = async (row) => {
    setBusyId(row.id);
    try {
      const next = !row.checked_in;
      const { error } = await supabaseAdmin
        .from("registrations")
        .update({
          checked_in: next,
          checked_in_at: next ? new Date().toISOString() : null,
        })
        .eq("id", row.id);
      if (error) throw error;
      await onDataChanged();
      showNotice("ok", `${row.full_name} marked ${next ? "Checked In" : "Pending"}.`);
    } catch (err) {
      showNotice("err", err.message || "Failed to update check-in status.");
    } finally {
      setBusyId(null);
    }
  };

  const openEditModal = (row) => {
    setEditing(row);
    setEditForm({
      full_name: row.full_name || "",
      phone: row.phone || "",
      class_level: row.class_level || "Plus One",
      stream: row.stream || "",
      school_name: row.school_name || "",
      sector: row.sector || "",
      unit: row.unit || "",
    });
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    const cleanedPhone = normalizePhoneClient(editForm.phone);
    if (cleanedPhone.length !== 10) {
      showNotice("err", "Please enter a valid 10-digit mobile number.");
      return;
    }

    setBusyId(editing.id);
    try {
      const { error } = await supabaseAdmin
        .from("registrations")
        .update({
          full_name: editForm.full_name.trim(),
          phone: cleanedPhone,
          class_level: editForm.class_level,
          stream: editForm.stream,
          school_name: editForm.school_name.trim(),
          sector: editForm.sector.trim(),
          unit: editForm.unit.trim(),
        })
        .eq("id", editing.id);

      if (error) throw error;
      setEditing(null);
      await onDataChanged();
      showNotice("ok", "Delegate record updated.");
    } catch (err) {
      showNotice("err", err.message || "Could not update delegate.");
    } finally {
      setBusyId(null);
    }
  };

  const handleXpSubmit = async (e) => {
    e.preventDefault();
    const delta = parseInt(xpDelta, 10);
    if (!delta || Number.isNaN(delta)) {
      showNotice("err", "Enter a non-zero integer for XP adjustment.");
      return;
    }
    setBusyId(xpTarget.id);
    try {
      const { error } = await supabaseAdmin.rpc("admin_adjust_xp", {
        p_registration_id: xpTarget.id,
        p_delta: delta,
        p_note: xpNote.trim() || "Admin manual adjustment",
      });
      if (error) throw error;
      setXpTarget(null);
      setXpNote("");
      await onDataChanged();
      showNotice("ok", `Adjusted XP by ${delta > 0 ? `+${delta}` : delta} for ${xpTarget.full_name}.`);
    } catch (err) {
      showNotice("err", err.message || "Failed to adjust XP.");
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (row) => {
    if (
      !window.confirm(
        `Delete ${row.full_name} (${row.pass_code}) permanently? This also removes their XP history.`
      )
    ) {
      return;
    }
    setBusyId(row.id);
    try {
      const { error } = await supabaseAdmin
        .from("registrations")
        .delete()
        .eq("id", row.id);
      if (error) throw error;
      await onDataChanged();
      showNotice("ok", `Deleted ${row.full_name}.`);
    } catch (err) {
      showNotice("err", err.message || "Failed to delete delegate.");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-4">
      {feedback.msg && (
        <div
          className={`flex items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-semibold ${
            feedback.type === "err"
              ? "border-crimson/40 bg-crimson/15 text-red-200"
              : "border-emerald-500/40 bg-emerald-500/15 text-emerald-200"
          }`}
        >
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{feedback.msg}</span>
        </div>
      )}

      {/* Search & Filters */}
      <div className="rounded-2xl border border-cream/10 bg-concrete/80 p-4 space-y-3">
        <div className="flex flex-col gap-2.5 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-cream/40" />
            <input
              type="text"
              placeholder="Search name, pass code, phone, school, unit..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-xl border border-cream/15 bg-obsidian py-2.5 pl-9 pr-3 text-sm text-cream placeholder:text-cream/35 focus:border-amberGlow focus:outline-none"
            />
          </div>
          <button
            type="button"
            onClick={() =>
              downloadDelegatesCSV(
                filtered,
                `biennale-delegates-${sectorFilter.toLowerCase().replace(/\s+/g, "-")}.csv`
              )
            }
            disabled={filtered.length === 0}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-amberGlow px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-obsidian transition hover:brightness-110 disabled:opacity-50"
          >
            <Download className="h-4 w-4" />
            Export CSV ({filtered.length})
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
          <select
            value={sectorFilter}
            onChange={(e) => {
              setSectorFilter(e.target.value);
              setUnitFilter("ALL");
            }}
            className="rounded-xl border border-cream/15 bg-obsidian px-2.5 py-2 text-xs text-cream focus:border-amberGlow focus:outline-none"
          >
            <option value="ALL">All Sectors</option>
            {sectors.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>

          <select
            value={unitFilter}
            disabled={sectorFilter === "ALL"}
            onChange={(e) => setUnitFilter(e.target.value)}
            className="rounded-xl border border-cream/15 bg-obsidian px-2.5 py-2 text-xs text-cream focus:border-amberGlow focus:outline-none disabled:opacity-50"
          >
            <option value="ALL">All Units</option>
            {unitsForFilter.map((u) => (
              <option key={u} value={u}>
                {u}
              </option>
            ))}
          </select>

          <select
            value={classFilter}
            onChange={(e) => setClassFilter(e.target.value)}
            className="rounded-xl border border-cream/15 bg-obsidian px-2.5 py-2 text-xs text-cream focus:border-amberGlow focus:outline-none"
          >
            <option value="ALL">All Classes</option>
            {config.registration.classes.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <select
            value={streamFilter}
            onChange={(e) => setStreamFilter(e.target.value)}
            className="rounded-xl border border-cream/15 bg-obsidian px-2.5 py-2 text-xs text-cream focus:border-amberGlow focus:outline-none"
          >
            <option value="ALL">All Streams</option>
            {config.registration.streams.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>

          <select
            value={checkinFilter}
            onChange={(e) => setCheckinFilter(e.target.value)}
            className="rounded-xl border border-cream/15 bg-obsidian px-2.5 py-2 text-xs text-cream focus:border-amberGlow focus:outline-none"
          >
            <option value="ALL">All Status</option>
            <option value="IN">Checked In</option>
            <option value="PENDING">Pending</option>
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="rounded-xl border border-cream/15 bg-obsidian px-2.5 py-2 text-xs text-cream focus:border-amberGlow focus:outline-none"
          >
            <option value="newest">Sort: Newest</option>
            <option value="oldest">Sort: Oldest</option>
            <option value="name">Sort: Name A–Z</option>
            <option value="xp">Sort: Highest XP</option>
            <option value="pass">Sort: Pass Code</option>
          </select>
        </div>

        <p className="text-[11px] text-cream/50">
          Showing <strong className="font-mono text-cream">{filtered.length}</strong> of{" "}
          <strong className="font-mono text-cream">{delegates.length}</strong> registered delegates
        </p>
      </div>

      {/* Desktop Table */}
      <div className="hidden overflow-hidden rounded-2xl border border-cream/10 bg-concrete/80 md:block">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[920px] text-left text-xs">
            <thead>
              <tr className="border-b border-cream/10 bg-obsidian/60 text-[10px] uppercase tracking-wider text-cream/50">
                <th className="p-3.5">Pass</th>
                <th className="p-3.5">Delegate</th>
                <th className="p-3.5">Class / Stream</th>
                <th className="p-3.5">School</th>
                <th className="p-3.5">Sector / Unit</th>
                <th className="p-3.5">XP</th>
                <th className="p-3.5">Status</th>
                <th className="p-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-cream/5">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-sm text-cream/45">
                    No matching delegates found.
                  </td>
                </tr>
              ) : (
                filtered.map((row) => (
                  <tr key={row.id} className="transition hover:bg-obsidian/45">
                    <td className="p-3.5 font-mono font-bold text-amberGlow">
                      {row.pass_code}
                      {row.referred_by && (
                        <span className="mt-0.5 block text-[10px] font-normal text-cream/40">
                          Ref: {row.referred_by}
                        </span>
                      )}
                    </td>
                    <td className="p-3.5">
                      <p className="font-semibold text-cream">{row.full_name}</p>
                      <p className="font-mono text-[11px] text-cream/60">{row.phone}</p>
                    </td>
                    <td className="p-3.5">
                      <p className="text-cream/90">{row.class_level}</p>
                      <p className="text-[11px] text-cream/50">{row.stream}</p>
                    </td>
                    <td className="max-w-[180px] p-3.5 text-cream/80">{row.school_name}</td>
                    <td className="p-3.5">
                      <p className="text-cream/90">{row.sector}</p>
                      <p className="text-[11px] text-cream/50">{row.unit}</p>
                    </td>
                    <td className="p-3.5">
                      <button
                        type="button"
                        onClick={() => {
                          setXpTarget(row);
                          setXpDelta("10");
                          setXpNote("");
                        }}
                        className="inline-flex items-center gap-1 rounded-full bg-amberGlow/15 px-2.5 py-1 font-mono font-bold text-amberGlow transition hover:bg-amberGlow/25"
                        title="Adjust XP"
                      >
                        <Zap className="h-3 w-3 fill-current" />
                        {row.xp}
                      </button>
                    </td>
                    <td className="p-3.5">
                      <button
                        type="button"
                        disabled={busyId === row.id}
                        onClick={() => handleToggleCheckin(row)}
                        className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider transition ${
                          row.checked_in
                            ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-300"
                            : "border-cream/15 bg-obsidian text-cream/55 hover:border-amberGlow/40"
                        }`}
                      >
                        {row.checked_in ? (
                          <>
                            <CheckCircle2 className="h-3 w-3" /> In
                          </>
                        ) : (
                          <>
                            <Clock className="h-3 w-3" /> Pending
                          </>
                        )}
                      </button>
                      <p className="mt-1 text-[10px] text-cream/35">
                        {formatIST(row.created_at)}
                      </p>
                    </td>
                    <td className="p-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEditModal(row)}
                          className="rounded-lg border border-cream/15 bg-obsidian p-1.5 text-cream/75 hover:border-amberGlow hover:text-amberGlow"
                          title="Edit"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={busyId === row.id}
                          onClick={() => handleDelete(row)}
                          className="rounded-lg border border-crimson/30 bg-crimson/10 p-1.5 text-red-300 hover:bg-crimson/20"
                          title="Delete"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile Cards */}
      <div className="space-y-3 md:hidden">
        {filtered.length === 0 ? (
          <div className="rounded-2xl border border-cream/10 bg-concrete/80 p-6 text-center text-sm text-cream/45">
            No matching delegates found.
          </div>
        ) : (
          filtered.map((row) => (
            <div
              key={row.id}
              className="rounded-2xl border border-cream/10 bg-concrete/85 p-4 space-y-2.5"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="font-mono text-[11px] font-bold text-amberGlow">
                    {row.pass_code}
                  </span>
                  <h3 className="font-display text-base font-bold text-cream">
                    {row.full_name}
                  </h3>
                  <p className="font-mono text-xs text-cream/65">{row.phone}</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setXpTarget(row);
                    setXpDelta("10");
                    setXpNote("");
                  }}
                  className="inline-flex shrink-0 items-center gap-1 rounded-full bg-amberGlow/15 px-2.5 py-1 font-mono text-xs font-bold text-amberGlow"
                >
                  <Zap className="h-3 w-3 fill-current" />
                  {row.xp}
                </button>
              </div>

              <div className="space-y-0.5 text-xs text-cream/70">
                <p>
                  {row.class_level} · {row.stream}
                </p>
                <p>{row.school_name}</p>
                <p className="text-cream/55">
                  {row.sector} Sector · {row.unit} Unit
                </p>
              </div>

              <div className="flex items-center justify-between border-t border-cream/10 pt-2.5">
                <button
                  type="button"
                  disabled={busyId === row.id}
                  onClick={() => handleToggleCheckin(row)}
                  className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-[10px] font-bold uppercase tracking-wider ${
                    row.checked_in
                      ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-300"
                      : "border-cream/15 bg-obsidian text-cream/60"
                  }`}
                >
                  {row.checked_in ? "Checked In" : "Mark Checked In"}
                </button>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => openEditModal(row)}
                    className="rounded-lg border border-cream/15 bg-obsidian p-2 text-cream/75"
                    aria-label="Edit delegate"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={busyId === row.id}
                    onClick={() => handleDelete(row)}
                    className="rounded-lg border border-crimson/30 bg-crimson/10 p-2 text-red-300"
                    aria-label="Delete delegate"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Edit Delegate Modal */}
      {editing && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onClick={() => setEditing(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-cream/15 bg-concrete p-5 sm:p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-widest text-amberGlow">
                  {editing.pass_code}
                </p>
                <h3 className="font-display text-lg font-bold text-cream">Edit Delegate</h3>
              </div>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="rounded-xl border border-cream/15 bg-obsidian p-2 text-cream/70"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="mt-4 space-y-3">
              <div>
                <label className="mb-1 block text-xs text-cream/65">Full Name</label>
                <input
                  required
                  value={editForm.full_name}
                  onChange={(e) => setEditForm({ ...editForm, full_name: e.target.value })}
                  className="w-full rounded-xl border border-cream/15 bg-obsidian px-3 py-2 text-sm text-cream focus:border-amberGlow focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-cream/65">Mobile Number</label>
                <input
                  required
                  value={editForm.phone}
                  onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                  className="w-full rounded-xl border border-cream/15 bg-obsidian px-3 py-2 font-mono text-sm text-cream focus:border-amberGlow focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs text-cream/65">Class</label>
                  <select
                    value={editForm.class_level}
                    onChange={(e) => setEditForm({ ...editForm, class_level: e.target.value })}
                    className="w-full rounded-xl border border-cream/15 bg-obsidian px-3 py-2 text-sm text-cream focus:border-amberGlow focus:outline-none"
                  >
                    {config.registration.classes.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs text-cream/65">Stream</label>
                  <select
                    value={editForm.stream}
                    onChange={(e) => setEditForm({ ...editForm, stream: e.target.value })}
                    className="w-full rounded-xl border border-cream/15 bg-obsidian px-3 py-2 text-sm text-cream focus:border-amberGlow focus:outline-none"
                  >
                    {config.registration.streams.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs text-cream/65">School Name</label>
                <input
                  required
                  value={editForm.school_name}
                  onChange={(e) => setEditForm({ ...editForm, school_name: e.target.value })}
                  className="w-full rounded-xl border border-cream/15 bg-obsidian px-3 py-2 text-sm text-cream focus:border-amberGlow focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs text-cream/65">Sector</label>
                  <input
                    required
                    value={editForm.sector}
                    onChange={(e) => setEditForm({ ...editForm, sector: e.target.value })}
                    className="w-full rounded-xl border border-cream/15 bg-obsidian px-3 py-2 text-sm text-cream focus:border-amberGlow focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-cream/65">Unit</label>
                  <input
                    required
                    value={editForm.unit}
                    onChange={(e) => setEditForm({ ...editForm, unit: e.target.value })}
                    className="w-full rounded-xl border border-cream/15 bg-obsidian px-3 py-2 text-sm text-cream focus:border-amberGlow focus:outline-none"
                  />
                </div>
              </div>
              <button
                type="submit"
                disabled={busyId === editing.id}
                className="w-full rounded-xl bg-amberGlow py-2.5 text-sm font-bold text-obsidian transition hover:brightness-110 disabled:opacity-60"
              >
                {busyId === editing.id ? "Saving..." : "Save Changes"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Adjust XP Modal */}
      {xpTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onClick={() => setXpTarget(null)}
        >
          <div
            className="w-full max-w-sm rounded-3xl border border-cream/15 bg-concrete p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-cream">Adjust XP</h3>
              <button
                type="button"
                onClick={() => setXpTarget(null)}
                className="rounded-xl border border-cream/15 bg-obsidian p-2 text-cream/70"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-1 text-xs text-cream/65">
              {xpTarget.full_name} ({xpTarget.pass_code}) · Current:{" "}
              <strong className="font-mono text-amberGlow">{xpTarget.xp} XP</strong>
            </p>
            <form onSubmit={handleXpSubmit} className="mt-4 space-y-3">
              <div>
                <label className="mb-1 block text-xs text-cream/65">
                  Points Delta (use negative to subtract)
                </label>
                <input
                  type="number"
                  required
                  value={xpDelta}
                  onChange={(e) => setXpDelta(e.target.value)}
                  className="w-full rounded-xl border border-cream/15 bg-obsidian px-3 py-2 font-mono text-sm text-cream focus:border-amberGlow focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-cream/65">Reason / Note</label>
                <input
                  type="text"
                  placeholder="e.g., Stage quiz bonus"
                  value={xpNote}
                  onChange={(e) => setXpNote(e.target.value)}
                  className="w-full rounded-xl border border-cream/15 bg-obsidian px-3 py-2 text-sm text-cream focus:border-amberGlow focus:outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={busyId === xpTarget.id}
                className="w-full rounded-xl bg-amberGlow py-2.5 text-sm font-bold text-obsidian disabled:opacity-60"
              >
                {busyId === xpTarget.id ? "Applying..." : "Apply XP Adjustment"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}