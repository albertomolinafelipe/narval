"use client";

import { useMemo } from "react";
import { motion, useTransform, type MotionValue } from "framer-motion";
import { useStartupsQuery } from "@/lib/api/use-startups-query";
import { Avatar } from "@/app/_components/shared/list-panel";
import { SceneStage, SCENE_LENGTH } from "./scene-stage";
import { useSceneEnv } from "./scene-env";
import { Starfield, StaticStarfield } from "./starfield";
import {
  buildCards,
  buildLinks,
  buildNodes,
  type FieldCard,
  type FieldNode,
} from "./startup-field";

/**
 * Scene 01 — The start.
 *
 * Empty → first signals → ecosystem → connection → organisation → Narval.
 * The reader's scroll is the only clock: nothing here plays on its own, so the
 * ecosystem is something they uncover rather than something they watch.
 *
 * Everything animates through framer-motion motion values, which live outside
 * React's render pass — the whole scene runs without a single re-render.
 */

/** How much of the ecosystem each viewport gets. */
const DENSITY = {
  full: { nodes: 48, cards: 8, links: 9, dust: 80 },
  compact: { nodes: 20, cards: 6, links: 0, dust: 44 },
};

/**
 * The beats, as fractions of the scroll. Kept in one place so the pacing can
 * be retimed without hunting through the components.
 */
const T = {
  /** "You just don't know where to look." joins the first line. */
  secondLine: [0.13, 0.22],
  statementOut: [0.3, 0.4],
  nodesFirst: 0.2,
  nodesLast: 0.62,
  links: [0.5, 0.66],
  cards: [0.58, 0.76],
  converge: [0.78, 0.92],
  /** "Narval changes that." — the turn, over the converging ecosystem. */
  bridgeIn: [0.78, 0.84],
  bridgeOut: [0.87, 0.91],
  reveal: [0.9, 0.98],
  cue: [0.97, 1],
} as const;

export function AboutScene01() {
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
    return <StaticScene nodes={nodes} cards={cards} />;
  }

  return (
    <SceneStage length={compact ? SCENE_LENGTH.compact : SCENE_LENGTH.full}>
      {(p) => (
        <div className="relative h-full w-full">
          <Ambience progress={p} />
          <Starfield progress={p} count={density.dust} seed={0x5354} />

          <Statement progress={p} />

          {/* One group holds the whole ecosystem, so the convergence is a
              single transform on the parent instead of forty on the children —
              and it reads exactly the same: everything drawing to one centre. */}
          <Field progress={p}>
            {links.length > 0 && <Links progress={p} links={links} />}
            {nodes.map((n, i) => (
              <Node
                key={n.id}
                node={n}
                progress={p}
                order={i / Math.max(1, nodes.length - 1)}
              />
            ))}
            {cards.map((c, i) => (
              <Card
                key={c.id}
                card={c}
                progress={p}
                order={i / Math.max(1, cards.length - 1)}
              />
            ))}
          </Field>

          <Bridge progress={p} />
          <Reveal progress={p} />
          <ContinueCue progress={p} />
        </div>
      )}
    </SceneStage>
  );
}

/* ---------------------------------------------------------------- ambience */

/** A single soft light behind everything, barely there, that swells as the
 *  ecosystem fills in. It is the only thing on the stage that is not content. */
function Ambience({ progress }: { progress: MotionValue<number> }) {
  const opacity = useTransform(progress, [0, 0.35, 0.8, 1], [0, 0.5, 0.6, 0.2]);
  const scale = useTransform(progress, [0, 1], [0.75, 1.15]);

  return (
    <motion.div
      aria-hidden
      style={{ opacity, scale }}
      className="pointer-events-none absolute left-1/2 top-1/2 h-[70vmin] w-[70vmin] -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand/10 blur-[80px]"
    />
  );
}

/* --------------------------------------------------------------- statement */

