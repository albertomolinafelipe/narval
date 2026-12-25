import type { Startup } from "@/lib/startup/profile";

export interface SectorLeader {
  industry: string;
  startup: Startup;
}

/**
 * The most-boosted startup of each industry, best sector first. Startups with
 * no boosts (or no industry) can't lead, so they're left out entirely — a
 * sector only appears once someone has backed it. Ties keep the incoming order,
 * which the awards page has already sorted by trending.
 */
/**
 * The most boosted startup overall, or null while nobody has been boosted.
 * Ties keep the incoming order.
 */
export function overallLeader(startups: Startup[]): Startup | null {
  let best: Startup | null = null;
  for (const s of startups) {
    const boosts = s.boost_count ?? 0;
    if (boosts === 0) continue;
    if (!best || boosts > (best.boost_count ?? 0)) best = s;
  }
  return best;
}

export function sectorLeaders(startups: Startup[]): SectorLeader[] {
  const best = new Map<string, Startup>();

  for (const s of startups) {
    const boosts = s.boost_count ?? 0;
    if (!s.industry || boosts === 0) continue;
    const current = best.get(s.industry);
    if (!current || boosts > (current.boost_count ?? 0))
      best.set(s.industry, s);
  }

  return [...best.entries()]
    .map(([industry, startup]) => ({ industry, startup }))
    .sort(
      (a, b) => (b.startup.boost_count ?? 0) - (a.startup.boost_count ?? 0),
    );
}

export interface Standing {
  /** 1-based position by boosts. Ties share a position, as on the podium. */
  rank: number;
  /** How many startups the ranking was taken over. */
  outOf: number;
}

/**
 * Where one startup sits by boosts, either across everything or inside its own
 * sector. Returns null when it has no boosts — an unbacked startup isn't last,
 * it simply isn't ranked yet.
 */
export function standing(
  startup: Startup,
  startups: Startup[],
  scope: "overall" | "sector" = "overall",
): Standing | null {
  const boosts = startup.boost_count ?? 0;
  if (boosts === 0) return null;

  const pool =
    scope === "sector"
      ? startups.filter((s) => s.industry && s.industry === startup.industry)
      : startups;

  const ranked = pool.filter((s) => (s.boost_count ?? 0) > 0);
  if (ranked.length === 0) return null;

  const ahead = ranked.filter((s) => (s.boost_count ?? 0) > boosts).length;
  return { rank: ahead + 1, outOf: ranked.length };
}
