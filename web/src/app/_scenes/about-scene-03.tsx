"use client";

import { useMemo, useState } from "react";
import dynamic from "next/dynamic";
import {
  motion,
  useMotionValueEvent,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { Search } from "lucide-react";
import { useStartupsQuery } from "@/lib/api/use-startups-query";
import { useGeocode } from "@/lib/use-geocode";
import { StartupRowContent } from "@/app/startups/_components/startup-list-row";
import { SceneStage, SCENE_LENGTH } from "./scene-stage";
import { useSceneEnv } from "./scene-env";
import { Starfield, StaticStarfield } from "./starfield";
import { buildDirectoryDemo, type DemoRow } from "./directory-demo";

/**
 * Scene 03 — Discover.
 *
 * The turn from argument to product: the reader has been told that discovery
 * is the missing piece, and now watches the thing that does it. The directory
 * is not a picture of Narval, it is Narval — the real rows, the real search,
 * the real sectors, the real map, all fed by the same query the product uses.
 *
 * Nothing here is interactive. Every state the reader sees is a position on
 * the scroll, which is what lets the whole scene run without a single React
 * re-render: each row knows in advance whether it survives the search and
 * each chip, so its opacity is one interpolation over the whole timeline.
 */

/** Mapbox is ~200KB and a home page should not carry it to show a hero. */
const StartupsMap = dynamic(() => import("@/app/startups/startups-map"), {
  ssr: false,
});

const DENSITY = {
  full: { rows: 6, sectors: 4, dust: 80 },
  compact: { rows: 4, sectors: 3, dust: 44 },
};

const T = {
  /** "This is Narval." */
  intro: [0.02, 0.07],
  introOut: [0.1, 0.14],
  /** "Meet the startups being built right now." */
  headline: [0.12, 0.18],
  headlineOut: [0.24, 0.28],
  /** The product frame draws itself. */
  frame: [0.24, 0.32],
  /** Rows land one after another: chaos becoming structure. */
  rows: [0.3, 0.46],
  /** The search types itself, holds, then clears. */
  search: [0.5, 0.58],
  searchOut: [0.62, 0.655],
  /** The sector chips take over, one at a time. */
  filters: [0.66, 0.8],
  /** The list hands the same startups to the map. */
  map: [0.8, 0.88],
  frameOut: [0.92, 0.95],
  /** "Every startup has a story." → "Keep exploring." */
  story: [0.93, 0.96],
  keep: [0.97, 1],
} as const;

/** The three ways in, named as the phase that demonstrates each one arrives. */
const MODES = [
  { window: [0.46, 0.64], title: "Search", line: "Find something specific." },
  { window: [0.66, 0.79], title: "Filter", line: "Narrow the ecosystem." },
  {
    window: [0.82, 0.92],
    title: "Explore",
    line: "See what's being built, and where.",
  },
] as const;

export function AboutScene03() {
  const { reduced, compact } = useSceneEnv();
  const { data: startups = [] } = useStartupsQuery({ sort: "trending" });

  const density = compact ? DENSITY.compact : DENSITY.full;

  const demo = useMemo(
    () => buildDirectoryDemo(startups, density.rows, density.sectors),
    [startups, density.rows, density.sectors],
  );

  if (reduced) return <StaticScene demo={demo} compact={compact} />;

  return (
    <SceneStage
      length={compact ? SCENE_LENGTH.productCompact : SCENE_LENGTH.product}
    >
      {(p) => (
        <div className="relative h-full w-full">
          <Starfield progress={p} count={density.dust} seed={0x4449} />

          <Opening progress={p} />
          <Frame progress={p} demo={demo} compact={compact} />
          <Modes progress={p} />
          <Closing progress={p} />
        </div>
      )}
    </SceneStage>
  );
}

/* ---------------------------------------------------------------- openings */

/** The two lines that hand the reader from the argument to the product. */
function Opening({ progress }: { progress: MotionValue<number> }) {
  const introOpacity = useTransform(
    progress,
    [T.intro[0], T.intro[1], T.introOut[0], T.introOut[1]],
    [0, 1, 1, 0],
  );
  const introY = useTransform(progress, [T.intro[0], T.introOut[1]], [16, -16]);

  const headOpacity = useTransform(
    progress,
    [T.headline[0], T.headline[1], T.headlineOut[0], T.headlineOut[1]],
    [0, 1, 1, 0],
  );
  const headY = useTransform(progress, [T.headline[0], T.headline[1]], [28, 0]);
  const headBlur = useTransform(
    progress,
    [T.headline[0], T.headline[1]],
    ["blur(14px)", "blur(0px)"],
  );

  return (
    <div className="pointer-events-none absolute inset-0 z-30 flex flex-col items-center justify-center px-[var(--page-px)] text-center">
      <motion.p
        style={{ opacity: introOpacity, y: introY }}
        className="absolute text-[0.7rem] font-medium uppercase tracking-[0.3em] text-text-muted"
      >
        This is Narval.
      </motion.p>

      <motion.p
        style={{ opacity: headOpacity, y: headY, filter: headBlur }}
        className="text-[clamp(2.25rem,6vw,4.75rem)] font-bold leading-[1.02] tracking-[-0.04em] text-text"
      >
        Meet the startups
        <br />
        being built right now.
      </motion.p>
    </div>
  );
}

/* ------------------------------------------------------------------- frame */

/**
 * The product itself. One box holds the toolbar, the rows and the map, so the
 * list does not dissolve into the map — the same frame keeps its edges while
 * what is inside it changes, which is what makes the data read as moving
 * rather than as two screenshots crossfading.
 */
function Frame({
  progress,
  demo,
  compact,
}: {
  progress: MotionValue<number>;
  demo: ReturnType<typeof buildDirectoryDemo>;
  compact: boolean;
}) {
  const opacity = useTransform(
    progress,
    [T.frame[0], T.frame[1], T.frameOut[0], T.frameOut[1]],
    [0, 1, 1, 0],
  );
  const scale = useTransform(
    progress,
    [T.frame[0], T.frame[1], T.frameOut[0], T.frameOut[1]],
    [0.94, 1, 1, 0.97],
  );
  const blur = useTransform(
    progress,
    [T.frame[0], T.frame[1]],
    ["blur(10px)", "blur(0px)"],
  );

  return (
    <motion.div
      aria-hidden
      inert
      style={{ opacity, scale, filter: blur }}
      className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center px-[var(--page-px)] pb-24"
    >
      <div className="w-full max-w-3xl overflow-hidden rounded-2xl border border-border/70 bg-bg-raised/40 shadow-2xl backdrop-blur-sm">
        <Toolbar progress={progress} demo={demo} />

        <div className="relative">
          <Rows progress={progress} rows={demo.rows} compact={compact} />
          <MapPanel progress={progress} rows={demo.rows} />
        </div>
      </div>
    </motion.div>
  );
}

/** The product's search field and sector chips, driven by the scroll. */
function Toolbar({
  progress,
  demo,
}: {
  progress: MotionValue<number>;
  demo: ReturnType<typeof buildDirectoryDemo>;
}) {
  // The caret shows while the word is being typed and while it stands.
  const caret = useTransform(
    progress,
    [T.search[0], T.search[0] + 0.005, T.searchOut[0], T.searchOut[1]],
    [0, 1, 1, 0],
  );
  const placeholder = useTransform(
    progress,
    [T.search[0], T.search[0] + 0.02, T.searchOut[0], T.searchOut[1]],
    [1, 0, 0, 1],
  );

  return (
    <div className="flex flex-col gap-2 border-b border-border/60 bg-bg-subtle/40 p-2.5">
      {/* The same search field the directory has, at the same size. */}
      <div className="relative">
        <Search
          size={15}
          className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-text-subtle"
        />
        <div className="relative flex h-9 items-center rounded-full border border-border/60 bg-bg pl-9 pr-4 text-sm">
          <motion.span style={{ opacity: placeholder }} className="absolute">
            <span className="text-text-subtle">Filter startups…</span>
          </motion.span>

          <span className="relative flex items-center text-text">
            {[...demo.query].map((char, i) => (
              <Letter
                key={i}
                char={char}
                order={i / Math.max(1, demo.query.length - 1)}
                progress={progress}
              />
            ))}
            <motion.span
              style={{ opacity: caret }}
              className="ml-px inline-block h-4 w-px bg-brand"
            />
          </span>
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {demo.sectors.map((sector, i) => (
          <Chip
            key={sector}
            label={sector}
            index={i}
            total={demo.sectors.length}
            progress={progress}
          />
        ))}
      </div>
    </div>
  );
}

/** One typed character. Typing is a sequence of these, not a state update. */
function Letter({
  char,
  order,
  progress,
}: {
  char: string;
  order: number;
  progress: MotionValue<number>;
}) {
  const typed = T.search[0] + order * (T.search[1] - T.search[0]);

  const opacity = useTransform(
    progress,
    [typed, typed + 0.004, T.searchOut[0], T.searchOut[1]],
    [0, 1, 1, 0],
  );
  const width = useTransform(
    progress,
    [typed, typed + 0.004, T.searchOut[0], T.searchOut[1]],
    [0, 1, 1, 0],
  );

  return (
    <motion.span
      style={{ opacity, scaleX: width }}
      className="inline-block origin-left whitespace-pre"
    >
      {char}
    </motion.span>
  );
}

/** How long each sector chip holds before the next one takes over. */
function sectorWindow(index: number, total: number) {
  const span = (T.filters[1] - T.filters[0]) / total;
  const start = T.filters[0] + index * span;
  return [start, start + span] as const;
}

function Chip({
  label,
  index,
  total,
  progress,
}: {
  label: string;
  index: number;
  total: number;
  progress: MotionValue<number>;
}) {
  const [from, to] = sectorWindow(index, total);
  const fade = 0.012;

  // Present from the moment the chips appear; filled only while it is the one
  // doing the work.
  const opacity = useTransform(
    progress,
    [T.searchOut[0], T.searchOut[1], T.filters[1] + 0.02, T.map[1]],
    [0, 1, 1, 0],
  );
  const active = useTransform(
    progress,
    [from, from + fade, to - fade, to],
    [0, 1, 1, 0],
  );

  return (
    <motion.span
      style={{ opacity }}
      className="relative inline-flex items-center rounded-full border border-border/60 px-2.5 py-1 text-[0.7rem] font-medium text-text-muted"
    >
      {/* The filled state is a layer, not a class: a class change is a React
          render, and this one happens four times inside one scroll. */}
      <motion.span
        style={{ opacity: active }}
        className="absolute inset-0 rounded-full bg-brand"
      />
      {/* Two labels crossfading, because the text colour has to turn with the
          fill and a class swap would be a React render mid-scroll. */}
      <span className="relative">{label}</span>
      <motion.span
        style={{ opacity: active }}
        className="absolute inset-0 flex items-center justify-center text-brand-fg"
      >
        {label}
      </motion.span>
    </motion.span>
  );
}

/* -------------------------------------------------------------------- rows */

function Rows({
  progress,
  rows,
  compact,
}: {
  progress: MotionValue<number>;
  rows: DemoRow[];
  compact: boolean;
}) {
  // The list steps aside for the map rather than vanishing: the startups are
  // the same ones, so they hand over instead of being replaced.
  const opacity = useTransform(progress, [T.map[0], T.map[1]], [1, 0]);
  const y = useTransform(progress, [T.map[0], T.map[1]], [0, -24]);

  return (
    <motion.ul style={{ opacity, y }} className="divide-y divide-border/40">
      {rows.map((row, i) => (
        <Row
          key={row.startup.id}
          row={row}
          order={i / Math.max(1, rows.length - 1)}
          compact={compact}
          progress={progress}
        />
      ))}
    </motion.ul>
  );
}

/** How far a row recedes when the search or a chip leaves it out. */
const DIMMED = 0.14;

function Row({
  row,
  order,
  compact,
  progress,
}: {
  row: DemoRow;
  order: number;
  compact: boolean;
  progress: MotionValue<number>;
}) {
  const arrive = T.rows[0] + order * (T.rows[1] - T.rows[0] - 0.05);

  // One interpolation carries the row through every phase of the scene. The
  // rows that a search or a chip leaves out recede in place rather than
  // leaving: a list that reflows mid-scroll pulls the reader's eye away from
  // what is actually being demonstrated.
  const stops: number[] = [arrive, arrive + 0.05];
  const values: number[] = [0, 1];

  const push = (at: number, value: number) => {
    stops.push(at);
    values.push(value);
  };

  push(T.search[0], 1);
  push(T.search[1], row.query ? 1 : DIMMED);
  push(T.searchOut[0], row.query ? 1 : DIMMED);
  push(T.searchOut[1], 1);

  row.sectors.forEach((matches, i) => {
    const [from, to] = sectorWindow(i, row.sectors.length);
    push(from, matches ? 1 : DIMMED);
    push(to - 0.015, matches ? 1 : DIMMED);
  });

  push(T.filters[1], 1);

  const opacity = useTransform(progress, stops, values);
  const x = useTransform(
    progress,
    [arrive, arrive + 0.05],
    [compact ? 12 : 28, 0],
  );

  return (
    <motion.li style={{ opacity, x }}>
      <div className="flex items-center gap-3.5 px-4 py-3.5">
        <StartupRowContent startup={row.startup} />
      </div>
    </motion.li>
  );
}

/* --------------------------------------------------------------------- map */

/**
 * The real map, mounted only once the scroll is close enough to need it, so a
 * reader who never reaches Scene 03 never downloads Mapbox and never has
 * their locations geocoded.
 */
function MapPanel({
  progress,
  rows,
}: {
  progress: MotionValue<number>;
  rows: DemoRow[];
}) {
  const [needed, setNeeded] = useState(false);

  useMotionValueEvent(progress, "change", (p) => {
    if (p > T.map[0] - 0.12) setNeeded(true);
  });

  const opacity = useTransform(progress, [T.map[0], T.map[1]], [0, 1]);
  const scale = useTransform(progress, [T.map[0], T.map[1]], [0.96, 1]);

  return (
    <motion.div
      style={{ opacity, scale }}
      className="absolute inset-0 overflow-hidden"
    >
      {needed && <LiveMap rows={rows} />}
    </motion.div>
  );
}

function LiveMap({ rows }: { rows: DemoRow[] }) {
  const startups = useMemo(() => rows.map((r) => r.startup), [rows]);
  const locations = useMemo(
    () => startups.map((s) => s.location ?? "").filter(Boolean),
    [startups],
  );
  const { coordsMap } = useGeocode(locations);

  return (
    <div className="h-full w-full">
      <StartupsMap
        startups={startups}
        coordsMap={coordsMap}
        activeLocations={[]}
        onToggleLocation={() => {}}
        variant="story"
      />
    </div>
  );
}

/* ------------------------------------------------------------------- modes */

/** Search, Filter, Explore — named as each one is being shown, under the frame. */
function Modes({ progress }: { progress: MotionValue<number> }) {
  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-10 z-20 flex justify-center px-[var(--page-px)] text-center">
      <div className="relative h-14 w-full max-w-sm">
        {MODES.map((mode) => (
          <Mode key={mode.title} mode={mode} progress={progress} />
        ))}
      </div>
    </div>
  );
}

