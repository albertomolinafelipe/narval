"use client";

import { useState, useMemo, type ReactNode } from "react";
import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import {
  ArrowUpRight,
  BarChart3,
  Building2,
  CalendarDays,
  ChevronRight,
  Code2,
  Database,
  FileText,
  Handshake,
  Lock,
  Mail,
  MapPin,
  Palette,
  PenLine,
  Rocket,
  Settings2,
  Tag,
  TrendingUp,
  Users,
  Wifi,
} from "lucide-react";
import { Avatar } from "@/app/_components/shared/list-panel";
import { StartupName } from "@/app/_components/shared/startup-name";
import { useStartupsQuery } from "@/lib/api/use-startups-query";
import { startupPath } from "@/lib/startup-url";
import { roleLabel } from "@/lib/startup/roles";
import type { OpenRole } from "@/lib/startup/profile";
import { formatEuros } from "@/lib/startup/money";
import { formatLocation } from "@/lib/startup/location";
import { FUNDING_ROUNDS, ROLE_AREAS } from "@/lib/enums";
import type { FundingRound, RoleArea } from "@/lib/startup/profile";
import {
  listOpportunities,
  listLocations,
  countStartups,
  countByStage,
  totalFundingAsk,
  sortOpportunities,
  OPPORTUNITY_SORTS,
  type Opportunity,
  type OpportunitySort,
} from "@/lib/startup/opportunities";

/**
 * The stages the tabs offer. A bridge is an extension of a round rather than a
 * rung on the ladder, so it gets no tab of its own; those rounds are still
 * listed, under "All rounds".
 */
const TAB_STAGES = FUNDING_ROUNDS.filter((round) => round !== "bridge");

const SORT_LABELS: Record<OpportunitySort, string> = {
  recent: "Most recent",
  "amount-desc": "Highest amount",
  "amount-asc": "Lowest amount",
  boosted: "Most boosted",
};

/** Past this many rows the stagger would out-run the reader's attention. */
const MAX_STAGGERED = 12;

/**
 * Talent and Raising are separate pages because they answer separate
 * questions for separate readers. The board is shared so the two stay
 * identical in everything but the colour, the words and what they list.
 */
export type BoardKind = "talent" | "raising";

/** Stored values are lowercase and hyphenated; the display is not. */
function roundLabel(round: string): string {
  const [head = "", ...rest] = round.split("-");
  const title = head.charAt(0).toUpperCase() + head.slice(1);
  // "series-a" is a name plus a letter ("Series A"); "pre-seed" keeps its hyphen.
  return rest.length > 0 && rest.every((part) => part.length === 1)
    ? [title, ...rest.map((part) => part.toUpperCase())].join(" ")
    : [title, ...rest].join("-");
}

/**
 * The pill's colour follows the ladder rather than the individual stage:
 * friends-and-angels money reads in the page's own green, institutional
 * rounds in brand blue. Anything else stays neutral.
 */
function stageTone(stage: string): string {
  if (stage.startsWith("series")) return "bg-brand-subtle text-brand-text";
  if (stage === "pre-seed" || stage === "seed")
    return "bg-raise-subtle text-raise-text";
  return "bg-bg-subtle text-text-muted";
}

function StagePill({
  stage,
  label,
  className = "",
}: {
  stage: string;
  label: string;
  className?: string;
}) {
  return (
    <span
      className={`truncate rounded-full px-2 py-0.5 text-[0.6875rem] font-medium ${stageTone(stage)} ${className}`}
    >
      {label}
    </span>
  );
}

/** Role facts read as metadata beside the startup, not as their own controls. */
/**
 * A role's own facts — what it does, how much of a week it takes, and from
 * where. Each keeps its icon down the list, so a reader can pick out the one
 * they care about without reading the words.
 */
const AREA_ICONS: Record<string, LucideIcon> = {
  engineering: Code2,
  design: Palette,
  growth: BarChart3,
  sales: Handshake,
  operations: Settings2,
  content: PenLine,
  data: Database,
  other: Tag,
};

const PLACE_ICONS: Record<string, LucideIcon> = {
  remote: Wifi,
  hybrid: MapPin,
  "on-site": Building2,
};

