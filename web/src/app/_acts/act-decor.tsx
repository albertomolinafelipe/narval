"use client";

import { useId } from "react";
import { motion, useTransform, type MotionValue } from "framer-motion";

/**
 * The ambient layer the acts are told on top of.
 *
 * The acts carry much less than the home story's scenes do — no map, no
 * signals, no badges — so what they put on screen at any moment is a handful
 * of points and one sentence. That reads as unfinished rather than as calm,
 * and the fix is not more content: it is a background with depth, so the type
 * sits in something instead of floating on flat navy.
 *
 * Everything here is decoration and nothing here is information. It is all
 * `aria-hidden` and `pointer-events-none`, and the only per-frame work is a
 * transform or an opacity on a composited layer — never a layout property.
 *
 * The colours are written `var(--brand)`, not `var(--color-brand)`. Both exist,
 * but the `--color-*` set is Tailwind's `@theme inline` bridge, declared once on
 * `:root` as `var(--brand)` — so it resolves there, and inside a `.dark` subtree
 * it still hands back the *light* palette. Utilities like `bg-brand` are fine,
 * because Tailwind inlines them; raw CSS has to name the token itself.
 */

/** A scroll window, as the acts write them: [start, end] in progress. */
type Window = readonly [number, number];

/* ------------------------------------------------------------------ aurora */

/**
 * Two slow brand-coloured glows, drifting in opposite directions.
 *
 * They do the heavy lifting: a radial gradient this wide turns the stage from
 * a flat colour into a lit room, and because the softness is in the gradient's
 * own stops there is no `filter: blur` for the compositor to pay for on every
 * frame — which is what makes it affordable on a phone.
 */
export function Aurora({
  progress,
  /** Strength at the start of the act and at the end, as a share of full. */
  lift = [1, 1],
  compact,
}: {
  progress: MotionValue<number>;
  lift?: Window;
  compact: boolean;
}) {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 z-0">
      <Glow
        progress={progress}
        lift={lift}
        compact={compact}
        at={{ x: -18, y: -22 }}
        travel={{ x: 10, y: 14 }}
      />
      {/* One glow on a phone: the second lands on top of the first at that
          width, so it costs a whole composited layer and shows nothing. */}
      {!compact && (
        <Glow
          progress={progress}
          lift={lift}
          compact={compact}
          at={{ x: 22, y: 20 }}
          travel={{ x: -13, y: -17 }}
        />
      )}
    </div>
  );
}

/** How much brand colour a glow puts at its own centre at full strength. */
const GLOW = 0.26;

function Glow({
  progress,
  lift,
  compact,
  at,
  travel,
}: {
  progress: MotionValue<number>;
  lift: Window;
  compact: boolean;
  /** Percentages of the stage from its centre. */
  at: { x: number; y: number };
  travel: { x: number; y: number };
}) {
  const opacity = useTransform(
    progress,
    [0, 1],
    [GLOW * lift[0], GLOW * lift[1]],
  );
  // Percentages of the glow's own box, so the drift scales with the viewport
  // rather than being a fixed number of pixels on every screen.
  const x = useTransform(progress, [0, 1], [`${-travel.x}%`, `${travel.x}%`]);
  const y = useTransform(progress, [0, 1], [`${-travel.y}%`, `${travel.y}%`]);

  return (
    <motion.div
      style={{
        opacity,
        x,
        y,
        left: `${50 + at.x}%`,
        top: `${50 + at.y}%`,
        width: compact ? "150vw" : "78vw",
        height: compact ? "60vh" : "78vh",
        background:
          "radial-gradient(closest-side, var(--brand), transparent 72%)",
      }}
      className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full"
    />
  );
}

/* -------------------------------------------------------------------- grid */

/**
 * A faint ruled grid, masked away before it reaches the edges.
 *
 * The mask is what makes it decoration rather than graph paper: the lines are
 * only ever visible in the middle third, so they read as a surface the content
 * stands on and never as a border the stage is trapped in.
 */
