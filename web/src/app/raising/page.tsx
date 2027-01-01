import type { Metadata } from "next";
import AppHeader from "@/app/_components/layout/app-header";
import OpportunityBoard from "@/app/_components/shared/opportunity-board";

export const metadata: Metadata = {
  title: "Raising",
  description: "Every startup on Narval with a round open.",
  openGraph: {
    title: "Raising · Narval",
    description: "Every startup on Narval with a round open.",
  },
};

export default function RaisingPage() {
  return (
    <div className="flex h-screen flex-col overflow-hidden">
      <AppHeader />
      <OpportunityBoard kind="raising" />
    </div>
  );
}
