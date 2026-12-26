import React, { useMemo, useState } from "react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import {
  Users,
  CheckCircle2,
  TrendingUp,
  Zap,
  School,
  Layers,
  Copy,
  Check,
  X,
} from "lucide-react";
import { useEventConfig } from "../../context/ConfigContext";
import { buildSectorWhatsAppMessage, getISTDateKey } from "../adminUtils";

const PIE_COLORS = ["#E89D24", "#0EA5E9", "#9333EA", "#D62828", "#10B981"];

function WhatsAppIcon({ className = "h-4 w-4" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M20.52 3.48A11.86 11.86 0 0 0 12.06 0C5.5 0 .16 5.34.16 11.9c0 2.1.55 4.15 1.6 5.96L0 24l6.33-1.66a11.88 11.88 0 0 0 5.73 1.46h.01c6.55 0 11.9-5.34 11.9-11.9 0-3.18-1.24-6.17-3.45-8.42zM12.07 21.79h-.01a9.87 9.87 0 0 1-5.03-1.38l-.36-.21-3.75.98 1-3.66-.24-.38a9.85 9.85 0 0 1-1.51-5.24c0-5.45 4.44-9.89 9.9-9.89 2.64 0 5.13 1.03 7 2.9a9.82 9.82 0 0 1 2.89 7c0 5.45-4.44 9.88-9.89 9.88zm5.42-7.41c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.16-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.48-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.61-.92-2.21-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.08c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.23 1.36.2 1.87.12.57-.08 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35z" />
    </svg>
  );
}

