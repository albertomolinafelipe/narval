"use client";

import { Activity, useEffect, useState } from "react";
import type { Startup } from "@/lib/startup/profile";
import { useProfileEdit } from "./edit-context";
import { OverviewTab } from "./overview-tab";
import { ProductTab } from "./product-tab";
import { MetricsTab } from "./metrics-tab";
import { ContributingTab, isContributingEmpty } from "./contributing-tab";
import { OpportunitiesTab, isOpportunitiesEmpty } from "./opportunities-tab";

import { hasProductContent } from "@/lib/startup/structured";

type TabId =
  "overview" | "product" | "metrics" | "contributing" | "opportunities";

interface TabDef {
  id: TabId;
  label: string;
  Panel: React.ComponentType<{ startup: Startup }>;
  isEmpty?: (startup: Startup) => boolean;
}

const TABS: TabDef[] = [
  { id: "overview", label: "Overview", Panel: OverviewTab },
  {
    id: "opportunities",
    label: "Opportunities",
    Panel: OpportunitiesTab,
    isEmpty: isOpportunitiesEmpty,
  },
  {
    id: "product",
    label: "Product",
    Panel: ProductTab,
    isEmpty: (startup) => !hasProductContent(startup),
  },
  { id: "metrics", label: "Metrics", Panel: MetricsTab },
  {
    id: "contributing",
    label: "Contributing",
    Panel: ContributingTab,
    isEmpty: isContributingEmpty,
  },
];

const isTabId = (value: string): value is TabId =>
  TABS.some((tab) => tab.id === value);

/**
 * A link can open a profile at one of its tabs — `…/in/<id>#opportunities`,
 * as the Talent and Raising lists do. Read after mount and on every change,
 * because a URL's hash never reaches the server.
 */
function useHashTab(): TabId | null {
  const [fromHash, setFromHash] = useState<TabId | null>(null);

  useEffect(() => {
    const read = () => {
      const id = window.location.hash.slice(1);
      setFromHash(isTabId(id) ? id : null);
    };
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, []);

  return fromHash;
}

export function ProfileTabs({ startup }: { startup: Startup }) {
  const { isOwner } = useProfileEdit();
  // Null until something picks a tab, so a link's hash wins over the default
  // but never over a tab the reader has pressed.
  const [selected, setActive] = useState<TabId | null>(null);
  const hashTab = useHashTab();

  const visibleTabs = TABS.filter((tab) => isOwner || !tab.isEmpty?.(startup));

  const wanted = selected ?? hashTab;
  const active =
    wanted && visibleTabs.some((tab) => tab.id === wanted)
      ? wanted
      : "overview";

  return (
    <div className="flex flex-col">
      {/* Tab bar — scrolls horizontally when the tabs overflow (mobile).
          Scrollbar is hidden; a right-edge fade hints at more tabs. */}
      <div className="relative">
        <div className="no-scrollbar flex overflow-x-auto overflow-y-hidden border-b border-border">
          {visibleTabs.map((tab) => {
            const isActive = tab.id === active;
            return (
              <button
                key={tab.id}
                type="button"
                aria-pressed={isActive}
                onClick={() => setActive(tab.id)}
                className={`-mb-px shrink-0 whitespace-nowrap border-b-2 px-3 py-2.5 text-sm font-medium transition sm:px-4 ${
                  isActive
                    ? "border-brand text-text"
                    : "border-transparent text-text-muted hover:text-text"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
        <div className="pointer-events-none absolute inset-y-0 right-0 w-12 bg-gradient-to-l from-bg to-transparent" />
      </div>

      {/* Keep the owner's unsaved inputs across tab switches, not across profiles. */}
      <div className="py-6" key={startup.id}>
        {visibleTabs.map(({ id, Panel }) =>
          (isOwner && id !== "metrics") || active === id ? (
            <Activity key={id} mode={active === id ? "visible" : "hidden"}>
              {id === "overview" ? (
                <OverviewTab
                  startup={startup}
                  onSeeOpportunities={
                    visibleTabs.some((tab) => tab.id === "opportunities")
                      ? () => setActive("opportunities")
                      : undefined
                  }
                  onSeeProduct={
                    visibleTabs.some((tab) => tab.id === "product")
                      ? () => setActive("product")
                      : undefined
                  }
                />
              ) : (
                <Panel startup={startup} />
              )}
            </Activity>
          ) : null,
        )}
      </div>
    </div>
  );
}
