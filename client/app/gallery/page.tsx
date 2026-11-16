import type { Metadata } from "next";
import { Camera, Image as ImageIcon } from "lucide-react";

import GalleryGrid from "@/components/GalleryGrid";
import SectionIntro from "@/components/SectionIntro";

export const metadata: Metadata = { title: "Gallery" };

export default function GalleryPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <section className="grid items-end gap-6 sm:grid-cols-[1fr_auto]">
        <SectionIntro
          eyebrow="Campus stray snapshots"
          title={<>Small moments. Shared care.</>}
          description="A glimpse of the animals and people at the heart of Stray Safe. Select a photo to take a closer look."
        />
        <span className="inline-flex items-center gap-2 rounded-full border border-[#4d2803]/10 bg-white/70 px-4 py-2 text-xs font-bold text-stone-600 dark:border-white/10 dark:bg-white/5 dark:text-stone-300">
          <Camera className="h-4 w-4 text-[#c06204]" /> Community gallery
        </span>
      </section>

      <section className="mt-10 rounded-[28px] border border-[#4d2803]/10 bg-gradient-to-br from-[#fff5eb] to-[#f4e3d6] p-5 dark:border-white/10 dark:from-[#302117] dark:to-[#241912] sm:p-8">
        <div className="mb-5 flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/75 text-[#c06204] dark:bg-white/10 dark:text-amber-300">
            <ImageIcon className="h-4 w-4" />
          </span>
          <div>
            <h2 className="text-sm font-extrabold text-[#331b14] dark:text-white">Gallery highlights</h2>
            <p className="mt-0.5 text-xs text-stone-500 dark:text-stone-400">Campus visitors and moments of care</p>
          </div>
        </div>
        <GalleryGrid />
      </section>
      <p className="mt-5 text-center text-xs text-stone-500 dark:text-stone-400">
        Photos are included from the Stray Safe design export. More community photos can be added as they become available.
      </p>
    </div>
  );
}
