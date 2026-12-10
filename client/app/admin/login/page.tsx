"use client";

import { getApiBase } from "@/lib/apiBase";
import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Staatliches, Great_Vibes, Syne } from "next/font/google";
import { Eye, EyeOff, Lock, Mail, ArrowLeft, AlertCircle } from "lucide-react";

const API_BASE = getApiBase();

const staatliches = Staatliches({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-staatliches",
});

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

function PawIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <circle cx="6.5" cy="8.5" r="2.2" />
      <circle cx="11" cy="6" r="2.2" />
      <circle cx="15.5" cy="7.5" r="2.2" />
      <circle cx="18.5" cy="11.5" r="2" />
      <path d="M12 11.5c-2.8 0-5.2 2.1-5.2 4.6 0 1.7 1.3 2.9 2.9 2.9 1.1 0 1.8-.4 2.3-.4.5 0 1.2.4 2.3.4 1.6 0 2.9-1.2 2.9-2.9 0-2.5-2.4-4.6-5.2-4.6z" />
    </svg>
  );
}

function LeafIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M19.5 4.5C12.5 4.5 6.5 9.2 5.5 16.5c-.1.8.6 1.5 1.4 1.4 7.3-1 12-7 12-14 0-.8-.6-1.4-1.4-1.4zM8.5 15.5c1.8-2.8 4.4-5.2 7.5-6.8" />
    </svg>
  );
}

function SparkleIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M12 2l2.1 6.4L21 10.5l-6.9 2.1L12 19l-2.1-6.4L3 10.5l6.9-2.1L12 2z" />
    </svg>
  );
}

function HeartIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M12 20.5s-7.5-4.7-9.3-9.6C1.4 7.5 3.8 4.5 7.2 4.5c2 0 3.7 1 4.8 2.5 1.1-1.5 2.8-2.5 4.8-2.5 3.4 0 5.8 3 4.5 6.4-1.8 4.9-9.3 9.6-9.3 9.6z" />
    </svg>
  );
}

function BlossomIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <circle cx="12" cy="6.5" r="3" />
      <circle cx="17.2" cy="10.3" r="3" />
      <circle cx="15.2" cy="16.5" r="3" />
      <circle cx="8.8" cy="16.5" r="3" />
      <circle cx="6.8" cy="10.3" r="3" />
      <circle cx="12" cy="11.8" r="2.2" />
    </svg>
  );
}

