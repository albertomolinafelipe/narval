"use client";

import { useMemo } from "react";
import { motion, useTransform, type MotionValue } from "framer-motion";
import { Rocket } from "lucide-react";
import type { Startup } from "@/lib/startup/profile";
import { useStartupsQuery } from "@/lib/api/use-startups-query";
import { formatEuros } from "@/lib/startup/money";
import { Avatar } from "@/app/_components/shared/list-panel";
import { StatusPills } from "@/app/_components/shared/status-pills";
import { SceneStage, SCENE_LENGTH } from "./scene-stage";
import { useSceneEnv } from "./scene-env";
import { Starfield, StaticStarfield } from "./starfield";
import {
  buildSignalReel,
  type RaceEntry,
  type SignalReel,
} from "./signal-reel";

/**
 * Scene 04 — Signal.
 *
 * Scene 03 showed where the startups are. This one shows what they are doing:
 * who is hiring, who is raising, who is trending. The argument is
 * made entirely out of the product's own mechanics, so every frame is a thing
 * Narval really does rather than a claim about it.
 *
 * Same architecture as the scenes before it — a pinned stage, one scroll
 * progress, every change an interpolation — so nothing re-renders mid-scroll.
 */

const DENSITY = {
  full: { podium: 3, dust: 80 },
  compact: { podium: 3, dust: 44 },
};

const T = {
  /** "Not just who's there." */
  who: [0.04, 0.1],
  whoOut: [0.19, 0.23],
  /** "What's happening." — the stronger half. */
  what: [0.2, 0.27],
  whatOut: [0.32, 0.36],

  hiring: [0.34, 0.42],
  hiringRoles: [0.4, 0.47],
  hiringOut: [0.48, 0.52],

  raising: [0.5, 0.57],
  raisingOut: [0.62, 0.66],

  /** A boost lands, and the counter climbs to the number it really holds. */
  boost: [0.63, 0.7],
  climb: [0.66, 0.78],

  /** The podium, and then the thing that makes it a race. */
  podium: [0.7, 0.78],
  boostLine: [0.79, 0.84],
  reset: [0.84, 0.89],
  ranking: [0.88, 0.94],

  closing: [0.955, 1],
} as const;

export function AboutScene04() {
  const { reduced, compact } = useSceneEnv();
  const { data: startups = [] } = useStartupsQuery({ sort: "trending" });

  const density = compact ? DENSITY.compact : DENSITY.full;
  const reel = useMemo(
    () => buildSignalReel(startups, density.podium),
    [startups, density.podium],
  );

  if (reduced) return <StaticScene reel={reel} compact={compact} />;

  return (
    <SceneStage
      length={compact ? SCENE_LENGTH.productCompact : SCENE_LENGTH.product}
    >
      {(p) => (
        <div className="relative h-full w-full">
          <Starfield progress={p} count={density.dust} seed={0x5347} />

          <Opening progress={p} />
          {reel.hiring && <HiringCard progress={p} {...reel.hiring} />}
          {reel.raising && <RaisingCard progress={p} startup={reel.raising} />}
          <Race progress={p} reel={reel} compact={compact} />
          <Closing progress={p} />
        </div>
      )}
    </SceneStage>
  );
}

/* ---------------------------------------------------------------- openings */

function Opening({ progress }: { progress: MotionValue<number> }) {
  const whoOpacity = useTransform(
    progress,
    [T.who[0], T.who[1], T.whoOut[0], T.whoOut[1]],
    [0, 1, 1, 0],
  );
  const whoY = useTransform(progress, [T.who[0], T.whoOut[1]], [20, -24]);
  // The first line steps back as the second arrives — it is the lesser half.
  const whoScale = useTransform(progress, [T.what[0], T.what[1]], [1, 0.92]);

  const whatOpacity = useTransform(
    progress,
    [T.what[0], T.what[1], T.whatOut[0], T.whatOut[1]],
    [0, 1, 1, 0],
  );
  const whatY = useTransform(progress, [T.what[0], T.what[1]], [34, 0]);
  const whatBlur = useTransform(
    progress,
    [T.what[0], T.what[1]],
    ["blur(16px)", "blur(0px)"],
  );

  return (
    <div className="pointer-events-none absolute inset-0 z-30 flex flex-col items-center justify-center px-[var(--page-px)] text-center">
      <motion.p
        style={{ opacity: whoOpacity, y: whoY, scale: whoScale }}
        className="absolute text-[clamp(1.75rem,4.5vw,3.25rem)] font-semibold leading-[1.05] tracking-[-0.03em] text-text-muted"
      >
        Not just
        <br />
        who&apos;s there.
      </motion.p>

      <motion.p
        style={{ opacity: whatOpacity, y: whatY, filter: whatBlur }}
        className="absolute text-[clamp(2.75rem,8vw,6rem)] font-bold leading-[0.98] tracking-[-0.04em] text-text"
      >
        What&apos;s
        <br />
        happening.
      </motion.p>
    </div>
  );
}

