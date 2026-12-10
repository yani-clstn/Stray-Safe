"use client";

import React, { useState } from "react";
import { Great_Vibes, Syne } from "next/font/google";
import {
  AlertTriangle,
  CheckCircle2,
  Send,
  MapPin,
  PawPrint,
  Wrench,
  Sparkles,
} from "lucide-react";
import {
  type IssueCategory,
  submitStudentReportApi,
} from "@/lib/reportsStore";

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

const ISSUE_CATEGORIES: {
  label: IssueCategory;
  hint: string;
  icon: React.ReactNode;
}[] = [
  {
    label: "Empty / Jammed Feeder",
    hint: "Kibble hopper low, stuck auger, or food not dispensing",
    icon: <Wrench className="h-4 w-4 text-[#756BAA]" />,
  },
  {
    label: "Water Bowl / Pump Issue",
    hint: "Bowl empty, murky water, or pump needs attention",
    icon: <AlertTriangle className="h-4 w-4 text-[#608460]" />,
  },
  {
    label: "Power / Solar / Sensor Alert",
    hint: "Display off, wiring loose, or motion/level sensor glitch",
    icon: <Sparkles className="h-4 w-4 text-[#756BAA]" />,
  },
  {
    label: "Stray Animal Care / Safety",
    hint: "Injured cat/dog or safety concern near the station",
    icon: <PawPrint className="h-4 w-4 text-[#608460]" />,
  },
];

