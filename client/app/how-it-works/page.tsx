"use client";

import React from "react";
import { Great_Vibes, Syne } from "next/font/google";
import { Cpu, Sun, HeartHandshake, Droplets } from "lucide-react";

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

const HIGHLIGHTS = [
  {
    icon: Cpu,
    title: "Automated Telemetry",
    metric: "Real-Time",
    description:
      "ESP32 & sensor monitoring tracks kibble stock, water bowl levels, and station status on campus.",
  },
  {
    icon: Sun,
    title: "Solar-Powered Operation",
    metric: "Off-Grid Ready",
    description:
      "Built to run reliably with solar charging and battery health tracking for continuous campus care.",
  },
  {
    icon: HeartHandshake,
    title: "Transparent Pledges",
    metric: "Community Driven",
    description:
      "Students pledge dry cat kibble or clean drinking water and track drop-offs in Recent Pledges.",
  },
  {
    icon: Droplets,
    title: "Food & Water Care",
    metric: "24/7 Monitoring",
    description:
      "Structured feeding cycles and water bowl top-ups help keep campus strays nourished and safe.",
  },
];

const STEPS = [
  {
    number: "01",
    title: "PLEDGE YOUR DONATION",
    description:
      "Fill out our quick in-kind donation form specifying your dry cat kibble or clean drinking water contributions.",
    side: "right" as const,
  },
  {
    number: "02",
    title: "DROP OFF",
    description:
      "Bring your pledged items to the station at Cavite State University - Imus City Campus for Stray Safe team verification.",
    side: "left" as const,
  },
  {
    number: "03",
    title: "LIVE TRACKING",
    description:
      "Once verified, volunteers restock the hopper and reservoir, logging updates into our live telemetry dashboard and recent pledges!",
    side: "right" as const,
  },
];

export default function HowItWorksPage() {
  return (
    <div
      className={`${greatVibes.variable} ${syne.variable} min-h-screen flex flex-col bg-[#FFFFEA] text-[#243024]`}
    >
      {/* Topmost Section: Centered Header + 4 Care Cards */}
      <section className="relative overflow-hidden border-b border-[#756BAA]/15 px-6 sm:px-10 py-14 sm:py-16">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#FFFFEA] via-[#FFFFEA]/90 to-[#C2D198]/30"
        />

        <div className="relative z-10 mx-auto max-w-6xl space-y-10">
          <div className="mx-auto max-w-2xl text-center space-y-2">
            <p className="text-[11px] font-bold uppercase tracking-widest text-[#756BAA]">
              How We Deliver Care
            </p>
            <h1 className="mt-6 sm:mt-7 font-[family-name:var(--font-syne)] text-3xl sm:text-4xl font-bold text-[#608460]">
              Built for{" "}
              <span className="mt-7 sm:mt-7 font-[family-name:var(--font-great-vibes)] text-4xl sm:text-5xl font-normal text-[#756BAA]">
                Compassion &amp; Clarity
              </span>
            </h1>
            <p className="mx-auto max-w-lg text-xs sm:text-sm text-[#4F5E4F]">
              Smart hardware meets student generosity so campus strays never go unnoticed.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {HIGHLIGHTS.map((item) => {
              const Icon = item.icon;
              return (
                <article
                  key={item.title}
                  className="group rounded-3xl border border-[#756BAA]/20 bg-white/95 p-5 shadow-xs hover:border-[#756BAA]/50 hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#C0AAEA]/30 text-[#756BAA] group-hover:bg-[#756BAA] group-hover:text-[#FFFFEA] transition-colors duration-300">
                        <Icon className="h-5 w-5" />
                      </span>
                      <span className="rounded-full bg-[#C2D198]/45 px-2.5 py-0.5 text-[10px] font-bold text-[#243024]">
                        {item.metric}
                      </span>
                    </div>

                    <h2 className="text-sm sm:text-base font-bold text-[#243024]">
                      {item.title}
                    </h2>
                    <p className="text-xs leading-relaxed text-[#4F5E4F]">
                      {item.description}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Vertical Timeline Section: 01 - 02 - 03 */}
      <section className="relative flex-1 overflow-hidden px-4 sm:px-8 pt-20 sm:pt-28 pb-20 sm:pb-24">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#FFFFEA] via-[#C0AAEA]/15 to-[#C2D198]/25"
        />

        <div className="relative z-10 mx-auto max-w-5xl">
          {/* Center Vertical Spine (Desktop) / Left Spine (Mobile) */}
          <div
            aria-hidden="true"
            className="absolute left-5 md:left-1/2 top-2 bottom-2 w-0.5 md:-translate-x-1/2 bg-gradient-to-b from-[#756BAA] via-[#C0AAEA] to-[#608460]"
          />

          <div className="space-y-16 sm:space-y-24">
            {STEPS.map((step) => {
              const isLeft = step.side === "left";

              return (
                <div
                  key={step.number}
                  className="relative grid grid-cols-1 md:grid-cols-2 items-center gap-6 md:gap-12"
                >
                  {/* Timeline Node Dot */}
                  <span
                    aria-hidden="true"
                    className="absolute left-5 md:left-1/2 top-2 md:top-1/2 h-4 w-4 -translate-x-1/2 md:-translate-y-1/2 rounded-full bg-[#756BAA] ring-4 ring-[#C0AAEA]/45 z-10"
                  />

                  {/* Left Column */}
                  <div
                    className={`pl-12 md:pl-0 ${
                      isLeft ? "md:pr-12 md:text-left" : "hidden md:block"
                    }`}
                  >
                    {isLeft && (
                      <div className="relative inline-block max-w-sm">
                        <span
                          aria-hidden="true"
                          className="pointer-events-none select-none font-[family-name:var(--font-syne)] text-7xl sm:text-8xl font-extrabold leading-none text-[#C0AAEA]/35 absolute -top-6 -left-4"
                        >
                          {step.number}
                        </span>

                        <div className="relative z-10 space-y-2">
                          <div className="flex items-baseline gap-2.5">
                            <span className="font-[family-name:var(--font-syne)] text-xl sm:text-2xl font-extrabold text-[#756BAA]">
                              {step.number}
                            </span>
                            <h3 className="font-[family-name:var(--font-syne)] text-sm sm:text-base font-extrabold tracking-wide text-[#243024] uppercase">
                              {step.title}
                            </h3>
                          </div>
                          <p className="text-xs sm:text-sm leading-relaxed text-[#4F5E4F]">
                            {step.description}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Right Column */}
                  <div
                    className={`pl-12 md:pl-12 ${
                      !isLeft ? "block" : "md:hidden"
                    }`}
                  >
                    <div className="relative inline-block max-w-sm">
                      <span
                        aria-hidden="true"
                        className="pointer-events-none select-none font-[family-name:var(--font-syne)] text-7xl sm:text-8xl font-extrabold leading-none text-[#C2D198]/45 absolute -top-6 -right-4 md:-right-8"
                      >
                        {step.number}
                      </span>

                      <div className="relative z-10 space-y-2">
                        <div className="flex items-baseline gap-2.5">
                          <span className="font-[family-name:var(--font-syne)] text-xl sm:text-2xl font-extrabold text-[#756BAA]">
                            {step.number}
                          </span>
                          <h3 className="font-[family-name:var(--font-syne)] text-sm sm:text-base font-extrabold tracking-wide text-[#243024] uppercase">
                            {step.title}
                          </h3>
                        </div>
                        <p className="text-xs sm:text-sm leading-relaxed text-[#4F5E4F]">
                          {step.description}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}