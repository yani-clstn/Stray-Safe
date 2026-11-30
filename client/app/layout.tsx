import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Syne, Great_Vibes } from "next/font/google";

import SiteShell from "@/components/SiteShell";
import { ThemeProvider } from "@/components/ThemeProvider";
import "@/index.css";

const siteDescription =
  "A community-powered IoT feeding station supporting campus strays at Cavite State University - Imus.";

export const metadata: Metadata = {
  metadataBase: new URL("https://stray-safe-telemetry.vercel.app"),
  title: {
    default: "Stray Safe | Community Care, Connected",
    template: "%s | Stray Safe",
  },
  description: siteDescription,
  icons: {
    icon: "/favicon.svg",
  },
  openGraph: {
    title: "Stray Safe | Community Care, Connected",
    description: siteDescription,
    url: "https://stray-safe-telemetry.vercel.app",
    siteName: "Stray Safe",
    images: [
      {
        url: "/og-banner.png",
        width: 1200,
        height: 630,
        alt: "Stray Safe | Community Care, Connected",
      },
    ],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Stray Safe | Community Care, Connected",
    description: siteDescription,
    images: ["/og-banner.png"],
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