function roleFacts(role: OpenRole): { label: string; Icon: LucideIcon }[] {
  const facts: { label: string; Icon: LucideIcon }[] = [];
  if (role.area)
    facts.push({
      label: roleLabel(role.area),
      Icon: AREA_ICONS[role.area] ?? Tag,
    });
  if (role.commitment)
    facts.push({ label: roleLabel(role.commitment), Icon: CalendarDays });
  if (role.place)
    facts.push({
      label: roleLabel(role.place),
      Icon: PLACE_ICONS[role.place] ?? MapPin,
    });
  return facts;
}

/** What an application's mail says it is about, so a founder can sort them. */
function mailtoForRole(contact: string, role: string, name: string): string {
  const subject = `${role || "Open role"} at ${name} — via Narval`;
  return `mailto:${contact}?subject=${encodeURIComponent(subject)}`;
}

/** One of those facts. Sits above the row's stretched link only to keep its
 *  own hover; it goes nowhere of its own. */
function RoleFact({ label, Icon }: { label: string; Icon: LucideIcon }) {
  return (
    <span className="flex shrink-0 items-center gap-1.5 rounded-lg border border-border/60 bg-bg-subtle/70 px-2.5 py-1.5 text-xs font-medium text-text-muted">
      <Icon size={13} className="shrink-0 text-text-subtle" />
      {label}
    </span>
  );
}

function MetaTag({ label }: { label: string }) {
  return (
    <span className="max-w-full truncate rounded-full bg-bg-subtle px-2 py-0.5 text-[0.65rem] font-medium text-text-muted">
      {label}
    </span>
  );
}

/**
 * One of the two documents an investor asks for. The chip says whether the
 * startup has one; the document itself never passes through Narval, so asking
 * goes through the startup's own contact.
 */
function DocChip({
  label,
  has,
  icon,
}: {
  label: string;
  has?: boolean | null;
  icon: ReactNode;
}) {
  const available = !!has;
  const tone = available
    ? "border-raise/30 bg-raise-subtle/50"
    : "border-border/60 bg-bg-subtle/60";
  const state = available ? "Available" : "Not shared";

  const body = (
    <>
      <span
        className={`shrink-0 ${available ? "text-raise-text" : "text-text-subtle"}`}
      >
        {available ? icon : <Lock size={14} />}
      </span>
      <span className="flex min-w-0 flex-col leading-tight">
        <span className="truncate text-[0.7rem] font-semibold text-text">
          {label}
        </span>
        <span
          className={`truncate text-[0.7rem] ${available ? "text-raise-text" : "text-text-muted"}`}
        >
          {state}
        </span>
      </span>
    </>
  );

  return (
    <span
      className={`flex w-34 items-center gap-2 rounded-lg border px-2.5 py-1.5 ${tone}`}
    >
      {body}
    </span>
  );
}

