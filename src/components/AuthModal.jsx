import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  X,
  Zap,
  AlertCircle,
  CheckCircle2,
  ArrowRight,
  UserCheck,
  ChevronRight,
} from "lucide-react";
import { EVENT_CONFIG } from "../config/eventConfig";
import { useAuth } from "../context/AuthContext";

const OTHER_SCHOOL_VALUE = "__OTHER_SCHOOL__";
const OUTSIDE_SECTOR_VALUE = "Outside Thenhippalam";

export default function AuthModal() {
  const {
    authModalOpen,
    authMode,
    setAuthMode,
    closeAuth,
    referralCode,
    registerStudent,
    loginByPhone,
    selectAccount,
    openHub,
    isSupabaseConfigured,
  } = useAuth();

  const schoolOptions = EVENT_CONFIG.registration.schools || [];
  const baseSectorNames = Object.keys(EVENT_CONFIG.registration.sectors || {});
  const sectorNames = baseSectorNames.includes(OUTSIDE_SECTOR_VALUE)
    ? baseSectorNames
    : [...baseSectorNames, OUTSIDE_SECTOR_VALUE];

  const [form, setForm] = useState({
    fullName: "",
    phone: "",
    classLevel: EVENT_CONFIG.registration.classes[0],
    stream: "",
    schoolName: "",
    customSchool: "",
    sector: "",
    customSector: "",
    unit: "",
    customUnit: "",
    referralCode: "",
  });

  const [loginPhone, setLoginPhone] = useState("");
  const [matches, setMatches] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [successData, setSuccessData] = useState(null);

  useEffect(() => {
    if (authModalOpen) {
      setError("");
      setMatches(null);
      setSuccessData(null);
      setForm((prev) => ({
        ...prev,
        referralCode: referralCode || prev.referralCode,
      }));
    }
  }, [authModalOpen, authMode, referralCode]);

  const isOtherSchool = form.schoolName === OTHER_SCHOOL_VALUE;
  const isOutsideSector = form.sector === OUTSIDE_SECTOR_VALUE;

  const availableUnits =
    form.sector && !isOutsideSector
      ? EVENT_CONFIG.registration.sectors[form.sector] || ["Other"]
      : [];

  const handleSchoolChange = (value) => {
    setForm((prev) => ({
      ...prev,
      schoolName: value,
      customSchool: value === OTHER_SCHOOL_VALUE ? prev.customSchool : "",
    }));
  };

  const handleSectorChange = (sector) => {
    setForm((prev) => ({
      ...prev,
      sector,
      customSector: sector === OUTSIDE_SECTOR_VALUE ? prev.customSector : "",
      unit: "",
      customUnit: "",
    }));
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const finalSchoolName = (
      isOtherSchool ? form.customSchool : form.schoolName
    ).trim();
    const finalSector = (
      isOutsideSector ? form.customSector : form.sector
    ).trim();
    const finalUnit = (
      isOutsideSector || form.unit === "Other" ? form.customUnit : form.unit
    ).trim();

    if (!finalSchoolName) {
      setError("Please select or enter your school name.");
      return;
    }
    if (!finalSector) {
      setError("Please enter your sector name.");
      return;
    }
    if (!finalUnit) {
      setError("Please specify your unit name.");
      return;
    }

    setLoading(true);
    try {
      const result = await registerStudent({
        fullName: form.fullName,
        phone: form.phone,
        classLevel: form.classLevel,
        stream: form.stream,
        schoolName: finalSchoolName,
        sector: finalSector,
        unit: finalUnit,
        referralCode: form.referralCode,
      });
      setSuccessData(result);
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMatches(null);
    setLoading(true);
    try {
      const accounts = await loginByPhone(loginPhone);
      if (accounts.length === 0) {
        setError("No registration found for that mobile number yet.");
        setMatches([]);
      } else if (accounts.length === 1) {
        await selectAccount(accounts[0]);
        closeAuth();
        openHub();
      } else {
        setMatches(accounts);
      }
    } catch (err) {
      setError(err.message || "Could not look up that number.");
    } finally {
      setLoading(false);
    }
  };

  const handlePickAccount = async (account) => {
    setLoading(true);
    try {
      await selectAccount(account);
      closeAuth();
      openHub();
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {authModalOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[80] flex items-end justify-center bg-black/75 p-0 backdrop-blur-sm sm:items-center sm:p-4"
          onClick={closeAuth}
        >
          <motion.div
            initial={{ y: 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 40, opacity: 0 }}
            transition={{ duration: 0.28, ease: "easeOut" }}
            onClick={(e) => e.stopPropagation()}
            className="relative max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-3xl border border-cream/15 bg-concrete p-5 shadow-2xl sm:rounded-3xl sm:p-6"
          >
            <span className="absolute inset-x-0 top-0 h-[3px] spectrum-bar" />

            {/* Top Bar */}
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-amberGlow">
                  {EVENT_CONFIG.shortTitle} · {EVENT_CONFIG.theme}
                </p>
                <h2 className="mt-1 font-display text-2xl font-bold text-cream">
                  {successData
                    ? successData.already_registered
                      ? "Welcome Back!"
                      : "You’re In!"
                    : authMode === "register"
                    ? "Student Registration"
                    : "Student Login"}
                </h2>
              </div>
              <button
                type="button"
                onClick={closeAuth}
                aria-label="Close modal"
                className="rounded-xl border border-cream/15 bg-obsidian p-2 text-cream/70 transition hover:text-cream"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {!isSupabaseConfigured && (
              <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-amberGlow/40 bg-amberGlow/10 p-3 text-xs leading-relaxed text-amberGlow">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>
                  Preview mode: add <code>VITE_SUPABASE_URL</code> and{" "}
                  <code>VITE_SUPABASE_ANON_KEY</code> to <code>.env.local</code> to activate live
                  registrations.
                </span>
              </div>
            )}

            {/* Success View */}
            {successData ? (
              <div className="mt-6 space-y-5 text-center">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-amberGlow/15 text-amberGlow shadow-amber">
                  <CheckCircle2 className="h-9 w-9" />
                </div>
                <div>
                  <p className="text-sm text-cream/70">
                    {successData.already_registered
                      ? "We found your existing registration and logged you back in."
                      : `Registered successfully for ${EVENT_CONFIG.title}!`}
                  </p>
                  <div className="mx-auto mt-4 inline-flex items-center gap-2 rounded-full bg-amberGlow px-4 py-1.5 font-mono text-sm font-bold text-obsidian">
                    <Zap className="h-4 w-4 fill-current" />
                    {successData.already_registered
                      ? `${successData.student.xp} XP Balance`
                      : `+${EVENT_CONFIG.xp.registrationBonus} XP Earned`}
                  </div>
                </div>

                <div className="rounded-2xl border border-cream/15 bg-obsidian/70 p-4 text-left">
                  <div className="flex items-center justify-between">
                    <span className="text-xs uppercase tracking-widest text-cream/50">
                      Pass Code
                    </span>
                    <span className="font-mono text-base font-bold text-amberGlow">
                      {successData.student.pass_code}
                    </span>
                  </div>
                  <p className="mt-2 font-display text-lg font-bold text-cream">
                    {successData.student.full_name}
                  </p>
                  <p className="text-xs text-cream/60">
                    {successData.student.class_level} · {successData.student.stream} ·{" "}
                    {successData.student.school_name}
                  </p>
                  <p className="mt-1 text-xs text-cream/50">
                    {successData.student.sector} Sector · {successData.student.unit} Unit
                  </p>
                </div>

                <div className="space-y-2.5">
                  {EVENT_CONFIG.whatsappGroupUrl?.trim() && (
                    <a
                      href={EVENT_CONFIG.whatsappGroupUrl.trim()}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex w-full items-center justify-center gap-2.5 rounded-xl bg-emerald-600 py-3.5 text-sm font-bold text-white shadow-lg shadow-emerald-950/50 transition hover:bg-emerald-500"
                    >
                      <svg
                        width="18"
                        height="18"
                        viewBox="0 0 24 24"
                        fill="currentColor"
                        aria-hidden="true"
                      >
                        <path d="M20.52 3.48A11.86 11.86 0 0 0 12.06 0C5.5 0 .16 5.34.16 11.9c0 2.1.55 4.15 1.6 5.96L0 24l6.33-1.66a11.88 11.88 0 0 0 5.73 1.46h.01c6.55 0 11.9-5.34 11.9-11.9 0-3.18-1.24-6.17-3.45-8.42zM12.07 21.79h-.01a9.87 9.87 0 0 1-5.03-1.38l-.36-.21-3.75.98 1-3.66-.24-.38a9.85 9.85 0 0 1-1.51-5.24c0-5.45 4.44-9.89 9.9-9.89 2.64 0 5.13 1.03 7 2.9a9.82 9.82 0 0 1 2.89 7c0 5.45-4.44 9.88-9.89 9.88zm5.42-7.41c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.16-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.48-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.61-.92-2.21-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.08c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.23 1.36.2 1.87.12.57-.08 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35z" />
                      </svg>
                      Join WhatsApp Group for Updates
                    </a>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      closeAuth();
                      openHub();
                    }}
                    className="flex w-full items-center justify-center gap-2 rounded-xl border border-cream/20 bg-obsidian/70 py-3 text-sm font-bold text-cream transition hover:border-amberGlow hover:text-amberGlow"
                  >
                    Open My Student Hub
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ) : (
              <>
                {/* Mode Switch */}
                <div className="mt-4 grid grid-cols-2 rounded-xl bg-obsidian p-1">
                  <button
                    type="button"
                    onClick={() => {
                      setAuthMode("register");
                      setError("");
                      setMatches(null);
                    }}
                    className={`rounded-lg py-2 text-xs font-bold uppercase tracking-wider transition ${
                      authMode === "register"
                        ? "bg-amberGlow text-obsidian"
                        : "text-cream/60 hover:text-cream"
                    }`}
                  >
                    Register (+{EVENT_CONFIG.xp.registrationBonus} XP)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAuthMode("login");
                      setError("");
                    }}
                    className={`rounded-lg py-2 text-xs font-bold uppercase tracking-wider transition ${
                      authMode === "login"
                        ? "bg-amberGlow text-obsidian"
                        : "text-cream/60 hover:text-cream"
                    }`}
                  >
                    Student Login
                  </button>
                </div>

                {error && (
                  <div className="mt-4 flex items-start gap-2 rounded-xl border border-crimson/40 bg-crimson/15 p-3 text-xs text-red-200">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-crimson" />
                    <span>{error}</span>
                  </div>
                )}

                {authMode === "register" ? (
                  <form onSubmit={handleRegisterSubmit} className="mt-5 space-y-4">
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-cream/70">
                        Full Name *
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="e.g., Muhammed Adil"
                        value={form.fullName}
                        onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                        className="w-full rounded-xl border border-cream/15 bg-obsidian px-3.5 py-2.5 text-sm text-cream placeholder:text-cream/30 focus:border-amberGlow focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-cream/70">
                        Mobile Number (WhatsApp) *
                      </label>
                      <input
                        type="tel"
                        required
                        inputMode="numeric"
                        placeholder="10-digit mobile number"
                        value={form.phone}
                        onChange={(e) => setForm({ ...form, phone: e.target.value })}
                        className="w-full rounded-xl border border-cream/15 bg-obsidian px-3.5 py-2.5 text-sm text-cream placeholder:text-cream/30 focus:border-amberGlow focus:outline-none"
                      />
                    </div>

                    {/* Class Selector */}
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-cream/70">
                        Class *
                      </label>
                      <div className="grid grid-cols-2 gap-2.5">
                        {EVENT_CONFIG.registration.classes.map((cls) => (
                          <button
                            key={cls}
                            type="button"
                            onClick={() => setForm({ ...form, classLevel: cls })}
                            className={`rounded-xl border py-2.5 text-sm font-semibold transition ${
                              form.classLevel === cls
                                ? "border-amberGlow bg-amberGlow/15 text-amberGlow"
                                : "border-cream/15 bg-obsidian text-cream/70 hover:border-cream/30"
                            }`}
                          >
                            {cls}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Stream */}
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-cream/70">
                        Stream *
                      </label>
                      <select
                        required
                        value={form.stream}
                        onChange={(e) => setForm({ ...form, stream: e.target.value })}
                        className={`w-full rounded-xl border border-cream/15 bg-obsidian px-3.5 py-2.5 text-sm focus:border-amberGlow focus:outline-none ${
                          form.stream ? "text-cream" : "text-cream/40"
                        }`}
                      >
                        <option value="" disabled className="bg-obsidian text-cream/40">
                          Select your stream
                        </option>
                        {EVENT_CONFIG.registration.streams.map((s) => (
                          <option key={s} value={s} className="bg-obsidian text-cream">
                            {s}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* School Name (Dropdown + Manual Entry Option) */}
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-cream/70">
                        School Name *
                      </label>
                      <select
                        required
                        value={form.schoolName}
                        onChange={(e) => handleSchoolChange(e.target.value)}
                        className={`w-full rounded-xl border border-cream/15 bg-obsidian px-3.5 py-2.5 text-sm focus:border-amberGlow focus:outline-none ${
                          form.schoolName ? "text-cream" : "text-cream/40"
                        }`}
                      >
                        <option value="" disabled className="bg-obsidian text-cream/40">
                          Select your school
                        </option>
                        {schoolOptions.map((school) => (
                          <option key={school} value={school} className="bg-obsidian text-cream">
                            {school}
                          </option>
                        ))}
                        <option
                          value={OTHER_SCHOOL_VALUE}
                          className="bg-obsidian text-amberGlow"
                        >
                          Other (Not in list — type manually)
                        </option>
                      </select>

                      {isOtherSchool && (
                        <input
                          type="text"
                          required
                          autoFocus
                          placeholder="Type your Higher Secondary School name"
                          value={form.customSchool}
                          onChange={(e) =>
                            setForm({ ...form, customSchool: e.target.value })
                          }
                          className="mt-2.5 w-full rounded-xl border border-amberGlow/40 bg-obsidian px-3.5 py-2.5 text-sm text-cream placeholder:text-cream/35 focus:border-amberGlow focus:outline-none"
                        />
                      )}
                    </div>

                    {/* Sector & Dependent Unit (or Manual Inputs for Outside Thenhippalam) */}
                    {isOutsideSector ? (
                      <div className="space-y-3">
                        <div>
                          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-cream/70">
                            Sector *
                          </label>
                          <select
                            required
                            value={form.sector}
                            onChange={(e) => handleSectorChange(e.target.value)}
                            className="w-full rounded-xl border border-amberGlow/40 bg-obsidian px-3.5 py-2.5 text-sm text-cream focus:border-amberGlow focus:outline-none"
                          >
                            <option value="" disabled className="bg-obsidian text-cream/40">
                              Select Sector
                            </option>
                            {sectorNames.map((sec) => (
                              <option
                                key={sec}
                                value={sec}
                                className={`bg-obsidian ${
                                  sec === OUTSIDE_SECTOR_VALUE
                                    ? "text-amberGlow"
                                    : "text-cream"
                                }`}
                              >
                                {sec}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className="grid gap-3 sm:grid-cols-2">
                          <div>
                            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-amberGlow/90">
                              Enter Sector Name *
                            </label>
                            <input
                              type="text"
                              required
                              autoFocus
                              placeholder="Type your sector name"
                              value={form.customSector}
                              onChange={(e) =>
                                setForm({ ...form, customSector: e.target.value })
                              }
                              className="w-full rounded-xl border border-amberGlow/40 bg-obsidian px-3.5 py-2.5 text-sm text-cream placeholder:text-cream/35 focus:border-amberGlow focus:outline-none"
                            />
                          </div>

                          <div>
                            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-amberGlow/90">
                              Enter Unit Name *
                            </label>
                            <input
                              type="text"
                              required
                              placeholder="Type your unit name"
                              value={form.customUnit}
                              onChange={(e) =>
                                setForm({ ...form, customUnit: e.target.value })
                              }
                              className="w-full rounded-xl border border-amberGlow/40 bg-obsidian px-3.5 py-2.5 text-sm text-cream placeholder:text-cream/35 focus:border-amberGlow focus:outline-none"
                            />
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        <div className="grid gap-3 sm:grid-cols-2">
                          <div>
                            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-cream/70">
                              Sector *
                            </label>
                            <select
                              required
                              value={form.sector}
                              onChange={(e) => handleSectorChange(e.target.value)}
                              className={`w-full rounded-xl border border-cream/15 bg-obsidian px-3.5 py-2.5 text-sm focus:border-amberGlow focus:outline-none ${
                                form.sector ? "text-cream" : "text-cream/40"
                              }`}
                            >
                              <option value="" disabled className="bg-obsidian text-cream/40">
                                Select Sector
                              </option>
                              {sectorNames.map((sec) => (
                                <option
                                  key={sec}
                                  value={sec}
                                  className={`bg-obsidian ${
                                    sec === OUTSIDE_SECTOR_VALUE
                                      ? "text-amberGlow"
                                      : "text-cream"
                                  }`}
                                >
                                  {sec}
                                </option>
                              ))}
                            </select>
                          </div>

                          <div>
                            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-cream/70">
                              Unit *
                            </label>
                            <select
                              required
                              disabled={!form.sector}
                              value={form.unit}
                              onChange={(e) =>
                                setForm({ ...form, unit: e.target.value, customUnit: "" })
                              }
                              className={`w-full rounded-xl border border-cream/15 bg-obsidian px-3.5 py-2.5 text-sm focus:border-amberGlow focus:outline-none disabled:cursor-not-allowed disabled:opacity-50 ${
                                form.unit ? "text-cream" : "text-cream/40"
                              }`}
                            >
                              <option value="" disabled className="bg-obsidian text-cream/40">
                                Select Unit
                              </option>
                              {availableUnits.map((u) => (
                                <option key={u} value={u} className="bg-obsidian text-cream">
                                  {u}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>

                        {form.unit === "Other" && (
                          <div>
                            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-amberGlow/90">
                              Specify Unit Name *
                            </label>
                            <input
                              type="text"
                              required
                              autoFocus
                              placeholder="Type your unit name"
                              value={form.customUnit}
                              onChange={(e) =>
                                setForm({ ...form, customUnit: e.target.value })
                              }
                              className="w-full rounded-xl border border-amberGlow/40 bg-obsidian px-3.5 py-2.5 text-sm text-cream placeholder:text-cream/35 focus:border-amberGlow focus:outline-none"
                            />
                          </div>
                        )}
                      </div>
                    )}

                    {/* Optional Referral Code */}
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-cream/55">
                        Referral Code (Optional)
                      </label>
                      <input
                        type="text"
                        placeholder="e.g., HSB-1001"
                        value={form.referralCode}
                        onChange={(e) =>
                          setForm({ ...form, referralCode: e.target.value.toUpperCase() })
                        }
                        className="w-full rounded-xl border border-cream/10 bg-obsidian px-3.5 py-2 font-mono text-sm uppercase text-cream placeholder:text-cream/25 focus:border-amberGlow focus:outline-none"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={loading}
                      className="flex w-full items-center justify-center gap-2 rounded-xl bg-amberGlow py-3 text-sm font-bold uppercase tracking-wider text-obsidian shadow-amber transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {loading ? (
                        "Submitting..."
                      ) : (
                        <>
                          <Zap className="h-4 w-4 fill-current" />
                          Register & Earn +{EVENT_CONFIG.xp.registrationBonus} XP
                        </>
                      )}
                    </button>
                  </form>
                ) : (
                  <div className="mt-5 space-y-4">
                    <form onSubmit={handleLoginSubmit} className="space-y-4">
                      <div>
                        <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-cream/70">
                          Registered Mobile Number
                        </label>
                        <input
                          type="tel"
                          required
                          inputMode="numeric"
                          placeholder="Enter 10-digit mobile number"
                          value={loginPhone}
                          onChange={(e) => setLoginPhone(e.target.value)}
                          className="w-full rounded-xl border border-cream/15 bg-obsidian px-3.5 py-3 text-sm text-cream placeholder:text-cream/30 focus:border-amberGlow focus:outline-none"
                        />
                        <p className="mt-1.5 text-[11px] text-cream/45">
                          Once logged in, your browser stays signed in until you tap Logout.
                        </p>
                      </div>

                      <button
                        type="submit"
                        disabled={loading}
                        className="flex w-full items-center justify-center gap-2 rounded-xl bg-amberGlow py-3 text-sm font-bold uppercase tracking-wider text-obsidian shadow-amber transition hover:brightness-110 disabled:opacity-60"
                      >
                        {loading ? "Checking..." : "Find My Account"}
                      </button>
                    </form>

                    {/* Shared-phone number selector */}
                    {matches && matches.length > 1 && (
                      <div className="space-y-2 border-t border-cream/10 pt-4">
                        <p className="flex items-center gap-1.5 text-xs font-semibold text-amberGlow">
                          <UserCheck className="h-4 w-4" />
                          Multiple students share this number. Select your name:
                        </p>
                        {matches.map((acc) => (
                          <button
                            key={acc.id}
                            type="button"
                            onClick={() => handlePickAccount(acc)}
                            className="flex w-full items-center justify-between rounded-xl border border-cream/15 bg-obsidian p-3 text-left transition hover:border-amberGlow"
                          >
                            <div>
                              <p className="font-display text-sm font-bold text-cream">
                                {acc.full_name}
                              </p>
                              <p className="text-[11px] text-cream/55">
                                {acc.class_level} · {acc.sector} / {acc.unit}
                              </p>
                            </div>
                            <span className="flex items-center gap-1 font-mono text-xs font-bold text-amberGlow">
                              {acc.xp} XP
                              <ChevronRight className="h-4 w-4" />
                            </span>
                          </button>
                        ))}
                      </div>
                    )}

                    {matches && matches.length === 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          setForm((prev) => ({ ...prev, phone: loginPhone }));
                          setAuthMode("register");
                          setError("");
                        }}
                        className="w-full rounded-xl border border-cream/20 py-2.5 text-xs font-semibold text-cream transition hover:border-amberGlow hover:text-amberGlow"
                      >
                        Register This Number Now (+{EVENT_CONFIG.xp.registrationBonus} XP) →
                      </button>
                    )}
                  </div>
                )}
              </>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}