export default function DashboardPage({ delegates, onOpenDelegatesForSector }) {
  const { config } = useEventConfig();
  const [shareOpen, setShareOpen] = useState(false);
  const [includeUnits, setIncludeUnits] = useState(false);
  const [includeCheckin, setIncludeCheckin] = useState(false);
  const [includeClassSplit, setIncludeClassSplit] = useState(true);
  const [customMessage, setCustomMessage] = useState(null);
  const [copied, setCopied] = useState(false);

  const analytics = useMemo(() => {
    const total = delegates.length;
    const checkedIn = delegates.filter((d) => d.checked_in).length;
    const totalXp = delegates.reduce((sum, d) => sum + (Number(d.xp) || 0), 0);
    const todayKey = getISTDateKey(new Date());
    const todayCount = delegates.filter((d) => getISTDateKey(d.created_at) === todayKey).length;

    const schoolMap = new Map();
    const classMap = new Map();
    const streamMap = new Map();
    const dayMap = new Map();
    const sectorMap = new Map();

    // Seed all configured sectors so 0-registration sectors still appear in status reports
    Object.keys(config.registration.sectors || {}).forEach((sec) => {
      sectorMap.set(sec, {
        sector: sec,
        count: 0,
        checkedIn: 0,
        plusOne: 0,
        plusTwo: 0,
        target: Number(config.sectorTargets?.[sec] || 0),
        unitMap: new Map(),
      });
    });

    for (const d of delegates) {
      // School
      const schoolKey = (d.school_name || "Unknown").trim();
      schoolMap.set(schoolKey, (schoolMap.get(schoolKey) || 0) + 1);

      // Class
      const clsKey = d.class_level || "Other";
      classMap.set(clsKey, (classMap.get(clsKey) || 0) + 1);

      // Stream
      const stKey = d.stream || "Other";
      streamMap.set(stKey, (streamMap.get(stKey) || 0) + 1);

      // Day trend
      const dayKey = getISTDateKey(d.created_at);
      if (dayKey) dayMap.set(dayKey, (dayMap.get(dayKey) || 0) + 1);

      // Sector + Unit
      const secKey = d.sector || "Other";
      if (!sectorMap.has(secKey)) {
        sectorMap.set(secKey, {
          sector: secKey,
          count: 0,
          checkedIn: 0,
          plusOne: 0,
          plusTwo: 0,
          target: Number(config.sectorTargets?.[secKey] || 0),
          unitMap: new Map(),
        });
      }
      const bucket = sectorMap.get(secKey);
      bucket.count += 1;
      if (d.checked_in) bucket.checkedIn += 1;
      if (d.class_level === "Plus One") bucket.plusOne += 1;
      if (d.class_level === "Plus Two") bucket.plusTwo += 1;
      const unitKey = d.unit || "Other";
      bucket.unitMap.set(unitKey, (bucket.unitMap.get(unitKey) || 0) + 1);
    }

    const sectorRows = Array.from(sectorMap.values())
      .map((s) => ({
        sector: s.sector,
        count: s.count,
        checkedIn: s.checkedIn,
        plusOne: s.plusOne,
        plusTwo: s.plusTwo,
        target: s.target,
        sharePct: total > 0 ? Math.round((s.count / total) * 100) : 0,
        units: Array.from(s.unitMap.entries())
          .map(([name, count]) => ({ name, count }))
          .sort((a, b) => b.count - a.count),
      }))
      .sort((a, b) => b.count - a.count);

    const trendData = Array.from(dayMap.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([day, count]) => ({
        day: day.slice(5), // MM-DD
        registrations: count,
      }));

    const classData = Array.from(classMap.entries()).map(([name, value]) => ({
      name,
      value,
    }));

    const streamData = Array.from(streamMap.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count);

    const topSchools = Array.from(schoolMap.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 8);

    return {
      total,
      checkedIn,
      checkedInPct: total > 0 ? Math.round((checkedIn / total) * 100) : 0,
      todayCount,
      totalXp,
      schoolCount: schoolMap.size,
      activeSectors: sectorRows.filter((s) => s.count > 0).length,
      sectorRows,
      trendData,
      classData,
      streamData,
      topSchools,
    };
  }, [delegates, config.registration.sectors, config.sectorTargets]);

  const generatedMessage = useMemo(
    () =>
      buildSectorWhatsAppMessage({
        config,
        delegates,
        sectorRows: analytics.sectorRows,
        includeUnits,
        includeCheckin,
        includeClassSplit,
      }),
    [config, delegates, analytics.sectorRows, includeUnits, includeCheckin, includeClassSplit]
  );

  const messageText = customMessage !== null ? customMessage : generatedMessage;

  const openShareModal = () => {
    setCustomMessage(null);
    setCopied(false);
    setShareOpen(true);
  };

  const handleCopyMessage = async () => {
    try {
      await navigator.clipboard.writeText(messageText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  const kpis = [
    {
      label: "Total Registered",
      value: analytics.total,
      sub: `${analytics.todayCount} today`,
      icon: Users,
      accent: "text-amberGlow",
    },
    {
      label: "Checked In",
      value: analytics.checkedIn,
      sub: `${analytics.checkedInPct}% of total`,
      icon: CheckCircle2,
      accent: "text-emerald-400",
    },
    {
      label: "Schools Joined",
      value: analytics.schoolCount,
      sub: `${analytics.activeSectors} active sectors`,
      icon: School,
      accent: "text-sky-400",
    },
    {
      label: "Total Aura XP",
      value: analytics.totalXp,
      sub: analytics.total ? `Avg ${Math.round(analytics.totalXp / analytics.total)} XP` : "Avg 0 XP",
      icon: Zap,
      accent: "text-amberGlow",
    },
  ];

  const tooltipStyle = {
    backgroundColor: "#18191D",
    border: "1px solid rgba(244,242,236,0.16)",
    borderRadius: "12px",
    color: "#F4F2EC",
    fontSize: "12px",
  };

  return (
    <div className="space-y-6">
      {/* Top Action Strip */}
      <div className="flex flex-col justify-between gap-3 rounded-2xl border border-cream/10 bg-concrete/70 p-4 sm:flex-row sm:items-center">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-amberGlow">
            Live Snapshot
          </p>
          <p className="mt-0.5 text-sm text-cream/75">
            {analytics.total} delegates across {analytics.activeSectors} sectors &{" "}
            {analytics.schoolCount} schools
          </p>
        </div>
        <button
          type="button"
          onClick={openShareModal}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-emerald-500"
        >
          <WhatsAppIcon className="h-4 w-4" />
          Share Sector Status on WhatsApp
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.label}
              className="rounded-2xl border border-cream/10 bg-concrete/80 p-4 sm:p-5"
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-cream/55">
                  {kpi.label}
                </span>
                <Icon className={`h-4 w-4 ${kpi.accent}`} />
              </div>
              <p className="mt-2 font-mono text-2xl font-bold text-cream sm:text-3xl">
                {kpi.value}
              </p>
              <p className="mt-1 text-xs text-cream/50">{kpi.sub}</p>
            </div>
          );
        })}
      </div>

      {/* Charts Row */}
      <div className="grid gap-4 lg:grid-cols-12">
        {/* Daily Trend */}
        <div className="rounded-2xl border border-cream/10 bg-concrete/80 p-4 sm:p-5 lg:col-span-7">
          <div className="mb-4 flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-amberGlow" />
            <h2 className="font-display text-base font-bold text-cream">
              Daily Registration Trend
            </h2>
          </div>
          {analytics.trendData.length === 0 ? (
            <div className="flex h-[240px] items-center justify-center text-sm text-cream/40">
              No registrations yet.
            </div>
          ) : (
            <div className="h-[240px] w-full min-w-0">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={analytics.trendData}>
                  <defs>
                    <linearGradient id="regGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#E89D24" stopOpacity={0.5} />
                      <stop offset="95%" stopColor="#E89D24" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="rgba(244,242,236,0.07)" strokeDasharray="3 3" />
                  <XAxis dataKey="day" stroke="#9B968B" fontSize={11} />
                  <YAxis allowDecimals={false} stroke="#9B968B" fontSize={11} width={32} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Area
                    type="monotone"
                    dataKey="registrations"
                    name="Registrations"
                    stroke="#E89D24"
                    strokeWidth={2.5}
                    fill="url(#regGrad)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Class Split Pie */}
        <div className="rounded-2xl border border-cream/10 bg-concrete/80 p-4 sm:p-5 lg:col-span-5">
          <div className="mb-4 flex items-center gap-2">
            <Layers className="h-4 w-4 text-sky-400" />
            <h2 className="font-display text-base font-bold text-cream">Class Split</h2>
          </div>
          {analytics.classData.length === 0 ? (
            <div className="flex h-[240px] items-center justify-center text-sm text-cream/40">
              No data yet.
            </div>
          ) : (
            <div className="flex h-[240px] flex-col items-center justify-center">
              <div className="h-[180px] w-full min-w-0">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={analytics.classData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={48}
                      outerRadius={76}
                      paddingAngle={4}
                    >
                      {analytics.classData.map((entry, idx) => (
                        <Cell key={entry.name} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={tooltipStyle} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-2 flex flex-wrap justify-center gap-4 text-xs">
                {analytics.classData.map((c, idx) => (
                  <span key={c.name} className="inline-flex items-center gap-1.5 text-cream/80">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: PIE_COLORS[idx % PIE_COLORS.length] }}
                    />
                    {c.name}: <strong className="font-mono">{c.value}</strong>
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Sector-Wise Bar Chart + Status Table */}
      <div className="rounded-2xl border border-cream/10 bg-concrete/80 p-4 sm:p-5">
        <div className="mb-4 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-display text-base font-bold text-cream">
              Sector-Wise Registration Status
            </h2>
            <p className="text-xs text-cream/55">
              Tap any sector row to view its filtered delegates. Set optional sector targets in{" "}
              <span className="text-amberGlow">Public Settings</span>.
            </p>
          </div>
          <button
            type="button"
            onClick={openShareModal}
            className="inline-flex w-fit items-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3 py-1.5 text-xs font-semibold text-emerald-300 transition hover:bg-emerald-500/20"
          >
            <WhatsAppIcon className="h-3.5 w-3.5" />
            WhatsApp Status
          </button>
        </div>

        {/* Bar chart */}
        {analytics.sectorRows.length > 0 && (
          <div className="mb-5 h-[250px] w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={analytics.sectorRows} margin={{ top: 6, right: 8, left: -12, bottom: 24 }}>
                <CartesianGrid stroke="rgba(244,242,236,0.06)" strokeDasharray="3 3" vertical={false} />
                <XAxis
                  dataKey="sector"
                  stroke="#9B968B"
                  fontSize={11}
                  angle={-20}
                  textAnchor="end"
                  interval={0}
                />
                <YAxis allowDecimals={false} stroke="#9B968B" fontSize={11} />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar dataKey="count" name="Registered" fill="#E89D24" radius={[6, 6, 0, 0]} />
                <Bar dataKey="checkedIn" name="Checked In" fill="#10B981" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Responsive Table */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[540px] text-left text-sm">
            <thead>
              <tr className="border-b border-cream/10 text-[11px] uppercase tracking-wider text-cream/45">
                <th className="pb-2.5 pr-3">Sector</th>
                <th className="pb-2.5 px-3">Registered</th>
                <th className="pb-2.5 px-3">Progress / Share</th>
                <th className="pb-2.5 px-3">+1 / +2</th>
                <th className="pb-2.5 px-3">Units Active</th>
                <th className="pb-2.5 pl-3 text-right">Checked In</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-cream/5">
              {analytics.sectorRows.map((row) => {
                const pct =
                  row.target > 0
                    ? Math.min(100, Math.round((row.count / row.target) * 100))
                    : row.sharePct;
                return (
                  <tr
                    key={row.sector}
                    onClick={() => onOpenDelegatesForSector(row.sector)}
                    className="cursor-pointer transition hover:bg-obsidian/60"
                  >
                    <td className="py-3 pr-3 font-semibold text-cream">{row.sector}</td>
                    <td className="py-3 px-3 font-mono font-bold text-amberGlow">
                      {row.count}
                      {row.target > 0 && (
                        <span className="font-normal text-cream/45"> / {row.target}</span>
                      )}
                    </td>
                    <td className="py-3 px-3">
                      <div className="flex items-center gap-2">
                        <div className="h-2 w-24 overflow-hidden rounded-full bg-obsidian">
                          <div
                            className="h-full rounded-full spectrum-bar"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <span className="font-mono text-xs text-cream/65">{pct}%</span>
                      </div>
                    </td>
                    <td className="py-3 px-3 font-mono text-xs text-cream/70">
                      {row.plusOne} / {row.plusTwo}
                    </td>
                    <td className="py-3 px-3 font-mono text-xs text-cream/70">
                      {row.units.length}
                    </td>
                    <td className="py-3 pl-3 text-right font-mono text-xs font-semibold text-emerald-400">
                      {row.checkedIn}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Bottom Row: Streams & Top Schools */}
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border border-cream/10 bg-concrete/80 p-4 sm:p-5">
          <h2 className="mb-4 font-display text-base font-bold text-cream">
            Stream Breakdown
          </h2>
          {analytics.streamData.length === 0 ? (
            <p className="text-sm text-cream/40">No registrations yet.</p>
          ) : (
            <div className="space-y-3">
              {analytics.streamData.map((s) => {
                const pct = analytics.total
                  ? Math.round((s.count / analytics.total) * 100)
                  : 0;
                return (
                  <div key={s.name}>
                    <div className="mb-1 flex justify-between text-xs">
                      <span className="text-cream/85">{s.name}</span>
                      <span className="font-mono text-cream/60">
                        {s.count} ({pct}%)
                      </span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-obsidian">
                      <div
                        className="h-full rounded-full bg-sky-400/80"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-cream/10 bg-concrete/80 p-4 sm:p-5">
          <h2 className="mb-4 font-display text-base font-bold text-cream">
            Top Schools
          </h2>
          {analytics.topSchools.length === 0 ? (
            <p className="text-sm text-cream/40">No registrations yet.</p>
          ) : (
            <div className="space-y-3">
              {analytics.topSchools.map((s, idx) => {
                const max = analytics.topSchools[0]?.count || 1;
                const pct = Math.round((s.count / max) * 100);
                return (
                  <div key={s.name}>
                    <div className="mb-1 flex items-center justify-between gap-2 text-xs">
                      <span className="truncate text-cream/85">
                        {idx + 1}. {s.name}
                      </span>
                      <span className="shrink-0 font-mono font-bold text-amberGlow">
                        {s.count}
                      </span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-obsidian">
                      <div
                        className="h-full rounded-full bg-amberGlow/85"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* WhatsApp Share Modal */}
      {shareOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onClick={() => setShareOpen(false)}
        >
          <div
            className="relative w-full max-w-lg rounded-3xl border border-cream/15 bg-concrete p-5 shadow-2xl sm:p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-emerald-400">
                  WhatsApp Status Bulletin
                </p>
                <h3 className="mt-0.5 font-display text-xl font-bold text-cream">
                  Share Sector Status
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShareOpen(false)}
                className="rounded-xl border border-cream/15 bg-obsidian p-2 text-cream/70"
                aria-label="Close modal"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              {[
                {
                  label: "Include Unit Counts",
                  value: includeUnits,
                  toggle: () => {
                    setIncludeUnits((v) => !v);
                    setCustomMessage(null);
                  },
                },
                {
                  label: "Include Check-in",
                  value: includeCheckin,
                  toggle: () => {
                    setIncludeCheckin((v) => !v);
                    setCustomMessage(null);
                  },
                },
                {
                  label: "+1 / +2 Split",
                  value: includeClassSplit,
                  toggle: () => {
                    setIncludeClassSplit((v) => !v);
                    setCustomMessage(null);
                  },
                },
              ].map((opt) => (
                <button
                  key={opt.label}
                  type="button"
                  onClick={opt.toggle}
                  className={`rounded-full border px-3 py-1 text-xs font-semibold transition ${
                    opt.value
                      ? "border-emerald-500/50 bg-emerald-500/15 text-emerald-300"
                      : "border-cream/15 bg-obsidian text-cream/60"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <textarea
              rows={11}
              value={messageText}
              onChange={(e) => setCustomMessage(e.target.value)}
              className="mt-4 w-full rounded-2xl border border-cream/15 bg-obsidian p-3.5 font-mono text-xs leading-relaxed text-cream focus:border-amberGlow focus:outline-none"
            />

            <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
              <button
                type="button"
                onClick={handleCopyMessage}
                className="flex items-center justify-center gap-2 rounded-xl border border-cream/20 bg-obsidian py-2.5 text-xs font-bold uppercase tracking-wider text-cream transition hover:border-amberGlow hover:text-amberGlow"
              >
                {copied ? <Check className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}
                {copied ? "Copied!" : "Copy Text"}
              </button>
              <a
                href={`https://wa.me/?text=${encodeURIComponent(messageText)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 rounded-xl bg-emerald-600 py-2.5 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-emerald-500"
              >
                <WhatsAppIcon className="h-4 w-4" />
                Open in WhatsApp
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}