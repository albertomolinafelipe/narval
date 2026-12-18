import { Suspense } from "react";
import AppHeader from "@/app/_components/layout/app-header";
import StartupsClient from "./startups-client";

// Keep the directory shell static so Next can prefetch it. Only the list needs
// the browser's view/favorited search parameters.
export default function StartupsPage() {
  return (
    <div className="flex h-screen flex-col overflow-hidden">
      <AppHeader />
      <div className="flex-1 overflow-hidden px-[var(--page-px)] py-4">
        <Suspense fallback={<p role="status">Loading startups…</p>}>
          <StartupsClient />
        </Suspense>
      </div>
    </div>
  );
}
