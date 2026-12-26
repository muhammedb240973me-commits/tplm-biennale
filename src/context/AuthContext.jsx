import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import { supabase, isSupabaseConfigured } from "../lib/supabase";
import { EVENT_CONFIG } from "../config/eventConfig";
import { useEventConfig } from "./ConfigContext";

const SESSION_KEY = "hsb_student_session_v1";
const REFERRAL_KEY = "hsb_referral_code_v1";

const AuthContext = createContext(null);

function readStoredStudent() {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [student, setStudent] = useState(readStoredStudent);
  const [referralCode, setReferralCode] = useState(() => {
    try {
      return localStorage.getItem(REFERRAL_KEY) || "";
    } catch {
      return "";
    }
  });
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState("register"); // "register" | "login"
  const [hubOpen, setHubOpen] = useState(false);
  const [stats, setStats] = useState({
    total_registered: 0,
    total_xp_awarded: 0,
    active_sectors: 0,
    schools_represented: 0,
  });

  const persistStudent = useCallback((profile) => {
    setStudent(profile);
    try {
      if (profile) {
        localStorage.setItem(SESSION_KEY, JSON.stringify(profile));
      } else {
        localStorage.removeItem(SESSION_KEY);
      }
    } catch {
      // Ignore storage quota issues on restricted browsers
    }
  }, []);

  const fetchStats = useCallback(async () => {
    if (!isSupabaseConfigured || !supabase) return;
    try {
      const { data, error } = await supabase.rpc("get_public_stats");
      if (!error && data) {
        setStats(data);
      }
    } catch {
      // Keep previous stats silently on transient network glitches
    }
  }, []);

  const refreshStudent = useCallback(
    async (explicitPassCode) => {
      const code = explicitPassCode || student?.pass_code;
      if (!code || !isSupabaseConfigured || !supabase) return null;
      try {
        const { data, error } = await supabase.rpc("get_student_by_pass", {
          p_pass_code: code,
        });
        if (!error && data) {
          persistStudent(data);
          return data;
        }
      } catch {
        // Stay logged in with cached data when offline
      }
      return null;
    },
    [student?.pass_code, persistStudent]
  );

  // Capture ?ref=HSB-XXXX and handle deep links like /register or /login
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const refParam = params.get("ref");
    if (refParam) {
      const cleaned = refParam.trim().toUpperCase();
      setReferralCode(cleaned);
      try {
        localStorage.setItem(REFERRAL_KEY, cleaned);
      } catch {
        // ignore
      }
    }

    const path = window.location.pathname.toLowerCase();
    if (path === "/register") {
      setAuthMode("register");
      setAuthModalOpen(true);
    } else if (path === "/login") {
      setAuthMode("login");
      setAuthModalOpen(true);
    }
  }, []);

  // Load aggregate stats + silently sync student XP on launch
  useEffect(() => {
    fetchStats();
    if (student?.pass_code) {
      refreshStudent(student.pass_code);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const openAuth = useCallback((mode = "register") => {
    setAuthMode(mode);
    setAuthModalOpen(true);
  }, []);

  const closeAuth = useCallback(() => setAuthModalOpen(false), []);
  const openHub = useCallback(() => setHubOpen(true), []);
  const closeHub = useCallback(() => setHubOpen(false), []);

  const { config } = useEventConfig();

  const registerStudent = useCallback(
    async (formData) => {
      if (!isSupabaseConfigured || !supabase) {
        throw new Error(
          "Supabase is not connected yet. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your .env.local file and restart the dev server."
        );
      }
      const { data, error } = await supabase.rpc("register_student", {
        p_full_name: formData.fullName,
        p_phone: formData.phone,
        p_class_level: formData.classLevel,
        p_stream: formData.stream,
        p_school_name: formData.schoolName,
        p_sector: formData.sector,
        p_unit: formData.unit,
        p_referred_by: formData.referralCode || null,
        p_signup_xp: EVENT_CONFIG.xp.registrationBonus,
        p_signup_xp: config.xp.registrationBonus,
      });

      if (error) {
        throw new Error(error.message || "Registration failed. Please try again.");
      }

      persistStudent(data.student);
      try {
        localStorage.removeItem(REFERRAL_KEY);
      } catch {
        // ignore
      }
      setReferralCode("");
      await fetchStats();
      return data;
    },
    [persistStudent, fetchStats]
  );

  const loginByPhone = useCallback(async (phone) => {
    if (!isSupabaseConfigured || !supabase) {
      throw new Error(
        "Supabase is not connected yet. Add your project keys to .env.local and restart."
      );
    }
    const { data, error } = await supabase.rpc("login_by_phone", {
      p_phone: phone,
    });
    if (error) {
      throw new Error(error.message || "Unable to look up that number.");
    }
    return Array.isArray(data) ? data : [];
  }, []);

  const selectAccount = useCallback(
    async (profile) => {
      persistStudent(profile);
      await refreshStudent(profile.pass_code);
    },
    [persistStudent, refreshStudent]
  );

  const logout = useCallback(() => {
    persistStudent(null);
    setHubOpen(false);
  }, [persistStudent]);

  return (
    <AuthContext.Provider
      value={{
        student,
        stats,
        referralCode,
        authModalOpen,
        authMode,
        hubOpen,
        isSupabaseConfigured,
        openAuth,
        closeAuth,
        openHub,
        closeHub,
        setAuthMode,
        registerStudent,
        loginByPhone,
        selectAccount,
        refreshStudent,
        fetchStats,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return ctx;
}