/* ----------------------------------------------------------------- signals */

/** The shared shell every signal card sits in, so the two read as one family. */
function SignalCard({
  progress,
  window: [from, to],
  out,
  children,
}: {
  progress: MotionValue<number>;
  window: readonly [number, number];
  out: readonly [number, number];
  children: React.ReactNode;
}) {
  const opacity = useTransform(
    progress,
    [from, to, out[0], out[1]],
    [0, 1, 1, 0],
  );
  const y = useTransform(progress, [from, to, out[0], out[1]], [26, 0, 0, -20]);
  const blur = useTransform(progress, [from, to], ["blur(10px)", "blur(0px)"]);

  return (
    <motion.div
      aria-hidden
      style={{ opacity, y, filter: blur }}
      className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center px-[var(--page-px)]"
    >
      <div className="w-full max-w-sm rounded-2xl border border-border/70 bg-bg-raised/50 p-6 shadow-2xl backdrop-blur-sm">
        {children}
      </div>
    </motion.div>
  );
}

/** Name, logo, sector and city — the identity half of every signal card. */
function CardHead({ startup: s }: { startup: Startup }) {
  const place = s.location?.split(",")[0]?.trim();

  return (
    <div className="flex items-center gap-3">
      <Avatar entity={s} size={11} />
      <div className="min-w-0">
        <p className="truncate text-base font-semibold text-text">{s.name}</p>
        <p className="truncate text-xs text-text-subtle">
          {[s.industry, place].filter(Boolean).join(" · ")}
        </p>
      </div>
    </div>
  );
}

function HiringCard({
  progress,
  startup,
  roles,
}: NonNullable<SignalReel["hiring"]> & { progress: MotionValue<number> }) {
  return (
    <SignalCard progress={progress} window={T.hiring} out={T.hiringOut}>
      <CardHead startup={startup} />

      <div className="mt-5 flex flex-wrap items-center gap-1.5">
        <StatusPills startup={{ is_hiring: true, is_raising: false }} />
      </div>

      {/* The real postings, title and area. Nothing is filled in for them. */}
      <ul className="mt-4 flex flex-col gap-2">
        {roles.map((role, i) => (
          <Role
            key={`${role.title}-${i}`}
            title={role.title}
            area={role.area}
            order={i / Math.max(1, roles.length - 1)}
            progress={progress}
          />
        ))}
      </ul>
    </SignalCard>
  );
}

function Role({
  title,
  area,
  order,
  progress,
}: {
  title: string;
  area?: string;
  order: number;
  progress: MotionValue<number>;
}) {
  const start =
    T.hiringRoles[0] + order * (T.hiringRoles[1] - T.hiringRoles[0] - 0.02);

  const opacity = useTransform(progress, [start, start + 0.02], [0, 1]);
  const x = useTransform(progress, [start, start + 0.02], [-10, 0]);

  return (
    <motion.li
      style={{ opacity, x }}
      className="flex items-baseline justify-between gap-3 border-b border-border/40 pb-2 last:border-b-0"
    >
      <span className="truncate text-sm text-text">{title}</span>
      {area && (
        <span className="shrink-0 text-[0.65rem] uppercase tracking-[0.18em] text-text-subtle">
          {area}
        </span>
      )}
    </motion.li>
  );
}

function RaisingCard({
  progress,
  startup,
}: {
  progress: MotionValue<number>;
  startup: Startup;
}) {
  // The product's own formatter, so the figure reads the way it reads
  // everywhere else — and it is the figure the startup itself entered.
  const ask = formatEuros(startup.funding_ask);

  return (
    <SignalCard progress={progress} window={T.raising} out={T.raisingOut}>
      <CardHead startup={startup} />

      <div className="mt-5 flex flex-wrap items-center gap-1.5">
        <StatusPills startup={{ is_hiring: false, is_raising: true }} />
      </div>

      <div className="mt-4 flex items-baseline gap-3">
        {ask && (
          <span className="line-clamp-3 break-words text-3xl font-bold tracking-[-0.03em] text-text">
            {ask}
          </span>
        )}
        {startup.stage && (
          <span className="rounded-full bg-bg-subtle px-2 py-0.5 text-xs capitalize text-text-muted">
            {startup.stage}
          </span>
        )}
      </div>
    </SignalCard>
  );
}

/* -------------------------------------------------------------------- race */

/**
 * Every column climbs at the same rate and stops on its active boost count.
 */