function OpportunityRow({
  item,
  index,
  animate,
}: {
  item: Opportunity;
  index: number;
  /** Only the list's first paint animates — see the caller for why. */
  animate: boolean;
}) {
  const { startup } = item;
  const isRole = item.kind === "role";

  // A round row leads with the startup, because the money has a column of its
  // own on the right; an opening leads with the role it is offering.
  const headline = isRole ? (item.role?.title ?? "Open to talent") : null;
  const amount = isRole ? null : formatEuros(startup.funding_ask);
  const stage =
    !isRole && startup.current_round ? roundLabel(startup.current_round) : null;

  const facts = isRole && item.role ? roleFacts(item.role) : [];
  const contact = isRole ? startup.contact_talent : startup.contact_funding;

  // The after: hairline is inset, the way a grouped list separates its rows.
  return (
    <li
      className={`relative after:pointer-events-none after:absolute after:bottom-0 after:left-4 after:right-4 after:h-px after:bg-border/50 last:after:hidden ${
        animate ? "row-enter" : ""
      }`}
      style={
        animate
          ? { animationDelay: `${Math.min(index, MAX_STAGGERED) * 35}ms` }
          : undefined
      }
    >
      <div className="group flex items-center gap-3.5 px-4 py-3.5 transition-colors duration-200 hover:bg-bg-subtle/70">
        {/* The link stretches over the whole row, so anything that is not a
            link of its own still opens the profile. The document chips opt
            back out by sitting above it. */}
        <Link
          href={startupPath(startup, "opportunities")}
          className="flex min-w-0 flex-1 items-center gap-3.5 after:absolute after:inset-0"
        >
          <div className="shrink-0 transition-transform duration-300 ease-out group-hover:scale-[1.06]">
            <Avatar entity={startup} size={11} />
          </div>

          {/* Who is offering. On Talent it holds a column of its own, so the
              role titles start on one line down the list. */}
          <div
            className={`flex min-w-0 flex-col gap-1 ${
              isRole ? "flex-1 md:w-52 md:flex-none" : "flex-1"
            }`}
          >
            {/* On a phone the role leads, because that is what is being
                scanned; the column beside it only exists from md up. */}
            {isRole && (
              <span className="truncate text-[0.9375rem] font-semibold tracking-[-0.01em] text-text md:hidden">
                {headline}
              </span>
            )}

            <span className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
              <StartupName
                startup={startup}
                size={13}
                className={
                  isRole
                    ? "text-xs text-text-muted md:text-[0.9375rem] md:font-semibold md:tracking-[-0.01em] md:text-text"
                    : "text-[0.9375rem] font-semibold tracking-[-0.01em] text-text"
                }
              />
            </span>

            <span className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 text-xs text-text-muted">
              {startup.location && (
                <span className="flex min-w-0 items-center gap-1">
                  <MapPin size={11} className="shrink-0" />
                  <span className="truncate">
                    {formatLocation(startup.location)}
                  </span>
                </span>
              )}
              {startup.industry && isRole && (
                <span className="max-md:hidden">{startup.industry}</span>
              )}
              {stage && (
                <StagePill
                  stage={startup.current_round ?? ""}
                  label={stage}
                  className="sm:hidden"
                />
              )}
              {/* On a phone the role's facts ride along here, where the row
                  has no room for a column of its own. */}
              {facts.map(({ label }) => (
                <span key={label} className="md:hidden">
                  <MetaTag label={label} />
                </span>
              ))}
            </span>
          </div>

          {/* The role itself: the reason the row is on this page. */}
          {isRole && (
            <>
              <span
                aria-hidden
                className="h-9 w-px shrink-0 bg-border/60 max-md:hidden"
              />
              <span className="hidden min-w-0 flex-1 items-center md:flex">
                <span className="truncate text-[0.9375rem] font-semibold tracking-[-0.01em] text-text">
                  {headline}
                </span>
              </span>
            </>
          )}

          {/* What the startup does, in its own words, beside what it is asking
            for. Dropped on narrow screens, where the ask comes first. */}
          {!isRole && (
            <div className="hidden min-w-0 flex-[1.3] items-center gap-3 md:flex">
              <span className="min-w-0 flex-1 truncate text-sm text-text-muted">
                {startup.tagline}
              </span>
              {/* A column of its own, so the sectors line up down the list
                however long the line beside them runs. */}
              <span className="flex w-24 shrink-0 justify-start overflow-hidden">
                {startup.industry && <MetaTag label={startup.industry} />}
              </span>
            </div>
          )}
        </Link>

        {isRole && facts.length > 0 && (
          <div className="hidden shrink-0 items-center gap-2 pl-2 md:flex">
            {facts.map(({ label, Icon }) => (
              <RoleFact key={label} label={label} Icon={Icon} />
            ))}
          </div>
        )}

        {/* The row's one action. Above the stretched link, because it writes
            to the startup instead of opening it. */}
        {isRole && contact && (
          <a
            href={mailtoForRole(contact, headline ?? "", startup.name)}
            aria-label={`Apply for ${headline ?? "this role"} at ${startup.name}`}
            className="relative z-10 flex shrink-0 items-center gap-1.5 rounded-lg bg-brand-subtle px-2.5 py-2 text-xs font-semibold text-brand-text transition-colors hover:bg-brand hover:text-brand-fg sm:px-3"
          >
            {/* The word is dropped on a phone, where the row needs the
                space more than the button needs a label. */}
            <span className="max-sm:hidden">Apply</span>
            <ArrowUpRight size={14} />
          </a>
        )}

        {!isRole && (
          <div className="flex shrink-0 items-center gap-3 pl-2 sm:gap-4 sm:pl-4">
            {/* A rule and a fixed width give the figures a column of their own,
                so they line up down the list whatever else a row carries. */}
            <span aria-hidden className="h-8 w-px bg-border/60 max-sm:hidden" />
            <span
              title={amount ?? undefined}
              className="w-16 truncate text-right text-base font-semibold tracking-[-0.01em] tabular-nums text-text sm:w-24 sm:text-lg"
            >
              {amount}
            </span>

            {/* Its own column, so the pills start on one line down the list.
                Too little room for that on a phone, where it rides along with
                the location instead. */}
            <span className="hidden w-20 justify-start sm:flex">
              {stage && (
                <StagePill stage={startup.current_round ?? ""} label={stage} />
              )}
            </span>
          </div>
        )}

        {/* Only where the row can carry them without starving the line that
            says what the startup does. Narrower than that, the profile is
            one click away and has both. */}
        {!isRole && (
          <div className="hidden shrink-0 items-center gap-2 pl-2 xl:flex">
            <DocChip
              label="Pitch deck"
              has={startup.has_pitch_deck}
              icon={<FileText size={14} />}
            />
            <DocChip
              label="Financial info"
              has={startup.has_financials}
              icon={<BarChart3 size={14} />}
            />
          </div>
        )}

        {/* A round's row writes through the profile, so it only marks that an
            address exists. The slot is always there, so one startup without
            one does not shift the row beside it. */}
        {!isRole && (
          <span
            className="hidden w-4 shrink-0 justify-center text-text-subtle sm:flex"
            title={contact ?? undefined}
          >
            {contact && <Mail size={13} />}
          </span>
        )}

        {/* The affordance appears on approach instead of sitting on every row */}
        <ChevronRight
          size={16}
          aria-hidden
          className="shrink-0 text-text-subtle opacity-0 transition-all duration-200 group-hover:translate-x-0.5 group-hover:opacity-100 max-md:hidden"
        />
      </div>
    </li>
  );
}

