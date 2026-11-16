import type { Metadata } from "next";

import DonateExperience from "@/components/DonateExperience";

export const metadata: Metadata = { title: "Donate" };

export default function DonatePage() {
  return <DonateExperience />;
}
