import type { Metadata } from "next";

import ContributionsPage from "@/views/ContributionsPage";

export const metadata: Metadata = { title: "Contributions" };

export default function ContributionsRoute() {
  return <ContributionsPage />;
}
