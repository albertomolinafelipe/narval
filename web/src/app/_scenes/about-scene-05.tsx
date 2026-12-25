"use client";

import { useMemo } from "react";
import {
  motion,
  useMotionTemplate,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { useStartupsQuery } from "@/lib/api/use-startups-query";
import { Avatar } from "@/app/_components/shared/list-panel";
import { StatusPills } from "@/app/_components/shared/status-pills";
import { SceneStage, SCENE_LENGTH } from "./scene-stage";
import { useSceneEnv } from "./scene-env";
import { Starfield, StaticStarfield } from "./starfield";
import {
  buildPeopleNetwork,
  type PeopleNetwork,
  type SkillNode,
  type StartupNode,
} from "./people-network";

/**
 * Scene 05 — People.
 *
 * The ecosystem stops being companies and becomes the people inside them.
 * The network in the middle of this scene is the directory's real hiring
 * graph: every line exists because a startup posted for that kind of help.
 * Nobody is invented — there are no faces and no names here, only the areas
 * Narval itself offers, because a page about opportunity should not put a
 * stranger's identity on the wall to make a point.
 */

const DENSITY = {
  full: { startups: 4, dust: 80, liveOnly: false },
  compact: { startups: 2, dust: 44, liveOnly: true },
};

const T = {
  /** "Startups need people." */
  need: [0.03, 0.09],
  needOut: [0.14, 0.18],
  /** "People need opportunities." — the half that matters. */
  people: [0.15, 0.22],
  peopleOut: [0.27, 0.31],

  /** The two sides appear, then find each other. */
  network: [0.29, 0.38],
  links: [0.4, 0.54],
  networkOut: [0.58, 0.62],

  /** The loop nobody can get out of. */
  paradox: [0.6, 0.72],
  /** And the way out. */
  escape: [0.72, 0.78],
  escapeOut: [0.8, 0.83],

  types: [0.81, 0.88],
  typesOut: [0.89, 0.91],

  together: [0.9, 0.94],
  trio: [0.94, 0.965],
  final: [0.97, 1],
} as const;

const PERSPECTIVES = [
  {
    n: "01",
    title: "Founders",
    line: "Show people what you're building.",
  },
  {
    n: "02",
    title: "Contributors",
    line: "Find projects where you can add value.",
  },
  {
    n: "03",
    title: "Curious minds",
    line: "Discover what's being built around you.",
  },
] as const;

export function AboutScene05() {
  const { reduced, compact } = useSceneEnv();
  const { data: startups = [] } = useStartupsQuery({ sort: "trending" });

  const density = compact ? DENSITY.compact : DENSITY.full;
  const network = useMemo(
    () => buildPeopleNetwork(startups, density.startups, density.liveOnly),
    [startups, density.startups, density.liveOnly],
  );

  if (reduced) return <StaticScene network={network} compact={compact} />;

  return (
    <SceneStage
      length={compact ? SCENE_LENGTH.productCompact : SCENE_LENGTH.product}
    >
      {(p) => (
        <div className="relative h-full w-full">
          <Starfield progress={p} count={density.dust} seed={0x5045} />

          <Opening progress={p} />
          <Network progress={p} network={network} compact={compact} />
          <Paradox progress={p} />
          <Perspectives progress={p} />
          <Closing progress={p} />
        </div>
      )}
    </SceneStage>
  );
}

/* ---------------------------------------------------------------- openings */

function Opening({ progress }: { progress: MotionValue<number> }) {
  const needOpacity = useTransform(
    progress,
    [T.need[0], T.need[1], T.needOut[0], T.needOut[1]],
    [0, 1, 1, 0],
  );
  const needY = useTransform(progress, [T.need[0], T.needOut[1]], [20, -26]);

  const peopleOpacity = useTransform(
    progress,
    [T.people[0], T.people[1], T.peopleOut[0], T.peopleOut[1]],
    [0, 1, 1, 0],
  );
  const peopleY = useTransform(progress, [T.people[0], T.people[1]], [34, 0]);
  const peopleBlur = useTransform(
    progress,
    [T.people[0], T.people[1]],
    ["blur(16px)", "blur(0px)"],
  );

  return (
    <div className="pointer-events-none absolute inset-0 z-30 flex flex-col items-center justify-center px-[var(--page-px)] text-center">
      <motion.p
        style={{ opacity: needOpacity, y: needY }}
        className="absolute text-[clamp(1.75rem,4.5vw,3.25rem)] font-semibold leading-[1.05] tracking-[-0.03em] text-text-muted"
      >
        Startups
        <br />
        need people.
      </motion.p>

      <motion.p
        style={{ opacity: peopleOpacity, y: peopleY, filter: peopleBlur }}
        className="absolute text-[clamp(2.5rem,7.5vw,5.5rem)] font-bold leading-[0.98] tracking-[-0.04em] text-text"
      >
        People
        <br />
        need opportunities.
      </motion.p>
    </div>
  );
}

/* ----------------------------------------------------------------- network */

/** Where a column's nth node sits, as a percentage of the stage from centre. */
function spread(index: number, count: number, extent: number) {
  if (count <= 1) return 0;
  return -extent + (index / (count - 1)) * extent * 2;
}

const COLUMN_X = 27;

function Network({
  progress,
  network,
  compact,
}: {
  progress: MotionValue<number>;
  network: PeopleNetwork;
  compact: boolean;
}) {
  const opacity = useTransform(
    progress,
    [T.network[0], T.network[1], T.networkOut[0], T.networkOut[1]],
    [0, 1, 1, 0],
  );

  if (network.startups.length === 0) return null;

  // A phone gets the same graph stood on its end: startups above, the areas
  // they are asking for below. Two columns of cards do not fit across 375px,
  // and shrinking them until they do is how a network becomes a diagram.
  const place = (column: "startup" | "skill", i: number, n: number) =>
    compact
      ? { x: spread(i, n, 24), y: column === "startup" ? -30 : 24 }
      : { x: column === "startup" ? -COLUMN_X : COLUMN_X, y: spread(i, n, 30) };

  return (
    <motion.div
      aria-hidden
      style={{ opacity }}
      className="pointer-events-none absolute inset-0 z-20"
    >
      <Links
        progress={progress}
        network={network}
        place={place}
        compact={compact}
      />

      {network.startups.map((node, i) => {
        const at = place("startup", i, network.startups.length);
        return (
          <Node key={node.startup.id} x={at.x} y={at.y}>
            <StartupChip node={node} compact={compact} />
          </Node>
        );
      })}

      {network.skills.map((skill, i) => {
        const at = place("skill", i, network.skills.length);
        return (
          <Node key={skill.area} x={at.x} y={at.y}>
            <SkillChip
              skill={skill}
              order={i / Math.max(1, network.skills.length - 1)}
              progress={progress}
            />
          </Node>
        );
      })}
    </motion.div>
  );
}

function Node({
  x,
  y,
  children,
}: {
  x: number;
  y: number;
  children: React.ReactNode;
}) {
  return (
    <div
      style={{ left: `${50 + x}%`, top: `${50 + y}%` }}
      className="absolute -translate-x-1/2 -translate-y-1/2"
    >
      {children}
    </div>
  );
}

function StartupChip({
  node,
  compact,
}: {
  node: StartupNode;
  compact: boolean;
}) {
  return (
    <div className="flex items-center gap-2.5 rounded-xl border border-border/70 bg-bg-raised/50 px-3 py-2 shadow-lg backdrop-blur-sm">
      <Avatar entity={node.startup} size={compact ? 7 : 8} />
      <div className="min-w-0">
        <p className="max-w-28 truncate text-xs font-semibold text-text">
          {node.startup.name}
        </p>
        <span className="mt-1 flex">
          <StatusPills
            startup={{ is_hiring: true, is_raising: false }}
            size={9}
          />
        </span>
      </div>
    </div>
  );
}

/** An area Narval lists. Lit when somebody is actually asking for it. */
function SkillChip({
  skill,
  order,
  progress,
}: {
  skill: SkillNode;
  order: number;
  progress: MotionValue<number>;
}) {
  const start = T.links[0] + order * (T.links[1] - T.links[0] - 0.03);
  const lit = useTransform(progress, [start, start + 0.03], [0, 1]);

  return (
    <span className="relative inline-flex items-center gap-2 rounded-full border border-border/60 px-3 py-1.5 text-xs capitalize text-text-subtle">
      {/* The live state is a layer rather than a class, so nothing re-renders
          while the connections are forming. */}
      {skill.live && (
        <motion.span
          style={{ opacity: lit }}
          className="absolute inset-0 rounded-full border border-brand/60 bg-brand-subtle/40"
        />
      )}
      <span className="relative flex items-center gap-2">
        {skill.live && (
          <motion.span
            style={{ opacity: lit }}
            className="block h-1.5 w-1.5 rounded-full bg-brand"
          />
        )}
        <span className={skill.live ? "text-text" : undefined}>
          {skill.area}
        </span>
      </span>
    </span>
  );
}

function Links({
  progress,
  network,
  place,
  compact,
}: {
  progress: MotionValue<number>;
  network: PeopleNetwork;
  place: (
    column: "startup" | "skill",
    i: number,
    n: number,
  ) => { x: number; y: number };
  compact: boolean;
}) {
  return (
    // Same viewBox trick as the earlier scenes: the stage in percentages from
    // its centre, so a line lands exactly on the chips it joins.
    <svg
      viewBox="-50 -50 100 100"
      preserveAspectRatio="none"
      className="absolute inset-0 h-full w-full"
    >
      {network.links.map((link, i) => {
        const from = place("startup", link.startup, network.startups.length);
        const to = place("skill", link.skill, network.skills.length);

        return (
          <Link
            key={link.id}
            from={from}
            to={to}
            order={i / Math.max(1, network.links.length - 1)}
            compact={compact}
            progress={progress}
          />
        );
      })}
    </svg>
  );
}

function Link({
  from,
  to,
  order,
  compact,
  progress,
}: {
  from: { x: number; y: number };
  to: { x: number; y: number };
  order: number;
  compact: boolean;
  progress: MotionValue<number>;
}) {
  const start = T.links[0] + order * (T.links[1] - T.links[0] - 0.05);

  // Grown by moving the end point, not by a dash offset. The stage's viewBox
  // is stretched (preserveAspectRatio="none"), and a dash length is measured
  // in user units before that stretch — so dash-drawn lines come out as
  // fragments scattered across the middle. Interpolating the geometry itself
  // is immune to it.
  const t = useTransform(progress, [start, start + 0.05], [0, 1]);

  // The curve leaves along the axis the two columns are separated on, so the
  // links fan out instead of crossing in a bundle.
  const bend = compact
    ? { x: from.x, y: (from.y + to.y) / 2 }
    : { x: (from.x + to.x) / 2, y: from.y };

  const cx = useTransform(t, (v) => from.x + (bend.x - from.x) * v);
  const cy = useTransform(t, (v) => from.y + (bend.y - from.y) * v);
  const ex = useTransform(t, (v) => from.x + (to.x - from.x) * v);
  const ey = useTransform(t, (v) => from.y + (to.y - from.y) * v);

  // Stringified first: useMotionTemplate drops a plain numeric 0, which left
  // any link starting on the centre line with a coordinate missing from its
  // path and the line simply not drawn.
  const origin = `M ${from.x} ${from.y} Q `;
  const d = useMotionTemplate`${origin}${cx} ${cy}, ${ex} ${ey}`;
  const opacity = useTransform(progress, [start, start + 0.02], [0, 0.55]);

  return (
    <motion.path
      d={d}
      fill="none"
      stroke="currentColor"
      strokeWidth={1}
      vectorEffect="non-scaling-stroke"
      className="text-brand"
      style={{ opacity }}
    />
  );
}

/* ---------------------------------------------------------------- paradox */

/**
 * The loop: experience needs a job, a job needs experience. A dash runs around
 * it and never arrives anywhere, which is the whole argument. Then the loop
 * stops and the way out is a straight line.
 */
function Paradox({ progress }: { progress: MotionValue<number> }) {
  const opacity = useTransform(
    progress,
    [T.paradox[0], T.paradox[0] + 0.03, T.escape[0], T.escape[1]],
    [0, 1, 1, 0.25],
  );
  const fade = useTransform(progress, [T.escapeOut[0], T.escapeOut[1]], [1, 0]);

  // Four laps over the window: enough to read as going nowhere, not so many
  // that it becomes a spinner.
  const dash = useTransform(
    progress,
    [T.paradox[0], T.escape[0]],
    [0, -4 * 120],
  );

  const escapeOpacity = useTransform(
    progress,
    [T.escape[0], T.escape[1], T.escapeOut[0], T.escapeOut[1]],
    [0, 1, 1, 0],
  );
  const escapeY = useTransform(progress, [T.escape[0], T.escape[1]], [18, 0]);

  return (
    <motion.div
      style={{ opacity: fade }}
      className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center gap-10 px-[var(--page-px)] text-center"
    >
      <motion.div style={{ opacity }} className="relative">
        <svg viewBox="0 0 120 120" className="h-56 w-56 text-brand" aria-hidden>
          <motion.circle
            cx="60"
            cy="60"
            r="46"
            fill="none"
            stroke="currentColor"
            strokeWidth="1"
            strokeDasharray="10 14"
            style={{ strokeDashoffset: dash }}
            opacity={0.65}
          />
        </svg>

        <span className="absolute inset-0 flex flex-col items-center justify-center gap-1 text-[0.7rem] font-medium uppercase tracking-[0.18em] text-text-muted">
          <span>Need experience</span>
          <span className="text-text-subtle">to get a job</span>
          <span className="mt-2">Need a job</span>
          <span className="text-text-subtle">to get experience</span>
        </span>
      </motion.div>

      <motion.p
        style={{ opacity: escapeOpacity, y: escapeY }}
        className="text-[clamp(2rem,5.5vw,4rem)] font-bold leading-[1.02] tracking-[-0.04em] text-text"
      >
        <span className="mb-4 block text-[0.7rem] font-medium uppercase tracking-[0.3em] text-text-muted">
          Or
        </span>
        Find something
        <br />
        worth building.
      </motion.p>
    </motion.div>
  );
}

/* ------------------------------------------------------------ perspectives */

function Perspectives({ progress }: { progress: MotionValue<number> }) {
  const opacity = useTransform(
    progress,
    [T.types[0], T.types[0] + 0.015, T.typesOut[0], T.typesOut[1]],
    [0, 1, 1, 0],
  );

  return (
    <motion.div
      style={{ opacity }}
      className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center px-[var(--page-px)]"
    >
      <div className="grid w-full max-w-3xl gap-10 md:grid-cols-3">
        {PERSPECTIVES.map((p, i) => (
          <Perspective
            key={p.n}
            perspective={p}
            order={i / Math.max(1, PERSPECTIVES.length - 1)}
            progress={progress}
          />
        ))}
      </div>
    </motion.div>
  );
}

function Perspective({
  perspective,
  order,
  progress,
}: {
  perspective: (typeof PERSPECTIVES)[number];
  order: number;
  progress: MotionValue<number>;
}) {
  const start = T.types[0] + order * (T.types[1] - T.types[0] - 0.02);

  const opacity = useTransform(progress, [start, start + 0.02], [0, 1]);
  const y = useTransform(progress, [start, start + 0.02], [16, 0]);

  return (
    <motion.div style={{ opacity, y }}>
      <p className="text-[0.65rem] font-medium tabular-nums tracking-[0.3em] text-brand">
        {perspective.n}
      </p>
      <p className="mt-3 text-[clamp(1.35rem,3vw,2rem)] font-semibold tracking-[-0.03em] text-text">
        {perspective.title}
      </p>
      <p className="mt-2 text-sm leading-relaxed text-text-muted">
        {perspective.line}
      </p>
    </motion.div>
  );
}

/* ----------------------------------------------------------------- closing */

function Closing({ progress }: { progress: MotionValue<number> }) {
  const togetherOpacity = useTransform(
    progress,
    [T.together[0], T.together[1], T.trio[0], T.trio[0] + 0.01],
    [0, 1, 1, 0],
  );
  const togetherY = useTransform(
    progress,
    [T.together[0], T.together[1]],
    [22, 0],
  );

  const trioOpacity = useTransform(
    progress,
    [T.trio[0], T.trio[1], T.final[0], T.final[0] + 0.01],
    [0, 1, 1, 0],
  );

  const finalOpacity = useTransform(progress, [T.final[0], T.final[1]], [0, 1]);
  const finalY = useTransform(progress, [T.final[0], T.final[1]], [20, 0]);

  return (
    <div className="pointer-events-none absolute inset-0 z-30 flex flex-col items-center justify-center px-[var(--page-px)] text-center">
      <motion.p
        style={{ opacity: togetherOpacity, y: togetherY }}
        className="absolute text-[clamp(2.5rem,7.5vw,5.5rem)] font-bold leading-[0.98] tracking-[-0.04em] text-text"
      >
        Build
        <br />
        together.
      </motion.p>

      <motion.p
        style={{ opacity: trioOpacity }}
        className="absolute text-[0.7rem] font-medium uppercase tracking-[0.3em] text-text-muted"
      >
        Discover. Contribute. Build.
      </motion.p>

      <motion.p
        style={{ opacity: finalOpacity, y: finalY }}
        className="absolute text-[clamp(2.25rem,6.5vw,5rem)] font-bold leading-[1.02] tracking-[-0.04em] text-text"
      >
        What could
        <br />
        you build?
      </motion.p>
    </div>
  );
}

/* ------------------------------------------------------------------ static */

/** The same argument with nothing in motion. */
function StaticScene({
  network,
  compact,
}: {
  network: PeopleNetwork;
  compact: boolean;
}) {
  return (
    <div className="relative px-[var(--page-px)] py-24">
      <StaticStarfield count={compact ? 44 : 80} seed={0x5045} />

      <div className="relative mx-auto max-w-3xl">
        <p className="text-[clamp(1.75rem,4.5vw,3.25rem)] font-semibold leading-[1.05] tracking-[-0.03em] text-text-muted">
          Startups need people.
        </p>
        <h2 className="mt-4 text-[clamp(2.5rem,7.5vw,5.5rem)] font-bold leading-[0.98] tracking-[-0.04em] text-text">
          People need opportunities.
        </h2>

        {network.startups.length > 0 && (
          <div className="mt-14 grid gap-8 sm:grid-cols-2">
            <ul className="flex flex-col gap-3">
              {network.startups.map((node) => (
                <li key={node.startup.id}>
                  <StartupChip node={node} compact={compact} />
                </li>
              ))}
            </ul>

            <ul className="flex flex-wrap content-start gap-2">
              {network.skills.map((skill) => (
                <li key={skill.area}>
                  <span
                    className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs capitalize ${
                      skill.live
                        ? "border-brand/60 bg-brand-subtle/40 text-text"
                        : "border-border/60 text-text-subtle"
                    }`}
                  >
                    {skill.live && (
                      <span className="block h-1.5 w-1.5 rounded-full bg-brand" />
                    )}
                    {skill.area}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}

        <p className="mt-14 text-[0.7rem] font-medium uppercase tracking-[0.18em] text-text-muted">
          Need experience to get a job. Need a job to get experience.
        </p>
        <p className="mt-6 text-[clamp(2rem,5.5vw,4rem)] font-bold leading-[1.02] tracking-[-0.04em] text-text">
          Or find something worth building.
        </p>

        <dl className="mt-16 grid gap-10 md:grid-cols-3">
          {PERSPECTIVES.map((p) => (
            <div key={p.n}>
              <p className="text-[0.65rem] font-medium tabular-nums tracking-[0.3em] text-brand">
                {p.n}
              </p>
              <dt className="mt-3 text-[clamp(1.35rem,3vw,2rem)] font-semibold tracking-[-0.03em] text-text">
                {p.title}
              </dt>
              <dd className="mt-2 text-sm leading-relaxed text-text-muted">
                {p.line}
              </dd>
            </div>
          ))}
        </dl>

        <p className="mt-20 text-[clamp(2.5rem,7.5vw,5.5rem)] font-bold leading-[0.98] tracking-[-0.04em] text-text">
          Build together.
        </p>
        <p className="mt-6 text-[0.7rem] font-medium uppercase tracking-[0.3em] text-text-muted">
          Discover. Contribute. Build.
        </p>
        <p className="mt-12 text-[clamp(2.25rem,6.5vw,5rem)] font-bold leading-[1.02] tracking-[-0.04em] text-text">
          What could you build?
        </p>
      </div>
    </div>
  );
}
