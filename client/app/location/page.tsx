"use client";

import React, { useState } from "react";
import { Great_Vibes, Syne } from "next/font/google";
import { MapPin } from "lucide-react";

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

type LandmarkKey = "station" | "gym" | "ctmo" | "new-bldg" | "old-bldg" | "gates";

export default function LocationPage() {
  const [selectedLandmark, setSelectedLandmark] = useState<LandmarkKey>("station");

  return (
    <div
      className={`${greatVibes.variable} ${syne.variable} min-h-screen flex flex-col bg-[#FFFFEA] text-[#243024]`}
    >
      <section className="relative flex-1 overflow-hidden px-4 sm:px-8 py-8 md:py-10">
        {/* Soft Purple + Ivory + Sage Backdrop */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#C0AAEA]/40 via-[#FFFFEA] to-[#C2D198]/35"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -left-24 h-80 w-80 rounded-full bg-[#C0AAEA]/35 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -right-24 h-80 w-80 rounded-full bg-[#C2D198]/40 blur-3xl"
        />

        <div className="relative z-10 mx-auto w-full max-w-[820px] space-y-6">
          {/* Header */}
          <div className="text-center space-y-1.5">
            <h1 className="font-[family-name:var(--font-syne)] text-2xl sm:text-4xl font-bold tracking-tight text-[#608460]">
              Where to find us on{" "}
              <span className="font-[family-name:var(--font-great-vibes)] text-4xl sm:text-5xl font-normal text-[#756BAA] ml-1">
                Campus?
              </span>
            </h1>
            <p className="mx-auto max-w-lg text-xs leading-relaxed text-[#4F5E4F]">
              Meet the furry residents cared for by our automated feeding stations and generous
              student donors. Every kibble pledge keeps them healthy, fed, and safe.
            </p>
          </div>

          {/* Compact Outer Map Card */}
          <div className="rounded-3xl border border-[#756BAA]/25 bg-gradient-to-br from-[#C0AAEA]/30 via-white/80 to-[#C2D198]/30 p-3 sm:p-4 shadow-sm backdrop-blur-md">
            <div className="rounded-2xl border border-[#756BAA]/15 bg-[#FFFFEA]/85 p-3 sm:p-4">
              {/* Two-column map on phones, expanded four-column map on desktop */}
              <div className="grid grid-cols-2 lg:grid-cols-[96px_1fr_156px_96px] gap-3 items-stretch">
                {/* 1. New Building (Left) */}
                <button
                  type="button"
                  onClick={() => setSelectedLandmark("new-bldg")}
                  className={`min-h-[88px] lg:min-h-[250px] rounded-xl border px-2.5 py-3 flex items-center justify-center transition cursor-pointer ${
                    selectedLandmark === "new-bldg"
                      ? "border-[#756BAA] bg-white ring-2 ring-[#C0AAEA]/60"
                      : "border-[#756BAA]/20 bg-white/95 hover:border-[#756BAA]/45 hover:bg-white"
                  }`}
                >
                  <span className="lg:-rotate-90 lg:whitespace-nowrap text-xs font-bold text-[#608460]">
                    New Building
                  </span>
                </button>

                {/* Old Building */}
                <button
                  type="button"
                  onClick={() => setSelectedLandmark("old-bldg")}
                  className={`min-h-[88px] lg:order-4 lg:min-h-[250px] rounded-xl border px-2.5 py-3 flex items-center justify-center transition cursor-pointer ${
                    selectedLandmark === "old-bldg"
                      ? "border-[#756BAA] bg-white ring-2 ring-[#C0AAEA]/60"
                      : "border-[#756BAA]/20 bg-white/95 hover:border-[#756BAA]/45 hover:bg-white"
                  }`}
                >
                  <span className="lg:-rotate-90 lg:whitespace-nowrap text-xs font-bold text-[#608460]">
                    Old Building
                  </span>
                </button>

                {/* 2. Center Column: Campus Gymnasium on top, Station + CTMO Bldg below */}
                <div className="contents lg:order-2 lg:flex lg:flex-col lg:gap-3">
                  <button
                    type="button"
                    onClick={() => setSelectedLandmark("gym")}
                    className={`col-span-2 min-h-[112px] sm:min-h-[144px] lg:col-span-1 rounded-xl border p-4 flex items-center justify-center transition cursor-pointer ${
                      selectedLandmark === "gym"
                        ? "border-[#756BAA] bg-white ring-2 ring-[#C0AAEA]/60"
                        : "border-[#756BAA]/20 bg-white/95 hover:border-[#756BAA]/45 hover:bg-white"
                    }`}
                  >
                    <span className="text-sm sm:text-base font-bold text-[#608460]">
                      Campus Gymnasium
                    </span>
                  </button>

                  <div className="col-span-2 grid grid-cols-2 gap-3 lg:col-span-1">
                    {/* Stray Safe Station */}
                    <button
                      type="button"
                      onClick={() => setSelectedLandmark("station")}
                      className={`min-h-[88px] sm:min-h-[96px] rounded-xl border p-3 text-left flex flex-col justify-between transition cursor-pointer ${
                        selectedLandmark === "station"
                          ? "border-[#756BAA] bg-[#C0AAEA]/20 ring-2 ring-[#756BAA]/40"
                          : "border-[#756BAA]/25 bg-white/95 hover:border-[#756BAA] hover:bg-[#C0AAEA]/10"
                      }`}
                    >
                      <span className="text-xs font-bold text-[#756BAA]">
                        Stray Safe Station
                      </span>
                      <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#C0AAEA]/30 text-[#756BAA]">
                        <MapPin className="h-3.5 w-3.5 text-[#756BAA]" />
                      </span>
                    </button>

                    {/* CTMO Bldg. */}
                    <button
                      type="button"
                      onClick={() => setSelectedLandmark("ctmo")}
                      className={`min-h-[88px] sm:min-h-[96px] rounded-xl border p-3 flex items-center justify-center transition cursor-pointer ${
                        selectedLandmark === "ctmo"
                          ? "border-[#756BAA] bg-white ring-2 ring-[#C0AAEA]/60"
                          : "border-[#756BAA]/20 bg-white/95 hover:border-[#756BAA]/45 hover:bg-white"
                      }`}
                    >
                      <span className="text-xs font-bold text-[#243024]">
                        CTMO Bldg.
                      </span>
                    </button>
                  </div>
                </div>

                {/* 3. Campus Gates (Top & Bottom) + Main Walkway */}
                <div className="col-span-2 flex flex-col justify-between gap-2.5 lg:order-3 lg:col-span-1">
                  <button
                    type="button"
                    onClick={() => setSelectedLandmark("gates")}
                    className={`w-full rounded-xl px-3.5 py-3.5 sm:py-4 text-xs font-bold text-[#FFFFEA] shadow-xs transition cursor-pointer ${
                      selectedLandmark === "gates"
                        ? "bg-[#756BAA] ring-2 ring-[#C0AAEA]"
                        : "bg-[#608460] hover:bg-[#527252]"
                    }`}
                  >
                    Campus Gate
                  </button>

                  <div className="flex flex-1 items-center justify-center py-1">
                    <span className="text-[11px] font-semibold tracking-wide text-[#4F5E4F] uppercase">
                      Main Walkway
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => setSelectedLandmark("gates")}
                    className={`w-full rounded-xl px-3.5 py-3.5 sm:py-4 text-xs font-bold text-[#FFFFEA] shadow-xs transition cursor-pointer ${
                      selectedLandmark === "gates"
                        ? "bg-[#756BAA] ring-2 ring-[#C0AAEA]"
                        : "bg-[#608460] hover:bg-[#527252]"
                    }`}
                  >
                    Campus Gate
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}