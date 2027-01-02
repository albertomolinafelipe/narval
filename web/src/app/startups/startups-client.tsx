"use client";

import { useMemo, useState, type ReactNode } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import dynamic from "next/dynamic";
import { Loader2 } from "lucide-react";
import type { Startup } from "@/lib/startup/profile";
import { countNewArrivals, newSince } from "@/lib/startup/activity";
import { useAuthGuard } from "@/lib/use-auth-guard";
import { useStartupsQuery } from "@/lib/api/use-startups-query";
import { startupPath } from "@/lib/startup-url";
import { useGeocode } from "@/lib/use-geocode";
import { useLastVisit } from "@/lib/use-last-visit";
import { useMediaQuery } from "@/lib/use-media-query";
import StartupPageClient from "./startup-page-client";
import {
  StartupsToolbar,
  type Display,
  type SortMode,
} from "./_components/startups-toolbar";
import { StartupCard } from "./_components/startup-card";
import { StartupListRow } from "./_components/startup-list-row";
import { StartupDetailPlaceholder } from "./_components/startup-detail-placeholder";
import { ConstraintChips } from "./_components/constraint-chips";
import { AdvancedFilters } from "./_components/advanced-filters";
import { useDirectoryFilters } from "./use-directory-filters";
import { useDirectorySelection } from "./use-directory-selection";

const StartupsMap = dynamic(() => import("./startups-map"), { ssr: false });

export default function StartupsClient({
  layout = "split",
}: {
  layout?: "split" | "map";
}) {
  const params = useSearchParams();
  // Following a new directory link should also reset filters on the same route.
  return (
    <Directory
      key={params.toString()}
      mapOnly={layout === "map"}
      params={params}
    />
  );
}

function Directory({
  mapOnly,
  params,
}: {
  mapOnly: boolean;
  params: ReturnType<typeof useSearchParams>;
}) {
  const requireAuth = useAuthGuard();
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [showMap, setShowMap] = useState(
    mapOnly || params.get("view") === "map",
  );
  const [sort, setSort] = useState<SortMode>("recent");
  const [display, setDisplay] = useState<Display>("list");
  const [expanded, setExpanded] = useState(false);
  const [query, setQuery] = useState("");
  const [showFavorites, setShowFavorites] = useState(
    params.get("favorited") === "true",
  );
  const [listSettled, setListSettled] = useState(false);
  const lastVisit = useLastVisit();

  const {
    data: startups = [],
    isLoading,
    error,
  } = useStartupsQuery({
    favorited: showFavorites,
    sort,
  });

  const locations = useMemo(
    () =>
      showMap ? startups.flatMap((s) => (s.location ? [s.location] : [])) : [],
    [startups, showMap],
  );
  const { coordsMap } = useGeocode(locations);
  const freshIds = useMemo(
    () => newSince(startups, lastVisit),
    [startups, lastVisit],
  );
  const {
    filtered,
    activeConstraints,
    activeLocations,
    handleToggleLocation,
    handleRemoveConstraint,
    panel: filterProps,
  } = useDirectoryFilters(startups, query, {
    hiring: params.get("hiring") === "true",
    raising: params.get("raising") === "true",
  });

  function handleFavoritedToggle() {
    if (!showFavorites && !requireAuth()) return;
    setShowFavorites(!showFavorites);
  }

  if (error) {
    return (
      <div className="text-sm text-red-500">
        Failed to load startups. Please try again.
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 size={24} className="animate-spin text-text-muted" />
      </div>
    );
  }

  if (startups.length === 0 && !showFavorites) {
    return <p className="text-sm text-text-muted">No startups yet.</p>;
  }

  const map = showMap && (
    <StartupsMap
      startups={filtered}
      coordsMap={coordsMap}
      activeLocations={activeLocations}
      onToggleLocation={handleToggleLocation}
      variant={mapOnly ? "popup" : "filter"}
    />
  );
  const emptyMessage =
    showFavorites && startups.length === 0
      ? "No favorited startups yet."
      : query
        ? `No results for "${query}"`
        : "No startups match these filters.";

  return (
    <div className="flex h-full flex-col overflow-hidden">
      <div className="max-h-[50%] shrink-0 overflow-y-auto max-md:max-h-[40%]">
        <StartupsToolbar
          showMap={showMap}
          onShowMapChange={mapOnly ? undefined : setShowMap}
          showFavorites={showFavorites}
          onFavoritesToggle={handleFavoritedToggle}
          sort={sort}
          onSortChange={setSort}
          expanded={expanded}
          onExpandedChange={
            mapOnly || display === "grid" ? undefined : setExpanded
          }
          display={display}
          onDisplayChange={mapOnly ? undefined : setDisplay}
          query={query}
          onQueryChange={(next) => {
            setListSettled(true);
            setQuery(next);
          }}
          filtersOpen={filtersOpen}
          onFiltersToggle={setFiltersOpen}
        />
        {filtersOpen && (
          <div className="pb-3">
            <AdvancedFilters {...filterProps} />
          </div>
        )}
        <ConstraintChips
          constraints={activeConstraints}
          onRemove={handleRemoveConstraint}
          newArrivals={countNewArrivals(startups)}
          newForYou={lastVisit === null ? null : freshIds.size}
        />
      </div>
      {mapOnly ? (
        <div className="min-h-0 flex-1 overflow-hidden">{map}</div>
      ) : (
        <DirectoryResults
          startups={filtered}
          map={map}
          display={display}
          expanded={expanded}
          freshIds={freshIds}
          emptyMessage={emptyMessage}
          animate={!listSettled}
          onSelect={() => setListSettled(true)}
        />
      )}
    </div>
  );
}

