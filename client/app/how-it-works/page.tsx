"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { Syne } from "next/font/google";

const syne = Syne({ subsets: ["latin"], weight: ["400", "500", "600", "700", "800"] });

const steps = [
  {
    number: "01",
    title: "PLEDGE YOUR DONATION",
    description:
      "Fill out our quick in-kind food donation form specifying your dry kibble or canned wet food contributions.",
  },
  {
    number: "02",
    title: "DROP OFF",
    description:
      "Bring your pledged items to Station at Cavite State University - Imus City Campus for student volunteer verification.",
  },
  {
    number: "03",
    title: "LIVE TRACKING",
    description:
      "Once verified, volunteers restock the hopper, logging the weight into our live telemetry and public transparency calendar!",
  },
];

export default function HowItWorksPage() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const prevSlide = () => {
    setActiveIndex((prev) => (prev === 0 ? steps.length - 1 : prev - 1));
  };

  const nextSlide = () => {
    setActiveIndex((prev) => (prev === steps.length - 1 ? 0 : prev + 1));
  };

  useEffect(() => {
    if (isPaused) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev === steps.length - 1 ? 0 : prev + 1));
    }, 5000);
    return () => clearInterval(timer);
  }, [isPaused]);

  const currentStep = steps[activeIndex];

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
              className={`${syne.className} text-[clamp(1.8rem,3.4vw,3.15rem)] font-bold leading-[1.06] tracking-[-0.025em] text-[#527752]`}
            >
              How Stray Safe
              <span className="block text-[#d96b00]">works?</span>
            </h1>

            <p className="mt-5 max-w-[460px] text-[14px] leading-[1.45] text-[#3d291b] sm:text-[15.5px]">
              From a student&apos;s food pledge to a campus stray&apos;s meal in 3 simple steps.
            </p>

            <div className="mt-12 flex flex-wrap gap-5">
              <Link
                href="/dashboard"
                className="inline-flex min-h-10 items-center gap-2 rounded-md bg-[#df6900] px-[22px] text-sm font-bold text-white transition-colors hover:bg-[#bd5900]"
              >
                View Dashboard <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/donate"
                className="inline-flex min-h-10 items-center gap-2 rounded-md bg-[#397f63] px-[22px] text-sm font-bold text-white transition-colors hover:bg-[#2f6d54]"
              >
                Pledge a Food <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          {/* Right Column: Interactive 3-Step Carousel Card */}
          <div
            className="w-full max-w-[min(460px,40vw)] justify-self-end md:translate-x-4 md:translate-y-10"
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
          >
            <article className="relative flex min-h-[250px] w-full flex-col justify-between rounded-[28px] border border-[#765238]/75 bg-[#fff9f0]/15 px-8 py-8 text-[#4c321d] backdrop-blur-[1px] transition-all duration-300 sm:px-10 sm:py-9">
              {/* Step Number & Title Header */}
              <div className="flex items-center justify-center gap-3">
                <span className="text-xl font-extrabold tracking-tight text-[#5a3818] sm:text-2xl">
                  {currentStep.number}
                </span>
                <h2 className="text-lg font-bold tracking-wide text-[#5a3818] sm:text-[19px]">
                  {currentStep.title}
                </h2>
              </div>

              {/* Step Description */}
              <p className="my-auto py-6 text-center text-[14px] leading-[1.5] text-[#4c321d]/95 sm:text-[15.5px]">
                {currentStep.description}
              </p>

              {/* Left/Right Carousel Arrows & Pagination Dots */}
              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  onClick={prevSlide}
                  aria-label="Previous step"
                  className="rounded-full border border-[#765238]/30 p-1.5 text-[#5a3818] transition hover:bg-[#765238]/10"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>

                <div className="flex items-center gap-2">
                  {steps.map((item, idx) => (
                    <button
                      key={item.number}
                      type="button"
                      onClick={() => setActiveIndex(idx)}
                      aria-label={`Go to step ${item.number}`}
                      className={`h-2 rounded-full transition-all ${
                        idx === activeIndex
                          ? "w-6 bg-[#d96b00]"
                          : "w-2 bg-[#765238]/35 hover:bg-[#765238]/60"
                      }`}
                    />
                  ))}
                </div>

                <button
                  type="button"
                  onClick={nextSlide}
                  aria-label="Next step"
                  className="rounded-full border border-[#765238]/30 p-1.5 text-[#5a3818] transition hover:bg-[#765238]/10"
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