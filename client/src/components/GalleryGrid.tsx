"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Camera, X } from "lucide-react";

const entries = [
  {
    src: "/images/campus-stray-1.webp",
    alt: "A campus cat resting in a photo frame",
    title: "Campus visitors",
    category: "Campus strays",
    size: "lg:row-span-2",
  },
  {
    src: "/images/volunteer-with-stray.jpg",
    alt: "A volunteer caring for a dog",
    title: "Care in action",
    category: "Community",
    size: "",
  },
  {
    src: "/images/campus-stray-2.webp",
    alt: "A white cat at the campus feeding area",
    title: "A familiar face",
    category: "Campus strays",
    size: "",
  },
  {
    src: "/images/campus-stray-3.webp",
    alt: "A campus cat looking toward the camera",
    title: "Small moments, big care",
    category: "Everyday care",
    size: "lg:row-span-2",
  },
];

export default function GalleryGrid() {
  const [selected, setSelected] = useState<(typeof entries)[number] | null>(null);

  useEffect(() => {
    if (!selected) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSelected(null);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selected]);

  return (
    <>
      <div className="grid auto-rows-[230px] gap-4 sm:grid-cols-2 lg:auto-rows-[250px] lg:grid-cols-3">
        {entries.map((entry) => (
          <button
            type="button"
            key={entry.src}
            onClick={() => setSelected(entry)}
            className={`group relative overflow-hidden rounded-2xl border border-[#4d2803]/10 bg-[#f3e5d8] text-left shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c8690a] dark:border-white/10 ${entry.size}`}
          >
            <Image
              src={entry.src}
              alt={entry.alt}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              className="object-cover transition duration-500 group-hover:scale-105"
            />
            <span className="absolute inset-0 bg-gradient-to-t from-[#1f1712]/80 via-transparent to-transparent" />
            <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-4 text-white">
              <span>
                <span className="block text-[10px] font-bold uppercase tracking-[0.14em] text-white/70">{entry.category}</span>
                <span className="mt-1 block text-base font-extrabold">{entry.title}</span>
              </span>
              <Camera className="mb-1 h-4 w-4 shrink-0 text-white/80" />
            </span>
          </button>
        ))}
      </div>

      {selected && (
        <div
          role="presentation"
          onClick={() => setSelected(null)}
          className="fixed inset-0 z-[70] flex items-center justify-center bg-[#1b120d]/85 p-4 backdrop-blur-sm"
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={selected.title}
            onClick={(event) => event.stopPropagation()}
            className="relative w-full max-w-4xl overflow-hidden rounded-2xl border border-white/15 bg-[#fffaf4] shadow-2xl dark:bg-[#251a13]"
          >
            <button
              type="button"
              aria-label="Close image preview"
              onClick={() => setSelected(null)}
              className="absolute right-3 top-3 z-10 rounded-full bg-[#1b120d]/70 p-2 text-white transition hover:bg-[#1b120d]"
            >
              <X className="h-4 w-4" />
            </button>
            <div className="relative aspect-[4/3] sm:aspect-[16/10]">
              <Image src={selected.src} alt={selected.alt} fill sizes="90vw" className="object-contain" />
            </div>
            <div className="px-5 py-4">
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#c06204]">{selected.category}</p>
              <h2 className="mt-1 text-lg font-extrabold text-[#331b14] dark:text-white">{selected.title}</h2>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
