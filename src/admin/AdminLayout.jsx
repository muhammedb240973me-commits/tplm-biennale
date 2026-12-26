import React, { useState } from "react";
import {
  LayoutDashboard,
  Users,
  Settings,
  HelpCircle,
  Compass,
  FileText,
  LogOut,
  Menu,
  X,
  RefreshCw,
  ExternalLink,
} from "lucide-react";
import { useEventConfig } from "../context/ConfigContext";

export const ADMIN_NAV_ITEMS = [
  { key: "dashboard", path: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { key: "delegates", path: "/admin/delegates", label: "Delegates", icon: Users },
  { key: "settings", path: "/admin/settings", label: "Public Settings", icon: Settings },
  {
    key: "quiz",
    path: "/admin/quiz",
    label: "Daily Quiz",
    icon: HelpCircle,
    soon: true,
  },
  {
    key: "treasure-hunt",
    path: "/admin/treasure-hunt",
    label: "Treasure Hunt",
    icon: Compass,
    soon: true,
  },
  {
    key: "writeups",
    path: "/admin/writeups",
    label: "Writeup Analysis",
    icon: FileText,
    soon: true,
  },
];

export default function AdminLayout({
  activeTab,
  onNavigate,
  adminEmail,
  onLogout,
  onRefresh,
  refreshing,
  delegateCount,
  children,
}) {
  const { config } = useEventConfig();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleNav = (item) => {
    setSidebarOpen(false);
    onNavigate(item.path);
  };

  const SidebarBody = () => (
    <div className="flex h-full flex-col bg-obsidian">
      {/* Brand */}
      <div className="flex shrink-0 items-center justify-between border-b border-cream/10 px-5 py-4">
        <div>
          <p className="font-mono text-[9px] uppercase tracking-[0.26em] text-amberGlow">
            Admin Console
          </p>
          <p className="font-display text-base font-bold text-cream">
            {config.shortTitle}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="rounded-lg border border-cream/15 p-1.5 text-cream/70 lg:hidden"
          aria-label="Close sidebar"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {ADMIN_NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.key;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => handleNav(item)}
              className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-left text-sm font-semibold transition ${
                active
                  ? "bg-amberGlow/15 text-amberGlow ring-1 ring-amberGlow/35"
                  : "text-cream/70 hover:bg-concrete hover:text-cream"
              }`}
            >
              <span className="flex items-center gap-3">
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </span>
              {item.soon ? (
                <span className="rounded-full border border-cream/15 bg-concrete px-2 py-0.5 font-mono text-[9px] uppercase tracking-wider text-cream/45">
                  Soon
                </span>
              ) : item.key === "delegates" ? (
                <span className="rounded-full bg-concrete px-2 py-0.5 font-mono text-[10px] text-cream/75">
                  {delegateCount}
                </span>
              ) : null}
            </button>
          );
        })}
      </nav>

      {/* Footer Info & Sign Out */}
      <div className="shrink-0 space-y-2 border-t border-cream/10 p-3">
        <a
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className="flex w-full items-center justify-between rounded-xl border border-cream/10 bg-concrete/60 px-3.5 py-2 text-xs font-semibold text-cream/75 transition hover:border-amberGlow/40 hover:text-amberGlow"
        >
          <span>View Public Site</span>
          <ExternalLink className="h-3.5 w-3.5" />
        </a>

        <div className="rounded-xl bg-concrete/50 px-3.5 py-2">
          <p className="font-mono text-[9px] uppercase tracking-wider text-cream/40">
            Signed In
          </p>
          <p className="truncate text-xs font-medium text-cream/85">{adminEmail}</p>
        </div>

        <button
          type="button"
          onClick={onLogout}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-crimson/35 bg-crimson/10 py-2 text-xs font-bold uppercase tracking-wider text-red-200 transition hover:bg-crimson/20"
        >
          <LogOut className="h-3.5 w-3.5" />
          Sign Out
        </button>
      </div>
    </div>
  );

  const activeItem = ADMIN_NAV_ITEMS.find((i) => i.key === activeTab) || ADMIN_NAV_ITEMS[0];

  return (
    <div className="flex min-h-screen bg-[#0D0E10] text-cream">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-cream/10 lg:sticky lg:top-0 lg:block lg:h-screen">
        <SidebarBody />
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-50 flex bg-black/70 backdrop-blur-sm lg:hidden"
          onClick={() => setSidebarOpen(false)}
        >
          <div
            className="h-full w-72 max-w-[85vw] border-r border-cream/15"
            onClick={(e) => e.stopPropagation()}
          >
            <SidebarBody />
          </div>
        </div>
      )}

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-cream/10 bg-obsidian/90 px-4 py-3 backdrop-blur-xl sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-xl border border-cream/15 bg-concrete p-2 text-cream lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="min-w-0">
              <h1 className="truncate font-display text-lg font-bold text-cream sm:text-xl">
                {activeItem.label}
              </h1>
              <p className="hidden text-[11px] text-cream/50 sm:block">
                {config.organizer} · {config.dateDisplay}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onRefresh}
            disabled={refreshing}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-cream/15 bg-concrete px-3 py-2 text-xs font-semibold text-cream/85 transition hover:border-amberGlow hover:text-amberGlow disabled:opacity-60"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`} />
            <span className="hidden sm:inline">Refresh</span>
          </button>
        </header>

        {/* Page Content */}
        <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-7">{children}</main>
      </div>
    </div>
  );
}