function Race({
  progress,
  reel,
  compact,
}: {
  progress: MotionValue<number>;
  reel: SignalReel;
  compact: boolean;
}) {
  const opacity = useTransform(
    progress,
    [T.boost[0], T.boost[1], T.reset[0], T.reset[1]],
    [0, 1, 1, 0],
  );

  if (reel.race.length === 0) return null;

  return (
    <>
      <motion.div
        aria-hidden
        style={{ opacity }}
        className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center px-[var(--page-px)] pb-20"
      >
        <div className="flex w-full max-w-lg items-end justify-center gap-3 md:gap-5">
          {reel.race.map((entry, i) => (
            <Column
              key={entry.startup.id}
              entry={entry}
              position={i + 1}
              top={reel.top}
              compact={compact}
              progress={progress}
            />
          ))}
        </div>
      </motion.div>

      <RaceLines progress={progress} />
    </>
  );
}

/** How tall the leader's bar gets, as a share of the podium area. */
const BAR_MAX = 190;

function Column({
  entry,
  position,
  top,
  compact,
  progress,
}: {
  entry: RaceEntry;
  position: number;
  top: number;
  compact: boolean;
  progress: MotionValue<number>;
}) {
  // The climb stops where this startup's real count stops.
  const reach = top > 0 ? entry.boosts / top : 0;
  const ends = T.climb[0] + reach * (T.climb[1] - T.climb[0]);

  const height = useTransform(
    progress,
    [T.climb[0], ends, T.reset[0], T.reset[1]],
    [6, Math.max(6, BAR_MAX * reach), Math.max(6, BAR_MAX * reach), 6],
  );
  const rise = useTransform(progress, [T.podium[0], T.podium[1]], [18, 0]);

  return (
    <motion.div
      style={{ y: rise }}
      className="flex flex-1 flex-col items-center justify-end gap-2"
    >
      <Avatar entity={entry.startup} size={compact ? 8 : 10} />
      <p className="max-w-full truncate text-center text-[0.7rem] font-medium text-text">
        {entry.startup.name}
      </p>

      <Tally entry={entry} ends={ends} progress={progress} />

      <motion.div
        style={{ height }}
        className="w-full rounded-t-lg bg-gradient-to-t from-brand/25 to-brand"
      />
      <span className="text-[0.65rem] font-semibold tabular-nums text-text-subtle">
        {String(position).padStart(2, "0")}
      </span>
    </motion.div>
  );
}

/**
 * The count, as one span per value crossfading.
 *
 * A counter driven by a timer is the one thing this codebase already learned
 * not to build: a background tab freezes it and the number lies. Every value
 * here is a position on the scroll, and the last one is the real count.
 */
function Tally({
  entry,
  ends,
  progress,
}: {
  entry: RaceEntry;
  ends: number;
  progress: MotionValue<number>;
}) {
  const values = Array.from({ length: entry.boosts + 1 }, (_, i) => i);
  const step = (ends - T.climb[0]) / Math.max(1, entry.boosts);

  return (
    <span className="relative flex h-5 items-center gap-1 text-xs font-semibold text-brand">
      <Rocket size={12} />
      <span className="relative block w-4">
        {values.map((value) => (
          <TallyValue
            key={value}
            value={value}
            from={T.climb[0] + value * step}
            to={T.climb[0] + (value + 1) * step}
            last={value === entry.boosts}
            progress={progress}
          />
        ))}
      </span>
    </span>
  );
}

function TallyValue({
  value,
  from,
  to,
  last,
  progress,
}: {
  value: number;
  from: number;
  to: number;
  last: boolean;
  progress: MotionValue<number>;
}) {
  const opacity = useTransform(
    progress,
    last ? [from - 0.004, from] : [from - 0.004, from, to - 0.004, to],
    last ? [0, 1] : [0, 1, 1, 0],
  );

  return (
    <motion.span
      style={{ opacity }}
      className="absolute inset-0 tabular-nums text-brand"
    >
      {value}
    </motion.span>
  );
}

/**
 * The two lines that explain why the podium is worth racing for.
 *
 * The first is a caption on the podium, so it sits under it. The second
 * outlives the podium — by the time it lands the columns have gone — so it
 * takes the middle of the stage instead of talking from the bottom of an
 * empty one.
 */
