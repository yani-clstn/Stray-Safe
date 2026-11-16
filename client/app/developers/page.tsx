import type { Metadata } from "next";

import DevelopersPage from "@/views/DevelopersPage";

export const metadata: Metadata = { title: "Developers" };

export default function DevelopersRoute() {
  return <DevelopersPage />;
}
