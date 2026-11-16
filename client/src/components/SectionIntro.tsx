import type { ReactNode } from "react";

interface SectionIntroProps {
  eyebrow: string;
  title: ReactNode;
  description?: string;
  centered?: boolean;
}

export default function SectionIntro({
  eyebrow,
  title,
  description,
  centered = false,
}: SectionIntroProps) {
  return (
    <div className={`max-w-3xl ${centered ? "mx-auto text-center" : ""}`}>
      <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#c06204] dark:text-[#edb06f]">
        {eyebrow}
      </p>
      <h1 className="mt-3 text-4xl font-black leading-[1.08] tracking-[-0.04em] text-[#331b14] dark:text-[#fff7ed] sm:text-5xl lg:text-6xl">
        {title}
      </h1>
      {description && (
        <p className="mt-5 max-w-2xl text-sm leading-7 text-stone-600 dark:text-stone-300 sm:text-base">
          {description}
        </p>
      )}
    </div>
  );
}
