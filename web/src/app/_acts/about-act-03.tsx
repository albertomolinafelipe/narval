"use client";

import { useMemo } from "react";
import { motion, useTransform, type MotionValue } from "framer-motion";
import { useStartupsQuery } from "@/lib/api/use-startups-query";
import { SceneStage, SCENE_LENGTH } from "@/app/_scenes/scene-stage";
import { useSceneEnv } from "@/app/_scenes/scene-env";
import { NarvalSignature } from "@/app/_scenes/narval-signature";
import { Starfield } from "@/app/_scenes/starfield";
import {
  Aurora,
  Orbits,
  Vignette,
  Grain,
  ActMarker,
  StaticDecor,
} from "./act-decor";
import { scatter, type Placement } from "@/app/_scenes/field-math";

/**
 * Act 03 — The invitation.
 *
 * Two acts showed the thing; this one stops showing and asks. No cards, no
 * map, no filters — background, a handful of points and three lines. It is the
 * shortest act on purpose, and it is the only one that ends in a door.
 *
 * The signature sits outside the pinned stage, so the last screen of the page
 * holds still instead of scrolling away with its own scene.
 */

const DENSITY = {
  full: { points: 13, labels: 3 },
  compact: { points: 8, labels: 2 },
};

/**
 * The ring the ecosystem sits on, and therefore the orbits drawn under it.
 *
 * The same three numbers do both jobs, so a point can never land off a line:
 * the outer two are what `scatter` is given, the middle one is only a line.
 */
const RING = [22, 30, 38];

const T = {
  /** The ecosystem comes back, quietly and much smaller than in Act 01. */
  points: [0.04, 0.22],

  something: [0.26, 0.4],
  find: [0.46, 0.6],
  /** The points lift as the statement finishes, then hold. */
  bright: [0.6, 0.74],
  statementOut: [0.74, 0.82],

  yours: [0.76, 0.88],
} as const;

export function AboutAct03() {
  const { reduced, compact } = useSceneEnv();
  const { data: startups = [] } = useStartupsQuery({ sort: "trending" });

  const density = compact ? DENSITY.compact : DENSITY.full;
  const points = useMemo(
    // A ring, so the middle stays clear for the type.
    () => scatter(density.points, 0x494e, RING[0], RING[2]),
    [density.points],
  );
  // Real names, in the smallest type on the page — the ones the directory is
  // leading with today. Nothing here is a placeholder company.
  const names = useMemo(
    () => startups.slice(0, density.labels).map((s) => s.name),
    [startups, density.labels],
  );

  if (reduced) {
    return <StaticAct points={points} names={names} compact={compact} />;
  }

  return (
    <>
      <SceneStage length={compact ? SCENE_LENGTH.compact : SCENE_LENGTH.full}>
        {(p) => (
          <div className="relative h-full w-full">
            {/* The glow comes up with the last line, so "Find yours." lands on
                the brightest screen of the page. */}
            <Aurora progress={p} lift={[0.7, 1.15]} compact={compact} />
            <Orbits progress={p} radii={RING} />
            <Vignette />
            <Starfield progress={p} count={compact ? 44 : 80} seed={0x494f} />

            <Ecosystem progress={p} points={points} names={names} />
            <Lines progress={p} />

            <Grain />
            <ActMarker
              progress={p}
              index={3}
              total={3}
              title="The invitation"
            />
          </div>
        )}
      </SceneStage>

      <NarvalSignature compact={compact} halo />
    </>
  );
}

/* --------------------------------------------------------------- ecosystem */

/**
 * Still there, still alive.
 *
 * Brighter and far fewer than Act 01's field, so they read as things rather
 * than as texture. The breathing is a CSS animation on a few of them: it costs
 * nothing, it cannot drift out of step with the scroll, and a reader sitting
 * still at the bottom of the page still sees something moving.
 */
function Ecosystem({
  progress,
  points,
  names,
}: {
  progress: MotionValue<number>;
  points: Placement[];
  names: string[];
}) {
  const opacity = useTransform(
    progress,
    [T.points[0], T.points[1], T.bright[0], T.bright[1]],
    [0, 0.55, 0.55, 1],
  );
  const y = useTransform(progress, [0, 1], [26, -26]);

  // A label is a nowrap line hung under a point, so only points near the
  // middle can carry one — out on the flank it would run off the stage.
  const labels = useMemo(() => {
    const inner = points
      .map((_, i) => i)
      .filter((i) => Math.abs(points[i].x) < 26)
      .sort((a, b) => Math.abs(points[a].x) - Math.abs(points[b].x));
    return new Map(names.map((name, n) => [inner[n], name]));
  }, [points, names]);

  return (
    <motion.div
      aria-hidden
      style={{ opacity, y }}
      className="pointer-events-none absolute inset-0 z-10"
    >
      {points.map((point, i) => (
        <span
          key={i}
          style={{ left: `${50 + point.x}%`, top: `${50 + point.y}%` }}
          className="absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-1.5"
        >
          <span
            style={{
              width: 5 + point.depth * 5,
              height: 5 + point.depth * 5,
              animationDelay: `${i * 0.9}s`,
            }}
            className={`block rounded-full bg-brand ${
              i % 4 === 0 ? "animate-pulse [animation-duration:7s]" : ""
            }`}
          />
          {labels.get(i) && (
            <span className="whitespace-nowrap text-[0.55rem] font-medium uppercase tracking-[0.2em] text-text-subtle/70">
              {labels.get(i)}
            </span>
          )}
        </span>
      ))}
    </motion.div>
  );
}

