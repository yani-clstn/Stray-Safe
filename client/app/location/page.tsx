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
      className={`${greatVibes.variable} ${syne.variable} min-h-screen flex flex-col`}
    >
      <section className="relative flex-1 overflow-hidden px-4 sm:px-8 py-8 md:py-10">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -left-24 h-80 w-80 rounded-full bg-[var(--time-glow-one)] blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -right-24 h-80 w-80 rounded-full bg-[var(--time-glow-two)] blur-3xl"
        />

        <div className="relative z-10 mx-auto w-full max-w-[820px] space-y-6">
          {/* Header */}
          <div className="text-center space-y-1.5">
            <h1 className="ss-page-title text-2xl sm:text-4xl text-[var(--time-secondary)]">
              Where to find us on{" "}
              <span className="ss-page-script ml-1 font-[family-name:var(--font-great-vibes)] text-4xl sm:text-5xl text-[var(--time-accent)]">
                Campus?
              </span>
            </h1>
            <p className="mx-auto max-w-lg text-xs leading-relaxed text-[var(--time-muted)]">
              Meet the furry residents cared for by our automated feeding stations and generous
              student donors. Every kibble pledge keeps them healthy, fed, and safe.
            </p>
          </div>

          {/* Compact Outer Map Card */}
          <div className="ss-time-card rounded-3xl border border-[#756BAA]/25 bg-gradient-to-br from-[#C0AAEA]/30 via-white/80 to-[#C2D198]/30 p-3 sm:p-4 shadow-sm backdrop-blur-md">
            <div className="ss-time-card rounded-2xl border border-[#756BAA]/15 bg-[#FFFFEA]/85 p-3 sm:p-4">
              <div className="grid w-full min-w-0 aspect-[2.6/1] min-h-[110px] grid-cols-[minmax(36px,0.55fr)_minmax(0,2fr)_minmax(52px,0.7fr)_minmax(36px,0.55fr)] grid-rows-[1.3fr_1fr] items-stretch gap-2 sm:min-h-[180px] sm:gap-3 lg:min-h-[220px] lg:grid-cols-[96px_minmax(0,1fr)_156px_96px]">
                {/* 1. New Building (Left) */}
                <button
                  type="button"
                  data-selected={selectedLandmark === "new-bldg"}
                  onClick={() => setSelectedLandmark("new-bldg")}
                  className={`ss-time-card row-start-1 row-span-2 min-h-0 rounded-xl border px-1.5 py-2 sm:px-2.5 sm:py-3 flex items-center justify-center transition cursor-pointer ${
                    selectedLandmark === "new-bldg"
                      ? "border-[#756BAA] bg-white ring-2 ring-[#C0AAEA]/60"
                      : "border-[#756BAA]/20 bg-white/95 hover:border-[#756BAA]/45 hover:bg-white"
                  }`}
                >
                  <span className="-rotate-90 whitespace-nowrap text-center text-[10px] font-bold leading-tight text-[#608460] sm:text-xs">
                    New Building
                  </span>
                </button>

                {/* Old Building */}
                <button
                  type="button"
                  data-selected={selectedLandmark === "old-bldg"}
                  onClick={() => setSelectedLandmark("old-bldg")}
                  className={`ss-time-card col-start-4 row-start-1 row-span-2 min-h-0 rounded-xl border px-1.5 py-2 sm:px-2.5 sm:py-3 flex items-center justify-center transition cursor-pointer ${
                    selectedLandmark === "old-bldg"
                      ? "border-[#756BAA] bg-white ring-2 ring-[#C0AAEA]/60"
                      : "border-[#756BAA]/20 bg-white/95 hover:border-[#756BAA]/45 hover:bg-white"
                  }`}
                >
                  <span className="-rotate-90 whitespace-nowrap text-center text-[10px] font-bold leading-tight text-[#608460] sm:text-xs">
                    Old Building
                  </span>
                </button>

                {/* 2. Center Column: Campus Gymnasium on top, Station + CTMO Bldg below */}
                <div className="col-start-2 row-start-1 row-span-2 grid min-w-0 grid-rows-[1.3fr_1fr] gap-2 sm:gap-3">
                  <button
                    type="button"
                    data-selected={selectedLandmark === "gym"}
                    onClick={() => setSelectedLandmark("gym")}
                    className={`ss-time-card min-h-0 rounded-xl border p-1.5 sm:p-4 flex items-center justify-center transition cursor-pointer ${
                      selectedLandmark === "gym"
                        ? "border-[#756BAA] bg-white ring-2 ring-[#C0AAEA]/60"
                        : "border-[#756BAA]/20 bg-white/95 hover:border-[#756BAA]/45 hover:bg-white"
                    }`}
                  >
                    <span className="text-center text-[10px] font-bold leading-tight text-[#608460] sm:text-sm lg:text-base">
                      Campus Gymnasium
                    </span>
                  </button>

                  <div className="grid min-h-0 grid-cols-2 gap-2 sm:gap-3">
                    {/* Stray Safe Station */}
                    <button
                      type="button"
                      data-selected={selectedLandmark === "station"}
                      onClick={() => setSelectedLandmark("station")}
                      className={`ss-time-card min-h-0 rounded-xl border p-1 text-left flex flex-col justify-between transition cursor-pointer sm:p-3 ${
                        selectedLandmark === "station"
                          ? "border-[#756BAA] bg-[#C0AAEA]/20 ring-2 ring-[#756BAA]/40"
                          : "border-[#756BAA]/25 bg-white/95 hover:border-[#756BAA] hover:bg-[#C0AAEA]/10"
                      }`}
                    >
                      <span className="text-[8px] font-bold leading-[8px] text-[#756BAA] sm:text-xs sm:leading-normal">
                        Stray Safe Station
                      </span>
                      <span className="inline-flex h-2.5 w-2.5 items-center justify-center rounded-full bg-[#C0AAEA]/30 text-[#756BAA] sm:h-7 sm:w-7">
                        <MapPin className="h-2 w-2 text-[#756BAA] sm:h-3.5 sm:w-3.5" />
                      </span>
                    </button>

                    {/* CTMO Bldg. */}
                    <button
                      type="button"
                      data-selected={selectedLandmark === "ctmo"}
                      onClick={() => setSelectedLandmark("ctmo")}
                      className={`ss-time-card min-h-0 rounded-xl border p-1.5 flex items-center justify-center transition cursor-pointer sm:p-3 ${
                        selectedLandmark === "ctmo"
                          ? "border-[#756BAA] bg-white ring-2 ring-[#C0AAEA]/60"
                          : "border-[#756BAA]/20 bg-white/95 hover:border-[#756BAA]/45 hover:bg-white"
                      }`}
                    >
                      <span className="text-center text-[9px] font-bold leading-tight text-[#243024] sm:text-xs">
                        CTMO Bldg.
                      </span>
                    </button>
                  </div>
                </div>

                {/* 3. Campus Gates (Top & Bottom) + Main Walkway */}
                <div className="col-start-3 row-start-1 row-span-2 flex min-w-0 flex-col justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedLandmark("gates")}
                    className={`w-full rounded-lg px-1 py-2 text-[9px] font-bold leading-tight text-[#FFFFEA] shadow-xs transition cursor-pointer sm:rounded-xl sm:px-3.5 sm:py-4 sm:text-xs sm:leading-normal ${
                      selectedLandmark === "gates"
                        ? "bg-[#756BAA] ring-2 ring-[#C0AAEA]"
                        : "bg-[#608460] hover:bg-[#527252]"
                    }`}
                  >
                    Campus Gate
                  </button>

                  <div className="flex flex-1 items-center justify-center py-1">
                    <span className="text-center text-[8px] font-semibold leading-tight tracking-normal text-[#4F5E4F] uppercase sm:text-[11px] sm:tracking-wide">
                      Main Walkway
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => setSelectedLandmark("gates")}
                    className={`w-full rounded-lg px-1 py-2 text-[9px] font-bold leading-tight text-[#FFFFEA] shadow-xs transition cursor-pointer sm:rounded-xl sm:px-3.5 sm:py-4 sm:text-xs sm:leading-normal ${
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