function Mode({
  mode,
  progress,
}: {
  mode: (typeof MODES)[number];
  progress: MotionValue<number>;
}) {
  const [from, to] = mode.window;
  const fade = 0.02;

  const opacity = useTransform(
    progress,
    [from, from + fade, to - fade, to],
    [0, 1, 1, 0],
  );
  const y = useTransform(progress, [from, from + fade], [10, 0]);

  return (
    <motion.div style={{ opacity, y }} className="absolute inset-0">
      <p className="text-[0.7rem] font-medium uppercase tracking-[0.3em] text-brand">
        {mode.title}
      </p>
      <p className="mt-2 text-sm text-text-muted">{mode.line}</p>
    </motion.div>
  );
}

/* ----------------------------------------------------------------- closing */

function Closing({ progress }: { progress: MotionValue<number> }) {
  const storyOpacity = useTransform(
    progress,
    [T.story[0], T.story[1], T.keep[0], T.keep[0] + 0.015],
    [0, 1, 1, 0],
  );
  const storyY = useTransform(progress, [T.story[0], T.story[1]], [20, 0]);

  const keepOpacity = useTransform(progress, [T.keep[0], T.keep[1]], [0, 1]);
  const keepY = useTransform(progress, [T.keep[0], T.keep[1]], [18, 0]);

  return (
    <div className="pointer-events-none absolute inset-0 z-30 flex flex-col items-center justify-center px-[var(--page-px)] text-center">
      <motion.p
        style={{ opacity: storyOpacity, y: storyY }}
        className="absolute text-[clamp(1.75rem,4.5vw,3.25rem)] font-semibold leading-[1.05] tracking-[-0.03em] text-text"
      >
        Every startup
        <br />
        has a story.
      </motion.p>

      <motion.p
        style={{ opacity: keepOpacity, y: keepY }}
        className="absolute text-[0.7rem] font-medium uppercase tracking-[0.3em] text-text-muted"
      >
        Keep exploring.
      </motion.p>
    </div>
  );
}

