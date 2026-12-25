"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { startupPath } from "@/lib/startup-url";
import { formatLocation } from "@/lib/startup/location";
import { StartupName } from "@/app/_components/shared/startup-name";
import Map, {
  Layer,
  Marker,
  NavigationControl,
  Popup,
  Source,
} from "react-map-gl/mapbox";
import type { CircleLayerSpecification, MapRef } from "react-map-gl/mapbox";
import type { ExpressionSpecification } from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";
import type { Startup } from "@/lib/startup/profile";
import type { CoordsMap } from "@/lib/use-geocode";
import { Avatar } from "@/app/_components/shared/list-panel";

export interface LocationGroup {
  location: string;
  coords: [number, number];
  startups: Startup[];
}

interface Props {
  startups: Startup[];
  coordsMap: CoordsMap;
  /** Locations with an active constraint — their pins render highlighted. */
  activeLocations: string[];
  /** Toggle a location constraint when its pin is clicked. */
  onToggleLocation: (location: string) => void;
  /**
   * "filter" (beside the list) narrows the list from a pin; "popup" (the /map
   * page, which has no list) opens the startups of that pin on the map itself;
   * "story" is the About page's reveal — the same map and the same pins, but
   * it takes no input at all. A map that answers the wheel would swallow the
   * scroll the story is driven by, so this one is a picture of the product.
   */
  variant?: "filter" | "popup" | "story";
}

// Busier locations spread a little wider as well as darker.
const COUNT_SCALE: ExpressionSpecification = [
  "interpolate",
  ["linear"],
  ["get", "count"],
  1,
  1,
  10,
  1.6,
];

// Mapbox only accepts "zoom" as the input of a top-level interpolate, so the
// count factor has to be applied inside each of its outputs.
const radiusAt = (px: number): ExpressionSpecification => [
  "*",
  px,
  COUNT_SCALE,
];

// Translucent blue wash under the pins: the same brand blue at rising opacity,
// so a busier location reads darker. The top step (10+) is the strongest.
const DENSITY_LAYER: CircleLayerSpecification = {
  id: "location-density",
  type: "circle",
  source: "location-density",
  paint: {
    "circle-color": "#1e3a8a",
    "circle-opacity": [
      "step",
      ["get", "count"],
      0.12,
      2,
      0.2,
      3,
      0.28,
      5,
      0.37,
      10,
      0.5,
    ],
    // Radius follows the zoom so the wash keeps covering roughly the same
    // ground as the map scales.
    "circle-radius": [
      "interpolate",
      ["linear"],
      ["zoom"],
      3,
      radiusAt(20),
      5,
      radiusAt(42),
      8,
      radiusAt(90),
      12,
      radiusAt(200),
    ],
    "circle-blur": 0.6,
  },
};

/** Groups startups that share the exact same location string */
function groupByLocation(
  startups: Startup[],
  coordsMap: CoordsMap,
): LocationGroup[] {
  const groups: Record<
    string,
    { coords: [number, number]; startups: Startup[] }
  > = Object.create(null);

  for (const s of startups) {
    const loc = s.location;
    if (!loc || !Object.hasOwn(coordsMap, loc)) continue;
    if (!groups[loc]) groups[loc] = { coords: coordsMap[loc], startups: [] };
    groups[loc].startups.push(s);
  }

  return Object.entries(groups).map(([location, v]) => ({
    location,
    ...v,
  }));
}

/** The box every pin fits inside: [west, south, east, north]. */
function boundsOf(
  groups: LocationGroup[],
): [number, number, number, number] | null {
  if (groups.length === 0) return null;

  const lons = groups.map((g) => g.coords[0]);
  const lats = groups.map((g) => g.coords[1]);

  return [
    Math.min(...lons),
    Math.min(...lats),
    Math.max(...lons),
    Math.max(...lats),
  ];
}

