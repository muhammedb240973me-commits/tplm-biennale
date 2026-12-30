import React, { useCallback, useEffect, useState } from "react";
import { supabaseAdmin, isSupabaseConfigured } from "../lib/supabase";
import AdminLogin from "./AdminLogin";
import AdminLayout, { ADMIN_NAV_ITEMS } from "./AdminLayout";
import DashboardPage from "./pages/DashboardPage";
import DelegatesPage from "./pages/DelegatesPage";
import SettingsPage from "./pages/SettingsPage";
import TreasureHuntAdminPage from "./pages/TreasureHuntAdminPage";
import ComingSoonPage from "./pages/ComingSoonPage";

function resolveTabFromPath(pathname) {
  const clean = (pathname || "/admin").replace(/\/+$/, "");
  const hit = ADMIN_NAV_ITEMS.find((item) => item.path === clean);
  return hit ? hit.key : "dashboard";
}

export default function AdminApp({ pathname }) {
  const [session, setSession] = useState(null);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [authError, setAuthError] = useState("");
  const [activeTab, setActiveTab] = useState(() => resolveTabFromPath(pathname));
  const [delegates, setDelegates] = useState([]);
  const [loadingData, setLoadingData] = useState(false);
  const [dataError, setDataError] = useState("");
  const [sectorJump, setSectorJump] = useState("ALL");

  useEffect(() => {
    setActiveTab(resolveTabFromPath(pathname));
  }, [pathname]);

  const navigate = useCallback((path) => {
    window.history.pushState({}, "", path);
    setActiveTab(resolveTabFromPath(path));
    window.scrollTo({ top: 0, behavior: "instant" });
  }, []);

  const verifyAdminSession = useCallback(async (sess) => {
    if (!sess?.user?.id || !supabaseAdmin) {
      setSession(null);
      setCheckingAuth(false);
      return;
    }

    try {
      const { data, error } = await supabaseAdmin
        .from("admin_users")
        .select("user_id")
        .eq("user_id", sess.user.id)
        .maybeSingle();

      if (error || !data) {
        await supabaseAdmin.auth.signOut();
        setSession(null);
        setAuthError(
          "This account is not listed in admin_users. Ask the super-admin to grant access."
        );
        return;
      }

      setAuthError("");
      setSession(sess);
    } catch {
      setSession(null);
      setAuthError("Could not verify admin authorization.");
    } finally {
      setCheckingAuth(false);
    }
  }, []);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabaseAdmin) {
      setCheckingAuth(false);
      return;
    }

    let active = true;
    (async () => {
      try {
        const { data } = await supabaseAdmin.auth.getSession();
        if (!active) return;
        if (data?.session) {
          await verifyAdminSession(data.session);
        } else {
          setCheckingAuth(false);
        }
      } catch {
        if (active) setCheckingAuth(false);
      }
    })();

    const { data: sub } = supabaseAdmin.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_OUT") {
        setSession(null);
      }
    });

    return () => {
      active = false;
      sub?.subscription?.unsubscribe();
    };
  }, [verifyAdminSession]);

  const fetchDelegates = useCallback(async () => {
    if (!supabaseAdmin) return;
    setLoadingData(true);
    setDataError("");
    try {
      const { data, error } = await supabaseAdmin
        .from("registrations")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;
      setDelegates(Array.isArray(data) ? data : []);
    } catch (err) {
      setDataError(err.message || "Failed to load delegates.");
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    if (session) {
      fetchDelegates();
    }
  }, [session, fetchDelegates]);

  const handleLogout = async () => {
    if (supabaseAdmin) {
      await supabaseAdmin.auth.signOut();
    }
    setSession(null);
    setDelegates([]);
  };

  if (checkingAuth) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-obsidian text-sm text-cream/65">
        Checking admin session...
      </div>
    );
  }

  if (!session) {
    return (
      <AdminLogin
        externalError={authError}
        onLoggedIn={verifyAdminSession}
      />
    );
  }

  return (
    <AdminLayout
      activeTab={activeTab}
      onNavigate={navigate}
      adminEmail={session.user.email}
      onLogout={handleLogout}
      onRefresh={fetchDelegates}
      refreshing={loadingData}
      delegateCount={delegates.length}
    >
      {dataError && (
        <div className="mb-4 rounded-xl border border-crimson/40 bg-crimson/15 px-4 py-3 text-xs text-red-200">
          {dataError}
        </div>
      )}

      {activeTab === "dashboard" && (
        <DashboardPage
          delegates={delegates}
          onOpenDelegatesForSector={(sec) => {
            setSectorJump(sec);
            navigate("/admin/delegates");
          }}
        />
      )}

      {activeTab === "delegates" && (
        <DelegatesPage
          delegates={delegates}
          initialSectorFilter={sectorJump}
          onDataChanged={fetchDelegates}
        />
      )}

      {activeTab === "settings" && (
        <SettingsPage adminUserId={session.user.id} />
      )}

      {activeTab === "treasure-hunt" && <TreasureHuntAdminPage />}

      {(activeTab === "quiz" ||
        activeTab === "writeups") && <ComingSoonPage moduleKey={activeTab} />}
    </AdminLayout>
  );
}