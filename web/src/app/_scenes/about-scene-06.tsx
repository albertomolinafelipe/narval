"use client";

import { useMemo, useState } from "react";
import {
  motion,
  useMotionValueEvent,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { BadgeCheck, Users, Rocket } from "lucide-react";
import type { Startup } from "@/lib/startup/profile";
import { useStartupsQuery } from "@/lib/api/use-startups-query";
import { Avatar } from "@/app/_components/shared/list-panel";
import { InstagramGradientIcon } from "@/app/_components/shared/instagram-icon";
import { BADGES, LOCKED_COUNT } from "@/app/badges/badges";
import { BadgeArt } from "@/app/badges/badge-art";
import { SceneStage, SCENE_LENGTH } from "./scene-stage";
import { useSceneEnv } from "./scene-env";
import { Starfield, StaticStarfield } from "./starfield";
import { buildTrustCase, type TrustCase } from "./trust-case";

/**
 * Scene 06 — Trust.
 *
 * Show only marks the profile actually holds. The podium uses active boosts
 * and the directory count includes only published profiles.
 *
 * The look-alike cards the scene opens on carry no names. The question is
 * "how would you tell?", and answering it with a real startup's name would
 * cast doubt on a company that has done nothing to deserve it.
 */

const DENSITY = {
  full: { podium: 3, lookalikes: 4, dust: 80 },
  compact: { podium: 3, lookalikes: 2, dust: 44 },
};

/**
 * The real badge records, so every name and one-liner in this scene is the one
 * the Badges page shows. Looked up by id rather than by position: the order of
 * the list is the hall's business, not this scene's.
 */
const DOMAIN = BADGES.find((b) => b.id === "domain");
const INSTAGRAM = BADGES.find((b) => b.id === "instagram");

const T = {
  /** Cards nobody can tell apart. */
  lookalikes: [0.02, 0.07],
  doubt: [0.08, 0.135],
  doubtOut: [0.175, 0.205],
  /** The answer, before any of the machinery. */
  proof: [0.19, 0.245],
  proofOut: [0.275, 0.3],

  /** One real profile: identity, then proof, then a card that reads solid. */
  card: [0.285, 0.335],
  domain: [0.34, 0.395],
  domainMark: [0.395, 0.425],
  social: [0.445, 0.49],
  socialMark: [0.49, 0.52],
  cardOut: [0.545, 0.575],

  /** The current ranking by active boosts. */
  podium: [0.56, 0.61],
  lift: [0.61, 0.645],
  medal: [0.65, 0.695],
  medalOut: [0.715, 0.745],

  versus: [0.73, 0.78],
  versusOut: [0.8, 0.825],

  published: [0.81, 0.85],
  fill: [0.835, 0.875],
  publishedOut: [0.885, 0.905],

  hall: [0.895, 0.935],
  locked: [0.925, 0.96],
  final: [0.965, 1],
} as const;

export function AboutScene06() {
  const { reduced, compact } = useSceneEnv();
  const { data: startups } = useStartupsQuery({ sort: "trending" });

  const density = compact ? DENSITY.compact : DENSITY.full;
  const trust = useMemo(
    () => buildTrustCase(startups ?? [], density.podium),
    [startups, density.podium],
  );
  const published = startups?.length;

  if (reduced) {
    return (
      <StaticScene trust={trust} published={published} compact={compact} />
    );
  }

  return (
    <SceneStage
      length={compact ? SCENE_LENGTH.productCompact : SCENE_LENGTH.product}
    >
      {(p) => (
        <div className="relative h-full w-full">
          <Starfield progress={p} count={density.dust} seed={0x5452} />

          <LookAlikes progress={p} count={density.lookalikes} />
          <Opening progress={p} />
          {trust.proven && (
            <Proven progress={p} trust={trust} startup={trust.proven} />
          )}
          <Ranking progress={p} trust={trust} compact={compact} />
          <Versus progress={p} />
          {published !== undefined && (
            <Published progress={p} published={published} />
          )}
          <Hall progress={p} compact={compact} />
          <Closing progress={p} />
        </div>
      )}
    </SceneStage>
  );
}

/* ------------------------------------------------------------- look-alikes */

/** Where the indistinguishable cards sit, as percentages from the centre. */
const SPOTS = [
  { x: -24, y: -16, blur: 3 },
  { x: 26, y: 14, blur: 4 },
  { x: -20, y: 20, blur: 5 },
  { x: 22, y: -20, blur: 4 },
] as const;

/**
 * Cards with nothing on them.
 *
 * They are the question in picture form: same shape, same weight, no way in.
 * The blanks are deliberate — a real name here would read as an accusation.
 */
function LookAlikes({
  progress,
  count,
}: {
  progress: MotionValue<number>;
  count: number;
}) {
  const opacity = useTransform(
    progress,
    [T.lookalikes[0], T.lookalikes[1], T.card[0], T.card[1]],
    [0, 1, 1, 0],
  );

  return (
    <motion.div
      aria-hidden
      style={{ opacity }}
      className="pointer-events-none absolute inset-0 z-10"
    >
      {SPOTS.slice(0, count).map((spot, i) => (
        <div
          key={i}
          style={{ left: `${50 + spot.x}%`, top: `${50 + spot.y}%` }}
          className="absolute -translate-x-1/2 -translate-y-1/2"
        >
          <div
            style={{ filter: `blur(${spot.blur}px)` }}
            className="flex w-44 items-center gap-3 rounded-xl border border-border/50 bg-bg-raised/40 p-3 max-md:w-36"
          >
            <span className="h-9 w-9 shrink-0 rounded-lg bg-brand-subtle/60" />
            <span className="flex min-w-0 flex-1 flex-col gap-1.5">
              <span className="block h-2 w-full rounded-full bg-text-subtle/30" />
              <span className="block h-2 w-2/3 rounded-full bg-text-subtle/20" />
            </span>
          </div>
        </div>
      ))}
    </motion.div>
  );
}

/* ---------------------------------------------------------------- openings */

function Opening({ progress }: { progress: MotionValue<number> }) {
  const doubtOpacity = useTransform(
    progress,
    [T.doubt[0], T.doubt[1], T.doubtOut[0], T.doubtOut[1]],
    [0, 1, 1, 0],
  );
  const doubtY = useTransform(progress, [T.doubt[0], T.doubtOut[1]], [20, -26]);

  const proofOpacity = useTransform(
    progress,
    [T.proof[0], T.proof[1], T.proofOut[0], T.proofOut[1]],
    [0, 1, 1, 0],
  );
  const proofY = useTransform(progress, [T.proof[0], T.proof[1]], [34, 0]);
  const proofBlur = useTransform(
    progress,
    [T.proof[0], T.proof[1]],
    ["blur(16px)", "blur(0px)"],
  );

  return (
    <div className="pointer-events-none absolute inset-0 z-30 flex flex-col items-center justify-center px-[var(--page-px)] text-center">
      <motion.p
        style={{ opacity: doubtOpacity, y: doubtY }}
        className="absolute text-[clamp(1.75rem,4.5vw,3.25rem)] font-semibold leading-[1.05] tracking-[-0.03em] text-text-muted"
      >
        How do you know
        <br />
        who&apos;s real?
      </motion.p>

      <motion.p
        style={{ opacity: proofOpacity, y: proofY, filter: proofBlur }}
        className="absolute text-[clamp(2.75rem,8vw,6rem)] font-bold leading-[0.98] tracking-[-0.04em] text-text"
      >
        Some things
        <br />
        need proof.
      </motion.p>
    </div>
  );
}

/* ----------------------------------------------------------- verification */

/**
 * The real profile, and the two marks arriving on it.
 *
 * The card opens soft and ends sharp: the blur runs off while the marks land,
 * so the reader sees proof doing something to the card rather than a label
 * being stuck on it.
 */
function Proven({
  progress,
  trust,
  startup,
}: {
  progress: MotionValue<number>;
  trust: TrustCase;
  startup: Startup;
}) {
  const opacity = useTransform(
    progress,
    [T.card[0], T.card[1], T.cardOut[0], T.cardOut[1]],
    [0, 1, 1, 0],
  );
  const y = useTransform(
    progress,
    [T.card[0], T.card[1], T.cardOut[0], T.cardOut[1]],
    [22, 0, 0, -22],
  );
  // Soft to solid, finishing on the last mark rather than on the first.
  const blur = useTransform(
    progress,
    [T.card[0], T.socialMark[1]],
    ["blur(7px)", "blur(0px)"],
  );
  // The lit border is its own layer, so the card's edge changes colour without
  // interpolating a token into a literal.
  const ring = useTransform(
    progress,
    [T.domainMark[0], T.socialMark[1]],
    [0, 1],
  );

  const place = startup.location?.split(",")[0]?.trim();

  return (
    <motion.div
      aria-hidden
      style={{ opacity, y }}
      className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center gap-9 px-[var(--page-px)]"
    >
      <motion.div
        style={{ filter: blur }}
        className="relative w-full max-w-sm rounded-2xl border border-border/60 bg-bg-raised/50 p-6 shadow-2xl backdrop-blur-sm"
      >
        <motion.span
          style={{ opacity: ring }}
          className="pointer-events-none absolute inset-0 rounded-2xl border border-brand/40"
        />

        <div className="relative flex items-center gap-3">
          <Avatar entity={startup} size={11} />
          <div className="min-w-0">
            <p className="flex items-center gap-1.5 text-base font-semibold text-text">
              <span className="truncate">{startup.name}</span>
              {startup.verified && (
                <Mark progress={progress} window={T.domainMark}>
                  <BadgeCheck size={15} className="shrink-0 text-brand" />
                </Mark>
              )}
              {startup.instagram_verified && (
                <Mark progress={progress} window={T.socialMark}>
                  <InstagramGradientIcon size={15} className="shrink-0" />
                </Mark>
              )}
            </p>
            <p className="truncate text-xs text-text-subtle">
              {[startup.industry, place].filter(Boolean).join(" · ")}
            </p>
          </div>
        </div>
      </motion.div>

      {/* Both chains live in the same slot, so the second replaces the first
          instead of pushing the card up the stage. */}
      <div className="relative h-40 w-full max-w-sm">
        {startup.verified && (
          <Chain
            progress={progress}
            window={T.domain}
            out={startup.instagram_verified ? T.social : T.cardOut}
            steps={[
              { label: "Startup", value: startup.name },
              { label: "Domain", value: trust.domain ?? undefined },
              { label: "Verify" },
            ]}
            result={DOMAIN?.name}
            blurb={DOMAIN?.blurb}
            icon={<BadgeCheck size={14} className="shrink-0 text-brand" />}
          />
        )}

        {startup.instagram_verified && (
          <Chain
            progress={progress}
            window={startup.verified ? T.social : [T.domain[0], T.social[1]]}
            out={T.cardOut}
            steps={[
              {
                label: "Social identity",
                value: trust.handle ? `@${trust.handle}` : undefined,
              },
              { label: "Verify" },
            ]}
            result={INSTAGRAM?.name}
            blurb={INSTAGRAM?.blurb}
            icon={<InstagramGradientIcon size={14} className="shrink-0" />}
          />
        )}
      </div>
    </motion.div>
  );
}

/** A mark landing on the name. */
function Mark({
  progress,
  window: [from, to],
  children,
}: {
  progress: MotionValue<number>;
  window: readonly [number, number];
  children: React.ReactNode;
}) {
  const opacity = useTransform(progress, [from, to], [0, 1]);
  const scale = useTransform(progress, [from, to], [0.4, 1]);

  return (
    <motion.span style={{ opacity, scale }} className="flex items-center">
      {children}
    </motion.span>
  );
}

interface Step {
  label: string;
  /** The real value this step is checking, when there is one to show. */
  value?: string;
}

/**
 * How a mark is earned, as rungs lighting in order and then the badge's own
 * one-line description. The steps say what was checked, not how — the reader
 * needs to know the claim was tested, not how the DNS record was read.
 */
function Chain({
  progress,
  window: [from, to],
  out,
  steps,
  result,
  blurb,
  icon,
}: {
  progress: MotionValue<number>;
  window: readonly [number, number];
  out: readonly [number, number];
  steps: Step[];
  result?: string;
  blurb?: string;
  icon: React.ReactNode;
}) {
  const opacity = useTransform(
    progress,
    [from, from + 0.012, out[0], out[0] + 0.02],
    [0, 1, 1, 0],
  );

  // The rungs share the window with the mark they lead to, so the last one
  // lights just as the badge lands on the card above.
  const span = (to - from) / (steps.length + 1);

  return (
    <motion.div
      style={{ opacity }}
      className="absolute inset-0 flex flex-col items-center gap-1.5"
    >
      {steps.map((step, i) => (
        <Rung
          key={step.label}
          step={step}
          first={i === 0}
          at={from + i * span}
          progress={progress}
        />
      ))}

      <Result
        at={from + steps.length * span}
        result={result}
        blurb={blurb}
        icon={icon}
        progress={progress}
      />
    </motion.div>
  );
}

function Rung({
  step,
  first,
  at,
  progress,
}: {
  step: Step;
  first: boolean;
  at: number;
  progress: MotionValue<number>;
}) {
  const opacity = useTransform(progress, [at, at + 0.012], [0.2, 1]);

  return (
    <>
      {!first && <span className="block h-2.5 w-px shrink-0 bg-border/60" />}
      <motion.span
        style={{ opacity }}
        className="flex items-baseline gap-2 whitespace-nowrap"
      >
        <span className="text-[0.6rem] font-medium uppercase tracking-[0.22em] text-text-subtle">
          {step.label}
        </span>
        {step.value && (
          <span className="max-w-44 truncate text-xs text-text-muted">
            {step.value}
          </span>
        )}
      </motion.span>
    </>
  );
}

function Result({
  at,
  result,
  blurb,
  icon,
  progress,
}: {
  at: number;
  result?: string;
  blurb?: string;
  icon: React.ReactNode;
  progress: MotionValue<number>;
}) {
  const opacity = useTransform(progress, [at, at + 0.015], [0, 1]);
  const scale = useTransform(progress, [at, at + 0.015], [0.9, 1]);

  return (
    <motion.span
      style={{ opacity, scale }}
      className="mt-2 flex flex-col items-center gap-1.5 text-center"
    >
      <span className="flex items-center gap-1.5 rounded-full border border-brand/40 bg-brand-subtle/40 px-3 py-1">
        {icon}
        <span className="text-xs font-semibold text-text">{result}</span>
      </span>
      {blurb && <span className="text-[0.7rem] text-text-subtle">{blurb}</span>}
    </motion.span>
  );
}

/* ------------------------------------------------------------------- ranking */

/** How tall the leader's column stands, in pixels. */
const COLUMN_MAX = 150;

function BoostArt() {
  return (
    <span
      aria-hidden
      className="flex h-28 w-28 items-center justify-center rounded-full border border-border bg-bg shadow-lg ring-1 ring-inset ring-white/40"
    >
      <Rocket size={56} className="text-brand" strokeWidth={1.5} />
    </span>
  );
}

function Ranking({
  progress,
  trust,
  compact,
}: {
  progress: MotionValue<number>;
  trust: TrustCase;
  compact: boolean;
}) {
  const podiumOpacity = useTransform(
    progress,
    [T.podium[0], T.podium[1], T.medal[0], T.medal[0] + 0.02],
    [0, 1, 1, 0],
  );

  const medalOpacity = useTransform(
    progress,
    [T.medal[0], T.medal[1], T.medalOut[0], T.medalOut[1]],
    [0, 1, 1, 0],
  );
  const medalScale = useTransform(progress, [T.medal[0], T.medal[1]], [0.7, 1]);
  const medalBlur = useTransform(
    progress,
    [T.medal[0], T.medal[1]],
    ["blur(10px)", "blur(0px)"],
  );

  const top = trust.podium[0]?.boosts ?? 0;

  return (
    <>
      {trust.podium.length > 0 && (
        <motion.div
          aria-hidden
          style={{ opacity: podiumOpacity }}
          className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center gap-6 px-[var(--page-px)]"
        >
          <div className="flex w-full max-w-md items-end justify-center gap-3 md:gap-5">
            {trust.podium.map((entry, i) => (
              <Column
                key={entry.startup.id}
                entry={entry}
                position={i + 1}
                top={top}
                compact={compact}
                progress={progress}
              />
            ))}
          </div>
          <p className="text-[0.65rem] font-medium uppercase tracking-[0.22em] text-text-subtle">
            Active boosts
          </p>
        </motion.div>
      )}

      <motion.div
        style={{ opacity: medalOpacity }}
        className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center gap-5 px-[var(--page-px)]"
      >
        <motion.span
          style={{ scale: medalScale, filter: medalBlur }}
          className="block max-md:scale-75"
        >
          <BoostArt />
        </motion.span>
        <span className="flex flex-col items-center gap-2 text-center">
          <span className="text-[clamp(1.35rem,3.4vw,2.1rem)] font-semibold tracking-[-0.03em] text-text">
            Trending now
          </span>
          <span className="text-xs text-text-subtle">
            Ranked by active boosts
          </span>
        </span>
      </motion.div>
    </>
  );
}

function Column({
  entry,
  position,
  top,
  compact,
  progress,
}: {
  entry: TrustCase["podium"][number];
  position: number;
  top: number;
  compact: boolean;
  progress: MotionValue<number>;
}) {
  const reach = top > 0 ? entry.boosts / top : 0;

  const height = useTransform(
    progress,
    [T.podium[0], T.podium[1]],
    [6, Math.max(6, COLUMN_MAX * reach)],
  );
  // Only the leader lifts, and only once the columns have settled.
  const lift = useTransform(
    progress,
    [T.lift[0], T.lift[1]],
    [0, position === 1 ? -22 : 0],
  );

  return (
    <motion.div
      style={{ y: lift }}
      className="flex flex-1 flex-col items-center justify-end gap-2"
    >
      <Avatar entity={entry.startup} size={compact ? 8 : 10} />
      <p className="max-w-full truncate text-center text-[0.7rem] font-medium text-text">
        {entry.startup.name}
      </p>
      <span className="flex items-center gap-1 text-xs font-semibold tabular-nums text-brand">
        <Rocket size={12} />
        {entry.boosts}
      </span>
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

/* ------------------------------------------------------------------ versus */

/** The distinction the whole scene turns on, told with the two real marks. */
function Versus({ progress }: { progress: MotionValue<number> }) {
  const opacity = useTransform(
    progress,
    [T.versus[0], T.versus[0] + 0.02, T.versusOut[0], T.versusOut[1]],
    [0, 1, 1, 0],
  );

  return (
    <motion.div
      style={{ opacity }}
      className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center px-[var(--page-px)]"
    >
      <div className="flex w-full max-w-3xl items-stretch justify-center gap-10 max-md:flex-col max-md:gap-8">
        <Half
          progress={progress}
          at={T.versus[0]}
          head="Proof"
          tail="is verified."
        >
          <BadgeCheck size={52} className="text-brand" strokeWidth={1.5} />
        </Half>

        <span
          aria-hidden
          className="w-px shrink-0 bg-border/60 max-md:h-px max-md:w-full"
        />

        <Half
          progress={progress}
          at={T.versus[0] + (T.versus[1] - T.versus[0]) * 0.5}
          head="Recognition"
          tail="is earned."
        >
          <span className="block scale-[0.46]">
            <BoostArt />
          </span>
        </Half>
      </div>
    </motion.div>
  );
}

function Half({
  progress,
  at,
  head,
  tail,
  children,
}: {
  progress: MotionValue<number>;
  at: number;
  head: string;
  tail: string;
  children: React.ReactNode;
}) {
  const opacity = useTransform(progress, [at, at + 0.025], [0, 1]);
  const y = useTransform(progress, [at, at + 0.025], [18, 0]);

  return (
    <motion.div
      style={{ opacity, y }}
      className="flex flex-1 flex-col items-center gap-5 text-center"
    >
      <span className="flex h-14 items-center justify-center">{children}</span>
      <span>
        <span className="block text-[clamp(1.6rem,4vw,2.6rem)] font-bold leading-[1.05] tracking-[-0.04em] text-text">
          {head}
        </span>
        <span className="mt-1 block text-[clamp(1rem,2.4vw,1.4rem)] font-medium tracking-[-0.02em] text-text-muted">
          {tail}
        </span>
      </span>
    </motion.div>
  );
}

/* --------------------------------------------------------- published count */

/** Keep the animated grid bounded, but always show the full directory count. */
const GRID_SIZE = 50;

function Published({
  progress,
  published,
}: {
  progress: MotionValue<number>;
  published: number;
}) {
  const opacity = useTransform(
    progress,
    [
      T.published[0],
      T.published[0] + 0.02,
      T.publishedOut[0],
      T.publishedOut[1],
    ],
    [0, 1, 1, 0],
  );
  const headOpacity = useTransform(
    progress,
    [T.published[0], T.published[1]],
    [0, 1],
  );
  const headY = useTransform(
    progress,
    [T.published[0], T.published[1]],
    [16, 0],
  );

  const taken = Math.min(GRID_SIZE, published);

  return (
    <motion.div
      style={{ opacity }}
      className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center gap-7 px-[var(--page-px)] text-center"
    >
      <motion.span
        style={{ opacity: headOpacity, y: headY }}
        className="flex flex-col items-center gap-3"
      >
        <Users size={34} className="text-brand" strokeWidth={1.5} />
        <span className="text-[clamp(1.75rem,4.5vw,3rem)] font-bold leading-[1.05] tracking-[-0.04em] text-text">
          Published startups
        </span>
      </motion.span>

      <span className="flex flex-col items-center gap-2.5">
        <span className="grid grid-cols-10 gap-1">
          {Array.from({ length: GRID_SIZE }, (_, i) =>
            i < taken ? (
              <Slot
                key={i}
                order={taken > 1 ? i / (taken - 1) : 0}
                progress={progress}
              />
            ) : (
              <span
                key={i}
                className="block h-4 w-4 rounded-[0.25rem] border border-border/60 max-md:h-3.5 max-md:w-3.5"
              />
            ),
          )}
        </span>
      </span>

      <span className="text-sm text-text-muted">
        <span className="font-semibold tabular-nums text-text">
          {published}
        </span>{" "}
        in the directory
      </span>
    </motion.div>
  );
}

/** One slot already taken, filling in the order they were published. */
function Slot({
  order,
  progress,
}: {
  order: number;
  progress: MotionValue<number>;
}) {
  const start = T.fill[0] + order * (T.fill[1] - T.fill[0] - 0.01);
  const opacity = useTransform(progress, [start, start + 0.01], [0, 1]);

  return (
    <span className="relative block h-4 w-4 rounded-[0.25rem] border border-border/60 max-md:h-3.5 max-md:w-3.5">
      <motion.span
        style={{ opacity }}
        className="absolute inset-0 rounded-[0.2rem] bg-brand"
      />
    </span>
  );
}

/* -------------------------------------------------------------------- hall */

/** The badge collection, assembled. */
function Hall({
  progress,
  compact,
}: {
  progress: MotionValue<number>;
  compact: boolean;
}) {
  const opacity = useTransform(progress, [T.hall[0], T.hall[0] + 0.02], [0, 1]);
  // The case stays behind the closing line, dimmed, and steps up out of the
  // middle of the stage so the line lands in clear space rather than across
  // the badge labels.
  const dim = useTransform(progress, [T.final[0], T.final[1]], [1, 0.15]);
  // A phone stacks the case taller against a narrower line, so it has further
  // to travel before the two stop sharing the middle of the stage.
  const rise = useTransform(
    progress,
    [T.final[0], T.final[1]],
    [0, compact ? -215 : -170],
  );

  // Hover belongs to the badges, not to the whole stage, and only once the
  // case is actually on screen — an invisible layer must never take a pointer.
  const [live, setLive] = useState(false);
  useMotionValueEvent(progress, "change", (p) => setLive(p > T.hall[0]));

  return (
    <motion.div
      style={{ opacity: dim, y: rise }}
      className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center px-[var(--page-px)]"
    >
      <motion.div
        style={{ opacity }}
        className="flex flex-col items-center gap-7"
      >
        <div className="flex items-start justify-center gap-7 max-md:gap-1">
          {BADGES.map((badge, i) => (
            <Medal
              key={badge.id}
              badge={badge}
              order={i / Math.max(1, BADGES.length - 1)}
              live={live}
              progress={progress}
            />
          ))}
        </div>

        {LOCKED_COUNT > 0 && <LockedCase live={live} progress={progress} />}
      </motion.div>
    </motion.div>
  );
}

function Medal({
  badge,
  order,
  live,
  progress,
}: {
  badge: (typeof BADGES)[number];
  order: number;
  live: boolean;
  progress: MotionValue<number>;
}) {
  const start = T.hall[0] + order * (T.hall[1] - T.hall[0] - 0.02);

  const opacity = useTransform(progress, [start, start + 0.02], [0, 1]);
  const scale = useTransform(progress, [start, start + 0.02], [0.82, 1]);
  const blur = useTransform(
    progress,
    [start, start + 0.02],
    ["blur(6px)", "blur(0px)"],
  );

  return (
    <motion.div
      style={{ opacity, scale, pointerEvents: live ? "auto" : "none" }}
      className="group flex flex-col items-center gap-3 max-md:w-[22vw]"
    >
      <motion.span
        style={{ filter: blur }}
        className="block scale-[0.72] transition duration-300 group-hover:scale-[0.78] max-md:scale-[0.46]"
      >
        <BadgeArt art={badge.art} />
      </motion.span>
      <span className="max-w-28 text-center text-[0.65rem] font-medium uppercase tracking-[0.18em] text-text-muted transition duration-300 group-hover:text-text">
        {badge.name}
        {badge.preview && " · Preview"}
      </span>
    </motion.div>
  );
}

function LockedCase({
  live,
  progress,
}: {
  live: boolean;
  progress: MotionValue<number>;
}) {
  return (
    <div className="flex max-w-[13.5rem] flex-wrap justify-center gap-2 max-md:max-w-[9.5rem]">
      {Array.from({ length: LOCKED_COUNT }, (_, i) => (
        <LockedTile
          key={i}
          order={i / Math.max(1, LOCKED_COUNT - 1)}
          live={live}
          progress={progress}
        />
      ))}
    </div>
  );
}

function LockedTile({
  order,
  live,
  progress,
}: {
  order: number;
  live: boolean;
  progress: MotionValue<number>;
}) {
  const start = T.locked[0] + order * (T.locked[1] - T.locked[0] - 0.012);
  const opacity = useTransform(progress, [start, start + 0.012], [0, 1]);

  // The glow answers the scroll rather than a clock, and each tile answers at
  // its own point, so the row breathes without anything animating on a timer.
  const glow = useTransform(
    progress,
    [start, start + 0.02, start + 0.05, 1],
    [0, 0.5, 0.12, 0.2],
  );

  return (
    <motion.span
      style={{ opacity, pointerEvents: live ? "auto" : "none" }}
      className="group relative flex h-9 w-9 items-center justify-center rounded-full border border-dashed border-border/70 transition duration-300 hover:border-brand/50"
    >
      <motion.span
        aria-hidden
        style={{ opacity: glow }}
        className="absolute inset-0 rounded-full bg-brand/20 blur-md"
      />
      <span className="relative text-[0.7rem] text-text-subtle transition duration-300 group-hover:text-text-muted">
        ?
      </span>
    </motion.span>
  );
}

/* ----------------------------------------------------------------- closing */

function Closing({ progress }: { progress: MotionValue<number> }) {
  const opacity = useTransform(progress, [T.final[0], T.final[1]], [0, 1]);
  const y = useTransform(progress, [T.final[0], T.final[1]], [22, 0]);

  return (
    <motion.div
      style={{ opacity, y }}
      className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center px-[var(--page-px)] text-center"
    >
      <p className="text-[clamp(2rem,5.5vw,4rem)] font-bold leading-[1.02] tracking-[-0.04em] text-text">
        Build something
        <br />
        worth recognizing.
      </p>
    </motion.div>
  );
}

/* ------------------------------------------------------------------ static */

/** The same case for a reader who asked for less motion: every label, still. */
function StaticScene({
  trust,
  published,
  compact,
}: {
  trust: TrustCase;
  published: number | undefined;
  compact: boolean;
}) {
  return (
    <div className="relative px-[var(--page-px)] py-24">
      <StaticStarfield count={compact ? 44 : 80} seed={0x5452} />

      <div className="relative mx-auto max-w-3xl">
        <p className="text-[clamp(1.75rem,4.5vw,3.25rem)] font-semibold leading-[1.05] tracking-[-0.03em] text-text-muted">
          How do you know who&apos;s real?
        </p>
        <h2 className="mt-4 text-[clamp(2.75rem,8vw,6rem)] font-bold leading-[0.98] tracking-[-0.04em] text-text">
          Some things need proof.
        </h2>

        {trust.proven && (
          <div className="mt-14 rounded-2xl border border-brand/40 bg-bg-raised/40 p-6">
            <div className="flex items-center gap-3">
              <Avatar entity={trust.proven} size={11} />
              <div className="min-w-0">
                <p className="flex items-center gap-1.5 text-base font-semibold text-text">
                  <span className="truncate">{trust.proven.name}</span>
                  {trust.proven.verified && (
                    <BadgeCheck size={15} className="shrink-0 text-brand" />
                  )}
                  {trust.proven.instagram_verified && (
                    <InstagramGradientIcon size={15} className="shrink-0" />
                  )}
                </p>
                <p className="truncate text-xs text-text-subtle">
                  {[
                    trust.proven.industry,
                    trust.proven.location?.split(",")[0]?.trim(),
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
              </div>
            </div>

            <dl className="mt-5 flex flex-col gap-3 text-sm">
              {trust.domain && (
                <div className="flex items-baseline justify-between gap-3">
                  <dt className="text-text-muted">
                    {DOMAIN?.name} — {DOMAIN?.blurb}
                  </dt>
                  <dd className="shrink-0 text-text-subtle">{trust.domain}</dd>
                </div>
              )}
              {trust.handle && (
                <div className="flex items-baseline justify-between gap-3">
                  <dt className="text-text-muted">
                    {INSTAGRAM?.name} — {INSTAGRAM?.blurb}
                  </dt>
                  <dd className="shrink-0 text-text-subtle">@{trust.handle}</dd>
                </div>
              )}
            </dl>
          </div>
        )}

        {trust.podium.length > 0 && (
          <ol className="mt-10 flex flex-col gap-3">
            {trust.podium.map((entry, i) => (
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
                <span className="flex items-center gap-1 text-xs font-semibold tabular-nums text-brand">
                  <Rocket size={12} />
                  {entry.boosts}
                </span>
              </li>
            ))}
          </ol>
        )}

        <div className="mt-6 flex flex-col items-start gap-3">
          <span className="block scale-90 origin-left">
            <BoostArt />
          </span>
          <span className="text-sm font-semibold text-text">
            Ranked by active boosts
          </span>
        </div>

        <p className="mt-16 text-[clamp(1.6rem,4vw,2.6rem)] font-bold leading-[1.05] tracking-[-0.04em] text-text">
          Proof is verified. Recognition is earned.
        </p>

        {published !== undefined && (
          <div className="mt-14">
            <h3 className="flex items-center gap-2 text-lg font-semibold text-text">
              <Users size={18} className="text-brand" />
              Published startups
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-text-muted">
              <span className="font-semibold tabular-nums text-text">
                {published}
              </span>{" "}
              in the directory
            </p>
          </div>
        )}

        <div className="mt-14 flex flex-wrap items-start gap-8">
          {BADGES.map((badge) => (
            <div key={badge.id} className="flex flex-col items-center gap-3">
              <span className="block scale-90">
                <BadgeArt art={badge.art} />
              </span>
              <span className="max-w-28 text-center text-[0.65rem] font-medium uppercase tracking-[0.18em] text-text-muted">
                {badge.name}
                {badge.preview && " · Preview"}
              </span>
            </div>
          ))}
        </div>

        {LOCKED_COUNT > 0 && (
          <div className="mt-8 flex flex-wrap gap-2">
            {Array.from({ length: LOCKED_COUNT }, (_, i) => (
              <span
                key={i}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-dashed border-border/70 text-[0.7rem] text-text-subtle"
              >
                ?
              </span>
            ))}
          </div>
        )}

        <p className="mt-20 text-[clamp(2rem,5.5vw,4rem)] font-bold leading-[1.02] tracking-[-0.04em] text-text">
          Build something worth recognizing.
        </p>
      </div>
    </div>
  );
}