export function ActGrid({
  progress,
  fade,
  compact,
}: {
  progress: MotionValue<number>;
  /** When the grid arrives, and when it leaves. */
  fade: readonly [number, number, number, number];
  compact: boolean;
}) {
  // Half strength at its brightest: at full the border token is a line you
  // read rather than a surface you stand on, and the field has to win.
  const opacity = useTransform(progress, [...fade], [0, 0.5, 0.5, 0]);
  const y = useTransform(progress, [0, 1], [34, -34]);
  const cell = compact ? 54 : 78;

  const mask = "radial-gradient(ellipse at center, #000 8%, transparent 62%)";

  return (
    <motion.div
      aria-hidden
      style={{
        opacity,
        y,
        backgroundImage:
          "linear-gradient(to right, var(--border) 1px, transparent 1px), linear-gradient(to bottom, var(--border) 1px, transparent 1px)",
        backgroundSize: `${cell}px ${cell}px`,
        maskImage: mask,
        // Safari still wants the prefix, and without it the grid runs to the
        // edges of the stage — the one thing the mask exists to prevent.
        WebkitMaskImage: mask,
      }}
      className="pointer-events-none absolute inset-x-0 -inset-y-16 z-0"
    />
  );
}

/* ------------------------------------------------------------------ orbits */

/**
 * The rings a scattered field is actually placed on.
 *
 * `scatter` puts its points on a ring that is 1.18× wider than it is tall, in
 * percentages of the stage — so these are ellipses with those exact
 * proportions, in the same percentage space, and the points land on the lines
 * instead of near them. `preserveAspectRatio="none"` maps the viewBox onto the
 * stage as percentages, and `non-scaling-stroke` is what keeps the hairline a
 * hairline once that mapping has stretched it.
 */
export function Orbits({
  progress,
  radii,
}: {
  progress: MotionValue<number>;
  /** Ring radii as `scatter` was given them. */
  radii: number[];
}) {
  // Never fades, in either direction — the same rule the starfield follows.
  // The act it belongs to opens on an empty stage while the one before it is
  // still sliding off the top, so anything that starts at zero turns that
  // handover into a blank screen; and anything that ends at zero takes the
  // rings out from under the points while the last line is still up.
  const scale = useTransform(progress, [0, 1], [0.94, 1.06]);

  return (
    <motion.svg
      aria-hidden
      style={{ scale }}
      viewBox="-50 -50 100 100"
      preserveAspectRatio="none"
      className="pointer-events-none absolute inset-0 z-0 h-full w-full text-border"
    >
      {radii.map((r) => (
        <ellipse
          key={r}
          cx={0}
          cy={0}
          rx={r * 1.18}
          ry={r}
          fill="none"
          stroke="currentColor"
          strokeWidth={1}
          vectorEffect="non-scaling-stroke"
          opacity={0.45}
        />
      ))}
    </motion.svg>
  );
}

/* ------------------------------------------------------------------- sweep */

/** A band of light crossing the stage once, for the moment something lands. */
export function Sweep({
  progress,
  beat,
}: {
  progress: MotionValue<number>;
  beat: Window;
}) {
  const opacity = useTransform(
    progress,
    [beat[0], beat[0] + (beat[1] - beat[0]) * 0.3, beat[1]],
    [0, 0.22, 0],
  );
  const y = useTransform(progress, [beat[0], beat[1]], ["-60vh", "70vh"]);

  return (
    <motion.div
      aria-hidden
      style={{
        opacity,
        y,
        background:
          "linear-gradient(to bottom, transparent, var(--brand), transparent)",
      }}
      className="pointer-events-none absolute inset-x-0 top-1/2 z-0 h-56 -translate-y-1/2 blur-2xl"
    />
  );
}

/* ------------------------------------------------------------------- scrim */

/**
 * A pool of clear ground for a headline to sit in.
 *
 * Act 02 deliberately buries its stage in cards, and a headline with a card on
 * top of it is not a picture of too much information — it is just unreadable,
 * which on a phone is every frame. This pulls the page's own background back
 * over the middle while a line is up, so the pile stays as dense as it was and
 * the sentence still wins.
 */