/* ------------------------------------------------------------------ static */

/**
 * The same scene for a reader who asked for less motion: the product sitting
 * still. No pinning, no typing, no map transition — the directory is simply
 * there, with the three ways into it named underneath.
 */
function StaticScene({
  demo,
  compact,
}: {
  demo: ReturnType<typeof buildDirectoryDemo>;
  compact: boolean;
}) {
  const places = [
    ...new Set(
      demo.rows
        .map((r) => r.startup.location?.split(",")[0]?.trim())
        .filter(Boolean),
    ),
  ];

  return (
    <div className="relative px-[var(--page-px)] py-24">
      <StaticStarfield count={compact ? 44 : 80} seed={0x4449} />

      <div className="relative mx-auto max-w-3xl">
        <p className="text-[0.7rem] font-medium uppercase tracking-[0.3em] text-text-muted">
          This is Narval.
        </p>
        <h2 className="mt-6 text-[clamp(2.25rem,6vw,4.75rem)] font-bold leading-[1.02] tracking-[-0.04em] text-text">
          Meet the startups
          <br />
          being built right now.
        </h2>

        <ul className="mt-14 divide-y divide-border/40 overflow-hidden rounded-2xl border border-border/70 bg-bg-raised/40">
          {demo.rows.map((row) => (
            <li key={row.startup.id}>
              <div className="flex items-center gap-3.5 px-4 py-3.5">
                <StartupRowContent startup={row.startup} />
              </div>
            </li>
          ))}
        </ul>

        <dl className="mt-14 grid gap-6 sm:grid-cols-3">
          {MODES.map((mode) => (
            <div key={mode.title}>
              <dt className="text-[0.7rem] font-medium uppercase tracking-[0.3em] text-brand">
                {mode.title}
              </dt>
              <dd className="mt-2 text-sm text-text-muted">{mode.line}</dd>
            </div>
          ))}
        </dl>

        {places.length > 0 && (
          <p className="mt-10 text-sm text-text-subtle">
            Being built in {places.join(", ")}.
          </p>
        )}

        <p className="mt-20 text-[clamp(1.75rem,4.5vw,3.25rem)] font-semibold leading-[1.05] tracking-[-0.03em] text-text">
          Every startup has a story.
        </p>
        <p className="mt-6 text-[0.7rem] font-medium uppercase tracking-[0.3em] text-text-muted">
          Keep exploring.
        </p>
      </div>
    </div>
  );
}
