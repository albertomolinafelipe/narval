"use client";

import { useMemo } from "react";
import { motion, useTransform, type MotionValue } from "framer-motion";
import { useStartupsQuery } from "@/lib/api/use-startups-query";
import { Avatar } from "@/app/_components/shared/list-panel";
import { SceneStage, SCENE_LENGTH } from "@/app/_scenes/scene-stage";
import { useSceneEnv } from "@/app/_scenes/scene-env";
import { Starfield } from "@/app/_scenes/starfield";
import {
  Aurora,
  ActGrid,
  Vignette,
  Grain,
  ActMarker,
  StaticDecor,
} from "./act-decor";
import {
  buildNodes,
  buildCards,
  buildLinks,
  type FieldNode,
  type FieldCard,
} from "@/app/_scenes/startup-field";

/**
 * Act 01 — The noise.
 *
 * The second telling of the About page, shorter and colder than the one on the
 * home page: three acts instead of seven scenes, and no product in any of
 * them. This one does a single thing for its whole length — it fills up. The
 * reader arrives at an almost empty screen and leaves with more on it than
 * they can hold, which is the only argument the act has to make.
 *
 * It reuses the home story's field maths and its data (`startup-field`), so
 * both versions place the same real startups the same way and neither can
 * invent a company the other does not have.
 */

/**
 * 20–40 pieces on a desktop, a dozen on a phone: a field, not a swarm.
 *
 * Eight cards, not ten: the ring they are placed on only has room for eight
 * at their real footprint, and the ninth and tenth were measured landing on
 * top of ones already there.
 */
const DENSITY = {
  full: { nodes: 26, cards: 8, links: 7 },
  compact: { nodes: 8, cards: 4, links: 0 },
};

const T = {
  /** The statement is already on screen at rest — it is what the page opens
   *  on, so it has nothing to fade in from. It only leaves. */
  statementOut: [0.05, 0.3],

  /** Three or four points, while the sentence is still there. */
  seeds: [0.08, 0.2],
  nodes: [0.18, 0.46],
  cards: [0.42, 0.7],
  links: [0.58, 0.78],

  /** The field stops drifting and simply stands there, full. */
  settle: [0.78, 0.86],
  line: [0.8, 0.88],
  lineOut: [0.93, 0.97],

  /** And comes apart, which is the question the next act answers. */
  fragment: [0.9, 1],
} as const;

/** How far a seed point is ahead of the rest of the field. */
const SEEDS = 4;

export function AboutAct01() {
  const { reduced, compact } = useSceneEnv();
  const { data: startups = [] } = useStartupsQuery({ sort: "trending" });

  const density = compact ? DENSITY.compact : DENSITY.full;

  const nodes = useMemo(
    () => buildNodes(density.nodes, compact),
    [density.nodes, compact],
  );
  const cards = useMemo(
    () => buildCards(density.cards, startups, compact),
    [density.cards, startups, compact],
  );
  const links = useMemo(
    () => buildLinks(nodes, density.links),
    [nodes, density.links],
  );

  if (reduced) {
    return <StaticAct nodes={nodes} cards={cards} compact={compact} />;
  }

  return (
    <SceneStage
      length={compact ? SCENE_LENGTH.productCompact : SCENE_LENGTH.product}
    >
      {(p) => (
        <div className="relative h-full w-full">
          {/* The room the act happens in, brightening as the field fills: the
              glow is doing the same thing the content is. */}
          <Aurora progress={p} lift={[0.4, 1]} compact={compact} />
          <ActGrid
            progress={p}
            fade={[T.nodes[0], T.nodes[1], T.settle[1], T.fragment[1]]}
            compact={compact}
          />
          <Vignette />
          <Starfield progress={p} count={compact ? 44 : 80} seed={0x4143} />

          <Links progress={p} links={links} />

          {nodes.map((node, i) => (
            <Node
              key={node.id}
              node={node}
              // The first few arrive alone, long before the rest, so the field
              // reads as something starting rather than something switched on.
              seed={i < SEEDS}
              order={
                i < SEEDS
                  ? i / SEEDS
                  : (i - SEEDS) / Math.max(1, nodes.length - SEEDS - 1)
              }
              progress={p}
            />
          ))}

          {cards.map((card, i) => (
            <Card
              key={card.id}
              card={card}
              order={i / Math.max(1, cards.length - 1)}
              progress={p}
            />
          ))}

          <Statement progress={p} />
          <Line progress={p} />

          <Grain />
          <ActMarker progress={p} index={1} total={3} title="The noise" />
        </div>
      )}
    </SceneStage>
  );
}

/* ---------------------------------------------------------------- the type */

