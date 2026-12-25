"use client";

import { useMemo } from "react";
import Link from "next/link";
import { useNarvalPath } from "@/lib/api/use-narval-path";
import { motion, useTransform, type MotionValue } from "framer-motion";
import { useStartupsQuery } from "@/lib/api/use-startups-query";
import { SceneStage, SCENE_LENGTH } from "./scene-stage";
import { useSceneEnv } from "./scene-env";
import { Starfield, StaticStarfield } from "./starfield";
import { NarvalSignature } from "./narval-signature";
import { scatter, type Placement } from "./field-math";

/**
 * Scene 07 — the invitation.
 *
 * Six scenes explained the thing. This one stops explaining: no cards, no map,
 * no badges, no network — only the ground, a handful of points and the line
 * the story opened on, now earned. The headline is deliberately the same
 * sentence Scene 01 whispered under the Narval reveal: the page ends where it
 * started, with the promise kept instead of made.
 *
 * The signature and the door live *outside* the pinned stage, as ordinary page
 * content, so the last thing on screen stays on screen. A call to action that
 * scrolls away with its own scene is a call to action nobody can answer.
 */

const DENSITY = {
  full: { points: 13, labels: 3 },
  compact: { points: 8, labels: 2 },
};

const T = {
  /** The ecosystem comes back — fewer points, and slowly. */
  points: [0.06, 0.26],
  discover: [0.3, 0.42],
  built: [0.46, 0.58],
  /** The points lift as the sentence lands, then stay. */
  bright: [0.6, 0.74],
  yours: [0.74, 0.86],
} as const;

export function AboutScene07() {
  const { reduced, compact } = useSceneEnv();
  const { data: startups = [] } = useStartupsQuery({ sort: "trending" });

  const density = compact ? DENSITY.compact : DENSITY.full;
  const points = useMemo(
    // Clear of the middle, where the type is: a ring, not a field.
    () => scatter(density.points, 0x454e, 22, 38),
    [density.points],
  );
  // Real names, in the smallest type on the page. The ones the directory is
  // leading with today — nothing here is a placeholder company.
  const names = useMemo(
    () => startups.slice(0, density.labels).map((s) => s.name),
    [startups, density.labels],
  );

  if (reduced) return <StaticScene points={points} names={names} />;

  return (
    <>
      <SceneStage length={compact ? SCENE_LENGTH.compact : SCENE_LENGTH.full}>
        {(p) => (
          <div className="relative h-full w-full">
            <Starfield progress={p} count={compact ? 44 : 80} seed={0x454e} />

            <Ecosystem progress={p} points={points} names={names} />
            <Lines progress={p} />
          </div>
        )}
      </SceneStage>

      <FinalInvitation compact={compact} />
    </>
  );
}

/* --------------------------------------------------------------- ecosystem */

/**
 * The ecosystem, still there.
 *
 * Brighter than the speck layer and far fewer, so they read as things rather
 * than as texture. The breathing is a CSS animation on three of them: it costs
 * nothing, it cannot drift out of step with the scroll, and a reader sitting
 * still at the bottom of the page still sees something alive.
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

  // A label is a nowrap line hung under a point, so it can only go on points
  // near the middle — the ring reaches far enough out that one on the flank
  // would run off the side of the stage.
  const labels = useMemo(() => {
    const inner = points
      .map((point, i) => i)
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
  const discoverOpacity = useTransform(
    progress,
    [T.discover[0], T.discover[1], T.yours[0], T.yours[1]],
    [0, 1, 1, 0],
  );
  const discoverY = useTransform(
    progress,
    [T.discover[0], T.discover[1]],
    [26, 0],
  );
  const discoverBlur = useTransform(
    progress,
    [T.discover[0], T.discover[1]],
    ["blur(14px)", "blur(0px)"],
  );

  const builtOpacity = useTransform(
    progress,
    [T.built[0], T.built[1], T.yours[0], T.yours[1]],
    [0, 1, 1, 0],
  );
  const builtY = useTransform(progress, [T.built[0], T.built[1]], [22, 0]);
  const builtBlur = useTransform(
    progress,
    [T.built[0], T.built[1]],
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
    <div className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center px-[var(--page-px)] text-center">
      {/* The sentence is one thing in two sizes, so it is laid out as one
          block — the second half must not drift when the first fades. */}
      <motion.div style={{ opacity: discoverOpacity }} className="absolute">
        <motion.p
          style={{ y: discoverY, filter: discoverBlur }}
          className="text-[clamp(3rem,11vw,8.5rem)] font-bold leading-[0.95] tracking-[-0.05em] text-text"
        >
          Discover
        </motion.p>

        <motion.p
          style={{
            opacity: builtOpacity,
            y: builtY,
            filter: builtBlur,
          }}
          className="mt-4 text-balance text-[clamp(1.75rem,5.5vw,4rem)] font-semibold leading-[1.05] tracking-[-0.03em] text-text-muted"
        >
          what&apos;s being built.
        </motion.p>
      </motion.div>

      <motion.p
        style={{ opacity: yoursOpacity, y: yoursY, filter: yoursBlur }}
        className="absolute text-[clamp(2.75rem,10vw,7.5rem)] font-bold leading-[0.98] tracking-[-0.05em] text-text"
      >
        Find yours.
      </motion.p>
    </div>
  );
}

/* -------------------------------------------------------------- invitation */

/** The signature, plus the line this page used to end on. */
function FinalInvitation({ compact }: { compact: boolean }) {
  const narvalPath = useNarvalPath();
  return (
    <NarvalSignature compact={compact}>
      {/* It keeps its joke and loses its button: two calls to action at the
          bottom of a page is neither. */}
      <p className="mt-16 max-w-md text-sm leading-relaxed text-text-subtle">
        We could write a boring About page about ourselves… but we built a whole
        platform for exactly that. So we use it —{" "}
        <Link
          href={narvalPath}
          className="font-medium text-text-muted underline-offset-4 transition hover:text-text hover:underline"
        >
          meet us on Narval
        </Link>
        .
      </p>
    </NarvalSignature>
  );
}

/* ------------------------------------------------------------------ static */

/** The same ending with nothing in motion: the whole narrative, at rest. */
function StaticScene({
  points,
  names,
}: {
  points: Placement[];
  names: string[];
}) {
  return (
    <>
      <section className="relative flex min-h-screen flex-col items-center justify-center px-[var(--page-px)] py-24 text-center">
        <StaticStarfield count={44} seed={0x454e} />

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
          <p className="text-[clamp(3rem,11vw,8.5rem)] font-bold leading-[0.95] tracking-[-0.05em] text-text">
            Discover
          </p>
          <p className="mt-4 text-balance text-[clamp(1.75rem,5.5vw,4rem)] font-semibold leading-[1.05] tracking-[-0.03em] text-text-muted">
            what&apos;s being built.
          </p>
          <p className="mt-16 text-[clamp(2.75rem,10vw,7.5rem)] font-bold leading-[0.98] tracking-[-0.05em] text-text">
            Find yours.
          </p>
          {names.length > 0 && (
            <p className="mt-8 text-[0.55rem] font-medium uppercase tracking-[0.2em] text-text-subtle/70">
              {names.join(" · ")}
            </p>
          )}
        </div>
      </section>

      <FinalInvitation compact={false} />
    </>
  );
}
