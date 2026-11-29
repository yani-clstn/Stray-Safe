"use client";

import React, { useEffect, useState } from "react";
import { UserPlus, Users } from "lucide-react";

export type AdminRole = "ADMIN" | "SUPER_ADMIN";

export interface AdminAccountRecord {
  id: string;
  email: string;
  displayName?: string;
  role: AdminRole;
  isCurrentUser?: boolean;
}

const ADMIN_ACCOUNTS_STORAGE_KEY = "straysafe_admin_accounts_v1";

const DEFAULT_ADMIN_ACCOUNTS: AdminAccountRecord[] = [
  {
    id: "adm-1",
    email: "altheanicole.kabigting@cvsu.edu.ph",
    displayName: "Althea Nicole Kabigting",
    role: "ADMIN",
    isCurrentUser: true,
  },
  {
    id: "adm-2",
    email: "administrator.straysafe@cvsu.edu.ph",
    displayName: "Campus Administrator",
    role: "SUPER_ADMIN",
  },
];

function getInitials(account: AdminAccountRecord): string {
  const source = (account.displayName || account.email || "A").trim();
  const parts = source.split(/[\s@._-]+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

export default function AdminAccountsSection({
  currentUserEmail,
}: {
  currentUserEmail?: string;
}) {
  const [accounts, setAccounts] = useState<AdminAccountRecord[]>(
    DEFAULT_ADMIN_ACCOUNTS
  );
  const [newEmail, setNewEmail] = useState("");
  const [newRole, setNewRole] = useState<AdminRole>("ADMIN");
  const [feedback, setFeedback] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(ADMIN_ACCOUNTS_STORAGE_KEY);
      if (!raw) {
        window.localStorage.setItem(
          ADMIN_ACCOUNTS_STORAGE_KEY,
          JSON.stringify(DEFAULT_ADMIN_ACCOUNTS)
        );
        return;
      }
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        setAccounts(parsed);
      }
    } catch {
      // Keep defaults on storage parse error
    }
  }, []);

  const persistAccounts = (next: AdminAccountRecord[]) => {
    setAccounts(next);
    try {
      window.localStorage.setItem(
        ADMIN_ACCOUNTS_STORAGE_KEY,
        JSON.stringify(next)
      );
    } catch {
      // Ignore storage write errors
    }
  };

  const handleAddAccount = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setFeedback(null);

    const normalizedEmail = newEmail.trim().toLowerCase();
    if (!normalizedEmail || !normalizedEmail.includes("@")) {
      setErrorMsg("Please enter a valid administrator email address.");
      return;
    }

    const duplicate = accounts.some(
      (acc) => acc.email.toLowerCase() === normalizedEmail
    );
    if (duplicate) {
      setErrorMsg("That email is already in the admin accounts list.");
      return;
    }

    const prefixName = normalizedEmail
      .split("@")[0]
      .replace(/[._-]+/g, " ")
      .replace(/\b\w/g, (c) => c.toUpperCase());

    const created: AdminAccountRecord = {
      id: `adm-${Date.now()}`,
      email: normalizedEmail,
      displayName: prefixName,
      role: newRole,
      isCurrentUser: currentUserEmail
        ? normalizedEmail === currentUserEmail.trim().toLowerCase()
        : false,
    };

    persistAccounts([...accounts, created]);
    setNewEmail("");
    setFeedback(`Added ${normalizedEmail} as ${newRole.replace("_", " ")}.`);
    window.setTimeout(() => setFeedback(null), 3500);
  };

  const handleRemoveAccount = (id: string) => {
    const target = accounts.find((a) => a.id === id);
    if (!target) return;

    const isSelf =
      target.isCurrentUser ||
      (currentUserEmail &&
        target.email.toLowerCase() === currentUserEmail.trim().toLowerCase());

    if (isSelf) {
      setErrorMsg("You cannot remove your own active administrator account.");
      return;
    }

    setErrorMsg(null);
    const next = accounts.filter((a) => a.id !== id);
    persistAccounts(next);
    setFeedback(`Removed ${target.email} from admin access.`);
    window.setTimeout(() => setFeedback(null), 3500);
  };

  return (
    <section className="rounded-3xl border border-[#756BAA]/20 bg-white/95 p-5 sm:p-7 shadow-2xs space-y-5">
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 border-b border-[#756BAA]/12 pb-4">
        <div className="flex items-start gap-3">
          <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#756BAA]/20 bg-[#FFFFEA] text-[#756BAA]">
            <Users className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-bold text-[#243024]">
              Admin accounts
            </h2>
            <p className="text-xs text-[#4F5E4F]">
              Who can sign into the Stray Safe admin panel
            </p>
          </div>
        </div>

        <span className="self-start rounded-full bg-[#C0AAEA]/25 px-3 py-1 text-[11px] font-bold text-[#756BAA]">
          {accounts.length} {accounts.length === 1 ? "account" : "accounts"}
        </span>
      </div>

      {/* Add Administrator Form */}
      <form
        onSubmit={handleAddAccount}
        className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5"
      >
        <input
          type="email"
          value={newEmail}
          onChange={(e) => {
            setNewEmail(e.target.value);
            if (errorMsg) setErrorMsg(null);
          }}
          placeholder="administrator@cvsu.edu.ph"
          className="flex-1 rounded-xl border border-[#756BAA]/20 bg-[#FFFFEA]/80 px-3.5 py-2 text-xs sm:text-sm text-[#243024] placeholder:text-[#4F5E4F]/55 focus:border-[#756BAA] focus:bg-white focus:outline-none"
        />

        <select
          value={newRole}
          onChange={(e) => setNewRole(e.target.value as AdminRole)}
          aria-label="Admin role"
          className="rounded-xl border border-[#756BAA]/20 bg-[#FFFFEA]/80 px-3 py-2 text-xs sm:text-sm font-semibold text-[#243024] focus:border-[#756BAA] focus:bg-white focus:outline-none cursor-pointer"
        >
          <option value="ADMIN">ADMIN</option>
          <option value="SUPER_ADMIN">SUPER ADMIN</option>
        </select>

        <button
          type="submit"
          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#756BAA] hover:bg-[#625896] px-4 py-2 text-xs sm:text-sm font-bold text-[#FFFFEA] shadow-2xs transition cursor-pointer shrink-0"
        >
          <UserPlus className="h-4 w-4" />
          <span>Add Admin</span>
        </button>
      </form>

      {errorMsg && (
        <p className="text-xs font-semibold text-[#8c4a1c]">{errorMsg}</p>
      )}

      {feedback && (
        <div className="rounded-2xl border border-[#608460]/30 bg-[#C2D198]/35 px-4 py-2 text-xs font-bold text-[#243024]">
          {feedback}
        </div>
      )}

      {/* Accounts Table / List */}
      <div className="overflow-x-auto">
        <div className="min-w-[520px] divide-y divide-[#756BAA]/12">
          {/* Column Headers */}
          <div className="grid grid-cols-12 items-center pb-2.5 text-[11px] font-bold uppercase tracking-wider text-[#4F5E4F]">
            <span className="col-span-7">Account</span>
            <span className="col-span-3">Role</span>
            <span className="col-span-2 text-right">Action</span>
          </div>

          {accounts.map((acc) => {
            const isSelf =
              acc.isCurrentUser ||
              (currentUserEmail &&
                acc.email.toLowerCase() === currentUserEmail.trim().toLowerCase());

            return (
              <div
                key={acc.id}
                className="grid grid-cols-12 items-center py-3.5 gap-3"
              >
                {/* Avatar + Name/Email + YOU pill */}
                <div className="col-span-7 flex items-center gap-3 min-w-0">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#756BAA] text-xs font-bold text-[#FFFFEA]">
                    {getInitials(acc)}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      {acc.displayName && (
                        <p className="text-xs sm:text-sm font-bold text-[#243024] truncate">
                          {acc.displayName}
                        </p>
                      )}
                      {isSelf && (
                        <span className="rounded-md bg-[#C2D198]/55 px-1.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wide text-[#243024]">
                          You
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[#4F5E4F] truncate">{acc.email}</p>
                  </div>
                </div>

                {/* Role Badge */}
                <div className="col-span-3">
                  <span
                    className={`inline-block rounded-md px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider ${
                      acc.role === "SUPER_ADMIN"
                        ? "bg-[#C2D198]/55 text-[#243024]"
                        : "bg-[#C0AAEA]/30 text-[#756BAA]"
                    }`}
                  >
                    {acc.role === "SUPER_ADMIN" ? "SUPER ADMIN" : "ADMIN"}
                  </span>
                </div>

                {/* Remove Button */}
                <div className="col-span-2 flex justify-end">
                  <button
                    type="button"
                    onClick={() => handleRemoveAccount(acc.id)}
                    disabled={Boolean(isSelf)}
                    className="rounded-xl border border-[#756BAA]/25 bg-white hover:bg-[#8c4a1c]/10 hover:border-[#8c4a1c]/40 hover:text-[#8c4a1c] disabled:opacity-40 disabled:pointer-events-none px-3 py-1.5 text-xs font-bold text-[#4F5E4F] transition cursor-pointer"
                  >
                    Remove
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}