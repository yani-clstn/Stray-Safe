"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Great_Vibes, Syne } from "next/font/google";
import {
  MapPin,
  Check,
  X,
  ShieldCheck,
  CheckCircle2,
  Loader2,
  PackageCheck,
} from "lucide-react";
import { getOperatingHoursError } from "../../src/lib/operatingHours";
import { SubmissionSuccess } from "../../src/components/SubmissionSuccess";

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000";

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

function formatTime12Hour(time24: string): string {
  const [hoursStr, minutesStr] = time24.split(":");
  const hours = Number(hoursStr);
  const minutes = Number(minutesStr);
  if (Number.isNaN(hours) || Number.isNaN(minutes)) return time24;
  const suffix = hours >= 12 ? "PM" : "AM";
  const hours12 = hours % 12 === 0 ? 12 : hours % 12;
  return `${hours12}:${String(minutes).padStart(2, "0")} ${suffix}`;
}

export default function DonatePage() {
  const [donorName, setDonorName] = useState("");
  const [email, setEmail] = useState("");
  const [facebookLink, setFacebookLink] = useState("");
  const [foodCategory, setFoodCategory] = useState("Dry Kibble");
  const [weight, setWeight] = useState("");
  const [brandName, setBrandName] = useState("");
  const [dropOffDate, setDropOffDate] = useState("");
  const [dropOffTime, setDropOffTime] = useState("");
  const [notes, setNotes] = useState("");
  const [consentChecked, setConsentChecked] = useState(false);

  const [timeError, setTimeError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const [isPrivacyModalOpen, setIsPrivacyModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string } | null>(
    null
  );

  function handleConsentCheckboxChange(e: React.ChangeEvent<HTMLInputElement>) {
    const checked = e.target.checked;
    if (checked && !consentChecked) {
      setIsPrivacyModalOpen(true);
    } else {
      setConsentChecked(checked);
    }
  }

  function handleAgreePrivacy() {
    setConsentChecked(true);
    setIsPrivacyModalOpen(false);
    setFeedback(null);
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFeedback(null);

    if (!facebookLink.trim()) {
      setFeedback({ type: "error", message: "Please enter your Facebook account link." });
      return;
    }
    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setFeedback({ type: "error", message: "Please enter your email address." });
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setFeedback({ type: "error", message: "Please enter a valid email address." });
      return;
    }
    if (!weight.trim()) {
      setFeedback({ type: "error", message: "Please enter the food weight (e.g., 2.2 lbs or 1kg)." });
      return;
    }
    if (!brandName.trim()) {
      setFeedback({ type: "error", message: "Please enter the food brand name." });
      return;
    }
    if (!dropOffDate.trim()) {
      setFeedback({ type: "error", message: "Please provide an expected drop-off date." });
      return;
    }
    if (!dropOffTime.trim()) {
      setFeedback({ type: "error", message: "Please provide an expected drop-off time." });
      return;
    }
    const hoursError = getOperatingHoursError(dropOffTime);
    if (hoursError) {
      setTimeError(hoursError);
      document.getElementById("dropoff-time")?.focus();
      return;
    }
    if (!consentChecked) {
      setIsPrivacyModalOpen(true);
      setFeedback({
        type: "error",
        message: "Please review and accept the Data Privacy Act Consent before submitting.",
      });
      return;
    }

    const isWater = foodCategory.toLowerCase().includes("water");
    const formattedWindow = `${dropOffDate.trim()} · ${formatTime12Hour(dropOffTime.trim())}`;

    setIsSubmitting(true);
    try {
      const res = await fetch(`${API_BASE}/api/contributions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          contributorName: donorName.trim() || "Campus Supporter",
          email: trimmedEmail,
          orgOrCourse: "Campus Supporter",
          facebookLink: facebookLink.trim(),
          contributionType: isWater ? "water" : "food",
          itemType: foodCategory,
          quantityLabel: weight.trim(),
          brandName: brandName.trim(),
          dropOffDate: dropOffDate.trim(),
          dropOffTime: dropOffTime.trim(),
          dropOffWindow: formattedWindow,
          notes: notes.trim() || undefined,
          privacyConsent: true,
          published: false,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data?.error || data?.message || "Failed to submit pledge.");
      }

      setDonorName("");
      setEmail("");
      setFacebookLink("");
      setFoodCategory("Dry Kibble");
      setWeight("");
      setBrandName("");
      setDropOffDate("");
      setDropOffTime("");
      setNotes("");
      setConsentChecked(false);
      setTimeError(null);
      setSubmitted(true);
    } catch (err) {
      setFeedback({
        type: "error",
        message:
          err instanceof Error
            ? err.message
            : "Could not submit pledge. Please try again.",
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  const formattedDropOffDate = dropOffDate
    ? new Date(`${dropOffDate}T00:00:00`).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : "Not selected yet";

  const formattedDropOffTime = dropOffTime ? formatTime12Hour(dropOffTime) : "Not selected yet";

  return (
    <div
      className={`${greatVibes.variable} ${syne.variable} min-h-screen flex flex-col`}
    >
      {/* Main Page Section with Soft Purple + Ivory + Green Backdrop */}
      <section className="relative flex-1 px-4 sm:px-8 py-8 md:py-10">
        {/* Background Image & Theme Gradient */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          <div
            className="h-full w-full bg-cover bg-center opacity-20 scale-105"
            style={{
              backgroundImage: "url('/images/stray-safe-volunteer-dog.jpg')",
            }}
          />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_18%_20%,var(--time-glow-one),transparent_52%),radial-gradient(ellipse_at_82%_78%,var(--time-glow-two),transparent_55%)]" />
          <div className="absolute -top-24 -right-24 h-80 w-80 rounded-full bg-[var(--time-glow-one)] blur-3xl" />
          <div className="absolute -bottom-24 -left-24 h-80 w-80 rounded-full bg-[var(--time-glow-two)] blur-3xl" />
        </div>

        <div className="relative z-10 mx-auto w-full max-w-[1060px] space-y-7">
          <h1 className="ss-page-title text-2xl sm:text-4xl text-[var(--time-secondary)]">
            Small contributions make a{" "}
            <span className="ss-page-script ml-0.5 font-[family-name:var(--font-great-vibes)] text-4xl sm:text-5xl text-[var(--time-accent)]">
              difference.
            </span>
          </h1>
          <p className="max-w-xl text-xs leading-relaxed text-[var(--time-muted)] sm:text-sm">
            Pledge food for our campus stray station. Every pledge is shown transparently.
          </p>

          {/* Two-Column Content Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Column: Pledge a Food Donation Form Card */}
            <div className="ss-time-card lg:col-span-7 rounded-3xl border border-[#756BAA]/25 bg-white/90 backdrop-blur-md p-6 sm:p-7 shadow-sm">
              {!submitted && (
                <h2 className="text-center text-base font-bold text-[#243024] mb-5">
                  Pledge a Food Donation
                </h2>
              )}

              {submitted ? (
                <SubmissionSuccess
                  message="Your pledge has been submitted and will appear on the public feed once published by an admin."
                  resetLabel="Pledge again"
                  onReset={() => {
                    setSubmitted(false);
                    setFeedback(null);
                  }}
                />
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                  {/* Your Name */}
                  <div>
                    <label
                      htmlFor="donor-name"
                      className="block text-xs font-semibold text-[#243024] mb-1.5"
                    >
                      Your Name
                    </label>
                    <input
                      id="donor-name"
                      type="text"
                      value={donorName}
                      onChange={(e) => setDonorName(e.target.value)}
                      placeholder="Optional (shown on pledge list)"
                      className="w-full rounded-xl border border-[#756BAA]/25 bg-[#FFFFEA]/70 px-4 py-2.5 text-xs sm:text-sm text-[#243024] placeholder:text-[#4F5E4F]/55 focus:border-[#756BAA] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#C0AAEA]/50 transition"
                    />
                  </div>

                  {/* Email */}
                  <div>
                    <label
                      htmlFor="donor-email"
                      className="block text-xs font-semibold text-[#243024] mb-1.5"
                    >
                      Email <span className="text-[#756BAA]">*</span>
                    </label>
                    <input
                      id="donor-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full rounded-xl border border-[#756BAA]/25 bg-[#FFFFEA]/70 px-4 py-2.5 text-xs sm:text-sm text-[#243024] placeholder:text-[#4F5E4F]/55 focus:border-[#756BAA] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#C0AAEA]/50 transition"
                    />
                    <p className="mt-1.5 text-[11px] text-[#4F5E4F]">
                      Get notified when your pledge is received.
                    </p>
                  </div>

                  {/* Facebook Account Link */}
                  <div>
                    <label
                      htmlFor="facebook-link"
                      className="block text-xs font-semibold text-[#243024] mb-1.5"
                    >
                      Facebook Account Link <span className="text-[#756BAA]">*</span>
                    </label>
                    <input
                      id="facebook-link"
                      type="url"
                      required
                      value={facebookLink}
                      onChange={(e) => setFacebookLink(e.target.value)}
                      placeholder="https://facebook.com/your.profile"
                      className="w-full rounded-xl border border-[#756BAA]/25 bg-[#FFFFEA]/70 px-4 py-2.5 text-xs sm:text-sm text-[#243024] placeholder:text-[#4F5E4F]/55 focus:border-[#756BAA] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#C0AAEA]/50 transition"
                    />
                  </div>

                  {/* Row: Food Category + Weight */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="food-category"
                        className="block text-xs font-semibold text-[#243024] mb-1.5"
                      >
                        Food Category <span className="text-[#756BAA]">*</span>
                      </label>
                      <select
                        id="food-category"
                        value={foodCategory}
                        onChange={(e) => setFoodCategory(e.target.value)}
                        className="w-full rounded-xl border border-[#756BAA]/25 bg-[#FFFFEA]/70 px-4 py-2.5 text-xs sm:text-sm text-[#243024] focus:border-[#756BAA] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#C0AAEA]/50 transition"
                      >
                        <option value="Dry Kibble">Dry Kibble</option>
                        <option value="Clean Drinking Water">Clean Drinking Water</option>
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="food-weight"
                        className="block text-xs font-semibold text-[#243024] mb-1.5"
                      >
                        Weight <span className="text-[#756BAA]">*</span>
                      </label>
                      <input
                        id="food-weight"
                        type="text"
                        required
                        value={weight}
                        onChange={(e) => setWeight(e.target.value)}
                        placeholder="e.g. 2.2 lbs or 1kg"
                        className="w-full rounded-xl border border-[#756BAA]/25 bg-[#FFFFEA]/70 px-4 py-2.5 text-xs sm:text-sm text-[#243024] placeholder:text-[#4F5E4F]/55 focus:border-[#756BAA] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#C0AAEA]/50 transition"
                      />
                    </div>
                  </div>

                  {/* Row: Brand Name + Expected Drop-off Date + Expected Drop-off Time */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label
                        htmlFor="brand-name"
                        className="block text-xs font-semibold text-[#243024] mb-1.5"
                      >
                        Brand Name <span className="text-[#756BAA]">*</span>
                      </label>
                      <input
                        id="brand-name"
                        type="text"
                        required
                        value={brandName}
                        onChange={(e) => setBrandName(e.target.value)}
                        placeholder="Monello"
                        className="w-full rounded-xl border border-[#756BAA]/25 bg-[#FFFFEA]/70 px-4 py-2.5 text-xs sm:text-sm text-[#243024] placeholder:text-[#4F5E4F]/55 focus:border-[#756BAA] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#C0AAEA]/50 transition"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="dropoff-date"
                        className="block text-xs font-semibold text-[#243024] mb-1.5"
                      >
                        Expected Drop-off Date <span className="text-[#756BAA]">*</span>
                      </label>
                      <input
                        id="dropoff-date"
                        type="date"
                        required
                        value={dropOffDate}
                        onChange={(e) => setDropOffDate(e.target.value)}
                        className="w-full rounded-xl border border-[#756BAA]/25 bg-[#FFFFEA]/70 px-4 py-2.5 text-xs sm:text-sm text-[#243024] focus:border-[#756BAA] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#C0AAEA]/50 transition"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="dropoff-time"
                        className="block text-xs font-semibold text-[#243024] mb-1.5"
                      >
                        Expected Drop-off Time <span className="text-[#756BAA]">*</span>
                      </label>
                      <input
                        id="dropoff-time"
                        type="time"
                        required
                        value={dropOffTime}
                        onChange={(e) => {
                          setDropOffTime(e.target.value);
                          setTimeError(
                            e.target.value ? getOperatingHoursError(e.target.value) : null
                          );
                        }}
                        aria-invalid={!!timeError}
                        aria-describedby={timeError ? "dropoff-time-error" : undefined}
                        className={`w-full rounded-xl border bg-[#FFFFEA]/70 px-4 py-2.5 text-xs sm:text-sm text-[#243024] focus:bg-white focus:outline-none focus:ring-2 transition ${
                          timeError
                            ? "border-red-400 focus:border-red-500 focus:ring-red-200"
                            : "border-[#756BAA]/25 focus:border-[#756BAA] focus:ring-[#C0AAEA]/50"
                        }`}
                      />
                      {timeError && (
                        <p
                          id="dropoff-time-error"
                          role="alert"
                          className="mt-1.5 text-[11px] font-medium text-red-600"
                        >
                          {timeError}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Notes */}
                  <div>
                    <label
                      htmlFor="pledge-notes"
                      className="block text-xs font-semibold text-[#243024] mb-1.5"
                    >
                      Notes
                    </label>
                    <textarea
                      id="pledge-notes"
                      rows={3}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Write your short pledge message here..."
                      className="w-full rounded-2xl border border-[#756BAA]/25 bg-[#FFFFEA]/70 px-4 py-2.5 text-xs sm:text-sm text-[#243024] placeholder:text-[#4F5E4F]/55 focus:border-[#756BAA] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#C0AAEA]/50 transition resize-none"
                    />
                  </div>

                  {/* Data Privacy Consent Checkbox */}
                  <div className="pt-1 flex items-start gap-2.5">
                    <input
                      id="privacy-consent"
                      type="checkbox"
                      checked={consentChecked}
                      onChange={handleConsentCheckboxChange}
                      className="mt-0.5 h-4 w-4 shrink-0 rounded border-[#756BAA]/40 accent-[#608460] cursor-pointer"
                    />
                    <label
                      htmlFor="privacy-consent"
                      className="text-[11px] leading-relaxed text-[#4F5E4F] cursor-pointer"
                    >
                      I have read and understood the{" "}
                      <button
                        type="button"
                        onClick={() => setIsPrivacyModalOpen(true)}
                        className="font-semibold text-[#756BAA] underline decoration-[#756BAA]/50 hover:text-[#608460] transition cursor-pointer"
                      >
                        Data Privacy Act consent
                      </button>
                      . I voluntarily authorize Stray Safe to collect and use my personal information
                      for this donation pledge.
                    </label>
                  </div>

                  {/* Feedback Banner */}
                  {feedback && (
                    <div
                      role="status"
                      className={`flex items-start gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-medium ${
                        feedback.type === "success"
                          ? "border-[#608460]/35 bg-[#C2D198]/35 text-[#243024]"
                          : "border-red-300 bg-red-50 text-red-700"
                      }`}
                    >
                      <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5 text-[#608460]" />
                      <span>{feedback.message}</span>
                    </div>
                  )}

                  {/* Submit Button */}
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full rounded-xl bg-[#756BAA] hover:bg-[#625896] disabled:opacity-60 px-5 py-3 text-xs sm:text-sm font-bold text-[#FFFFEA] shadow-sm transition inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
                    <span>
                      {isSubmitting ? "Submitting Pledge..." : "Submit Food Donation Pledge"}
                    </span>
                  </button>
                </form>
              )}
            </div>

            {/* Right Column: Sticky Drop-Off Guidelines & Live Pledge Preview Card */}
            <aside className="ss-time-card lg:col-span-5 lg:sticky lg:top-24 rounded-3xl border border-[#756BAA]/25 bg-white/95 p-6 sm:p-7 shadow-sm space-y-5">
              <h2 className="text-center text-base font-bold text-[#243024]">
                Drop-Off Guidelines
              </h2>

              <div className="text-center space-y-1.5">
                <p className="text-xs font-bold text-[#608460]">
                  Primary Drop Point: Stray Safe Station
                </p>
                <p className="inline-flex items-center justify-center gap-1 text-[11px] text-[#4F5E4F]">
                  <MapPin className="h-3.5 w-3.5 text-[#756BAA] shrink-0" />
                  <span>CvSU Imus City Campus vacant area (beside CTMO building)</span>
                </p>

                <div className="pt-2">
                  <Link
                    href="/location"
                    className="inline-flex items-center justify-center rounded-xl bg-[#608460] hover:bg-[#527252] px-5 py-2.5 text-xs font-bold text-[#FFFFEA] shadow-xs transition"
                  >
                    View Location Details
                  </Link>
                </div>
              </div>

              {/* Live Reflection of What the User Will Be Donating */}
              <div className="ss-time-card rounded-2xl border border-[#C0AAEA]/55 bg-[#FFFFEA] p-4 space-y-2.5">
                <div className="flex items-center gap-2">
                  <PackageCheck className="h-4 w-4 text-[#756BAA] shrink-0" />
                  <p className="text-xs font-bold text-[#756BAA]">
                    This is what you will be donating
                  </p>
                </div>

                <dl className="grid grid-cols-2 gap-x-3 gap-y-2 text-[11px]">
                  <div>
                    <dt className="text-[#4F5E4F]">Donor</dt>
                    <dd className="font-semibold text-[#243024] truncate">
                      {donorName.trim() || "Campus Supporter"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#4F5E4F]">Category</dt>
                    <dd className="font-semibold text-[#608460] truncate">{foodCategory}</dd>
                  </div>
                  <div>
                    <dt className="text-[#4F5E4F]">Brand</dt>
                    <dd className="font-semibold text-[#243024] truncate">
                      {brandName.trim() || "—"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#4F5E4F]">Weight</dt>
                    <dd className="font-semibold text-[#243024] truncate">
                      {weight.trim() || "—"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#4F5E4F]">Expected Drop-Off Date</dt>
                    <dd className="font-semibold text-[#243024]">{formattedDropOffDate}</dd>
                  </div>
                  <div>
                    <dt className="text-[#4F5E4F]">Expected Drop-Off Time</dt>
                    <dd className="font-semibold text-[#243024]">{formattedDropOffTime}</dd>
                  </div>
                  {notes.trim() && (
                    <div className="col-span-2 pt-1 border-t border-[#756BAA]/15">
                      <dt className="text-[#4F5E4F] mb-0.5">Pledge Note</dt>
                      <dd className="italic text-[#243024] break-words">
                        &ldquo;{notes.trim()}&rdquo;
                      </dd>
                    </div>
                  )}
                </dl>
              </div>

              {/* Accepted Items */}
              <div className="pt-2 border-t border-[#756BAA]/15 space-y-2.5">
                <p className="text-xs font-bold text-[#243024]">Accepted Items:</p>
                <ul className="space-y-2 text-xs text-[#243024]">
                  <li className="flex items-center gap-2.5">
                    <span className="flex h-4 w-4 items-center justify-center rounded bg-[#608460] text-[#FFFFEA]">
                      <Check className="h-3 w-3 stroke-[3]" />
                    </span>
                    <span>Dry Cat Kibble</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <span className="flex h-4 w-4 items-center justify-center rounded bg-[#608460] text-[#FFFFEA]">
                      <Check className="h-3 w-3 stroke-[3]" />
                    </span>
                    <span>Clean Drinking Water</span>
                  </li>
                </ul>
              </div>
            </aside>
          </div>
        </div>
      </section>

      {/* Data Privacy Act Consent Modal (Themed: Purple, White/Ivory, Green) */}
      {isPrivacyModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="privacy-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#243024]/45 backdrop-blur-xs px-4 py-6"
        >
          <div className="ss-time-card relative w-full max-w-lg rounded-3xl border border-[#756BAA]/30 bg-[#FFFFEA] p-6 sm:p-7 shadow-xl text-[#243024]">
            {/* Close Button */}
            <button
              type="button"
              onClick={() => setIsPrivacyModalOpen(false)}
              aria-label="Close Data Privacy Consent modal"
              className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-lg bg-[#756BAA] text-[#FFFFEA] hover:bg-[#625896] transition cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            {/* Modal Title */}
            <div className="flex items-center justify-center gap-2 pr-6 mb-4">
              <ShieldCheck className="h-5 w-5 text-[#608460] shrink-0" />
              <h2
                id="privacy-modal-title"
                className="text-center text-base sm:text-lg font-bold text-[#756BAA]"
              >
                Data Privacy Act Consent
              </h2>
            </div>

            {/* Policy Body */}
            <div className="space-y-3.5 text-xs leading-relaxed text-[#243024]">
              <p>
                In compliance with{" "}
                <strong className="font-bold text-[#608460]">
                  Republic Act No. 10173 (Data Privacy Act of 2012)
                </strong>
                , <strong className="font-bold text-[#756BAA]">Stray Safe</strong> collects and
                processes the information you provide—such as your name, Facebook account link,
                email address, food pledge details, and optional notes—solely to coordinate, verify, and display
                your campus food donation pledge.
              </p>

              <ul className="list-disc pl-5 space-y-2 text-[#4F5E4F]">
                <li>
                  <strong className="font-semibold text-[#243024]">
                    Data Protection &amp; Sharing:
                  </strong>{" "}
                  Your personal details will not be sold or shared with unauthorized third parties.
                  Only authorized project/station administrators will use them to manage drop-offs and
                  pledge tracking.
                </li>
                <li>
                  <strong className="font-semibold text-[#243024]">Retention:</strong> Information is
                  retained only for as long as necessary to fulfill donation coordination and project
                  record-keeping purposes.
                </li>
                <li>
                  <strong className="font-semibold text-[#243024]">Your Rights:</strong> You have the
                  right to access, correct, update, or request deletion of your personal data, or
                  withdraw consent, at any time.
                </li>
              </ul>
            </div>

            {/* Action Button */}
            <div className="mt-6 flex justify-center">
              <button
                type="button"
                onClick={handleAgreePrivacy}
                className="rounded-xl bg-[#608460] hover:bg-[#527252] px-7 py-2.5 text-xs sm:text-sm font-bold text-[#FFFFEA] shadow-sm transition cursor-pointer"
              >
                I Agree and Understand
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}