"use client";

import { useState, useMemo } from "react";
import { useSearchParams } from "next/navigation";
import dynamic from "next/dynamic";
import { Loader2 } from "lucide-react";
import type { Startup } from "@/lib/startup/profile";
import { useAuthGuard } from "@/lib/use-auth-guard";
import { useStartupsQuery } from "@/lib/api/use-startups-query";
import { useGeocode } from "@/lib/use-geocode";
import { useMediaQuery } from "@/lib/use-media-query";
import { StartupPreview } from "./_components/startup-preview";
import { StartupsToolbar, type SortMode } from "./_components/startups-toolbar";
import { StartupListRow } from "./_components/startup-list-row";
import { StartupDetailPlaceholder } from "./_components/startup-detail-placeholder";
import { ConstraintChips } from "./_components/constraint-chips";
import { AdvancedFilters } from "./_components/advanced-filters";
import { useDirectoryFilters } from "./use-directory-filters";
import { useDirectorySelection } from "./use-directory-selection";

const StartupsMap = dynamic(() => import("./startups-map"), { ssr: false });

export default function StartupsClient() {
  const params = useSearchParams();
  const requireAuth = useAuthGuard();
  const isMobile = useMediaQuery("(max-width: 767px)");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [showMap, setShowMap] = useState(params.get("view") === "map");
  const inline = isMobile || showMap;
  const [sort, setSort] = useState<SortMode>("recent");
  const [expanded, setExpanded] = useState(false);
  const [query, setQuery] = useState("");
  const [showFavorites, setShowFavorites] = useState(
    params.get("favorited") === "true",
  );

  // Use React Query to fetch startups
  const {
    data: startups = [],
    isLoading,
    error,
  } = useStartupsQuery({
    favorited: showFavorites,
    sort,
  });

  // Extract unique locations for geocoding
  const locations = useMemo(
    () => startups.map((s) => s.location).filter(Boolean) as string[],
    [startups],
  );

  // Geocode locations client-side
  const { coordsMap } = useGeocode(showMap ? locations : []);

  const {
    filtered,
    activeConstraints,
    activeLocations,
    handleToggleLocation,
    handleRemoveConstraint,
    panel: filterProps,
  } = useDirectoryFilters(startups, query);
  const {
    selected,
    collapse,
    closingId,
    restoreOpenId,
    handleStartupClick,
    listRef,
    selectedRowRef,
    scrollTopRef,
  } = useDirectorySelection(filtered, inline);
  function handleFavoritedToggle() {
    // If trying to view favorited startups, require auth
    if (!showFavorites && !requireAuth()) {
      return;
    }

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

  const toolbar = (
    <StartupsToolbar
      showMap={showMap}
      onShowMapChange={setShowMap}
      showFavorites={showFavorites}
      onFavoritesToggle={handleFavoritedToggle}
      sort={sort}
      onSortChange={setSort}
      expanded={expanded}
      onExpandedChange={setExpanded}
      query={query}
      onQueryChange={setQuery}
      filtersOpen={filtersOpen}
      onFiltersToggle={setFiltersOpen}
    />
  );

  const panel = filtersOpen && (
    <div className="pb-3">
      <AdvancedFilters {...filterProps} />
    </div>
  );

  const chips = (
    <ConstraintChips
      constraints={activeConstraints}
      onRemove={handleRemoveConstraint}
    />
  );

  const inlineDetail = (s: Startup) => (
    <StartupPreview
      startup={s}
      closing={closingId === s.id}
      // A row restored from storage renders already-open, without the drop-in.
      animateOpen={restoreOpenId !== s.id}
      onClose={collapse}
    />
  );

  const listEl = (
    <ul
      ref={listRef}
      role="list"
      onScroll={(e) => {
        scrollTopRef.current = e.currentTarget.scrollTop;
      }}
      className="flex flex-col overflow-y-auto rounded-xl border border-border max-md:flex-1 max-md:min-h-0"
    >
      {filtered.length === 0 ? (
        <li className="px-4 py-6 text-center text-sm text-text-muted">
          {showFavorites && startups.length === 0
            ? "No favorited startups yet."
            : `No results for "${query}"`}
        </li>
      ) : (
        filtered.map((s) =>
          // Render as the inline card while selected, and keep rendering it
          // through its collapse animation (closingId) before the row returns.
          inline && (selected?.id === s.id || closingId === s.id) ? (
            <li
              key={s.id}
              ref={selected?.id === s.id ? selectedRowRef : undefined}
              className="border-b border-border last:border-b-0"
            >
              {inlineDetail(s)}
            </li>
          ) : (
            <StartupListRow
              key={s.id}
              startup={s}
              expanded={expanded && !isMobile}
              selected={selected?.id === s.id}
              onClick={() => handleStartupClick(s)}
            />
          ),
        )
      )}
    </ul>
  );

  const mapEl = (
    <StartupsMap
      startups={filtered}
      coordsMap={coordsMap}
      activeLocations={activeLocations}
      onToggleLocation={handleToggleLocation}
    />
  );

  // On mobile there's no side panel, so a shortened map sits above the same
  // scrollable list used in list view. Tapping a pin adds a location constraint,
  // narrowing that list.
  if (isMobile && showMap) {
    return (
      <div className="flex h-full flex-col overflow-hidden">
        {toolbar}
        {panel}
        {chips}
        <div className="flex flex-1 flex-col gap-3 overflow-hidden">
          <div className="h-64 shrink-0 overflow-hidden">{mapEl}</div>
          {listEl}
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col overflow-hidden">
      {toolbar}
      {panel}
      {chips}

      {/* Map mode keeps the map available and shows details inline. */}
      <div className="flex w-full flex-1 gap-4 overflow-hidden">
        <div className="flex min-w-0 flex-1 flex-col">{listEl}</div>

        <div className="hidden min-w-0 flex-col overflow-hidden md:flex md:w-2/5 lg:w-1/3">
          {isMobile ? null : showMap ? (
            <div className="h-full w-full overflow-hidden">{mapEl}</div>
          ) : (
            <aside
              key={selected?.id ?? "welcome"}
              aria-label="Startup details"
              className="h-full overflow-y-auto rounded-xl border border-border bg-bg [overflow-wrap:anywhere]"
            >
              {selected ? (
                <StartupPreview
                  startup={selected}
                  animateOpen={false}
                  onClose={collapse}
                />
              ) : (
                <StartupDetailPlaceholder />
              )}
            </aside>
          )}
        </div>
      </div>
    </div>
  );
}
