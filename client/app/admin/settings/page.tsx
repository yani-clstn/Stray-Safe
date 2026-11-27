"use client";

import React, { useEffect, useRef, useState } from "react";
import { Great_Vibes, Syne } from "next/font/google";
import {
  BellRing,
  Camera,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Mail,
  Save,
  ShieldCheck,
  Trash2,
  UserCircle2,
} from "lucide-react";

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000";
const STORAGE_KEY = "straysafe_admin_prefs";

const greatVibes = Great_Vibes({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-great-vibes",
});

const syne = Syne({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  variable: "--font-syne",
});

interface AdminAccountProfile {
  fullName: string;
  roleTitle: string;
  email: string;
  phone: string;
  campusAffiliation: string;
  emailAlertsEnabled: boolean;
  loginSessionAlerts: boolean;
  avatarDataUrl: string | null;
}

const DEFAULT_ACCOUNT: AdminAccountProfile = {
  fullName: "",
  roleTitle: "Station Administrator",
  email: "",
  phone: "",
  campusAffiliation: "CvSU - Imus Campus",
  emailAlertsEnabled: true,
  loginSessionAlerts: true,
  avatarDataUrl: null,
};

export default function AdminSettingsPage() {
  const [account, setAccount] = useState<AdminAccountProfile>(DEFAULT_ACCOUNT);
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPasswords, setShowPasswords] = useState(false);
  const [updatingPassword, setUpdatingPassword] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [statusBanner, setStatusBanner] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const showNotice = (type: "success" | "error", text: string) => {
    setStatusBanner({ type, text });
    window.setTimeout(() => setStatusBanner(null), 4000);
  };

  const broadcastProfileUpdate = (nextAccount: AdminAccountProfile) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(nextAccount));
    window.dispatchEvent(new Event("straysafe:profile-updated"));
  };

  useEffect(() => {
    let active = true;
    const savedPrefs =
      typeof window !== "undefined"
        ? JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}")
        : {};

    fetch(`${API_BASE}/api/auth/session`, { credentials: "include" })
      .then((res) => res.json())
      .then((data) => {
        if (!active) return;
        const sessionUser = data?.user;
        setAccount((prev) => ({
          ...prev,
          ...savedPrefs,
          fullName:
            savedPrefs.fullName ||
            sessionUser?.name ||
            (sessionUser?.email ? sessionUser.email.split("@")[0] : prev.fullName),
          email: sessionUser?.email || savedPrefs.email || prev.email,
          avatarDataUrl:
            typeof savedPrefs.avatarDataUrl === "string"
              ? savedPrefs.avatarDataUrl
              : prev.avatarDataUrl,
        }));
      })
      .catch(() => {
        if (!active) return;
        setAccount((prev) => ({ ...prev, ...savedPrefs }));
      })
      .finally(() => {
        if (active) setLoadingProfile(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const initials = account.fullName
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      showNotice("error", "Please select a valid image file (PNG, JPG, or WEBP).");
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      showNotice("error", "Profile picture must be smaller than 2 MB.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === "string" ? reader.result : null;
      const updated = { ...account, avatarDataUrl: result };
      setAccount(updated);
      broadcastProfileUpdate(updated);
      showNotice("success", "Changes made saved.");
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveAvatar = () => {
    const updated = { ...account, avatarDataUrl: null };
    setAccount(updated);
    if (fileInputRef.current) fileInputRef.current.value = "";
    broadcastProfileUpdate(updated);
    showNotice("success", "Changes made saved.");
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!account.fullName.trim() || !account.email.trim()) {
      showNotice("error", "Please provide both your full name and email address.");
      return;
    }

    setSavingProfile(true);
    try {
      broadcastProfileUpdate(account);

      await fetch(`${API_BASE}/api/admin/profile`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(account),
      }).catch(() => null);

      showNotice("success", "Changes made saved.");
    } finally {
      setSavingProfile(false);
    }
  };

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPassword || !newPassword || !confirmPassword) {
      showNotice("error", "Fill in all password fields before updating.");
      return;
    }
    if (newPassword.length < 8) {
      showNotice("error", "New password must be at least 8 characters long.");
      return;
    }
    if (newPassword !== confirmPassword) {
      showNotice("error", "New password and confirmation do not match.");
      return;
    }

    setUpdatingPassword(true);
    try {
      const res = await fetch(`${API_BASE}/api/admin/auth/change-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ currentPassword, newPassword }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data?.message || "Password update failed.");
      }

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      showNotice("success", "Changes made saved.");
    } catch (err) {
      showNotice(
        "error",
        err instanceof Error ? err.message : "Could not update password."
      );
    } finally {
      setUpdatingPassword(false);
    }
  };

  if (loadingProfile) {
    return (
      <div className="px-5 sm:px-8 py-10 text-xs font-semibold text-[#4F5E4F]">
        Loading coordinator account...
      </div>
    );
  }

  return (
    <div
      className={`${greatVibes.variable} ${syne.variable} min-w-0 flex-1 px-5 sm:px-8 py-6 sm:py-8 space-y-6 text-[#243024]`}
    >
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#608460]">
            Account{" "}
            <span className="font-[family-name:var(--font-great-vibes)] text-3xl sm:text-4xl font-normal text-[#756BAA]">
              Settings
            </span>
          </h1>
          <p className="text-xs sm:text-sm text-[#4F5E4F] mt-0.5">
            Manage your coordinator profile, login credentials, and admin account preferences.
          </p>
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#C0AAEA]/30 px-3.5 py-1.5 text-xs font-bold text-[#756BAA] w-fit">
          <ShieldCheck className="h-3.5 w-3.5" />
          <span>Verified Coordinator</span>
        </span>
      </header>

      {statusBanner && (
        <div
          className={`flex items-center gap-2 rounded-2xl border px-4 py-2.5 text-xs font-bold ${
            statusBanner.type === "success"
              ? "border-[#608460]/30 bg-[#C2D198]/40 text-[#243024]"
              : "border-[#756BAA]/40 bg-[#C0AAEA]/35 text-[#243024]"
          }`}
        >
          <CheckCircle2 className="h-4 w-4 text-[#608460] shrink-0" />
          <span>{statusBanner.text}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 space-y-6">
          <form
            onSubmit={handleSaveProfile}
            className="rounded-3xl border border-[#756BAA]/15 bg-white/90 p-5 sm:p-6 shadow-2xs space-y-5"
          >
            {/* Avatar & Change Profile Picture Controls */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#756BAA]/12">
              <div className="flex items-center gap-4 min-w-0">
                {account.avatarDataUrl ? (
                  <img
                    src={account.avatarDataUrl}
                    alt={account.fullName || "Coordinator"}
                    className="h-14 w-14 shrink-0 rounded-2xl object-cover border-2 border-[#756BAA]/30 shadow-2xs"
                  />
                ) : (
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#756BAA] text-base font-extrabold text-[#FFFFEA] shadow-2xs">
                    {initials || <UserCircle2 className="h-7 w-7" />}
                  </div>
                )}

                <div className="min-w-0">
                  <h2 className="font-[family-name:var(--font-syne)] text-base font-bold text-[#243024] truncate">
                    {account.fullName || "Coordinator"}
                  </h2>
                  <p className="text-xs font-semibold text-[#756BAA]">
                    {account.roleTitle}
                  </p>
                  <p className="text-[11px] text-[#4F5E4F] truncate">
                    {account.campusAffiliation}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarChange}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#756BAA]/25 bg-[#FFFFEA] hover:bg-[#C0AAEA]/20 px-3 py-1.5 text-xs font-bold text-[#756BAA] transition cursor-pointer"
                >
                  <Camera className="h-3.5 w-3.5" />
                  <span>Change Picture</span>
                </button>
                {account.avatarDataUrl && (
                  <button
                    type="button"
                    onClick={handleRemoveAvatar}
                    aria-label="Remove profile picture"
                    className="inline-flex items-center gap-1 rounded-xl border border-[#4F5E4F]/20 bg-[#FFFFEA] hover:bg-[#4F5E4F]/10 px-2.5 py-1.5 text-xs font-bold text-[#4F5E4F] transition cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="block text-[11px] font-bold text-[#4F5E4F]">
                  Full Name
                </label>
                <input
                  type="text"
                  value={account.fullName}
                  onChange={(e) =>
                    setAccount((a) => ({ ...a, fullName: e.target.value }))
                  }
                  className="w-full rounded-xl border border-[#756BAA]/20 bg-[#FFFFEA] px-3 py-2 text-xs font-medium text-[#243024] focus:outline-none focus:border-[#756BAA]"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-[11px] font-bold text-[#4F5E4F]">
                  Role Title
                </label>
                <input
                  type="text"
                  value={account.roleTitle}
                  onChange={(e) =>
                    setAccount((a) => ({ ...a, roleTitle: e.target.value }))
                  }
                  className="w-full rounded-xl border border-[#756BAA]/20 bg-[#FFFFEA] px-3 py-2 text-xs font-medium text-[#243024] focus:outline-none focus:border-[#756BAA]"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-[11px] font-bold text-[#4F5E4F]">
                  Admin Email
                </label>
                <div className="relative">
                  <Mail className="h-3.5 w-3.5 text-[#4F5E4F] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    value={account.email}
                    onChange={(e) =>
                      setAccount((a) => ({ ...a, email: e.target.value }))
                    }
                    className="w-full rounded-xl border border-[#756BAA]/20 bg-[#FFFFEA] pl-8 pr-3 py-2 text-xs font-medium text-[#243024] focus:outline-none focus:border-[#756BAA]"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="block text-[11px] font-bold text-[#4F5E4F]">
                  Contact Number
                </label>
                <input
                  type="text"
                  value={account.phone}
                  onChange={(e) =>
                    setAccount((a) => ({ ...a, phone: e.target.value }))
                  }
                  placeholder="+63 9XX XXX XXXX"
                  className="w-full rounded-xl border border-[#756BAA]/20 bg-[#FFFFEA] px-3 py-2 text-xs font-medium text-[#243024] focus:outline-none focus:border-[#756BAA]"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="block text-[11px] font-bold text-[#4F5E4F]">
                Department / Organization
              </label>
              <input
                type="text"
                value={account.campusAffiliation}
                onChange={(e) =>
                  setAccount((a) => ({
                    ...a,
                    campusAffiliation: e.target.value,
                  }))
                }
                className="w-full rounded-xl border border-[#756BAA]/20 bg-[#FFFFEA] px-3 py-2 text-xs font-medium text-[#243024] focus:outline-none focus:border-[#756BAA]"
              />
            </div>

            <div className="space-y-2.5 pt-2">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#756BAA] flex items-center gap-1.5">
                <BellRing className="h-3.5 w-3.5" />
                <span>Account Notifications</span>
              </p>

              <label className="flex items-center justify-between gap-3 rounded-2xl bg-[#FFFFEA] border border-[#756BAA]/15 px-4 py-3 cursor-pointer">
                <div>
                  <p className="text-xs font-bold text-[#243024]">
                    Email Summaries &amp; Pledge Notices
                  </p>
                  <p className="text-[11px] text-[#4F5E4F]">
                    Send new student pledge notifications to your admin email
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={account.emailAlertsEnabled}
                  onChange={(e) =>
                    setAccount((a) => ({
                      ...a,
                      emailAlertsEnabled: e.target.checked,
                    }))
                  }
                  className="h-4 w-4 accent-[#608460] cursor-pointer"
                />
              </label>

              <label className="flex items-center justify-between gap-3 rounded-2xl bg-[#FFFFEA] border border-[#756BAA]/15 px-4 py-3 cursor-pointer">
                <div>
                  <p className="text-xs font-bold text-[#243024]">
                    New Sign-In Security Alerts
                  </p>
                  <p className="text-[11px] text-[#4F5E4F]">
                    Alert you when your coordinator account signs in from a new device
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={account.loginSessionAlerts}
                  onChange={(e) =>
                    setAccount((a) => ({
                      ...a,
                      loginSessionAlerts: e.target.checked,
                    }))
                  }
                  className="h-4 w-4 accent-[#608460] cursor-pointer"
                />
              </label>
            </div>

            <div className="flex justify-end pt-1">
              <button
                type="submit"
                disabled={savingProfile}
                className="inline-flex items-center gap-2 rounded-xl bg-[#608460] hover:bg-[#527252] disabled:opacity-60 px-5 py-2.5 text-xs font-bold text-[#FFFFEA] shadow-2xs transition cursor-pointer"
              >
                <Save className="h-3.5 w-3.5" />
                <span>{savingProfile ? "Saving..." : "Save Account Profile"}</span>
              </button>
            </div>
          </form>
        </div>

        <div className="lg:col-span-5 space-y-6">
          <form
            onSubmit={handleUpdatePassword}
            className="rounded-3xl border border-[#756BAA]/15 bg-white/90 p-5 sm:p-6 shadow-2xs space-y-4"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#C0AAEA]/30 text-[#756BAA]">
                  <KeyRound className="h-4 w-4" />
                </span>
                <div>
                  <h2 className="font-[family-name:var(--font-syne)] text-sm font-bold text-[#243024]">
                    Password &amp; Security
                  </h2>
                  <p className="text-[11px] text-[#4F5E4F]">
                    Update your coordinator login password
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowPasswords((v) => !v)}
                aria-label={showPasswords ? "Hide passwords" : "Show passwords"}
                className="rounded-lg p-1.5 text-[#4F5E4F] hover:bg-[#FFFFEA] transition cursor-pointer"
              >
                {showPasswords ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>

            <div className="space-y-3 pt-1">
              <div className="space-y-1">
                <label className="block text-[11px] font-bold text-[#4F5E4F]">
                  Current Password
                </label>
                <input
                  type={showPasswords ? "text" : "password"}
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="Enter current password"
                  className="w-full rounded-xl border border-[#756BAA]/20 bg-[#FFFFEA] px-3 py-2 text-xs text-[#243024] focus:outline-none focus:border-[#756BAA]"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-[11px] font-bold text-[#4F5E4F]">
                  New Password
                </label>
                <input
                  type={showPasswords ? "text" : "password"}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="At least 8 characters"
                  className="w-full rounded-xl border border-[#756BAA]/20 bg-[#FFFFEA] px-3 py-2 text-xs text-[#243024] focus:outline-none focus:border-[#756BAA]"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-[11px] font-bold text-[#4F5E4F]">
                  Confirm New Password
                </label>
                <input
                  type={showPasswords ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter new password"
                  className="w-full rounded-xl border border-[#756BAA]/20 bg-[#FFFFEA] px-3 py-2 text-xs text-[#243024] focus:outline-none focus:border-[#756BAA]"
                />
              </div>
            </div>

            <div className="pt-1">
              <button
                type="submit"
                disabled={updatingPassword}
                className="w-full rounded-xl bg-[#756BAA] hover:bg-[#625896] disabled:opacity-60 px-4 py-2.5 text-xs font-bold text-[#FFFFEA] transition cursor-pointer"
              >
                {updatingPassword ? "Updating..." : "Update Password"}
              </button>
            </div>
          </form>

          <section className="rounded-3xl border border-[#608460]/20 bg-white/88 p-5 shadow-2xs space-y-2.5">
            <h3 className="font-[family-name:var(--font-syne)] text-xs font-bold uppercase tracking-wider text-[#608460]">
              Active Coordinator Session
            </h3>
            <div className="flex items-center justify-between text-xs">
              <span className="text-[#4F5E4F]">Signed In As</span>
              <span className="font-bold text-[#243024] truncate max-w-[180px]">
                {account.email || "Coordinator"}
              </span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-[#4F5E4F]">Session Status</span>
              <span className="rounded-full bg-[#C2D198]/50 px-2.5 py-0.5 text-[11px] font-bold text-[#243024]">
                Authenticated
              </span>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}