function Statement({ progress }: { progress: MotionValue<number> }) {
  const opacity = useTransform(
    progress,
    [T.statementOut[0], T.statementOut[1]],
    [1, 0],
  );
  const y = useTransform(
    progress,
    [T.statementOut[0], T.statementOut[1]],
    [0, -120],
  );

  return (
    <motion.div
      style={{ opacity, y }}
      className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center px-[var(--page-px)] text-center"
    >
      <h1 className="text-[clamp(2rem,8vw,6.5rem)] font-bold leading-[0.95] tracking-[-0.05em] text-text">
        There are
        <br />
        thousands of things
        <br />
        being built.
      </h1>
    </motion.div>
  );
}

/** The only other words in the act, and they land on a full screen. */
function Line({ progress }: { progress: MotionValue<number> }) {
  const opacity = useTransform(
    progress,
    [T.line[0], T.line[1], T.lineOut[0], T.lineOut[1]],
    [0, 1, 1, 0],
  );
  const y = useTransform(progress, [T.line[0], T.line[1]], [18, 0]);
  const blur = useTransform(
    progress,
    [T.line[0], T.line[1]],
    ["blur(10px)", "blur(0px)"],
  );

  return (
    <motion.div
      style={{ opacity, y, filter: blur }}
      className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center px-[var(--page-px)] text-center"
    >
      <p className="text-[clamp(1.75rem,5vw,3.75rem)] font-bold leading-[1.05] tracking-[-0.04em] text-text [text-shadow:0_2px_30px_var(--bg)]">
        All of this
        <br />
        is being built
        <br />
        right now.
      </p>
    </motion.div>
  );
}

/* ------------------------------------------------------------------- field */

/**
 * The drift, and then the coming apart, as one pair of transforms.
 *
 * Both are positions on the scroll rather than animations, so scrolling back
 * up reverses the act exactly — and the field genuinely stops at `settle`
 * instead of merely slowing, because the keyframe after it repeats the value.
 */
function useDrift(
  { x, y, depth }: { x: number; y: number; depth: number },
  progress: MotionValue<number>,
) {
  // Far things travel least: that is what makes the field read as deep.
  const travel = 10 + (1 - depth) * 26;
  // Apart along its own radius, so nothing crosses the middle on the way out.
  const reach = Math.abs(x) + Math.abs(y) + 0.001;

  const driftY = useTransform(
    progress,
    [0, T.settle[0], T.fragment[0], 1],
    [travel, -travel, -travel, -travel + (y / reach) * 34],
  );
  const driftX = useTransform(
    progress,
    [0, T.fragment[0], 1],
    [0, 0, (x / reach) * 38],
  );

  return { driftX, driftY };
}

function Node({
  node,
  seed,
  order,
  progress,
}: {
  node: FieldNode;
  seed: boolean;
  order: number;
  progress: MotionValue<number>;
}) {
  const window = seed ? T.seeds : T.nodes;
  const FADE = 0.05;
  const start = window[0] + order * (window[1] - window[0] - FADE);

  const opacity = useTransform(
    progress,
    [start, start + FADE, T.fragment[0], 1],
    [0, 0.25 + node.depth * 0.6, 0.25 + node.depth * 0.6, 0],
  );
  const { driftX, driftY } = useDrift(node, progress);

  return (
    <div
      style={{ left: `${50 + node.x}%`, top: `${50 + node.y}%` }}
      className="absolute z-10 -translate-x-1/2 -translate-y-1/2"
    >
      <motion.span
        style={{ opacity, x: driftX, y: driftY }}
        className="flex flex-col items-center gap-1.5"
      >
        <span
          style={{ width: 3 + node.depth * 5, height: 3 + node.depth * 5 }}
          className="block rounded-full bg-brand"
        />
        {node.label && (
          <span className="whitespace-nowrap text-[0.55rem] font-medium uppercase tracking-[0.22em] text-text-subtle">
            {node.label}
          </span>
        )}
      </motion.span>
    </div>
  );
}