export default function StraySafeAdminLoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMsg(null);

    const trimmedEmail = email.trim().toLowerCase();
    if (!trimmedEmail.endsWith("@cvsu.edu.ph")) {
      setErrorMsg("Please use your authorized @cvsu.edu.ph administrator email.");
      return;
    }

    if (!password) {
      setErrorMsg("Please enter your password.");
      return;
    }

    setIsSubmitting(true);

    try {
      const res = await fetch(`${API_BASE}/api/admin/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ email: trimmedEmail, password }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setErrorMsg(data.message || "Invalid administrator credentials.");
        setIsSubmitting(false);
        return;
      }

      router.push("/admin/overview");
      router.refresh();
    } catch {
      setErrorMsg("Unable to reach the authentication service. Please try again.");
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className={`admin-content ${staatliches.variable} ${greatVibes.variable} ${syne.variable} min-h-screen flex flex-col bg-transparent text-[#243024]`}
    >
      {/* Top Hero + Frosted Admin Sign-In Section */}
      <section className="relative flex-1 flex flex-col justify-start gap-4 md:gap-5 px-6 sm:px-10 pt-4 pb-8 overflow-hidden">
        {/* Soft Background Wash & Volunteer/Dog Backdrop */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-cover bg-center opacity-20 scale-105"
          style={{
            backgroundImage: "url('/images/stray-safe-volunteer-dog.jpg')",
          }}
        />
        {/* Purple + Ivory + Green Gradient Wash */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-br from-[#C0AAEA]/45 via-[#FFFFEA]/85 to-[#C2D198]/35"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_72%_28%,_rgba(117,107,170,0.22),_transparent_55%)]"
        />

        {/* Cute Faster-Animating Background Elements (Purple, White/Ivory, Green) */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[1] overflow-hidden">
          {/* Soft Purple & Green Ambient Orbs */}
          <motion.div
            animate={{ scale: [1, 1.18, 1], opacity: [0.4, 0.65, 0.4], x: [0, 14, 0] }}
            transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
            className="absolute -top-14 -left-14 h-72 w-72 rounded-full bg-[#C0AAEA]/50 blur-2xl"
          />
          <motion.div
            animate={{ scale: [1, 1.2, 1], opacity: [0.35, 0.6, 0.35], y: [0, -14, 0] }}
            transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 0.6 }}
            className="absolute top-1/3 left-[32%] h-64 w-64 rounded-full bg-[#756BAA]/25 blur-3xl"
          />
          <motion.div
            animate={{ scale: [1, 1.16, 1], opacity: [0.35, 0.55, 0.35] }}
            transition={{ duration: 5.5, repeat: Infinity, ease: "easeInOut", delay: 1 }}
            className="absolute -bottom-20 right-12 h-72 w-72 rounded-full bg-[#C2D198]/45 blur-2xl"
          />

          {/* Paw 1 - Dusty Grape */}
          <motion.div
            animate={{ y: [0, -14, 0], rotate: [-16, -4, -16], scale: [1, 1.06, 1] }}
            transition={{ duration: 3.1, repeat: Infinity, ease: "easeInOut" }}
            className="absolute top-20 left-[14%] text-[#756BAA]/40"
          >
            <PawIcon className="h-9 w-9" />
          </motion.div>

          {/* Paw 2 - Dusty Olive */}
          <motion.div
            animate={{ y: [0, 13, 0], rotate: [14, 26, 14] }}
            transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut", delay: 0.4 }}
            className="absolute bottom-14 left-[28%] text-[#608460]/35"
          >
            <PawIcon className="h-8 w-8" />
          </motion.div>

          {/* Paw 3 - Wisteria */}
          <motion.div
            animate={{ y: [0, -11, 0], rotate: [-22, -10, -22] }}
            transition={{ duration: 2.9, repeat: Infinity, ease: "easeInOut", delay: 0.9 }}
            className="absolute bottom-28 left-[52%] text-[#756BAA]/30"
          >
            <PawIcon className="h-7 w-7" />
          </motion.div>

          {/* Leaf 1 - Green */}
          <motion.div
            animate={{ y: [0, -12, 0], rotate: [8, 24, 8] }}
            transition={{ duration: 3.4, repeat: Infinity, ease: "easeInOut", delay: 0.2 }}
            className="absolute top-24 right-[24%] text-[#608460]/40"
          >
            <LeafIcon className="h-7 w-7" />
          </motion.div>

          {/* Leaf 2 - Green */}
          <motion.div
            animate={{ y: [0, 12, 0], rotate: [-28, -14, -28] }}
            transition={{ duration: 3.8, repeat: Infinity, ease: "easeInOut", delay: 0.7 }}
            className="absolute bottom-16 left-[8%] text-[#608460]/35"
          >
            <LeafIcon className="h-8 w-8" />
          </motion.div>

          {/* Leaf 3 - Dry Sage */}
          <motion.div
            animate={{ y: [0, -10, 0], rotate: [18, 32, 18] }}
            transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut", delay: 1.1 }}
            className="absolute top-[52%] left-[12%] text-[#608460]/30"
          >
            <LeafIcon className="h-6 w-6" />
          </motion.div>

          {/* Sparkle 1 - White / Ivory */}
          <motion.div
            animate={{ scale: [0.8, 1.3, 0.8], opacity: [0.55, 1, 0.55], rotate: [0, 25, 0] }}
            transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
            className="absolute top-16 left-[45%] text-[#FFFFEA] drop-shadow-[0_0_8px_rgba(117,107,170,0.65)]"
          >
            <SparkleIcon className="h-6 w-6" />
          </motion.div>

          {/* Sparkle 2 - Wisteria */}
          <motion.div
            animate={{ scale: [0.85, 1.35, 0.85], opacity: [0.45, 0.95, 0.45], rotate: [0, -20, 0] }}
            transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
            className="absolute bottom-20 right-[42%] text-[#C0AAEA]"
          >
            <SparkleIcon className="h-6 w-6" />
          </motion.div>

          {/* Sparkle 3 - White / Ivory */}
          <motion.div
            animate={{ scale: [0.75, 1.25, 0.75], opacity: [0.5, 0.95, 0.5] }}
            transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut", delay: 1.2 }}
            className="hidden sm:block absolute top-[38%] right-[44%] text-[#FFFFEA] drop-shadow-[0_0_6px_rgba(117,107,170,0.5)]"
          >
            <SparkleIcon className="h-4 w-4" />
          </motion.div>

          {/* Heart 1 - Dusty Grape */}
          <motion.div
            animate={{ y: [0, -11, 0], scale: [1, 1.15, 1] }}
            transition={{ duration: 2.7, repeat: Infinity, ease: "easeInOut", delay: 0.3 }}
            className="absolute top-[58%] left-[42%] text-[#756BAA]/45"
          >
            <HeartIcon className="h-5 w-5" />
          </motion.div>

          {/* Heart 2 - Wisteria / Purple */}
          <motion.div
            animate={{ y: [0, -9, 0], scale: [1, 1.14, 1], rotate: [-8, 8, -8] }}
            transition={{ duration: 3.1, repeat: Infinity, ease: "easeInOut", delay: 1 }}
            className="hidden sm:block absolute top-24 right-[10%] text-[#756BAA]/35"
          >
            <HeartIcon className="h-5 w-5" />
          </motion.div>

          {/* Cute Little Blossom - Wisteria & Green */}
          <motion.div
            animate={{ rotate: [0, 360], y: [0, -8, 0] }}
            transition={{
              rotate: { duration: 14, repeat: Infinity, ease: "linear" },
              y: { duration: 2.8, repeat: Infinity, ease: "easeInOut" },
            }}
            className="hidden sm:block absolute bottom-12 right-[32%] text-[#C0AAEA]/80"
          >
            <BlossomIcon className="h-6 w-6" />
          </motion.div>
        </div>

        {/* Top Bar: Brand Identity + Back to Home */}
        <header className="relative z-10 max-w-6xl w-full mx-auto flex items-center justify-between gap-4">
          {/* Brand / Logo */}
          <Link
            href="/"
            className="flex shrink-0 items-center group"
            aria-label="Stray Safe home"
          >
            <Image
              src="/images/straysafe.png"
              alt="Stray Safe"
              width={240}
              height={240}
              priority
              className="w-[128px] h-auto max-h-none object-contain object-left transition-transform duration-150 group-hover:scale-105"
            />
          </Link>

          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full border border-[#243024]/20 bg-white/80 px-4 py-1.5 text-xs font-medium text-[#243024] backdrop-blur-sm transition hover:bg-white"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Home
          </Link>
        </header>

        {/* Main Content: Left Pitch + Right Glass Login Card */}
        <main className="relative z-10 max-w-6xl w-full mx-auto pt-1 pb-4 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left Headline & Subcopy */}
          <div className="lg:col-span-7 space-y-3">
            <h1 className="font-[family-name:var(--font-syne)] font-bold text-3xl sm:text-5xl leading-[1.12] tracking-tight">
              <span className="text-ss-olive block">
                For the team who keep
              </span>
              <span className="text-ss-olive">Stray Safe </span>
              <span className="font-[family-name:var(--font-great-vibes)] font-normal text-4xl sm:text-6xl text-[#756BAA] ml-1">
                running.
              </span>
            </h1>

            <p className="max-w-md text-sm sm:text-base text-[#4F5E4F] leading-relaxed">
              Sign in to monitor station telemetry, update maintenance logs, and
              track food pledges.
            </p>
          </div>

          {/* Right Frosted Glass Admin Sign-In Card */}
          <div className="lg:col-span-5 flex justify-center lg:justify-end">
            <div className="w-full max-w-md rounded-2xl border border-white/70 bg-white/80 backdrop-blur-md p-6 sm:p-7 shadow-sm">
              <h2 className="text-center text-base font-semibold text-ss-olive mb-5">
                Admin Sign-In
              </h2>

              <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                {/* CvSU Email */}
                <div>
                  <label
                    htmlFor="admin-email"
                    className="block text-[11px] font-semibold uppercase tracking-wider text-[#4F5E4F] mb-1.5"
                  >
                    CvSU Email
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-[#4F5E4F] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      id="admin-email"
                      type="email"
                      autoComplete="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@cvsu.edu.ph"
                      className="w-full rounded-lg border border-[#C0AAEA]/40 bg-white/90 pl-10 pr-3.5 py-2.5 text-sm text-[#243024] placeholder:text-[#4F5E4F]/60 focus:border-[#756BAA] focus:outline-none focus:ring-2 focus:ring-[#756BAA]/20"
                    />
                  </div>
                </div>

                {/* Password */}
                <div>
                  <label
                    htmlFor="admin-password"
                    className="block text-[11px] font-semibold uppercase tracking-wider text-[#4F5E4F] mb-1.5"
                  >
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-[#4F5E4F] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      id="admin-password"
                      type={showPassword ? "text" : "password"}
                      autoComplete="current-password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••••••"
                      className="w-full rounded-lg border border-[#C0AAEA]/40 bg-white/90 pl-10 pr-16 py-2.5 text-sm text-[#243024] placeholder:text-[#4F5E4F]/60 focus:border-[#756BAA] focus:outline-none focus:ring-2 focus:ring-[#756BAA]/20"
                    />
                    <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={showPassword ? "Hide password" : "Show password"}
                        className="text-[#4F5E4F] hover:text-[#243024] p-0.5"
                      >
                        {showPassword ? (
                          <EyeOff className="w-3.5 h-3.5" />
                        ) : (
                          <Eye className="w-3.5 h-3.5" />
                        )}
                      </button>
                      <Link
                        href="/admin/forgot-password"
                        className="text-xs font-bold text-ss-grape hover:text-[#4F5E4F]"
                      >
                        Forgot?
                      </Link>
                    </div>
                  </div>
                </div>

                {/* Validation / Auth Error */}
                {errorMsg && (
                  <div
                    role="alert"
                    className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50/90 px-3 py-2 text-xs text-red-700"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{errorMsg}</span>
                  </div>
                )}

                {/* Primary Submit Button */}
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="mt-2 w-full rounded-lg bg-[#756BAA] hover:bg-[#6058a0] disabled:opacity-60 px-4 py-2.5 text-sm font-semibold text-white transition cursor-pointer"
                >
                  {isSubmitting ? "Signing In..." : "Sign In →"}
                </button>
              </form>
            </div>
          </div>
        </main>
      </section>
    </div>
  );
}