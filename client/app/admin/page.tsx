"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, ClockAlert, Eye, EyeOff, KeyRound, ShieldCheck } from "lucide-react";
import {
  EXPECTED_ADMIN_ACCESS_CODE,
  setAdminGateUnlocked,
} from "@/lib/adminGate";

function AdminEntryGateContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const isExpired = searchParams.get("expired") === "1";

  const [accessCode, setAccessCode] = useState("");
  const [showCode, setShowCode] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [verifying, setVerifying] = useState(false);

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = accessCode.trim();

    if (!trimmed) {
      setErrorMsg("Please enter the admin access code.");
      return;
    }

    setVerifying(true);
    setErrorMsg(null);

    if (trimmed === EXPECTED_ADMIN_ACCESS_CODE) {
      setAdminGateUnlocked(true);
      router.push("/admin/login");
    } else {
      setVerifying(false);
      setErrorMsg("Invalid admin access code. Please check and try again.");
    }
  };

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center px-6 py-12 text-center text-[#243024]"
      style={{
        background:
          "linear-gradient(135deg, #D9C6F5 0%, #E7DCFA 36%, #F3EFE4 72%, #FFFFEA 100%)",
      }}
    >
      <style>{`
        @keyframes strayIdleFloat {
          0%, 100% { transform: translateY(0px) rotate(-1deg); }
          50% { transform: translateY(-6px) rotate(1deg); }
        }
        .stray-idle-cat {
          animation: strayIdleFloat 3.4s ease-in-out infinite;
        }
      `}</style>

      <div className="max-w-md w-full flex flex-col items-center space-y-5">
        <div className="flex h-40 w-40 items-center justify-center">
          <img
            src="/images/idle-cat.png"
            alt="Idle Stray Safe cat"
            className="stray-idle-cat h-full w-full object-contain select-none"
          />
        </div>

        <div className="flex flex-col items-center">
          <span className="inline-block rounded-full bg-white/75 px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider text-[#756BAA] shadow-2xs">
            ADMINISTRATOR GATE
          </span>

          <h1 className="mt-4 text-3xl sm:text-4xl font-extrabold tracking-tight text-[#243024]">
            Access Restricted
          </h1>

          <p className="mt-3 text-xs text-[#3B473B] leading-relaxed">
            You must be an authorized Stray Safe administrator to view this page.
          </p>
        </div>

        <form
          onSubmit={handleUnlock}
          className="w-full rounded-3xl border border-[#756BAA]/20 bg-white/85 backdrop-blur-xs p-5 shadow-2xs space-y-3 text-left"
        >
          {isExpired && !errorMsg && (
            <div className="flex items-center gap-2 rounded-xl bg-[#8c4a1c]/10 border border-[#8c4a1c]/25 px-3 py-2 text-xs font-semibold text-[#8c4a1c]">
              <ClockAlert className="h-4 w-4 shrink-0" />
              <span>Access session expired. Enter the code again to continue.</span>
            </div>
          )}

          <label
            htmlFor="admin-access-code"
            className="flex items-center gap-1.5 text-xs font-bold text-[#243024]"
          >
            <KeyRound className="h-3.5 w-3.5 text-[#756BAA]" />
            <span>Admin Access Code</span>
          </label>

          <div className="relative">
            <input
              id="admin-access-code"
              type={showCode ? "text" : "password"}
              value={accessCode}
              onChange={(e) => {
                setAccessCode(e.target.value);
                if (errorMsg) setErrorMsg(null);
              }}
              placeholder="Enter administrator access code"
              autoComplete="off"
              className="w-full rounded-xl border border-[#756BAA]/25 bg-[#FFFFEA] pr-10 pl-3.5 py-2.5 text-xs sm:text-sm font-medium text-[#243024] focus:outline-none focus:border-[#756BAA]"
            />
            <button
              type="button"
              onClick={() => setShowCode((v) => !v)}
              aria-label={showCode ? "Hide access code" : "Show access code"}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1 text-[#4F5E4F] hover:bg-[#756BAA]/10 transition cursor-pointer"
            >
              {showCode ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </button>
          </div>

          {errorMsg && (
            <p className="text-xs font-semibold text-[#8c4a1c]">{errorMsg}</p>
          )}

          <button
            type="submit"
            disabled={verifying}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#756BAA] hover:bg-[#625896] disabled:opacity-60 px-5 py-2.5 text-xs sm:text-sm font-bold text-[#FFFFEA] shadow-sm transition cursor-pointer"
          >
            <ShieldCheck className="h-4 w-4" />
            <span>{verifying ? "Verifying..." : "Verify & Continue to Login"}</span>
          </button>
        </form>

        <div className="pt-0.5 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#608460]/30 bg-white/85 hover:bg-white px-5 py-2.5 text-xs sm:text-sm font-bold text-[#243024] shadow-2xs transition cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Home</span>
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function AdminEntryGatePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[#FFFFEA] text-[#243024] text-sm">
          Loading administrator gate...
        </div>
      }
    >
      <AdminEntryGateContent />
    </Suspense>
  );
}