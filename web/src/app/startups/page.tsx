import type { Metadata } from "next";
import { Suspense } from "react";
import AppHeader from "@/app/_components/layout/app-header";
import StartupsClient from "./startups-client";

export const metadata: Metadata = {
  title: "Startups",
  description:
    "Every startup on Narval — filter by stage, sector, city, team size or what they're looking for.",
  openGraph: {
    title: "Startups · Narval",
    description:
      "Every startup on Narval — filter by stage, sector, city, team size or what they're looking for.",
  },
};

// Keep the directory shell static so Next can prefetch it. Only the list needs
// the browser's search parameters.
export default function StartupsPage() {
  return (
    <div className="flex h-dvh flex-col overflow-hidden">
      <AppHeader />
      <main className="flex-1 overflow-hidden px-[var(--page-px)] py-4">
        <Suspense fallback={<p role="status">Loading startups…</p>}>
          <StartupsClient />
        </Suspense>
      </main>
    </div>
  );
}
