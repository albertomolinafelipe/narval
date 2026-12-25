import { Suspense } from "react";
import type { Metadata } from "next";
import AppHeader from "@/app/_components/layout/app-header";
import StartupsClient from "@/app/startups/startups-client";

export const metadata: Metadata = {
  title: "Map",
  description: "Where the startups are. Browse the whole directory on a map.",
  openGraph: {
    title: "Map · Narval",
    description: "Where the startups are. Browse the whole directory on a map.",
  },
};

export default function MapPage() {
  return (
    <div className="flex h-dvh flex-col overflow-hidden">
      <AppHeader />
      <main className="flex-1 overflow-hidden px-[var(--page-px)] py-4">
        <Suspense fallback={<p role="status">Loading map…</p>}>
          <StartupsClient layout="map" />
        </Suspense>
      </main>
    </div>
  );
}
