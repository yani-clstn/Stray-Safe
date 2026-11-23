"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { Syne } from "next/font/google";

const syne = Syne({ subsets: ["latin"], weight: ["400", "500", "600", "700", "800"] });

const features = [
  {
    title: "Precision Smart Dispensing",
    description:
      "Automatically measures and drops exact portion sizes to eliminate food waste and maintain daily freshness.",
  },
  {
    title: "Real-Time Telemetry & Levels",
    description:
      "Tracks remaining food and water reserves continuously via ultrasonic sensors, alerting volunteers before reservoirs run empty.",
  },
  {
    title: "Solar-Powered Autonomy",
    description:
      "Operates off-grid using integrated solar panels and battery storage for uninterrupted 24/7 campus feeding cycles.",
  },
  {
    title: "Transparent Community Pledges",
    description:
      "Connects students and campus organizations directly to restock schedules, logging every kibble donation publicly.",
  },
];

export default function FeaturesPage() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const prevSlide = () => {
    setActiveIndex((prev) => (prev === 0 ? features.length - 1 : prev - 1));
  };

  const nextSlide = () => {
    setActiveIndex((prev) => (prev === features.length - 1 ? 0 : prev + 1));
  };

  useEffect(() => {
    if (isPaused) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev === features.length - 1 ? 0 : prev + 1));
    }, 4500);
    return () => clearInterval(timer);
  }, [isPaused]);

  const currentFeature = features[activeIndex];

  return (
    <div className="relative isolate">
      <section className="relative isolate grid min-h-[calc(100svh-4.5rem)] overflow-hidden">
        <Image
          src="/images/volunteer-with-stray.jpg"
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover object-[center_90%] saturate-[0.45] grayscale-[0.35]"
        />
        <div aria-hidden="true" className="landing-hero-overlay absolute inset-0" />

        <div className="relative mx-auto grid w-[82%] max-w-[1180px] items-center gap-8 py-10 md:-translate-y-14 md:grid-cols-[0.95fr_1fr] md:gap-10 md:py-12">
          {/* Left Column: Heading, Subtitle, and CTA Buttons */}
          <div className="max-w-[580px] md:translate-y-9">
            <h1
              className={`${syne.className} text-[clamp(1.8rem,3.4vw,3.15rem)] font-bold leading-[1.06] tracking-[-0.025em] text-[#243024]`}
            >
              Smart hardware
              <span className="block text-[#756BAA]">powered by community care.</span>
            </h1>

            <p className="mt-7 max-w-[460px] text-[14px] leading-[1.45] text-[#243024] sm:text-[15.5px]">
              Our automated station handles the daily dispensing—your food pledges keep the reservoir full.
            </p>

            <div className="mt-12 flex flex-wrap gap-5">
              <Link
                href="/dashboard"
                className="inline-flex min-h-10 items-center gap-2 rounded-md bg-[#756BAA] px-[22px] text-sm font-bold text-white transition-colors hover:bg-[#6058a0]"
              >
                View Dashboard <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/donate"
                className="inline-flex min-h-10 items-center gap-2 rounded-md bg-[#608460] px-[22px] text-sm font-bold text-white transition-colors hover:bg-[#527252]"
              >
                Pledge a Food <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          {/* Right Column: Interactive Features Carousel Card */}
          <div
            className="w-full max-w-[min(455px,40vw)] justify-self-end md:translate-x-4 md:translate-y-10"
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
          >
            <article className="flex min-h-[290px] w-full flex-col justify-between rounded-[28px] border border-[rgba(117,107,170,0.2)] bg-[rgba(255,255,234,0.7)] px-7 py-8 text-[#243024] backdrop-blur-[1px] transition-all duration-300 sm:px-9 sm:py-9">
              <h2 className="text-center text-lg font-bold tracking-wide text-[#243024] sm:text-[19px]">
                {currentFeature.title}
              </h2>

              <p className="my-auto py-4 text-left text-[14px] leading-[1.5] text-[#243024]/95 sm:text-[15.5px]">
                {currentFeature.description}
              </p>

              {/* Subtle Carousel Controls */}
              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  onClick={prevSlide}
                  aria-label="Previous feature"
                  className="rounded-full border border-[rgba(117,107,170,0.3)] p-1.5 text-[#243024] transition hover:bg-[rgba(117,107,170,0.1)]"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>

                <div className="flex items-center gap-2">
                  {features.map((item, idx) => (
                    <button
                      key={item.title}
                      type="button"
                      onClick={() => setActiveIndex(idx)}
                      aria-label={`View ${item.title}`}
                      className={`h-2 rounded-full transition-all ${
                        idx === activeIndex
                          ? "w-6 bg-[#756BAA]"
                          : "w-2 bg-[rgba(117,107,170,0.35)] hover:bg-[rgba(117,107,170,0.6)]"
                      }`}
                    />
                  ))}
                </div>

                <button
                  type="button"
                  onClick={nextSlide}
                  aria-label="Next feature"
                  className="rounded-full border border-[rgba(117,107,170,0.3)] p-1.5 text-[#243024] transition hover:bg-[rgba(117,107,170,0.1)]"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </article>
          </div>
        </div>
      </section>
    </div>
  );
}
