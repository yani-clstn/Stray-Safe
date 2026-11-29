"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Menu,
  UserCircle2,
  LogOut,
  LayoutDashboard,
  SlidersHorizontal,
  HeartHandshake,
  BellRing,
  CalendarClock,
  Settings,
} from "lucide-react";
import {
  getGateRemainingMs,
  hasUnlockedAdminGate,
  setAdminGateUnlocked,
} from "@/lib/adminGate";

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000";
const STORAGE_KEY = "straysafe_admin_prefs";

const NAV_ITEMS = [
  { label: "Overview", href: "/admin/overview", icon: LayoutDashboard },
  { label: "Telemetry Controls", href: "/admin/telemetry", icon: SlidersHorizontal },
  { label: "Pledges", href: "/admin/pledges", icon: HeartHandshake },
  { label: "Reports & Alerts", href: "/admin/reports", icon: BellRing },
  { label: "Schedules", href: "/admin/schedules", icon: CalendarClock },
  { label: "Settings", href: "/admin/settings", icon: Settings },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);
  const [adminName, setAdminName] = useState("Administrator");
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [checkingAuth, setCheckingAuth] = useState(true);

  const isGatePage = pathname === "/admin";
  const isLoginPage = pathname === "/admin/login";
  const isStandaloneAdminPage = isGatePage || isLoginPage;

  useEffect(() => {
    if (isGatePage) {
      setCheckingAuth(false);
      return;
    }

    if (isLoginPage) {
      if (!hasUnlockedAdminGate()) {
        router.replace("/admin?expired=1");
        return;
      }
      setCheckingAuth(false);

      const remainingMs = getGateRemainingMs();
      const timeoutId = window.setTimeout(() => {
        setAdminGateUnlocked(false);
        router.replace("/admin?expired=1");
      }, remainingMs);

      return () => window.clearTimeout(timeoutId);
    }

    const applySavedPrefs = () => {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return;
        const parsed = JSON.parse(raw);
        if (parsed?.fullName) setAdminName(parsed.fullName);
        setAvatarUrl(
          typeof parsed?.avatarDataUrl === "string" ? parsed.avatarDataUrl : null
        );
      } catch {
        // Ignore malformed storage
      }
    };

    let active = true;
    setCheckingAuth(true);

    fetch(`${API_BASE}/api/auth/session`, { credentials: "include" })
      .then((res) => res.json())
      .then((data) => {
        if (!active) return;
        if (!data?.isAdmin || !data?.user?.email) {
          router.replace("/admin");
          return;
        }
        const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
        const displayName = (saved.fullName ||
          data.user.name ||
          data.user.email.split("@")[0]) as string;
        setAdminName(displayName);
        if (typeof saved.avatarDataUrl === "string") {
          setAvatarUrl(saved.avatarDataUrl);
        }
        setCheckingAuth(false);
      })
      .catch(() => {
        if (active) router.replace("/admin");
      });

    window.addEventListener("straysafe:profile-updated", applySavedPrefs);
    window.addEventListener("storage", applySavedPrefs);

    return () => {
      active = false;
      window.removeEventListener("straysafe:profile-updated", applySavedPrefs);
      window.removeEventListener("storage", applySavedPrefs);
    };
  }, [isGatePage, isLoginPage, router]);

  async function handleSignOut() {
    await fetch(`${API_BASE}/api/admin/auth/logout`, {
      method: "POST",
      credentials: "include",
    }).catch(() => {});
    setAdminGateUnlocked(false);
    router.push("/admin");
  }

  if (isStandaloneAdminPage) {
    return <>{children}</>;
  }

  if (checkingAuth) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FFFFEA] text-[#243024] text-sm">
        Verifying administrator session...
      </div>
    );
  }

  return (
    <div className="min-h-screen flex bg-stray-canvas text-[#243024]">
      <aside
        className={`${
          collapsed ? "w-20" : "w-64"
        } shrink-0 bg-[#756BAA] text-[#FFFFEA] flex flex-col transition-all duration-200 select-none`}
      >
        <div
          className={`flex ${collapsed ? "justify-center" : "justify-end"} p-5`}
        >
          <button
            type="button"
            onClick={() => setCollapsed((prev) => !prev)}
            aria-label="Toggle sidebar"
            className="p-1.5 rounded-lg hover:bg-white/15 transition"
          >
            <Menu className="w-6 h-6 text-[#FFFFEA]" />
          </button>
        </div>

        <div
          className={`px-5 pb-7 flex items-center ${
            collapsed ? "justify-center" : "gap-3"
          }`}
        >
          {avatarUrl ? (
            <img
              src={avatarUrl}
              alt={adminName}
              className="w-10 h-10 shrink-0 rounded-full object-cover border-2 border-[#C2D198]"
            />
          ) : (
            <UserCircle2 className="w-10 h-10 shrink-0 stroke-[1.75] text-[#C2D198]" />
          )}
          {!collapsed && (
            <div className="leading-tight overflow-hidden">
              <p className="font-bold text-sm truncate text-[#FFFFEA]">
                {adminName}
              </p>
              <p className="text-xs text-[#C0AAEA]">Administrator</p>
            </div>
          )}
        </div>

        <nav className="flex flex-col gap-1.5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                title={collapsed ? item.label : undefined}
                className={`relative flex items-center ${
                  collapsed ? "justify-center px-0" : "gap-3.5 px-6"
                } py-3.5 text-sm font-bold transition ${
                  isActive
                    ? "bg-gradient-to-r from-[#C0AAEA]/35 to-transparent text-[#FFFFEA]"
                    : "text-[#FFFFEA]/85 hover:bg-white/10 hover:text-[#FFFFEA]"
                }`}
              >
                {isActive && (
                  <span className="absolute left-0 top-0 bottom-0 w-1.5 bg-[#C2D198] rounded-r" />
                )}
                <Icon className="w-5 h-5 shrink-0 stroke-[2]" />
                {!collapsed && <span>{item.label}</span>}
              </Link>
            );
          })}

          <button
            type="button"
            onClick={handleSignOut}
            title={collapsed ? "Sign Out" : undefined}
            className={`mt-2 flex items-center ${
              collapsed ? "justify-center px-0" : "gap-3.5 px-6"
            } py-3.5 text-sm font-bold text-[#FFFFEA]/90 hover:bg-white/10 hover:text-[#FFFFEA] transition`}
          >
            <LogOut className="w-5 h-5 shrink-0 stroke-[2]" />
            {!collapsed && <span>Sign Out</span>}
          </button>
        </nav>
      </aside>

      <main className="flex-1 min-w-0 p-6 md:p-8 max-w-6xl w-full mx-auto">
        {children}
      </main>
    </div>
  );
}