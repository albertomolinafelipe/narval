"use client";

import { useMemo, useState } from "react";
import dynamic from "next/dynamic";
import {
  motion,
  useMotionValueEvent,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { Search, TrendingUp, TrendingDown } from "lucide-react";
import { useStartupsQuery } from "@/lib/api/use-startups-query";
import { useGeocode } from "@/lib/use-geocode";
import { StartupRowContent } from "@/app/startups/_components/startup-list-row";
import { SceneStage, SCENE_LENGTH } from "@/app/_scenes/scene-stage";
import { useSceneEnv } from "@/app/_scenes/scene-env";
import { Starfield } from "@/app/_scenes/starfield";
import {
  Aurora,
  Scrim,
  Sweep,
  Vignette,
  Grain,
  ActMarker,
  StaticDecor,
} from "./act-decor";
import {
  buildFragments,
  buildFragmentLinks,
  type Fragment as Frag,
} from "@/app/_scenes/fragment-field";
import { buildNoise, type NoisePiece } from "./noise-field";
import {
  buildDirectoryDemo,
  type DemoRow,
  type DirectoryDemo,
} from "@/app/_scenes/directory-demo";

/**
 * Act 02 — The discovery.
 *
 * The middle act, and the long one: it has to state the problem and then
 * answer it with the product itself. Act 01 left the ecosystem coming apart;
 * this one lets it come apart the rest of the way, names what is wrong, and
 * then puts the real directory on screen — the product's own row component,
 * its own search predicate, its own map.
 *
 * Everything it shows is read off the directory by the same two modules the
 * home story uses (`fragment-field`, `directory-demo`), so the search term,
 * the sectors and which rows survive are all decided by real data and the
 * product's own rules rather than by this file.
 */

const DENSITY = {
  full: { fragments: 11, links: 4, noise: 30, rows: 6, sectors: 4 },
  compact: { fragments: 7, links: 0, noise: 15, rows: 4, sectors: 3 },
};

/**
 * How long the pile keeps growing.
 *
 * It finishes filling exactly as "Discovery isn't." lands, so that line
 * arrives on the fullest screen in the act rather than on a tidy one.
 */
const PILE = 0.28;

/** The map is a third of a megabyte; it waits until the scroll asks for it. */
const StartupsMap = dynamic(() => import("@/app/startups/startups-map"), {
  ssr: false,
});

const T = {
  /** Act 01 handed this over mid-flight; it keeps coming apart. */
  drift: [0.0, 0.1],

  everywhere: [0.1, 0.17],
  everywhereOut: [0.215, 0.25],
  /** The half that matters, so it lands larger and alone. */
  discovery: [0.215, 0.29],
  discoveryOut: [0.335, 0.365],
  fragmentsOut: [0.29, 0.365],

  narval: [0.355, 0.42],
  narvalOut: [0.455, 0.48],
  meet: [0.445, 0.505],
  meetOut: [0.535, 0.56],

  /** The product, in the order someone actually uses it. */
  frame: [0.545, 0.59],
  rows: [0.565, 0.635],
  search: [0.65, 0.71],
  searchOut: [0.73, 0.75],
  filters: [0.76, 0.83],
  map: [0.835, 0.885],
  frameOut: [0.9, 0.925],

  words: [0.885, 0.935],
  wordsOut: [0.945, 0.96],
  see: [0.945, 0.972],
  happening: [0.982, 1],
} as const;

const WORDS = [
  { title: "Search", line: "to find something." },
  { title: "Filter", line: "to narrow it down." },
  { title: "Explore", line: "to discover what's next." },
] as const;

export function AboutAct02() {
  const { reduced, compact } = useSceneEnv();
  const { data: startups = [] } = useStartupsQuery({ sort: "trending" });

  const density = compact ? DENSITY.compact : DENSITY.full;

  const fragments = useMemo(
    () => buildFragments(density.fragments, startups, compact),
    [density.fragments, startups, compact],
  );
  const links = useMemo(
    () => buildFragmentLinks(fragments, density.links),
    [fragments, density.links],
  );
  const noise = useMemo(
    () => buildNoise(density.noise, compact),
    [density.noise, compact],
  );
  const demo = useMemo(
    () => buildDirectoryDemo(startups, density.rows, density.sectors),
    [startups, density.rows, density.sectors],
  );

  if (reduced) {
    return (
      <StaticAct
        fragments={fragments}
        noise={noise}
        demo={demo}
        compact={compact}
      />
    );
  }

  return (
    <SceneStage length={compact ? SCENE_LENGTH.actCompact : SCENE_LENGTH.act}>
      {(p) => (
        <div className="relative h-full w-full">
          {/* Brightest in the middle of the act, where the product is: the
              problem is told in the dark and the answer is told in the light. */}
          <Aurora progress={p} lift={[0.75, 0.75]} compact={compact} />
          {/* No grid in this act. The one place it would fall is under the
              directory, and that panel is translucent — the lines came through
              it and ran across the rows, which read as a glitch rather than as
              a surface. Act 01 keeps its grid: there it sits behind points. */}
          <Vignette />
          <Starfield progress={p} count={compact ? 44 : 80} seed={0x4449} />
          <Sweep progress={p} beat={[T.frame[0], T.rows[1]]} />

          <Scatter
            progress={p}
            fragments={fragments}
            links={links}
            noise={noise}
          />
          <Problem progress={p} compact={compact} />
          <Turn progress={p} />
          <Product progress={p} demo={demo} compact={compact} />
          <Words progress={p} />
          <Closing progress={p} />

          <Grain />
          <ActMarker progress={p} index={2} total={3} title="The discovery" />
        </div>
      )}
    </SceneStage>
  );
}

/* ----------------------------------------------------------------- scatter */

/**
 * The information, everywhere.
 *
 * The whole layer scales outward rather than each piece travelling on its
 * own: one composited transform spreads every fragment from the middle, which
 * is both cheaper and the right picture — nothing is moving *somewhere*, it is
 * all just getting further apart. The cards undo the scale so they drift
 * without growing.
 */
function Scatter({
  progress,
  fragments,
  links,
  noise,
}: {
  progress: MotionValue<number>;
  fragments: Frag[];
  links: ReturnType<typeof buildFragmentLinks>;
  noise: NoisePiece[];
}) {
  // Outward from one, never inward: Act 01 already pulled the field apart and
  // handed it over separated, so this act only pushes further. Starting below
  // one would squeeze the fragments back together, and the gap that keeps them
  // off each other is measured at their real spacing — compressing it put two
  // of them on top of each other on a phone.
  const spread = useTransform(progress, [0, T.fragmentsOut[1]], [1, 1.4]);
  const shrink = useTransform(spread, (v) => 1 / v);
  // No fade in. While this act is still at progress 0 its stage already fills
  // the bottom of the screen — the one before it is sliding off the top — so
  // anything that starts at zero leaves an empty band across the seam. The
  // fragments are simply there when the act arrives, and only leave.
  const opacity = useTransform(
    progress,
    [T.fragmentsOut[0], T.fragmentsOut[1]],
    [1, 0],
  );

  return (
    <motion.div
      aria-hidden
      style={{ opacity }}
      className="pointer-events-none absolute inset-0 z-10"
    >
      <motion.div style={{ scale: spread }} className="absolute inset-0">
        {links.length > 0 && (
          <svg
            viewBox="-50 -50 100 100"
            preserveAspectRatio="none"
            className="absolute inset-0 h-full w-full text-text-subtle"
          >
            {links.map((link) => (
              <line
                key={link.id}
                x1={link.from.x}
                y1={link.from.y}
                x2={link.to.x}
                y2={link.to.y}
                stroke="currentColor"
                strokeWidth={1}
                strokeDasharray="2 3"
                vectorEffect="non-scaling-stroke"
                opacity={0.3}
              />
            ))}
          </svg>
        )}

        {/* Behind the real ones, and far more of them. The eleven in front are
            facts the directory actually holds; this is everything else that
            gets said, and it is here to be too much rather than to be read. */}
        {noise.map((piece) => (
          <Noise
            key={piece.id}
            piece={piece}
            shrink={shrink}
            progress={progress}
          />
        ))}

        {fragments.map((fragment) => (
          <Piece key={fragment.id} fragment={fragment} shrink={shrink} />
        ))}
      </motion.div>
    </motion.div>
  );
}

/** One true fact, with no company attached to it. That is the whole argument. */
function Piece({
  fragment,
  shrink,
}: {
  fragment: Frag;
  shrink: MotionValue<number>;
}) {
  // Fixed per fragment: depth never animates, so no frame pays for it, and the
  // layer above owns when the whole set leaves.
  const opacity = 0.45 + fragment.depth * 0.55;

  return (
    <div
      style={{ left: `${50 + fragment.x}%`, top: `${50 + fragment.y}%` }}
      className="absolute -translate-x-1/2 -translate-y-1/2"
    >
      <motion.div
        style={{
          opacity,
          scale: shrink,
          rotate: fragment.rotate,
          filter: fragment.depth < 0.4 ? "blur(1.5px)" : undefined,
        }}
        className="rounded-lg border border-border/60 bg-bg-raised/40 px-3 py-2 text-left shadow-lg backdrop-blur-sm"
      >
        <span className="block text-[0.55rem] font-medium uppercase tracking-[0.22em] text-text-subtle">
          {fragment.label}
        </span>
        <span className="mt-0.5 block max-w-36 truncate text-xs font-medium text-text">
          {fragment.value}
        </span>
      </motion.div>
    </div>
  );
}

/**
 * One piece of the pile.
 *
 * It arrives on its own schedule, so the screen fills rather than switches on,
 * and it is dimmer, smaller and softer than the fragments in front of it — the
 * whole layer has to register as mass without ever competing for the eye with
 * a fact that is actually true.
 */
function Noise({
  piece,
  shrink,
  progress,
}: {
  piece: NoisePiece;
  shrink: MotionValue<number>;
  progress: MotionValue<number>;
}) {
  const FADE = 0.05;
  // The first batch has already finished arriving before the act starts, so
  // the pieces holding the seam are at full strength on the opening frame
  // rather than a tenth of it.
  const start = piece.order * PILE - FADE;
  const lit = 0.28 + piece.depth * 0.42;

  const opacity = useTransform(progress, [start, start + FADE], [0, lit]);
  // Smaller the further back it is, on top of undoing the layer's own spread.
  const scale = useTransform(shrink, (v) => v * (0.76 + piece.depth * 0.24));

  return (
    <div
      style={{ left: `${50 + piece.x}%`, top: `${50 + piece.y}%` }}
      className="absolute -translate-x-1/2 -translate-y-1/2"
    >
      <motion.div
        style={{
          opacity,
          scale,
          rotate: piece.rotate,
          filter:
            piece.depth < 0.45
              ? "blur(2.5px)"
              : piece.depth < 0.8
                ? "blur(1px)"
                : undefined,
        }}
      >
        <NoiseBody piece={piece} />
      </motion.div>
    </div>
  );
}

const CARD =
  "rounded-lg border border-border/45 bg-bg-raised/30 px-2.5 py-1.5 text-left shadow-md backdrop-blur-[2px]";
const TAG =
  "text-[0.5rem] font-medium uppercase tracking-[0.2em] text-text-subtle";

function NoiseBody({ piece }: { piece: NoisePiece }) {
  switch (piece.kind) {
    case "metric":
      return (
        <div className={`${CARD} flex items-center gap-2`}>
          {piece.up ? (
            <TrendingUp size={13} className="shrink-0 text-success" />
          ) : (
            <TrendingDown size={13} className="shrink-0 text-danger" />
          )}
          <span>
            <span className="block text-sm font-semibold leading-none text-text">
              {piece.value}
            </span>
            <span className={`${TAG} mt-1 block`}>{piece.label}</span>
          </span>
        </div>
      );

    case "quote":
      return (
        <div className={`${CARD} max-w-44`}>
          <span className={TAG}>{piece.label}</span>
          <span className="mt-1 block text-[0.7rem] italic leading-snug text-text-muted">
            “{piece.value}”
          </span>
        </div>
      );

    case "headline":
      // No card: a headline that arrives in the same box as everything else
      // reads as one more field, and the point is that it does not come from
      // anywhere that has fields.
      return (
        <span className="block max-w-52 text-[0.85rem] font-semibold leading-tight tracking-[-0.01em] text-text-muted">
          {piece.value}
        </span>
      );

    case "tags":
      return (
        <div className={CARD}>
          <span className={TAG}>{piece.label}</span>
          <span className="mt-1.5 flex flex-wrap gap-1">
            {piece.tags?.map((tag) => (
              <span
                key={tag}
                className="rounded-full border border-border/50 px-1.5 py-0.5 text-[0.55rem] font-medium text-text-subtle"
              >
                {tag}
              </span>
            ))}
          </span>
        </div>
      );

    default:
      return (
        <div className={CARD}>
          <span className={TAG}>{piece.label}</span>
          <span className="mt-0.5 block whitespace-nowrap text-[0.7rem] font-medium text-text">
            {piece.value}
          </span>
        </div>
      );
  }
}

/* ----------------------------------------------------------------- problem */

function Problem({
  progress,
  compact,
}: {
  progress: MotionValue<number>;
  compact: boolean;
}) {
  const everywhereOpacity = useTransform(
    progress,
    [T.everywhere[0], T.everywhere[1], T.everywhereOut[0], T.everywhereOut[1]],
    [0, 1, 1, 0],
  );
  const everywhereY = useTransform(
    progress,
    [T.everywhere[0], T.everywhereOut[1]],
    [20, -28],
  );

  const discoveryOpacity = useTransform(
    progress,
    [T.discovery[0], T.discovery[1], T.discoveryOut[0], T.discoveryOut[1]],
    [0, 1, 1, 0],
  );
  const discoveryY = useTransform(
    progress,
    [T.discovery[0], T.discovery[1]],
    [34, 0],
  );
  const discoveryBlur = useTransform(
    progress,
    [T.discovery[0], T.discovery[1]],
    ["blur(16px)", "blur(0px)"],
  );

  return (
    <div className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center px-[var(--page-px)] text-center">
      <Scrim
        progress={progress}
        fade={[
          T.everywhere[0],
          T.everywhere[1],
          T.discoveryOut[0],
          T.discoveryOut[1],
        ]}
        compact={compact}
      />

      <motion.p
        style={{ opacity: everywhereOpacity, y: everywhereY }}
        className="absolute text-[clamp(1.75rem,4.5vw,3.25rem)] font-semibold leading-[1.05] tracking-[-0.03em] text-text-muted [text-shadow:0_2px_30px_var(--bg)]"
      >
        Information
        <br />
        is everywhere.
      </motion.p>

      <motion.p
        style={{
          opacity: discoveryOpacity,
          y: discoveryY,
          filter: discoveryBlur,
        }}
        className="absolute text-[clamp(2.5rem,8vw,6rem)] font-bold leading-[0.98] tracking-[-0.045em] text-text [text-shadow:0_2px_40px_var(--bg)]"
      >
        Discovery
        <br />
        isn&apos;t.
      </motion.p>
    </div>
  );
}

/* -------------------------------------------------------------------- turn */

function Turn({ progress }: { progress: MotionValue<number> }) {
  const narvalOpacity = useTransform(
    progress,
    [T.narval[0], T.narval[1], T.narvalOut[0], T.narvalOut[1]],
    [0, 1, 1, 0],
  );
  const narvalY = useTransform(progress, [T.narval[0], T.narval[1]], [26, 0]);

  const meetOpacity = useTransform(
    progress,
    [T.meet[0], T.meet[1], T.meetOut[0], T.meetOut[1]],
    [0, 1, 1, 0],
  );
  const meetY = useTransform(progress, [T.meet[0], T.meet[1]], [24, 0]);

  return (
    <div className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center px-[var(--page-px)] text-center">
      <motion.p
        style={{ opacity: narvalOpacity, y: narvalY }}
        className="absolute text-[clamp(2.5rem,8vw,6rem)] font-bold leading-[0.98] tracking-[-0.045em] text-text"
      >
        This is
        <br />
        Narval.
      </motion.p>

      <motion.p
        style={{ opacity: meetOpacity, y: meetY }}
        className="absolute text-[clamp(1.5rem,4vw,2.75rem)] font-semibold leading-[1.1] tracking-[-0.03em] text-text-muted"
      >
        Meet the startups
        <br />
        being built right now.
      </motion.p>
    </div>
  );
}

/* ----------------------------------------------------------------- product */

/**
 * The real directory, assembled on screen.
 *
 * The frame holds the product's own search field, its sector chips and its
 * row component; the rows dim through the product's own predicate. The act
 * never shows a result the directory would not give.
 */
function Product({
  progress,
  demo,
  compact,
}: {
  progress: MotionValue<number>;
  demo: DirectoryDemo;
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
    ["blur(12px)", "blur(0px)"],
  );

  if (demo.rows.length === 0) return null;

  return (
    <motion.div
      aria-hidden
      inert
      style={{ opacity, scale, filter: blur }}
      className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center px-[var(--page-px)]"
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

function Toolbar({
  progress,
  demo,
}: {
  progress: MotionValue<number>;
  demo: DirectoryDemo;
}) {
  const caret = useTransform(
    progress,
    [T.search[0], T.search[0] + 0.005, T.searchOut[0], T.searchOut[1]],
    [0, 1, 1, 0],
  );
  const placeholder = useTransform(
    progress,
    [T.search[0], T.search[0] + 0.015, T.searchOut[0], T.searchOut[1]],
    [1, 0, 0, 1],
  );

  return (
    <div className="flex flex-col gap-2 border-b border-border/60 bg-bg-subtle/40 p-2.5">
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
  const stops = [typed, typed + 0.004, T.searchOut[0], T.searchOut[1]] as const;

  const opacity = useTransform(progress, [...stops], [0, 1, 1, 0]);
  const width = useTransform(progress, [...stops], [0, 1, 1, 0]);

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
  const fade = 0.01;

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
      {/* Fill and label colour are layers, not classes: a class swap is a React
          render, and this happens several times inside one scroll. */}
      <motion.span
        style={{ opacity: active }}
        className="absolute inset-0 rounded-full bg-brand"
      />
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

function Rows({
  progress,
  rows,
  compact,
}: {
  progress: MotionValue<number>;
  rows: DemoRow[];
  compact: boolean;
}) {
  // The list steps aside for the map rather than vanishing: they are the same
  // startups, so they hand over instead of being replaced.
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

  // One keyframe list for the whole row: arrive, survive the search, then
  // survive each chip in turn. Written as a sequence because every value
  // depends on what the product's predicate actually said about this startup.
  const stops: number[] = [];
  const values: number[] = [];
  const push = (at: number, value: number) => {
    stops.push(at);
    values.push(value);
  };

  push(arrive, 0);
  push(arrive + 0.05, 1);
  push(T.search[0], 1);
  push(T.search[1], row.query ? 1 : DIMMED);
  push(T.searchOut[0], row.query ? 1 : DIMMED);
  push(T.searchOut[1], 1);

  row.sectors.forEach((matches, i) => {
    const [from, to] = sectorWindow(i, row.sectors.length);
    push(from, matches ? 1 : DIMMED);
    push(to - 0.012, matches ? 1 : DIMMED);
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

/**
 * The real map, mounted only once the scroll is close enough to need it, so a
 * reader who never reaches this act never downloads Mapbox.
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

/* ------------------------------------------------------------------- words */

/** Three words, as a statement rather than as a row of feature cards. */
function Words({ progress }: { progress: MotionValue<number> }) {
  const opacity = useTransform(
    progress,
    [T.words[0], T.words[0] + 0.015, T.wordsOut[0], T.wordsOut[1]],
    [0, 1, 1, 0],
  );

  return (
    <motion.div
      style={{ opacity }}
      className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center px-[var(--page-px)]"
    >
      <div className="flex flex-col gap-7 text-left">
        {WORDS.map((word, i) => (
          <Word
            key={word.title}
            word={word}
            order={i / Math.max(1, WORDS.length - 1)}
            progress={progress}
          />
        ))}
      </div>
    </motion.div>
  );
}

function Word({
  word,
  order,
  progress,
}: {
  word: (typeof WORDS)[number];
  order: number;
  progress: MotionValue<number>;
}) {
  const start = T.words[0] + order * (T.words[1] - T.words[0] - 0.015);
  const opacity = useTransform(progress, [start, start + 0.015], [0, 1]);
  const y = useTransform(progress, [start, start + 0.015], [16, 0]);

  return (
    <motion.p
      style={{ opacity, y }}
      className="text-[clamp(1.75rem,5vw,3.5rem)] font-bold leading-none tracking-[-0.04em] text-text"
    >
      {word.title}{" "}
      <span className="font-medium tracking-[-0.02em] text-text-subtle">
        {word.line}
      </span>
    </motion.p>
  );
}

/* ----------------------------------------------------------------- closing */

function Closing({ progress }: { progress: MotionValue<number> }) {
  const seeOpacity = useTransform(
    progress,
    [T.see[0], T.see[1], T.happening[0], T.happening[0] + 0.008],
    [0, 1, 1, 0],
  );
  const seeY = useTransform(progress, [T.see[0], T.see[1]], [22, 0]);

  const happeningOpacity = useTransform(
    progress,
    [T.happening[0], T.happening[1]],
    [0, 1],
  );
  const happeningY = useTransform(
    progress,
    [T.happening[0], T.happening[1]],
    [22, 0],
  );

  return (
    <div className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center px-[var(--page-px)] text-center">
      <motion.p
        style={{ opacity: seeOpacity, y: seeY }}
        className="absolute text-[clamp(1.75rem,5vw,3.75rem)] font-bold leading-[1.05] tracking-[-0.04em] text-text"
      >
        Now you can see
        <br />
        what&apos;s being built.
      </motion.p>

      <motion.p
        style={{ opacity: happeningOpacity, y: happeningY }}
        className="absolute text-[clamp(2.25rem,6.5vw,5rem)] font-bold leading-[1.02] tracking-[-0.045em] text-text"
      >
        And what&apos;s
        <br />
        happening.
      </motion.p>
    </div>
  );
}

/* ------------------------------------------------------------------ static */

/** The same act with nothing in motion: the problem, the product, the words. */
function StaticAct({
  fragments,
  noise,
  demo,
  compact,
}: {
  fragments: Frag[];
  noise: NoisePiece[];
  demo: DirectoryDemo;
  compact: boolean;
}) {
  return (
    <section className="relative px-[var(--page-px)] py-28">
      <StaticDecor compact={compact} />

      <div className="relative mx-auto max-w-3xl">
        <p className="text-[clamp(1.75rem,4.5vw,3.25rem)] font-semibold leading-[1.05] tracking-[-0.03em] text-text-muted">
          Information is everywhere.
        </p>
        <h2 className="mt-4 text-[clamp(2.5rem,8vw,6rem)] font-bold leading-[0.98] tracking-[-0.045em] text-text">
          Discovery isn&apos;t.
        </h2>

        {/* The true fragments, and then the pile — still too much to read,
            which is the argument, but held still. */}
        <ul className="mt-12 flex flex-wrap items-start gap-2">
          {fragments.map((fragment) => (
            <li
              key={fragment.id}
              className="rounded-lg border border-border/60 bg-bg-raised/40 px-3 py-2"
            >
              <span className="block text-[0.55rem] font-medium uppercase tracking-[0.22em] text-text-subtle">
                {fragment.label}
              </span>
              <span className="mt-0.5 block max-w-36 truncate text-xs font-medium text-text">
                {fragment.value}
              </span>
            </li>
          ))}
          {noise.map((piece) => (
            <li key={piece.id} className="opacity-70">
              <NoiseBody piece={piece} />
            </li>
          ))}
        </ul>

        <h2 className="mt-20 text-[clamp(2.5rem,8vw,6rem)] font-bold leading-[0.98] tracking-[-0.045em] text-text">
          This is Narval.
        </h2>
        <p className="mt-4 text-[clamp(1.5rem,4vw,2.75rem)] font-semibold leading-[1.1] tracking-[-0.03em] text-text-muted">
          Meet the startups being built right now.
        </p>

        {demo.rows.length > 0 && (
          <div className="mt-12 overflow-hidden rounded-2xl border border-border/70 bg-bg-raised/40">
            <div className="flex flex-wrap gap-1.5 border-b border-border/60 bg-bg-subtle/40 p-2.5">
              {demo.sectors.map((sector) => (
                <span
                  key={sector}
                  className="inline-flex items-center rounded-full border border-border/60 px-2.5 py-1 text-[0.7rem] font-medium text-text-muted"
                >
                  {sector}
                </span>
              ))}
            </div>
            <ul className="divide-y divide-border/40">
              {demo.rows.map((row) => (
                <li
                  key={row.startup.id}
                  className="flex items-center gap-3.5 px-4 py-3.5"
                >
                  <StartupRowContent startup={row.startup} />
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="mt-20 flex flex-col gap-6">
          {WORDS.map((word) => (
            <p
              key={word.title}
              className="text-[clamp(1.75rem,5vw,3.5rem)] font-bold leading-none tracking-[-0.04em] text-text"
            >
              {word.title}{" "}
              <span className="font-medium tracking-[-0.02em] text-text-subtle">
                {word.line}
              </span>
            </p>
          ))}
        </div>

        <p className="mt-20 text-[clamp(2.25rem,6.5vw,5rem)] font-bold leading-[1.02] tracking-[-0.045em] text-text">
          Now you can see what&apos;s being built. And what&apos;s happening.
        </p>
      </div>
    </section>
  );
}
