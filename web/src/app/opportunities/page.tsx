import type { Metadata } from "next";
import AppHeader from "@/app/_components/layout/app-header";
import OpportunitiesClient from "./opportunities-client";

export const metadata: Metadata = {
  title: "Opportunities",
  description:
    "Who's hiring and who's raising, across every startup on Narval.",
  openGraph: {
    title: "Opportunities · Narval",
    description:
      "Who's hiring and who's raising, across every startup on Narval.",
  },
};

export default function OpportunitiesPage() {
  return (
    <div className="flex h-screen flex-col overflow-hidden">
      <AppHeader />
      <OpportunitiesClient />
    </div>
  );
}
