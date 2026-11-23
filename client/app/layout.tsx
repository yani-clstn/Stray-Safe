import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Syne, Great_Vibes } from "next/font/google";

import SiteShell from "@/components/SiteShell";
import { ThemeProvider } from "@/components/ThemeProvider";
import "@/index.css";

export const metadata: Metadata = {
  title: {
    default: "Stray Safe | Community Care, Connected",
    template: "%s | Stray Safe",
  },
  description:
    "A community-powered IoT feeding station supporting campus strays at Cavite State University - Imus.",
  icons: {
    icon: "/favicon.svg",
  },
};

const syne = Syne({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  variable: "--font-syne",
});

const greatVibes = Great_Vibes({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-script",
});

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`min-h-screen font-sans antialiased ${syne.variable} ${greatVibes.variable}`}
      >
        <ThemeProvider>
          <SiteShell>{children}</SiteShell>
        </ThemeProvider>
      </body>
    </html>
  );
}