export default function StartupsMap({
  startups,
  coordsMap,
  activeLocations,
  onToggleLocation,
  variant = "filter",
}: Props) {
  const mapRef = useRef<MapRef>(null);
  const [openLocation, setOpenLocation] = useState<string | null>(null);
  const story = variant === "story";
  // fitBounds does nothing before the GL map exists, and the coordinates
  // arrive from geocoding on their own schedule — so the fit has to wait for
  // whichever of the two is last.
  const [loaded, setLoaded] = useState(false);

  // Keep the GL canvas the size of its box. It does not track that on its
  // own, and the box moves more than once: the map panel animates open, and
  // on the About page the list beside it grows as logos load. A timer long
  // enough for one of those is too short for the other, so watch the box.
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const box = boxRef.current;
    if (!box) return;

    let frame = 0;
    const observer = new ResizeObserver(() => {
      if (frame !== 0) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        mapRef.current?.resize();
      });
    });

    observer.observe(box);
    return () => {
      if (frame !== 0) cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, []);

  const groups = useMemo(
    () => groupByLocation(startups, coordsMap),
    [startups, coordsMap],
  );

  // A filter change can remove the group the popup was opened from.
  const openGroup = groups.find((g) => g.location === openLocation) ?? null;

  // The story has no controls, so whatever it opens on is all the reader
  // gets: frame the pins themselves rather than a fixed view of Spain, which
  // cuts half the country off in a phone-shaped box.
  const bounds = useMemo(
    () => (story ? boundsOf(groups) : null),
    [groups, story],
  );

  useEffect(() => {
    if (!loaded || !bounds) return;
    const [west, south, east, north] = bounds;
    mapRef.current?.fitBounds(
      [
        [west, south],
        [east, north],
      ],
      { padding: 48, duration: 0, maxZoom: 6 },
    );
  }, [bounds, loaded]);

  if (!process.env.NEXT_PUBLIC_MAPBOX_TOKEN) {
    return story ? null : (
      <p
        role="status"
        className="flex h-full items-center justify-center rounded-xl border border-border p-4 text-sm text-text-muted"
      >
        Map unavailable.
      </p>
    );
  }

  const density: GeoJSON.FeatureCollection = {
    type: "FeatureCollection",
    features: groups.map((g) => ({
      type: "Feature",
      properties: { count: g.startups.length },
      geometry: { type: "Point", coordinates: g.coords },
    })),
  };

  const locatedCount = groups.reduce((n, g) => n + g.startups.length, 0);
  const unlocatedCount = startups.length - locatedCount;

  return (
    <div
      ref={boxRef}
      className="relative h-full w-full overflow-hidden rounded-xl border border-border"
    >
      <Map
        ref={mapRef}
        // Pool and reuse the underlying mapbox instance across mounts instead of
        // destroying it on every list<->map switch. Prevents mapbox's teardown
        // race ("this.errorCb is not a function") when a style/tile request
        // resolves after the map has been unmounted.
        // The story is initialized without input handlers; never pool it with interactive maps.
        reuseMaps={!story}
        mapboxAccessToken={process.env.NEXT_PUBLIC_MAPBOX_TOKEN}
        initialViewState={{
          longitude: -3.7,
          latitude: 40.4,
          zoom: 5,
          pitch: 0,
          bearing: 0,
        }}
        style={{ width: "100%", height: "100%" }}
        // The story runs on a dark background; the light style would drop a
        // white slab into the middle of it.
        mapStyle={
          story
            ? "mapbox://styles/mapbox/dark-v11"
            : "mapbox://styles/mapbox/light-v11"
        }
        projection="mercator"
        maxPitch={0}
        interactive={!story}
        onLoad={() => setLoaded(true)}
      >
        {!story && (
          <NavigationControl position="top-right" showCompass={false} />
        )}

        <Source id="location-density" type="geojson" data={density}>
          <Layer {...DENSITY_LAYER} />
        </Source>

        {groups.map((group) => {
          const isActive =
            variant === "popup"
              ? openLocation === group.location
              : activeLocations.includes(group.location);

          return (
            <Marker
              key={group.location}
              longitude={group.coords[0]}
              latitude={group.coords[1]}
              anchor="bottom"
            >
              <button
                type="button"
                disabled={story}
                onClick={(e) => {
                  e.stopPropagation();
                  if (variant === "popup") {
                    setOpenLocation((cur) =>
                      cur === group.location ? null : group.location,
                    );
                  } else {
                    onToggleLocation(group.location);
                  }
                }}
                aria-label={`${formatLocation(group.location)}: ${group.startups.length} startup${group.startups.length === 1 ? "" : "s"}`}
                aria-pressed={isActive}
                className={`relative block select-none ${story ? "" : "cursor-pointer"}`}
              >
                {/* Pin body */}
                <span
                  className={`flex h-7 min-w-[1.75rem] items-center justify-center rounded-full px-2 text-xs font-semibold shadow-md transition ${
                    isActive
                      ? "bg-brand-subtle text-brand-text hover:bg-brand-subtle"
                      : "bg-brand text-brand-fg hover:bg-brand-hover"
                  }`}
                >
                  {group.startups.length > 1 ? (
                    group.startups.length
                  ) : (
                    <svg
                      width="12"
                      height="12"
                      viewBox="0 0 16 16"
                      fill="currentColor"
                    >
                      <path d="M8 1.5a4.5 4.5 0 0 1 4.5 4.5c0 3-4.5 8.5-4.5 8.5S3.5 9 3.5 6A4.5 4.5 0 0 1 8 1.5z" />
                    </svg>
                  )}
                </span>
                {/* Pin tail */}
                <span
                  className={`mx-auto block h-1.5 w-0.5 ${isActive ? "bg-brand-subtle" : "bg-brand"}`}
                />
              </button>
            </Marker>
          );
        })}

        {openGroup && (
          <Popup
            longitude={openGroup.coords[0]}
            latitude={openGroup.coords[1]}
            anchor="bottom"
            offset={30}
            closeButton={false}
            onClose={() => setOpenLocation(null)}
            className="startups-popup"
            maxWidth="20rem"
          >
            <div className="w-72 max-w-full">
              <p className="border-b border-border px-3 py-2 text-xs font-medium text-text-muted">
                {formatLocation(openGroup.location)} ·{" "}
                {openGroup.startups.length} startup
                {openGroup.startups.length > 1 ? "s" : ""}
              </p>
              <ul role="list" className="max-h-64 overflow-y-auto">
                {openGroup.startups.map((s) => (
                  <li
                    key={s.id}
                    className="border-b border-border last:border-b-0"
                  >
                    <Link
                      href={startupPath(s)}
                      className="flex items-center gap-2 px-3 py-2 transition hover:bg-bg-subtle"
                    >
                      <Avatar entity={s} size={8} />
                      <span className="min-w-0 flex-1">
                        <StartupName
                          startup={s}
                          className="text-sm font-medium text-text"
                        />
                        {(s.tagline || s.description) && (
                          <span className="block truncate text-xs text-text-subtle">
                            {s.tagline || s.description}
                          </span>
                        )}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </Popup>
        )}
      </Map>

      {!story && unlocatedCount > 0 && (
        <div className="pointer-events-none absolute bottom-3 left-3 rounded-lg border border-border bg-bg px-3 py-1.5 text-xs text-text-muted shadow-sm">
          {unlocatedCount} startup{unlocatedCount > 1 ? "s" : ""} without a
          location
        </div>
      )}
    </div>
  );
}
