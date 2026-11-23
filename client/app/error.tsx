"use client";

import { useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { Great_Vibes, Staatliches } from "next/font/google";
import { RotateCcw, Home } from "lucide-react";

const staatlichesFont = Staatliches({ subsets: ["latin"], weight: ["400"] });
const scriptFont = Great_Vibes({ subsets: ["latin"], weight: "400" });

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Application error:", error);
  }, [error]);

  return (
    <section className="fixed inset-0 z-50 flex h-[100svh] w-full items-center justify-center overflow-hidden bg-[radial-gradient(ellipse_at_50%_42%,_#756BAA_0%,_#C0AAEA_45%,_#FFFFEA_100%)] px-6">
      
      {/* Giant Shrugging Cat anchored on the bottom-left */}
      <div className="absolute -bottom-10 -left-16 md:-left-8 lg:-left-4 z-10 h-[520px] w-[520px] lg:h-[620px] lg:w-[620px] pointer-events-none">
        <Image
          src="/images/cat-shrug.png"
          alt="Confused Stray Cat"
          fill
          priority
          className="object-contain object-bottom-left drop-shadow-xl"
        />
      </div>

      {/* Centered Content Container with left offset to balance the giant cat */}
      <div className="relative z-20 mx-auto flex w-full max-w-4xl flex-col items-center text-center md:pl-32 lg:pl-40">
        
        {/* Giant Staatliches 500 Number */}
        <span
          className={`${staatlichesFont.className} text-8xl font-normal tracking-wider text-white/75 drop-shadow-sm sm:text-9xl md:text-[11rem] leading-none`}
        >
          500
        </span>

        {/* Script Subtitle */}
        <h1
          className={`${scriptFont.className} mt-1 md:mt-1 text-4xl font-normal text-ss-muted-ink sm:text-5xl md:text-6xl`}
        >
          Server Error
        </h1>

        {/* Description */}
        <p className="mt-4 max-w-md text-xs font-medium leading-relaxed text-[#243024] sm:text-sm">
          We are having trouble communicating with the server or station&apos;s telemetry feed. The hardware might be offline or undergoing maintenance. Please try again shortly.
        </p>

        {/* Action Buttons */}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3.5">
          
          {/* Try Again Button */}
          <button
            type="button"
            onClick={() => reset()}
            className="flex items-center gap-2 rounded-xl bg-ss-olive px-5 py-3 text-xs font-bold text-[#FFFFEA] shadow-md transition-all duration-200 hover:bg-ss-olive/90 hover:shadow-lg sm:text-sm"
          >
            <RotateCcw className="h-4 w-4" />
            Try Again
          </button>

          {/* Back to Home Button */}
          <Link
            href="/"
            className="flex items-center gap-2 rounded-xl border-2 border-ss-olive/40 bg-[#FFFFEA]/70 px-5 py-3 text-xs font-bold text-ss-grape backdrop-blur-sm transition-all duration-200 hover:bg-[#C2D198]/50 sm:text-sm"
          >
            <Home className="h-4 w-4" />
            Back to Home
          </Link>

        </div>
      </div>

    </section>
  );
}