export default function StudentReportProblemPage() {
  const [reporterName, setReporterName] = useState("");
  const [contactInfo, setContactInfo] = useState("");
  const [email, setEmail] = useState("");
  const [category, setCategory] = useState<IssueCategory>("Empty / Jammed Feeder");
  const [areaDetail, setAreaDetail] = useState("Beside CTMO Bldg. (CvSU Imus)");
  const [description, setDescription] = useState("");
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!description.trim()) {
      setErrorMsg(
        "Please share a brief description of what you noticed at the station."
      );
      return;
    }

    const trimmedEmail = email.trim();
    if (trimmedEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setErrorMsg("Please enter a valid email address.");
      return;
    }

    setSubmitting(true);
    try {
      const created = await submitStudentReportApi({
        reporterName,
        contactInfo,
        email: trimmedEmail,
        category,
        areaDetail,
        description,
      });

      setSubmittedRef(created.id);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : "Could not submit your report right now. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    setSubmittedRef(null);
    setDescription("");
    setEmail("");
    setErrorMsg(null);
  };

  return (
    <div
      className={`${greatVibes.variable} ${syne.variable} min-h-full space-y-6`}
    >
      {/* Header */}
      <div className="space-y-1">
        <h1 className="ss-page-title font-[family-name:var(--font-syne)] text-2xl sm:text-4xl text-[var(--time-secondary)]">
          Report a{" "}
          <span className="ss-page-script font-[family-name:var(--font-great-vibes)] text-4xl sm:text-5xl text-[var(--time-accent)]">
            Problem
          </span>
        </h1>
        <p className="text-xs sm:text-sm text-[var(--time-muted)]">
          Spotted an issue at the campus feeding station or a stray needing help?
          Let the team know.
        </p>
      </div>

      {/* Confirmation State */}
      {submittedRef ? (
        <div className="ss-time-card rounded-3xl border border-[#608460]/35 bg-white/95 p-6 sm:p-8 shadow-xs space-y-4">
          <div className="flex items-start gap-3.5">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#C2D198]/55 text-[#243024]">
              <CheckCircle2 className="h-5 w-5 text-[#608460]" />
            </span>
            <div className="space-y-1">
              <span className="inline-block rounded-full bg-[#C0AAEA]/30 px-2.5 py-0.5 text-[10px] font-bold text-[#756BAA]">
                Reference #{submittedRef}
              </span>
              <h2 className="text-base sm:text-lg font-bold text-[#243024]">
                Thank you for looking out for our campus strays!
              </h2>
              <p className="text-xs sm:text-sm text-[#4F5E4F]">
                Your <strong className="text-[#243024]">{category}</strong>{" "}
                report for{" "}
                <strong className="text-[#243024]">{areaDetail}</strong> has been
                sent to the Admin Reports &amp; Alerts queue.
              </p>
            </div>
          </div>

          <div className="ss-time-card rounded-2xl bg-[#FFFFEA] border border-[#756BAA]/15 p-4 text-xs text-[#4F5E4F] space-y-1">
            <p className="font-semibold text-[#243024]">What you submitted:</p>
            <p className="italic">&ldquo;{description}&rdquo;</p>
          </div>

          <div className="pt-1">
            <button
              type="button"
              onClick={handleReset}
              className="rounded-xl bg-[#756BAA] hover:bg-[#625896] px-4 py-2.5 text-xs sm:text-sm font-bold text-[#FFFFEA] shadow-xs transition cursor-pointer"
            >
              Submit Another Report
            </button>
          </div>
        </div>
      ) : (
        /* Report Form Card */
        <form
          onSubmit={handleSubmit}
          className="ss-time-card rounded-3xl border border-[#756BAA]/20 bg-white/95 p-5 sm:p-7 shadow-xs space-y-6"
        >
          {/* Category Picker */}
          <div className="space-y-2.5">
            <label className="block text-xs font-bold uppercase tracking-wider text-[#4F5E4F]">
              What kind of issue did you spot?
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {ISSUE_CATEGORIES.map((item) => {
                const selected = category === item.label;
                return (
                  <button
                    key={item.label}
                    type="button"
                    disabled={submitting}
                    onClick={() => setCategory(item.label)}
                    className={`rounded-2xl border p-3.5 text-left transition flex items-start gap-3 cursor-pointer disabled:opacity-60 ${
                      selected
                        ? "border-[#756BAA] bg-[#C0AAEA]/20 ring-2 ring-[#756BAA]/30"
                        : "border-[#756BAA]/15 bg-[#FFFFEA]/60 hover:border-[#756BAA]/40 hover:bg-white"
                    }`}
                  >
                    <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white border border-[#756BAA]/15">
                      {item.icon}
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs sm:text-sm font-bold text-[#243024]">
                        {item.label}
                      </p>
                      <p className="text-[11px] text-[#4F5E4F] leading-snug mt-0.5">
                        {item.hint}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Optional Student Info & Spot */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label
                htmlFor="reporterName"
                className="block text-xs font-bold text-[#243024]"
              >
                Your Name{" "}
                <span className="font-normal text-[#4F5E4F]">(Optional)</span>
              </label>
              <input
                id="reporterName"
                type="text"
                disabled={submitting}
                value={reporterName}
                onChange={(e) => setReporterName(e.target.value)}
                placeholder="e.g., Campus Supporter or your name"
                className="w-full rounded-xl border border-[#756BAA]/20 bg-[#FFFFEA]/70 px-3.5 py-2 text-xs sm:text-sm text-[#243024] placeholder:text-[#4F5E4F]/55 focus:border-[#756BAA] focus:bg-white focus:outline-none disabled:opacity-60"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="contactInfo"
                className="block text-xs font-bold text-[#243024]"
              >
                Social / Contact{" "}
                <span className="font-normal text-[#4F5E4F]">(Optional)</span>
              </label>
              <input
                id="contactInfo"
                type="text"
                disabled={submitting}
                value={contactInfo}
                onChange={(e) => setContactInfo(e.target.value)}
                placeholder="Facebook link or email for follow-up"
                className="w-full rounded-xl border border-[#756BAA]/20 bg-[#FFFFEA]/70 px-3.5 py-2 text-xs sm:text-sm text-[#243024] placeholder:text-[#4F5E4F]/55 focus:border-[#756BAA] focus:bg-white focus:outline-none disabled:opacity-60"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="reporterEmail"
                className="block text-xs font-bold text-[#243024]"
              >
                Email (optional)
              </label>
              <input
                id="reporterEmail"
                type="email"
                disabled={submitting}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-[#756BAA]/20 bg-[#FFFFEA]/70 px-3.5 py-2 text-xs sm:text-sm text-[#243024] placeholder:text-[#4F5E4F]/55 focus:border-[#756BAA] focus:bg-white focus:outline-none disabled:opacity-60"
              />
              <p className="text-[11px] text-[#4F5E4F]">
                Get notified when your report is resolved
              </p>
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="areaDetail"
              className="block text-xs font-bold text-[#243024]"
            >
              Specific Spot on Campus
            </label>
            <div className="relative">
              <MapPin className="h-4 w-4 text-[#756BAA] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="areaDetail"
                type="text"
                disabled={submitting}
                value={areaDetail}
                onChange={(e) => setAreaDetail(e.target.value)}
                className="w-full rounded-xl border border-[#756BAA]/20 bg-[#FFFFEA]/70 pl-9 pr-3.5 py-2 text-xs sm:text-sm text-[#243024] focus:border-[#756BAA] focus:bg-white focus:outline-none disabled:opacity-60"
              />
            </div>
          </div>

          {/* Description */}
          <div className="space-y-1.5">
            <label
              htmlFor="description"
              className="block text-xs font-bold text-[#243024]"
            >
              Details <span className="text-[#756BAA]">*</span>
            </label>
            <textarea
              id="description"
              rows={4}
              disabled={submitting}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe what you saw, approximate time, or anything helpful for station maintenance..."
              className="w-full rounded-2xl border border-[#756BAA]/20 bg-[#FFFFEA]/70 px-3.5 py-2.5 text-xs sm:text-sm text-[#243024] placeholder:text-[#4F5E4F]/55 focus:border-[#756BAA] focus:bg-white focus:outline-none disabled:opacity-60"
            />
          </div>

          {errorMsg && (
            <p className="text-xs font-semibold text-[#756BAA]">{errorMsg}</p>
          )}

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
            <p className="text-[11px] text-[#4F5E4F]">
              No account required—students can report quickly in under a minute.
            </p>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#756BAA] hover:bg-[#625896] px-5 py-2.5 text-xs sm:text-sm font-bold text-[#FFFFEA] shadow-sm transition cursor-pointer disabled:opacity-60 self-end sm:self-auto"
            >
              <Send className="h-4 w-4" />
              <span>{submitting ? "Sending..." : "Send Report"}</span>
            </button>
          </div>
        </form>
      )}
    </div>
  );
}