function RaceLines({ progress }: { progress: MotionValue<number> }) {
  const boostOpacity = useTransform(
    progress,
    [T.boostLine[0], T.boostLine[1], T.reset[0], T.reset[1]],
    [0, 1, 1, 0],
  );
  const newOpacity = useTransform(
    progress,
    [T.ranking[0], T.ranking[1], T.closing[0], T.closing[0] + 0.015],
    [0, 1, 1, 0],
  );
  const newY = useTransform(progress, [T.ranking[0], T.ranking[1]], [22, 0]);

  return (
    <>
      <div className="pointer-events-none absolute inset-x-0 bottom-16 z-30 flex justify-center px-[var(--page-px)] text-center">
        <motion.p
          style={{ opacity: boostOpacity }}
          className="max-w-md text-[clamp(1.1rem,2.6vw,1.6rem)] font-semibold tracking-[-0.02em] text-text"
        >
          Ranked by active boosts.
        </motion.p>
      </div>

      <motion.div
        style={{ opacity: newOpacity, y: newY }}
        className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center px-[var(--page-px)] text-center"
      >
        <p className="text-[clamp(1.75rem,4.5vw,3.25rem)] font-semibold leading-[1.05] tracking-[-0.03em] text-text">
          See who’s
          <br />
          trending.
        </p>
      </motion.div>
    </>
  );
}

/* ----------------------------------------------------------------- closing */

function Closing({ progress }: { progress: MotionValue<number> }) {
  const opacity = useTransform(progress, [T.closing[0], T.closing[1]], [0, 1]);
  const y = useTransform(progress, [T.closing[0], T.closing[1]], [22, 0]);

  return (
    <motion.div
      style={{ opacity, y }}
      className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center px-[var(--page-px)] text-center"
    >
      <p className="text-[clamp(2rem,5.5vw,4rem)] font-bold leading-[1.02] tracking-[-0.04em] text-text">
        Some things are worth
        <br />
        discovering early.
      </p>
    </motion.div>
  );
}

/* ------------------------------------------------------------------ static */

/** The same signals for a reader who asked for less motion: all of them, still. */
function StaticScene({
  reel,
  compact,
}: {
  reel: SignalReel;
  compact: boolean;
}) {
  return (
    <div className="relative px-[var(--page-px)] py-24">
      <StaticStarfield count={compact ? 44 : 80} seed={0x5347} />

      <div className="relative mx-auto max-w-3xl">
        <p className="text-[clamp(1.75rem,4.5vw,3.25rem)] font-semibold leading-[1.05] tracking-[-0.03em] text-text-muted">
          Not just who&apos;s there.
        </p>
        <h2 className="mt-4 text-[clamp(2.75rem,8vw,6rem)] font-bold leading-[0.98] tracking-[-0.04em] text-text">
          What&apos;s happening.
        </h2>

        <div className="mt-14 grid gap-6 sm:grid-cols-2">
          {reel.hiring && (
            <div className="rounded-2xl border border-border/70 bg-bg-raised/40 p-6">
              <CardHead startup={reel.hiring.startup} />
              <div className="mt-5 flex flex-wrap gap-1.5">
                <StatusPills startup={{ is_hiring: true, is_raising: false }} />
              </div>
              <ul className="mt-4 flex flex-col gap-2">
                {reel.hiring.roles.map((role, i) => (
                  <li
                    key={`${role.title}-${i}`}
                    className="flex items-baseline justify-between gap-3 text-sm text-text"
                  >
                    <span className="truncate">{role.title}</span>
                    {role.area && (
                      <span className="shrink-0 text-[0.65rem] uppercase tracking-[0.18em] text-text-subtle">
                        {role.area}
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {reel.raising && (
            <div className="rounded-2xl border border-border/70 bg-bg-raised/40 p-6">
              <CardHead startup={reel.raising} />
              <div className="mt-5 flex flex-wrap gap-1.5">
                <StatusPills startup={{ is_hiring: false, is_raising: true }} />
              </div>
              <p className="mt-4 break-words text-3xl font-bold tracking-[-0.03em] text-text">
                {formatEuros(reel.raising.funding_ask)}
              </p>
            </div>
          )}
        </div>

        {reel.race.length > 0 && (
          <ol className="mt-14 flex flex-col gap-3">
            {reel.race.map((entry, i) => (
              <li
                key={entry.startup.id}
                className="flex items-center gap-3 rounded-xl border border-border/70 bg-bg-raised/40 px-4 py-3"
              >
                <span className="text-xs font-semibold tabular-nums text-text-subtle">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <Avatar entity={entry.startup} size={9} />
                <span className="flex-1 truncate text-sm text-text">
                  {entry.startup.name}
                </span>
                <span className="flex items-center gap-1 text-xs font-semibold text-brand">
                  <Rocket size={12} />
                  {entry.boosts}
                </span>
              </li>
            ))}
          </ol>
        )}

        <p className="mt-8 text-sm text-text-muted">
          Ranked by active boosts. See who’s trending.
        </p>

        <p className="mt-20 text-[clamp(2rem,5.5vw,4rem)] font-bold leading-[1.02] tracking-[-0.04em] text-text">
          Some things are worth discovering early.
        </p>
      </div>
    </div>
  );
}