// A standalone map has no selection and must not overwrite saved list state.
function DirectoryResults({
  startups,
  map,
  display,
  expanded,
  freshIds,
  emptyMessage,
  animate,
  onSelect,
}: {
  startups: Startup[];
  map: ReactNode;
  display: Display;
  expanded: boolean;
  freshIds: Set<string>;
  emptyMessage: string;
  animate: boolean;
  onSelect: () => void;
}) {
  const router = useRouter();
  const isMobile = useMediaQuery("(max-width: 767px)");
  const inline = isMobile || !!map;
  const {
    selected,
    collapse,
    closingId,
    restoreOpenId,
    handleStartupClick,
    listRef,
    selectedRowRef,
    scrollTopRef,
  } = useDirectorySelection(startups, inline);

  const grid = display === "grid";
  return (
    <div className="flex w-full flex-1 gap-4 overflow-hidden max-md:flex-col-reverse max-md:gap-3">
      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <ul
          ref={listRef}
          role="list"
          onScroll={(e) => {
            scrollTopRef.current = e.currentTarget.scrollTop;
          }}
          className={`overflow-y-auto rounded-2xl border border-border/70 bg-bg shadow-sm max-md:min-h-0 max-md:flex-1 ${
            grid
              ? "grid auto-rows-min grid-cols-[repeat(auto-fill,minmax(15rem,1fr))] gap-4 p-4"
              : "flex flex-col"
          }`}
        >
          {startups.length === 0 && (
            <li className="col-span-full px-4 py-6 text-center text-sm text-text-muted">
              {emptyMessage}
            </li>
          )}
          {startups.map((s, i) => {
            const isNew = freshIds.has(s.id);
            if (grid)
              return <StartupCard key={s.id} startup={s} isNew={isNew} />;
            if (inline && (selected?.id === s.id || closingId === s.id)) {
              return (
                <li
                  key={s.id}
                  ref={selected?.id === s.id ? selectedRowRef : undefined}
                  className="border-b border-border last:border-b-0"
                >
                  <StartupPageClient
                    startup={s}
                    compact
                    closing={closingId === s.id}
                    animateOpen={restoreOpenId !== s.id}
                    onClose={collapse}
                  />
                </li>
              );
            }
            return (
              <StartupListRow
                key={s.id}
                startup={s}
                expanded={expanded && !isMobile}
                selected={selected?.id === s.id}
                index={i}
                animate={animate}
                isNew={isNew}
                onClick={() => {
                  onSelect();
                  handleStartupClick(s);
                }}
                onOpen={() => router.push(startupPath(s))}
              />
            );
          })}
        </ul>
      </div>
      {map ? (
        <div className="min-w-0 overflow-hidden max-md:h-64 max-md:max-h-1/2 md:w-2/5 lg:w-1/3">
          {map}
        </div>
      ) : !isMobile && !grid ? (
        <aside
          key={selected?.id ?? "welcome"}
          aria-label="Startup details"
          className="h-full min-w-0 overflow-y-auto rounded-2xl border border-border/70 bg-bg shadow-sm [overflow-wrap:anywhere] max-md:hidden md:w-2/5 lg:w-1/3"
        >
          {selected ? (
            <StartupPageClient
              startup={selected}
              compact
              animateOpen={false}
              onClose={collapse}
            />
          ) : (
            <StartupDetailPlaceholder />
          )}
        </aside>
      ) : null}
    </div>
  );
}
