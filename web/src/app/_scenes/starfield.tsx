"use client";

import { useMemo } from "react";
import { motion, useTransform, type MotionValue } from "framer-motion";
import { dust } from "./field-math";

/**
 * The quiet layer of specks a scene sits on.
 *
 * The story's own points arrive and leave with their beat, which left the
 * opening lines, the reveal and the whole of Scene 02 standing on flat
 * ground. These stay for the length of the scene: dimmer than anything that
 * carries meaning, spread into the corners, drifting slowly so the stage is
 * never quite still. One transform moves all of them, so the cost of filling
 * the screen is a single composited layer.
 */
export function Starfield({
  progress,
  count,
  seed,
}: {
  progress: MotionValue<number>;
  count: number;
  seed: number;
}) {
  const specks = useMemo(() => dust(count, seed), [count, seed]);

  // Only the drift is scroll-driven. The layer itself never fades in: a scene
  // that is still at progress 0 is already on screen during the handover from
  // the one before it — its stage fills the bottom of the viewport while the
  // previous stage slides off the top — so anything that starts at opacity 0
  // leaves a visibly empty band across the seam.
  const y = useTransform(progress, [0, 1], [16, -16]);

  return (
    <motion.div
      aria-hidden
      style={{ y }}
      className="pointer-events-none absolute inset-0 z-0"
    >
      <Specks specks={specks} />
    </motion.div>
  );
}

/** The same sky for a reader who asked for less motion: there, and still. */
export function StaticStarfield({
  count,
  seed,
}: {
  count: number;
  seed: number;
}) {
  const specks = useMemo(() => dust(count, seed), [count, seed]);

  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 z-0">
      <Specks specks={specks} />
    </div>
  );
}

function Specks({ specks }: { specks: ReturnType<typeof dust> }) {
  return specks.map((s, i) => (
    <span
      key={i}
      className="absolute block rounded-full bg-brand"
      style={{
        left: `${50 + s.x}%`,
        top: `${50 + s.y}%`,
        width: 2 + s.depth * 2,
        height: 2 + s.depth * 2,
        // Fixed per speck: depth never animates, so no frame pays for it.
        opacity: 0.12 + s.depth * 0.33,
        filter: s.depth < 0.35 ? "blur(1px)" : undefined,
      }}
    />
  ));
}
