import type { Startup } from "@/lib/startup/profile";
import { parseOpenRoles } from "./roles";

export interface Check {
  id: string;
  /** What's missing, phrased as the thing to add. */
  label: string;
  /** Where on the profile to add it. */
  where: string;
  done: boolean;
}

export interface Completeness {
  percent: number;
  checks: Check[];
  missing: Check[];
}

function has(value?: string | null): boolean {
  return typeof value === "string" && value.trim().length > 0;
}

/** A founder with no name is a blank row, not a founder. */
function hasFounders(founders?: Startup["founders"]): boolean {
  return Array.isArray(founders) && founders.some((f) => has(f?.name));
}

/**
 * How finished a profile looks to a visitor. Every check is something a
 * visitor can actually see the absence of, weighted equally — a founder
 * chasing a number should end up with a better page, not a padded one.
 *
 * Deliberately excludes is_hiring / is_raising: those are false by default, so
 * "not looking" and "never touched it" are indistinguishable, and scoring them
 * would push people into saying yes just to move the bar.
 */
export function completeness(startup: Startup): Completeness {
  const checks: Check[] = [
    {
      id: "logo",
      label: "Add a logo",
      where: "top of the profile",
      done: has(startup.logo_url),
    },
    {
      id: "banner",
      label: "Add a banner image",
      where: "top of the profile",
      done: has(startup.banner_image),
    },
    {
      id: "tagline",
      label: "Write a one-line tagline",
      where: "under the name",
      done: has(startup.tagline),
    },
    {
      id: "description",
      label: "Write a short description",
      where: "under the pills",
      done: has(startup.description),
    },
    {
      id: "about",
      label: "Tell the longer story",
      where: "Overview → About",
      done: has(startup.about),
    },
    {
      id: "sector",
      label: "Pick a sector and a stage",
      where: "the pills under the name",
      done: has(startup.industry) && has(startup.stage),
    },
    {
      id: "location",
      label: "Say where you are",
      where: "the pills under the name",
      done: has(startup.location),
    },
    {
      id: "team",
      label: "Add team size and founding year",
      where: "the pills under the name",
      done: !!startup.team_size && !!startup.founded_year,
    },
    {
      id: "website",
      label: "Link your website",
      where: "Links",
      done: has(startup.website),
    },
    {
      id: "social",
      label: "Link at least one social account",
      where: "Links",
      done:
        has(startup.instagram) ||
        has(startup.linkedin) ||
        has(startup.twitter) ||
        has(startup.github),
    },
    {
      id: "contact",
      label: "Add a contact email",
      where: "Overview → Contact",
      done: has(startup.contact_general),
    },
    {
      id: "founders",
      label: "Add the founders",
      where: "Overview → Founders",
      done: hasFounders(startup.founders),
    },
  ];

  const done = checks.filter((c) => c.done).length;

  return {
    percent: Math.round((done / checks.length) * 100),
    checks,
    missing: checks.filter((c) => !c.done),
  };
}

/**
 * Contradictions rather than blanks: things the profile already claims but
 * doesn't back up. Worth surfacing even at 100%.
 */
export function inconsistencies(startup: Startup): string[] {
  const out: string[] = [];

  if (startup.is_hiring && parseOpenRoles(startup.open_roles).length === 0) {
    out.push("You're marked as needing crew but haven't listed a role.");
  }

  if (
    startup.is_raising &&
    !has(startup.current_round) &&
    !startup.funding_ask
  ) {
    out.push("You're marked as raising but haven't said which round.");
  }

  // An opening with no area is invisible to anyone filtering the board by one.
  const unsorted = parseOpenRoles(startup.open_roles).filter((r) => !r.area);
  if (unsorted.length > 0) {
    out.push(
      unsorted.length === 1
        ? `"${unsorted[0].title}" has no area, so it won't show under any filter.`
        : `${unsorted.length} of your roles have no area, so they won't show under any filter.`,
    );
  }

  return out;
}
