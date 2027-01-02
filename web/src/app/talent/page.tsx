import type { Metadata } from "next";
import AppHeader from "@/app/_components/layout/app-header";
import OpportunityBoard from "@/app/_components/shared/opportunity-board";

export const metadata: Metadata = {
  title: "Talent",
  description: "Every role open at a startup on Narval.",
  openGraph: {
    title: "Talent · Narval",
    description: "Every role open at a startup on Narval.",
  },
};

export default function TalentPage() {
  return (
    <div className="flex h-screen flex-col overflow-hidden">
      <AppHeader />
      <OpportunityBoard kind="talent" />
    </div>
  );
}