function Card({
  card,
  order,
  progress,
}: {
  card: FieldCard;
  order: number;
  progress: MotionValue<number>;
}) {
  const FADE = 0.09;
  const start = T.cards[0] + order * (T.cards[1] - T.cards[0] - FADE);
  const lit = 0.55 + card.depth * 0.45;

  const opacity = useTransform(
    progress,
    [start, start + FADE, T.fragment[0], 1],
    [0, lit, lit, 0],
  );
  // Out of the blur and into focus — the act's whole claim in one property.
  const blur = useTransform(
    progress,
    [start, start + FADE],
    ["blur(8px)", card.depth < 0.45 ? "blur(1.5px)" : "blur(0px)"],
  );
  const scale = useTransform(progress, [start, start + FADE], [0.92, 1]);
  const { driftX, driftY } = useDrift(card, progress);

  return (
    <div
      style={{ left: `${50 + card.x}%`, top: `${50 + card.y}%` }}
      className="absolute z-20 -translate-x-1/2 -translate-y-1/2"
    >
      <motion.div
        style={{
          opacity,
          scale,
          filter: blur,
          x: driftX,
          y: driftY,
          rotate: card.rotate,
        }}
        className="w-40 rounded-xl border border-border/70 bg-bg-raised/40 p-3 text-left shadow-lg backdrop-blur-sm max-md:w-36"
      >
        {card.name ? (
          <Avatar
            entity={{ name: card.name, logo_url: card.logo_url }}
            size={9}
          />
        ) : (
          <span className="block h-9 w-9 rounded-lg bg-brand/25" />
        )}
        <span className="mt-2.5 block truncate text-xs font-semibold text-text">
          {card.name ?? card.sector}
        </span>
        <span className="mt-0.5 block truncate text-[0.65rem] text-text-subtle">
          {card.name
            ? [card.sector, card.city].filter(Boolean).join(" · ")
            : "Being built"}
        </span>
      </motion.div>
    </div>
  );
}

function Links({
  progress,
  links,
}: {
  progress: MotionValue<number>;
  links: ReturnType<typeof buildLinks>;
}) {
  const opacity = useTransform(
    progress,
    [T.links[0], T.links[1], T.fragment[0], T.fragment[0] + 0.03],
    [0, 0.4, 0.4, 0],
  );

  if (links.length === 0) return null;

  return (
    // The viewBox is the stage in the same percentages the field is placed
    // with, so a line lands on the points it joins. `non-scaling-stroke` is
    // what lets a dash length survive the stretched aspect ratio.
    <motion.svg
      aria-hidden
      style={{ opacity }}
      viewBox="-50 -50 100 100"
      preserveAspectRatio="none"
      className="absolute inset-0 z-0 h-full w-full"
    >
      {links.map((link) => (
        <Thread key={link.id} link={link} progress={progress} />
      ))}
    </motion.svg>
  );
}

function Thread({
  link,
  progress,
}: {
  link: ReturnType<typeof buildLinks>[number];
  progress: MotionValue<number>;
}) {
  const { length } = link;
  const offset = useTransform(progress, [T.links[0], T.links[1]], [length, 0]);

  return (
    <motion.line
      x1={link.from.x}
      y1={link.from.y}
      x2={link.to.x}
      y2={link.to.y}
      stroke="currentColor"
      strokeWidth={1}
      vectorEffect="non-scaling-stroke"
      strokeDasharray={length}
      style={{ strokeDashoffset: offset }}
      className="text-brand"
    />
  );
}

/* ------------------------------------------------------------------ static */

/** The same act for a reader who asked for less motion: the full field, still. */
function StaticAct({
  nodes,
  cards,
  compact,
}: {
  nodes: FieldNode[];
  cards: FieldCard[];
  compact: boolean;
}) {
  return (
    <section className="relative px-[var(--page-px)] py-28">
      <StaticDecor compact={compact} />
      <h1 className="relative mx-auto max-w-4xl text-balance text-center text-[clamp(2rem,8vw,6.5rem)] font-bold leading-[0.95] tracking-[-0.05em] text-text">
        There are thousands of things being built.
      </h1>

      <div className="relative z-10 mx-auto mt-20 h-[32rem] max-w-4xl">
        {nodes.map((node) => (
          <span
            key={node.id}
            style={{
              left: `${50 + node.x}%`,
              top: `${50 + node.y}%`,
              width: 3 + node.depth * 5,
              height: 3 + node.depth * 5,
              opacity: 0.25 + node.depth * 0.6,
            }}
            className="absolute block -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand"
          />
        ))}
        {cards.map((card) => (
          <div
            key={card.id}
            style={{ left: `${50 + card.x}%`, top: `${50 + card.y}%` }}
            className="absolute w-40 -translate-x-1/2 -translate-y-1/2 rounded-xl border border-border/70 bg-bg-raised/40 p-3 text-left"
          >
            {card.name ? (
              <Avatar
                entity={{ name: card.name, logo_url: card.logo_url }}
                size={9}
              />
            ) : (
              <span className="block h-9 w-9 rounded-lg bg-brand/25" />
            )}
            <span className="mt-2.5 block truncate text-xs font-semibold text-text">
              {card.name ?? card.sector}
            </span>
            <span className="mt-0.5 block truncate text-[0.65rem] text-text-subtle">
              {card.name
                ? [card.sector, card.city].filter(Boolean).join(" · ")
                : "Being built"}
            </span>
          </div>
        ))}
      </div>

      <p className="relative mx-auto mt-20 max-w-2xl text-center text-[clamp(1.75rem,5vw,3.75rem)] font-bold leading-[1.05] tracking-[-0.04em] text-text">
        All of this is being built right now.
      </p>
    </section>
  );
}
