import type { OpenRole, RoleArea, Startup } from "@/lib/startup/profile";
import { parseOpenRoles } from "./roles";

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
}

/**
 * Flattens startups into the rows the Opportunities page lists. A hiring
 * startup that hasn't named any role still gets one row (role: null) — it is
 * open to talent, which is what a candidate wants to know.
 */
export function listOpportunities(
  startups: Startup[],
  { roles, rounds, areas = [] }: OpportunityFilters,
): Opportunity[] {
  const out: Opportunity[] = [];
  // Area is a property of a role, so narrowing by it drops rounds entirely
  // rather than leaving them in a list the filter doesn't describe.
  const byArea = areas.length > 0;

  for (const startup of startups) {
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
      out.push({ kind: "round", id: `${startup.id}:round`, startup });
    }
  }

  return out;
}

/** How many startups are behind the rows — "12 openings at 5 startups". */
export function countStartups(opportunities: Opportunity[]): number {
  return new Set(opportunities.map((o) => o.startup.id)).size;
}
