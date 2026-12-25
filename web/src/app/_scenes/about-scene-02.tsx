"use client";

import { useMemo } from "react";
import { motion, useTransform, type MotionValue } from "framer-motion";
import { useStartupsQuery } from "@/lib/api/use-startups-query";
import { SceneStage, SCENE_LENGTH } from "./scene-stage";
import { useSceneEnv } from "./scene-env";
import { Starfield, StaticStarfield } from "./starfield";
import {
  buildFragmentLinks,
  buildFragments,
  type Fragment,
  type FragmentLink,
} from "./fragment-field";

/**
 * Scene 02 — The problem.
 *
 * Organised → fragmented → overloaded → pause → "Information is everywhere."
 * → "Discovery isn't." The argument is carried by the motion; the words only
 * name what the reader has already watched happen.
 *
 * Built on the same parts as Scene 01 — the pinned stage, the scroll progress,
 * the seeded placement — so scenes 03 onward have one architecture to join.
 */

/** How much of the mess each viewport gets. 20–40 elements on a desktop. */
const DENSITY = {
  full: { fragments: 22, links: 8, dust: 80 },
  compact: { fragments: 7, links: 0, dust: 44 },
};

const T = {
  /**
   * Coming apart. It starts immediately and the pieces arrive close together:
   * this scene opens on an empty stage, straight after Scene 01's reveal has
   * already held for a beat, so any scroll spent before the first fragment
   * reads as the story having stopped.
   */
  scatter: [0.01, 0.46],
  /** The last of the drift, running out of momentum. */
  settle: [0.6, 0.78],
  links: [0.48, 0.62],
  linksOut: [0.72, 0.82],
  /** The mess draws back in and goes. */
  clear: [0.75, 0.9],
  everywhere: [0.74, 0.82],
  discovery: [0.86, 0.93],
  /** One blue beat, then an empty screen to hand over to Scene 03. */
  pulse: [0.9, 0.97],
  blackout: [0.96, 1],
} as const;

export function AboutScene02() {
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

  if (reduced) return <StaticScene fragments={fragments} />;

  return (
    <SceneStage length={compact ? SCENE_LENGTH.compact : SCENE_LENGTH.full}>
      {(p) => (
        <div className="relative h-full w-full">
          {/* A different seed from Scene 01's, so the two scenes do not hand
              over the same sky. */}
          <Starfield progress={p} count={density.dust} seed={0x4652} />

          <Field progress={p}>
            {links.length > 0 && <Links progress={p} links={links} />}
            {fragments.map((f, i) => (
              <FragmentCard
                key={f.id}
                fragment={f}
                progress={p}
                order={i / Math.max(1, fragments.length - 1)}
              />
            ))}
          </Field>

          <Statements progress={p} />
          <Pulse progress={p} />
        </div>
      )}
    </SceneStage>
  );
}

/* ------------------------------------------------------------------- field */

/** Holds the whole mess, so clearing it at the end is one transform rather
 *  than twenty-two. */
function Field({
  progress,
  children,
}: {
  progress: MotionValue<number>;
  children: React.ReactNode;
}) {
  const scale = useTransform(progress, [T.clear[0], T.clear[1]], [1, 0.82]);
  const opacity = useTransform(progress, [T.clear[0], T.clear[1]], [1, 0]);

  return (
    <motion.div
      aria-hidden
      style={{ scale, opacity }}
      className="absolute inset-0 z-10"
    >
      {children}
    </motion.div>
  );
}

function FragmentCard({
  fragment: f,
  progress,
  order,
}: {
  fragment: Fragment;
  progress: MotionValue<number>;
  order: number;
}) {
  // Each fragment leaves the cluster at its own moment, so the ecosystem comes
  // apart piece by piece instead of exploding.
  const start = T.scatter[0] + order * (T.scatter[1] - T.scatter[0]) * 0.75;
  const end = start + 0.07;

  const left = useTransform(
    progress,
    [start, end, T.settle[1]],
    // Drifts a little past where it lands, then runs out of momentum.
    [`${50 + f.fromX}%`, `${50 + f.x}%`, `${50 + f.x * 1.06}%`],
  );
  const top = useTransform(
    progress,
    [start, end, T.settle[1]],
    [`${50 + f.fromY}%`, `${50 + f.y}%`, `${50 + f.y * 1.06}%`],
  );
  const opacity = useTransform(
    progress,
    [start, end],
    [0, 0.45 + f.depth * 0.55],
  );
  const scale = useTransform(progress, [start, end], [0.82, 1]);
  const rotate = useTransform(progress, [start, T.settle[1]], [0, f.rotate]);

  return (
    <motion.div
      style={{
        left,
        top,
        opacity,
        scale,
        rotate,
        // Depth never animates, so no frame pays for a blur.
        filter: f.depth < 0.4 ? "blur(1.5px)" : undefined,
      }}
      className="absolute w-44 -translate-x-1/2 -translate-y-1/2 rounded-xl border border-border/70 bg-bg-raised/35 p-3 text-left shadow-lg backdrop-blur-sm max-md:w-36"
    >
      <span className="block text-[0.6rem] font-medium uppercase tracking-[0.18em] text-text-subtle">
        {f.label}
      </span>
      <span className="mt-1.5 block truncate text-sm text-text">{f.value}</span>
    </motion.div>
  );
}