export function Scrim({
  progress,
  fade,
  compact,
}: {
  progress: MotionValue<number>;
  fade: readonly [number, number, number, number];
  compact: boolean;
}) {
  // Never fully opaque: at 1 it is a hole punched in the glow behind it.
  const opacity = useTransform(progress, [...fade], [0, 0.85, 0.85, 0]);
  const size = compact ? "96% 26%" : "62% 30%";

  return (
    <motion.div
      aria-hidden
      style={{
        opacity,
        background: `radial-gradient(ellipse ${size} at center, var(--bg) 0%, var(--bg) 42%, transparent 78%)`,
      }}
      className="pointer-events-none absolute inset-0"
    />
  );
}

/* ---------------------------------------------------------------- vignette */

/**
 * The page's own background, brought back over the corners.
 *
 * The aurora is wider than the stage on purpose, and without this it reaches
 * the edges and the glow reads as a gradient someone applied to the page.
 * Pulling the ground colour back in turns it into light with a source.
 */
export function Vignette() {
  return (
    <div
      aria-hidden
      style={{
        background:
          "radial-gradient(ellipse at center, transparent 30%, var(--bg) 105%)",
      }}
      className="pointer-events-none absolute inset-0 z-0 opacity-80"
    />
  );
}

/* ------------------------------------------------------------------- grain */

/**
 * Film grain over everything.
 *
 * Very large flat areas of one colour are what makes a dark page look cheap on
 * a good screen — they band. A few percent of noise on top is the standard fix
 * and it costs one static paint, because nothing in it animates.
 *
 * The filter id has to be unique: three acts render this, and a duplicate id
 * in the document would send all of them to whichever filter the browser found
 * first.
 */
export function Grain() {
  const id = useId();

  return (
    <svg
      aria-hidden
      className="pointer-events-none absolute inset-0 z-40 h-full w-full opacity-[0.045] mix-blend-overlay"
    >
      <filter id={id}>
        <feTurbulence
          type="fractalNoise"
          baseFrequency="0.85"
          numOctaves="3"
          stitchTiles="stitch"
        />
      </filter>
      <rect width="100%" height="100%" filter={`url(#${id})`} />
    </svg>
  );
}

/* ------------------------------------------------------------------ chrome */

/**
 * Which act this is, and how far through it the reader has come.
 *
 * Three acts with no marking is three unexplained changes of subject. The
 * number in the corner is the cheapest possible way to say the page has a
 * structure, and the rail says how much of this part is left — which is the
 * question a reader three screens into a pinned stage is actually asking.
 */
export function ActMarker({
  progress,
  index,
  total,
  title,
}: {
  progress: MotionValue<number>;
  index: number;
  total: number;
  title: string;
}) {
  // Gone before the act ends, so the handover never shows two of them.
  const opacity = useTransform(progress, [0, 0.02, 0.94, 0.98], [0, 1, 1, 0]);

  return (
    <motion.div
      aria-hidden
      style={{ opacity }}
      className="pointer-events-none absolute inset-0 z-40"
    >
      <div className="absolute left-[var(--page-px)] top-7 flex items-center gap-3">
        <span className="font-mono text-[0.6rem] tracking-[0.25em] text-text-muted">
          {String(index).padStart(2, "0")}
          <span className="text-text-subtle/50">
            {" / "}
            {String(total).padStart(2, "0")}
          </span>
        </span>
        <span className="block h-px w-7 bg-border" />
        <span className="text-[0.6rem] font-medium uppercase tracking-[0.28em] text-text-subtle">
          {title}
        </span>
      </div>

      {/* The rail is desktop only: at phone width it sits in the side gutter
          the type already needs. */}
      <div className="absolute right-[var(--page-px)] top-1/2 h-32 w-px -translate-y-1/2 bg-border/50 max-md:hidden">
        <motion.span
          style={{ scaleY: progress }}
          className="block h-full w-full origin-top bg-brand"
        />
      </div>
    </motion.div>
  );
}

/* ------------------------------------------------------------------ static */

/** The same room with the lights on and nothing moving. */
export function StaticDecor({ compact }: { compact: boolean }) {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 z-0">
      <div
        style={{
          width: compact ? "150vw" : "78vw",
          height: compact ? "60vh" : "78vh",
          opacity: GLOW,
          background:
            "radial-gradient(closest-side, var(--brand), transparent 72%)",
        }}
        className="absolute left-1/2 top-1/3 -translate-x-1/2 -translate-y-1/2 rounded-full"
      />
      <Vignette />
      <Grain />
    </div>
  );
}