/* --------------------------------------------------------------- the lines */

function Lines({ progress }: { progress: MotionValue<number> }) {
  const statementOut = [T.statementOut[0], T.statementOut[1]] as const;

  const somethingOpacity = useTransform(
    progress,
    [T.something[0], T.something[1], ...statementOut],
    [0, 1, 1, 0],
  );
  const somethingY = useTransform(
    progress,
    [T.something[0], T.something[1]],
    [26, 0],
  );
  const somethingBlur = useTransform(
    progress,
    [T.something[0], T.something[1]],
    ["blur(14px)", "blur(0px)"],
  );

  const findOpacity = useTransform(
    progress,
    [T.find[0], T.find[1], ...statementOut],
    [0, 1, 1, 0],
  );
  const findY = useTransform(progress, [T.find[0], T.find[1]], [22, 0]);
  const findBlur = useTransform(
    progress,
    [T.find[0], T.find[1]],
    ["blur(10px)", "blur(0px)"],
  );

  const yoursOpacity = useTransform(progress, [T.yours[0], T.yours[1]], [0, 1]);
  const yoursY = useTransform(progress, [T.yours[0], T.yours[1]], [24, 0]);
  const yoursBlur = useTransform(
    progress,
    [T.yours[0], T.yours[1]],
    ["blur(12px)", "blur(0px)"],
  );

  return (
    <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center px-[var(--page-px)] text-center">
      {/* The two halves are one statement, so they are laid out as one block:
          the second must not shift when the first arrives above it. */}
      <motion.div style={{ opacity: somethingOpacity }} className="absolute">
        <motion.p
          style={{ y: somethingY, filter: somethingBlur }}
          className="text-[clamp(2.25rem,7vw,5.5rem)] font-bold leading-[0.98] tracking-[-0.045em] text-text"
        >
          Something
          <br />
          is being built.
        </motion.p>

        <motion.p
          style={{ opacity: findOpacity, y: findY, filter: findBlur }}
          className="mt-8 text-[clamp(1.5rem,4.5vw,3.25rem)] font-semibold leading-[1.1] tracking-[-0.03em] text-text-muted"
        >
          You just have
          <br />
          to find it.
        </motion.p>
      </motion.div>

      <motion.p
        style={{ opacity: yoursOpacity, y: yoursY, filter: yoursBlur }}
        className="absolute text-[clamp(2.75rem,11vw,8rem)] font-bold leading-[0.98] tracking-[-0.05em] text-text"
      >
        Find yours.
      </motion.p>
    </div>
  );
}

/* ------------------------------------------------------------------ static */

/** The same ending with nothing in motion: every line, and the door. */
function StaticAct({
  points,
  names,
  compact,
}: {
  points: Placement[];
  names: string[];
  compact: boolean;
}) {
  return (
    <>
      <section className="relative flex min-h-screen flex-col items-center justify-center px-[var(--page-px)] py-24 text-center">
        <StaticDecor compact={compact} />

        <div aria-hidden className="pointer-events-none absolute inset-0">
          {points.map((point, i) => (
            <span
              key={i}
              style={{
                left: `${50 + point.x}%`,
                top: `${50 + point.y}%`,
                width: 5 + point.depth * 5,
                height: 5 + point.depth * 5,
              }}
              className="absolute block -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand"
            />
          ))}
        </div>

        <div className="relative">
          <p className="text-[clamp(2.25rem,7vw,5.5rem)] font-bold leading-[0.98] tracking-[-0.045em] text-text">
            Something is being built.
          </p>
          <p className="mt-6 text-[clamp(1.5rem,4.5vw,3.25rem)] font-semibold leading-[1.1] tracking-[-0.03em] text-text-muted">
            You just have to find it.
          </p>
          <p className="mt-16 text-[clamp(2.75rem,11vw,8rem)] font-bold leading-[0.98] tracking-[-0.05em] text-text">
            Find yours.
          </p>
          {names.length > 0 && (
            <p className="mt-8 text-[0.55rem] font-medium uppercase tracking-[0.2em] text-text-subtle/70">
              {names.join(" · ")}
            </p>
          )}
        </div>
      </section>

      <NarvalSignature compact={compact} halo />
    </>
  );
}