function Links({
  progress,
  links,
}: {
  progress: MotionValue<number>;
  links: FragmentLink[];
}) {
  const opacity = useTransform(
    progress,
    [T.links[0], T.links[1], T.linksOut[0], T.linksOut[1]],
    [0, 0.35, 0.35, 0],
  );

  return (
    // Same trick as Scene 01: the viewBox is the stage in percentages from its
    // centre, so a line lands exactly on the fragments it joins.
    <motion.svg
      style={{ opacity }}
      viewBox="-50 -50 100 100"
      preserveAspectRatio="none"
      className="absolute inset-0 h-full w-full"
    >
      {links.map((l) => (
        <line
          key={l.id}
          x1={l.from.x}
          y1={l.from.y}
          x2={l.to.x}
          y2={l.to.y}
          stroke="currentColor"
          strokeWidth={1}
          vectorEffect="non-scaling-stroke"
          className="text-brand"
        />
      ))}
    </motion.svg>
  );
}

/* -------------------------------------------------------------- statements */

function Statements({ progress }: { progress: MotionValue<number> }) {
  const firstOpacity = useTransform(
    progress,
    [T.everywhere[0], T.everywhere[1], T.blackout[0], T.blackout[1]],
    [0, 1, 1, 0],
  );
  const firstY = useTransform(
    progress,
    [T.everywhere[0], T.everywhere[1]],
    [22, 0],
  );
  // The first line dims as the second arrives, so the conclusion carries.
  const firstDim = useTransform(
    progress,
    [T.discovery[0], T.discovery[1]],
    [1, 0.45],
  );

  const secondOpacity = useTransform(
    progress,
    [T.discovery[0], T.discovery[1], T.blackout[0], T.blackout[1]],
    [0, 1, 1, 0],
  );
  const secondY = useTransform(
    progress,
    [T.discovery[0], T.discovery[1]],
    [26, 0],
  );
  const secondBlur = useTransform(
    progress,
    [T.discovery[0], T.discovery[1]],
    ["blur(12px)", "blur(0px)"],
  );

  return (
    <div className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center px-[var(--page-px)] text-center">
      <motion.p
        style={{ opacity: firstOpacity, y: firstY }}
        className="text-[clamp(1.75rem,4.5vw,3.25rem)] font-semibold leading-[1.05] tracking-[-0.03em]"
      >
        <motion.span style={{ opacity: firstDim }} className="block text-text">
          Information
          <br />
          is everywhere.
        </motion.span>
      </motion.p>

      <motion.p
        style={{ opacity: secondOpacity, y: secondY, filter: secondBlur }}
        className="mt-10 text-[clamp(2.5rem,7vw,5.5rem)] font-bold leading-[0.98] tracking-[-0.04em] text-text"
      >
        Discovery
        <br />
        isn&apos;t.
      </motion.p>
    </div>
  );
}

/** One blue beat under the conclusion, then nothing — the empty screen is the
 *  handover to Scene 03. */
function Pulse({ progress }: { progress: MotionValue<number> }) {
  const opacity = useTransform(
    progress,
    [T.pulse[0], T.pulse[0] + 0.03, T.pulse[1]],
    [0, 0.35, 0],
  );
  const scale = useTransform(progress, [T.pulse[0], T.pulse[1]], [0.5, 1.5]);

  return (
    <motion.div
      aria-hidden
      style={{ opacity, scale }}
      className="pointer-events-none absolute left-1/2 top-1/2 h-[60vmin] w-[60vmin] -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand/25 blur-[90px]"
    />
  );
}

/* ------------------------------------------------------------------ static */

/** The same argument with nothing in motion: the fragments are simply spread
 *  out, and the two lines follow them. */
function StaticScene({ fragments }: { fragments: Fragment[] }) {
  return (
    <div className="px-[var(--page-px)] py-24">
      <div className="relative mx-auto h-[60vh] max-w-5xl" aria-hidden>
        <StaticStarfield count={fragments.length * 6} seed={0x4652} />
        {fragments.map((f) => (
          <span
            key={f.id}
            style={{ left: `${50 + f.x}%`, top: `${50 + f.y}%` }}
            className="absolute block w-44 -translate-x-1/2 -translate-y-1/2 rounded-xl border border-border/70 bg-bg-raised/35 p-3 text-left max-md:w-36"
          >
            <span className="block text-[0.6rem] font-medium uppercase tracking-[0.18em] text-text-subtle">
              {f.label}
            </span>
            <span className="mt-1.5 block truncate text-sm text-text">
              {f.value}
            </span>
          </span>
        ))}
      </div>

      <div className="mt-24 text-center">
        <p className="text-[clamp(1.75rem,4.5vw,3.25rem)] font-semibold leading-[1.05] tracking-[-0.03em] text-text">
          Information
          <br />
          is everywhere.
        </p>
        <p className="mt-10 text-[clamp(2.5rem,7vw,5.5rem)] font-bold leading-[0.98] tracking-[-0.04em] text-text">
          Discovery
          <br />
          isn&apos;t.
        </p>
      </div>
    </div>
  );
}