function Statement({ progress }: { progress: MotionValue<number> }) {
  // Only the exit is scroll-driven. The arrival is a mount animation, because
  // a page whose first frame is empty looks broken rather than restrained —
  // the reader has to already be reading before scrolling means anything.
  const opacity = useTransform(
    progress,
    [T.statementOut[0], T.statementOut[1]],
    [1, 0],
  );
  const y = useTransform(
    progress,
    [T.statementOut[0], T.statementOut[1]],
    [0, -48],
  );
  const filter = useTransform(
    progress,
    [T.statementOut[0], T.statementOut[1]],
    ["blur(0px)", "blur(8px)"],
  );

  // The second line is the turn in the argument, so it arrives on its own a
  // beat later rather than being read as part of the first.
  const secondOpacity = useTransform(
    progress,
    [T.secondLine[0], T.secondLine[1]],
    [0, 1],
  );
  const secondY = useTransform(
    progress,
    [T.secondLine[0], T.secondLine[1]],
    [18, 0],
  );

  return (
    <motion.div
      style={{ opacity, y, filter }}
      className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center px-[var(--page-px)]"
    >
      <div className="max-w-4xl">
        <motion.h1
          initial={{ opacity: 0, y: 26, filter: "blur(10px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1], delay: 0.15 }}
          className="text-balance text-left text-[clamp(2.5rem,7vw,5.5rem)] font-semibold leading-[1.02] tracking-[-0.03em] text-text"
        >
          <span className="block text-text-muted">There are</span>
          <span className="block">thousands of things</span>
          <span className="block">being built.</span>
        </motion.h1>

        <motion.p
          style={{ opacity: secondOpacity, y: secondY }}
          className="mt-8 max-w-xl text-left text-[clamp(1.1rem,2.2vw,1.6rem)] leading-snug text-text-muted"
        >
          You just don&apos;t know where to look.
        </motion.p>
      </div>
    </motion.div>
  );
}

/* ------------------------------------------------------------------- field */

function Field({
  progress,
  children,
}: {
  progress: MotionValue<number>;
  children: React.ReactNode;
}) {
  // Drawing in, not shrinking away: it stops just short of the centre and
  // hands the frame to the reveal.
  const scale = useTransform(
    progress,
    [T.converge[0], T.converge[1]],
    [1, 0.68],
  );
  const opacity = useTransform(
    progress,
    [T.converge[0], T.converge[1]],
    [1, 0],
  );
  // A slow rise over the whole scene, so the field has its own drift.
  const y = useTransform(progress, [0, 1], [26, -26]);

  return (
    <motion.div
      aria-hidden
      style={{ scale, opacity, y }}
      className="absolute inset-0 z-10"
    >
      {children}
    </motion.div>
  );
}

/** Places a field item at its share of the stage. The motion child inside owns
 *  its own appearance, so position and animation never fight over transform. */
function Placed({
  x,
  y,
  className,
  children,
}: {
  x: number;
  y: number;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div
      style={{ left: `${50 + x}%`, top: `${50 + y}%` }}
      className={`absolute -translate-x-1/2 -translate-y-1/2 ${className ?? ""}`}
    >
      {children}
    </div>
  );
}

function Node({
  node,
  progress,
  order,
}: {
  node: FieldNode;
  progress: MotionValue<number>;
  order: number;
}) {
  // Each point has its own moment, spread across the signal phase, so they
  // arrive one after another instead of all at once.
  const start = T.nodesFirst + order * (T.nodesLast - T.nodesFirst);
  const end = start + 0.07;

  const opacity = useTransform(
    progress,
    [start, end],
    [0, 0.35 + node.depth * 0.6],
  );
  const scale = useTransform(progress, [start, end], [0.4, 1]);

  return (
    <Placed x={node.x} y={node.y}>
      <motion.div
        style={{ opacity, scale }}
        className="flex items-center gap-2"
      >
        <span
          className="block rounded-full bg-brand"
          style={{
            width: 3 + node.depth * 3,
            height: 3 + node.depth * 3,
            // The far points are softer; set once, never animated, so no
            // frame pays for a blur it does not need.
            filter: node.depth < 0.4 ? "blur(1px)" : undefined,
          }}
        />
        {node.label && (
          <span className="whitespace-nowrap text-[0.6rem] font-medium uppercase tracking-[0.18em] text-text-subtle">
            {node.label}
          </span>
        )}
      </motion.div>
    </Placed>
  );
}

function Card({
  card,
  progress,
  order,
}: {
  card: FieldCard;
  progress: MotionValue<number>;
  order: number;
}) {
  // The last card's fade has to *end* on T.cards[1], not start near it: with
  // the stagger measured from the start of the window the tail card was still
  // arriving once the field had begun converging, so it never fully landed.
  const FADE = 0.08;
  const start = T.cards[0] + order * (T.cards[1] - T.cards[0] - FADE);
  const end = start + FADE;

  const opacity = useTransform(
    progress,
    [start, end],
    [0, 0.5 + card.depth * 0.5],
  );
  const scale = useTransform(progress, [start, end], [0.9, 1]);
  const y = useTransform(progress, [start, end], [16, 0]);

  return (
    <Placed x={card.x} y={card.y}>
      <motion.div
        style={{
          opacity,
          scale,
          y,
          rotate: card.rotate,
          // Depth is fixed per card, so the blur is composited once.
          filter: card.depth < 0.45 ? "blur(1.5px)" : undefined,
        }}
        className="w-40 max-md:w-36 rounded-xl border border-border/70 bg-bg-raised/40 p-3 text-left shadow-lg backdrop-blur-sm"
      >
        {/* The real logo when there is a real startup behind the card. A
            sector card has no company, so it keeps the blank mark. */}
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
        {card.signal && (
          <span className="mt-2 flex items-center gap-1.5 text-[0.6rem] font-medium uppercase tracking-wider text-brand">
            <span className="block h-1 w-1 rounded-full bg-brand" />
            {card.signal}
          </span>
        )}
      </motion.div>
    </Placed>
  );
}

function Links({
  progress,
  links,
}: {
  progress: MotionValue<number>;
  links: ReturnType<typeof buildLinks>;
}) {
  const opacity = useTransform(progress, [T.links[0], T.links[1]], [0, 0.5]);

  return (
    // The viewBox is the stage in percentages measured from its centre, the
    // same coordinates the nodes are placed with, so a line lands exactly on
    // the points it joins. preserveAspectRatio="none" is what keeps that true
    // on a stage that is not square.
    <motion.svg
      style={{ opacity }}
      viewBox="-50 -50 100 100"
      preserveAspectRatio="none"
      className="absolute inset-0 h-full w-full"
    >
      {links.map((l) => (
        <Link key={l.id} link={l} progress={progress} />
      ))}
    </motion.svg>
  );
}

function Link({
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

/* ------------------------------------------------------------------ bridge */

/** The turn. It lands while the ecosystem is still drawing inward, so the
 *  sentence and the picture make the same point at the same moment. */
function Bridge({ progress }: { progress: MotionValue<number> }) {
  const opacity = useTransform(
    progress,
    [T.bridgeIn[0], T.bridgeIn[1], T.bridgeOut[0], T.bridgeOut[1]],
    [0, 1, 1, 0],
  );
  const y = useTransform(
    progress,
    [T.bridgeIn[0], T.bridgeIn[1], T.bridgeOut[1]],
    [20, 0, -18],
  );

  return (
    <motion.div
      style={{ opacity, y }}
      className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center px-[var(--page-px)]"
    >
      <p className="text-[clamp(1.75rem,4.5vw,3.25rem)] font-semibold tracking-[-0.03em] text-text">
        Narval changes that.
      </p>
    </motion.div>
  );
}

/* ------------------------------------------------------------------ reveal */

function Reveal({ progress }: { progress: MotionValue<number> }) {
  const opacity = useTransform(progress, [T.reveal[0], T.reveal[1]], [0, 1]);
  const y = useTransform(progress, [T.reveal[0], T.reveal[1]], [24, 0]);
  const filter = useTransform(
    progress,
    [T.reveal[0], T.reveal[1]],
    ["blur(12px)", "blur(0px)"],
  );

  return (
    <motion.div
      style={{ opacity, y, filter }}
      className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center px-[var(--page-px)] text-center"
    >
      <p className="text-[clamp(2.75rem,9vw,7rem)] font-bold leading-none tracking-[-0.04em] text-text">
        Narval
      </p>
      <p className="mt-6 text-[0.7rem] font-medium uppercase tracking-[0.3em] text-text-muted">
        The platform for startup discovery
      </p>
      <p className="mt-8 text-lg text-text-subtle">
        Discover what&apos;s being built.
      </p>
    </motion.div>
  );
}

/** Not a mouse icon: a hairline that draws downward, the same gesture the
 *  reader is already making. */
function ContinueCue({ progress }: { progress: MotionValue<number> }) {
  const opacity = useTransform(progress, [T.cue[0], T.cue[1]], [0, 1]);
  const scaleY = useTransform(progress, [T.cue[0], T.cue[1]], [0, 1]);

  return (
    <motion.span
      aria-hidden
      style={{ opacity, scaleY }}
      className="absolute bottom-10 left-1/2 block h-14 w-px origin-top -translate-x-1/2 bg-gradient-to-b from-transparent via-border to-transparent"
    />
  );
}

/* ------------------------------------------------------------------ static */

/**
 * The same story for a reader who asked for less motion: no pinning, no
 * parallax, nothing that moves on its own. The ecosystem is simply there, and
 * scrolling walks past it.
 */
function StaticScene({
  nodes,
  cards,
}: {
  nodes: FieldNode[];
  cards: FieldCard[];
}) {
  return (
    <div className="px-[var(--page-px)] py-24">
      <div className="mx-auto max-w-4xl">
        <h1 className="text-[clamp(2.5rem,7vw,5.5rem)] font-semibold leading-[1.02] tracking-[-0.03em] text-text">
          <span className="block text-text-muted">There are</span>
          <span className="block">thousands of things</span>
          <span className="block">being built.</span>
        </h1>
        <p className="mt-8 max-w-xl text-[clamp(1.1rem,2.2vw,1.6rem)] leading-snug text-text-muted">
          You just don&apos;t know where to look.
        </p>
      </div>

      <div className="relative mx-auto mt-24 h-[60vh] max-w-5xl" aria-hidden>
        <StaticStarfield count={nodes.length * 2} seed={0x5354} />
        {nodes.map((n) => (
          <Placed key={n.id} x={n.x} y={n.y}>
            <span className="flex items-center gap-2">
              <span className="block h-1.5 w-1.5 rounded-full bg-brand" />
              {n.label && (
                <span className="whitespace-nowrap text-[0.6rem] font-medium uppercase tracking-[0.18em] text-text-subtle">
                  {n.label}
                </span>
              )}
            </span>
          </Placed>
        ))}
        {cards.map((c) => (
          <Placed key={c.id} x={c.x} y={c.y}>
            {/* A div, not a span: Avatar is block-level. */}
            <div className="w-40 rounded-xl border border-border/70 bg-bg-raised/40 p-3 text-left">
              {c.name ? (
                <Avatar
                  entity={{ name: c.name, logo_url: c.logo_url }}
                  size={9}
                />
              ) : (
                <span className="block h-9 w-9 rounded-lg bg-brand/25" />
              )}
              <span className="mt-2.5 block truncate text-xs font-semibold text-text">
                {c.name ?? c.sector}
              </span>
              <span className="mt-0.5 block truncate text-[0.65rem] text-text-subtle">
                {c.name
                  ? [c.sector, c.city].filter(Boolean).join(" · ")
                  : "Being built"}
              </span>
            </div>
          </Placed>
        ))}
      </div>

      <div className="mt-24 text-center">
        <p className="mb-14 text-[clamp(1.75rem,4.5vw,3.25rem)] font-semibold tracking-[-0.03em] text-text">
          Narval changes that.
        </p>
        <p className="text-[clamp(2.75rem,9vw,7rem)] font-bold leading-none tracking-[-0.04em] text-text">
          Narval
        </p>
        <p className="mt-6 text-[0.7rem] font-medium uppercase tracking-[0.3em] text-text-muted">
          The platform for startup discovery
        </p>
        <p className="mt-8 text-lg text-text-subtle">
          Discover what&apos;s being built.
        </p>
      </div>
    </div>
  );
}