/**
 * One stage of the funding ladder. Tabs rather than a dropdown because the
 * stages are few, the counts are worth seeing without opening anything, and
 * which stage you are looking at should stay on screen.
 */
function StageTab({
  active,
  count,
  label,
  onClick,
}: {
  active: boolean;
  count: number;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`shrink-0 rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
        active
          ? "bg-raise text-raise-fg"
          : count === 0
            ? "text-text-subtle hover:text-text-muted"
            : "text-text-muted hover:bg-raise-subtle/60 hover:text-text"
      }`}
    >
      {label} <span className="tabular-nums opacity-70">({count})</span>
    </button>
  );
}

/** A headline figure in a board's banner, read before any single row. */
function Stat({
  icon,
  value,
  label,
  hint,
  tone,
}: {
  icon: ReactNode;
  value: string;
  label: string;
  hint?: string;
  /** The board's colour, so the banner reads as one thing. */
  tone: string;
}) {
  return (
    <div
      title={hint}
      className="flex items-center gap-3 rounded-xl border border-border/60 bg-bg/80 px-4 py-3 shadow-sm backdrop-blur-sm"
    >
      <span
        className={`flex size-8 shrink-0 items-center justify-center rounded-lg ${tone}`}
      >
        {icon}
      </span>
      <span className="flex flex-col">
        <span className="text-lg font-semibold leading-tight tracking-[-0.01em] tabular-nums text-text">
          {value}
        </span>
        <span className="text-xs text-text-muted">{label}</span>
      </span>
    </div>
  );
}

const COPY: Record<
  BoardKind,
  {
    title: string;
    blurb: string;
    icon: ReactNode;
    emptyTitle: string;
    emptyBody: string;
  }
> = {
  talent: {
    title: "Talent",
    blurb:
      "Who the startups here are hiring — the roles they are looking to fill right now.",
    icon: <Users size={16} />,
    emptyTitle: "No one is hiring yet",
    emptyBody: "No startup on Narval is looking for crew right now.",
  },
  raising: {
    title: "Raising",
    blurb: "Who is raising capital — the rounds they have open right now.",
    icon: <TrendingUp size={16} />,
    emptyTitle: "No one is raising yet",
    emptyBody: "No startup on Narval has an open round right now.",
  },
};

