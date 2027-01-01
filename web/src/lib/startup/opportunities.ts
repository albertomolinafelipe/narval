import type {
  FundingRound,
  OpenRole,
  RoleArea,
  Startup,
} from "@/lib/startup/profile";
import { parseOpenRoles } from "./roles";
import { formatLocation } from "./location";

/**
 * One thing a startup is asking for. A startup with three open roles yields
 * three rows, because the row a visitor scans is the opening, not the company.
 */
export type Opportunity =
  | { kind: "role"; id: string; startup: Startup; role: OpenRole | null }
  | { kind: "round"; id: string; startup: Startup };

export interface OpportunityFilters {
  roles: boolean;
  rounds: boolean;
  /** Empty means every area; otherwise only openings in these areas. */
  areas?: RoleArea[];
  /** Empty means every stage; otherwise only rounds at these stages. */
  stages?: FundingRound[];
  /**
   * Empty means everywhere; otherwise only startups in these places. Matched
   * on the displayed location so "Valencia, Valencia, Spain" and
   * "Valencia, Spain" are the one city a reader sees in the filter.
   */
  locations?: string[];
}

/**
 * Flattens startups into the rows the Opportunities page lists. A hiring
 * startup that hasn't named any role still gets one row (role: null) — it is
 * open to talent, which is what a candidate wants to know.
 */
export function listOpportunities(
  startups: Startup[],
  {
    roles,
    rounds,
    areas = [],
    stages = [],
    locations = [],
  }: OpportunityFilters,
): Opportunity[] {
  const out: Opportunity[] = [];
  // Area is a property of a role, so narrowing by it drops rounds entirely
  // rather than leaving them in a list the filter doesn't describe.
  const byArea = areas.length > 0;

  for (const startup of startups) {
    if (
      locations.length > 0 &&
      !locations.includes(formatLocation(startup.location))
    ) {
      continue;
    }

    if (roles && startup.is_hiring) {
      const named = parseOpenRoles(startup.open_roles);
      if (named.length === 0) {
        if (!byArea) {
          out.push({
            kind: "role",
            id: `${startup.id}:open`,
            startup,
            role: null,
          });
        }
      } else {
        named.forEach((role, index) => {
          if (byArea && (!role.area || !areas.includes(role.area))) return;
          // Titles repeat across a list ("Engineer" twice), so the index keys it.
          out.push({
            kind: "role",
            id: `${startup.id}:${index}`,
            startup,
            role,
          });
        });
      }
    }

    if (rounds && !byArea && startup.is_raising) {
      // A startup that hasn't named its stage can't match a stage filter, but
      // it is still raising, so it stays in the unfiltered list.
      const stage = startup.current_round as FundingRound | null | undefined;
      if (stages.length === 0 || (stage && stages.includes(stage))) {
        out.push({ kind: "round", id: `${startup.id}:round`, startup });
      }
    }
  }

  return out;
}

/** How many startups are behind the rows — "12 openings at 5 startups". */
export function countStartups(opportunities: Opportunity[]): number {
  return new Set(opportunities.map((o) => o.startup.id)).size;
}

/**
 * The places behind a set of rows, as a reader sees them written, in
 * alphabetical order. Built from the rows themselves so the filter never
 * offers a city with nothing open in it.
 */
export function listLocations(opportunities: Opportunity[]): string[] {
  const places = new Set<string>();
  for (const { startup } of opportunities) {
    const place = formatLocation(startup.location);
    if (place) places.add(place);
  }
  return [...places].sort((a, b) => a.localeCompare(b));
}

/**
 * What the listed rounds add up to. An ask is free text, so only plain whole
 * amounts are summed; `counted` says how many rounds the total covers, which
 * keeps the headline honest when someone wrote their ask as a range.
 */
export function totalFundingAsk(opportunities: Opportunity[]): {
  total: number;
  counted: number;
} {
  let total = 0;
  let counted = 0;
  for (const item of opportunities) {
    if (item.kind !== "round") continue;
    const raw = item.startup.funding_ask?.trim();
    if (!raw || !/^\d+$/.test(raw)) continue;
    const amount = Number(raw);
    if (!Number.isSafeInteger(amount) || amount <= 0) continue;
    total += amount;
    counted += 1;
  }
  return { total, counted };
}

/**
 * How many of these rounds sit at each stage, keyed by the stored value. A
 * round whose owner never named a stage is counted in no bucket, so the
 * buckets can add up to less than the list — which is why the "all" tab
 * counts the list itself rather than the sum of its parts.
 */
export function countByStage(
  opportunities: Opportunity[],
): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const item of opportunities) {
    if (item.kind !== "round") continue;
    const stage = item.startup.current_round;
    if (!stage) continue;
    counts[stage] = (counts[stage] ?? 0) + 1;
  }
  return counts;
}

/** The orders the boards offer, in the order a reader sees them listed. */
export const OPPORTUNITY_SORTS = [
  "recent",
  "amount-desc",
  "amount-asc",
  "boosted",
] as const;
export type OpportunitySort = (typeof OPPORTUNITY_SORTS)[number];

/** An ask is free text; only a plain whole amount can be ordered by size. */
function askAmount(raw?: string | null): number | null {
  const text = raw?.trim();
  if (!text || !/^\d+$/.test(text)) return null;
  const amount = Number(text);
  return Number.isSafeInteger(amount) && amount > 0 ? amount : null;
}

function newestFirst(a: Opportunity, b: Opportunity): number {
  return (
    Date.parse(b.startup.created_at ?? "") -
    Date.parse(a.startup.created_at ?? "")
  );
}

/**
 * Orders the rows without touching the caller's array. Rows that cannot take
 * part in the chosen order — an ask written as a range, say — fall to the end
 * rather than being dropped or guessed at, in either direction.
 */
export function sortOpportunities(
  opportunities: Opportunity[],
  sort: OpportunitySort,
): Opportunity[] {
  const rows = [...opportunities];
  if (sort === "recent") return rows.sort(newestFirst);

  if (sort === "boosted") {
    return rows.sort(
      (a, b) =>
        (b.startup.boost_count ?? 0) - (a.startup.boost_count ?? 0) ||
        newestFirst(a, b),
    );
  }

  const desc = sort === "amount-desc";
  return rows.sort((a, b) => {
    const left = askAmount(a.startup.funding_ask);
    const right = askAmount(b.startup.funding_ask);
    if (left === null || right === null) {
      if (left === right) return newestFirst(a, b);
      return left === null ? 1 : -1;
    }
    return (desc ? right - left : left - right) || newestFirst(a, b);
  });
}