export default function OpportunityBoard({ kind }: { kind: BoardKind }) {
  const talent = kind === "talent";
  const copy = COPY[kind];

  // Each board filters by the one closed list its own rows carry: an opening
  // has an area, a round has a stage. Neither applies to the other.
  const [area, setArea] = useState<RoleArea | "">("");
  const [stage, setStage] = useState<FundingRound | "">("");
  // Location is a fact about the startup, so both boards filter by it.
  const [place, setPlace] = useState("");
  const [sort, setSort] = useState<OpportunitySort>("recent");
  // The stagger belongs to the list arriving. Once a filter moves, rows are
  // coming and going rather than landing, and replaying it reads as a flicker.
  const [listSettled, setListSettled] = useState(false);

  const {
    data: startups = [],
    isLoading,
    isError,
    refetch,
  } = useStartupsQuery({
    refetchOnMount: "always",
  });

  // Options come from the board's own rows before its other filters run, so
  // the list of places stays put while a reader tries areas or stages.
  const everywhere = useMemo(
    () => listOpportunities(startups, { roles: talent, rounds: !talent }),
    [startups, talent],
  );
  const places = useMemo(() => listLocations(everywhere), [everywhere]);

  // Tab counts answer "what would this tab show", so they see every filter
  // except the stage the tabs themselves set.
  const beforeStage = useMemo(
    () =>
      listOpportunities(startups, {
        roles: false,
        rounds: true,
        locations: place ? [place] : [],
      }),
    [startups, place],
  );
  const stageCounts = useMemo(() => countByStage(beforeStage), [beforeStage]);

  const items = useMemo(() => {
    const rows = listOpportunities(startups, {
      roles: talent,
      rounds: !talent,
      areas: talent && area ? [area] : [],
      stages: !talent && stage ? [stage] : [],
      locations: place ? [place] : [],
    });
    // Openings are listed as their startup wrote them; only rounds are ordered.
    return talent ? rows : sortOpportunities(rows, sort);
  }, [startups, talent, area, stage, place, sort]);

  const startupCount = countStartups(items);
  const statTone = talent
    ? "bg-brand-subtle text-brand-text"
    : "bg-raise-subtle text-raise-text";
  // The banner reports what is on screen, so the figures move with the filters.
  const { total, counted } = useMemo(() => totalFundingAsk(items), [items]);
  const totalLabel = formatEuros(total);

  return (
    <main className="flex flex-1 flex-col overflow-hidden px-[var(--page-px)]">
      <div className="shrink-0 py-5">
        {/* Each board leads with the figure its reader came for: how many roles
            are open, or how much is being raised — before any single row. */}
        <div
          className={`flex flex-wrap items-center justify-between gap-x-6 gap-y-4 rounded-2xl border px-5 py-5 ${
            talent
              ? "border-brand/20 bg-linear-to-br from-brand-subtle/70 via-bg to-bg"
              : "border-raise/20 bg-linear-to-br from-raise-subtle/70 via-bg to-bg"
          }`}
        >
          <div>
            <div className="flex items-center gap-2.5">
              <span
                aria-hidden
                className={`flex size-8 shrink-0 items-center justify-center rounded-full ${
                  talent ? "bg-brand text-brand-fg" : "bg-raise text-raise-fg"
                }`}
              >
                {copy.icon}
              </span>
              <h1 className="text-2xl font-semibold tracking-[-0.02em] text-text">
                {copy.title}
              </h1>
            </div>
            <p className="mt-1.5 max-w-prose text-sm leading-relaxed text-text-muted">
              {copy.blurb}
            </p>
          </div>

          {!isLoading && items.length > 0 && (
            <div className="flex flex-wrap gap-3">
              {talent ? (
                <Stat
                  icon={<Users size={16} />}
                  tone={statTone}
                  value={String(items.length)}
                  label={items.length === 1 ? "Open role" : "Open roles"}
                />
              ) : (
                totalLabel && (
                  <Stat
                    icon={<BarChart3 size={16} />}
                    tone={statTone}
                    value={totalLabel}
                    label="Total raising"
                    hint={
                      counted < items.length
                        ? `Adds up the ${counted} of ${items.length} rounds with a plain amount.`
                        : undefined
                    }
                  />
                )
              )}
              <Stat
                icon={<Rocket size={16} />}
                tone={statTone}
                value={String(startupCount)}
                label={`${startupCount === 1 ? "Startup" : "Startups"} ${
                  talent ? "hiring" : "raising"
                }`}
              />
            </div>
          )}
        </div>

        {!talent && (
          <div
            role="group"
            aria-label="Filter by stage"
            className="mt-4 flex gap-1 overflow-x-auto pb-0.5"
          >
            <StageTab
              active={stage === ""}
              count={beforeStage.length}
              label="All rounds"
              onClick={() => {
                setListSettled(true);
                setStage("");
              }}
            />
            {TAB_STAGES.map((option) => (
              <StageTab
                key={option}
                active={stage === option}
                count={stageCounts[option] ?? 0}
                label={roundLabel(option)}
                onClick={() => {
                  setListSettled(true);
                  setStage(option);
                }}
              />
            ))}
          </div>
        )}

        <div className="mt-4 flex flex-wrap items-center gap-2 rounded-2xl border border-border/60 bg-bg-subtle/50 p-2">
          {talent ? (
            <select
              value={area}
              aria-label="Filter by area"
              onChange={(e) => {
                setListSettled(true);
                setArea(e.target.value as RoleArea | "");
              }}
              className="rounded-full border border-border/60 bg-bg px-3 py-1.5 text-xs font-medium text-text-muted outline-none focus:border-brand"
            >
              <option value="">All areas</option>
              {ROLE_AREAS.map((option) => (
                <option key={option} value={option}>
                  {roleLabel(option)}
                </option>
              ))}
            </select>
          ) : null}

          {places.length > 1 && (
            <select
              value={place}
              aria-label="Filter by location"
              onChange={(e) => {
                setListSettled(true);
                setPlace(e.target.value);
              }}
              className={`rounded-full border border-border/60 bg-bg px-3 py-1.5 text-xs font-medium text-text-muted outline-none ${
                talent ? "focus:border-brand" : "focus:border-raise"
              }`}
            >
              <option value="">All locations</option>
              {places.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          )}

          {!talent && (
            <label className="ml-auto flex items-center gap-2 text-xs text-text-muted">
              Sort by
              <select
                value={sort}
                onChange={(e) => {
                  setListSettled(true);
                  setSort(e.target.value as OpportunitySort);
                }}
                className="rounded-full border border-border/60 bg-bg px-3 py-1.5 text-xs font-medium text-text-muted outline-none focus:border-raise"
              >
                {OPPORTUNITY_SORTS.map((option) => (
                  <option key={option} value={option}>
                    {SORT_LABELS[option]}
                  </option>
                ))}
              </select>
            </label>
          )}
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto pb-6">
        {isError ? (
          <div role="alert" className="text-sm text-text-muted">
            Could not load {copy.title.toLowerCase()}.{" "}
            <button
              className="text-brand-text hover:underline"
              onClick={() => void refetch()}
            >
              Try again
            </button>
          </div>
        ) : isLoading ? (
          <p className="text-sm text-text-muted">Loading...</p>
        ) : items.length === 0 ? (
          <div className="flex flex-col items-start gap-2 rounded-2xl border border-dashed border-border px-4 py-8">
            <p className="text-sm font-medium text-text">{copy.emptyTitle}</p>
            <p className="max-w-prose text-sm text-text-muted">
              {place
                ? `Nothing open in ${place} right now.`
                : area
                  ? `No openings in ${roleLabel(area).toLowerCase()} right now.`
                  : stage
                    ? `No startup is raising a ${roundLabel(stage).toLowerCase()} round right now.`
                    : copy.emptyBody}{" "}
              <Link
                href="/startups"
                className="font-medium text-brand-text hover:underline"
              >
                Browse every startup
              </Link>
            </p>
          </div>
        ) : (
          <ul
            role="list"
            className="flex flex-col rounded-2xl border border-border/70 bg-bg shadow-sm"
          >
            {items.map((item, i) => (
              <OpportunityRow
                key={item.id}
                item={item}
                index={i}
                animate={!listSettled}
              />
            ))}
          </ul>
        )}
      </div>
    </main>
  );
}
