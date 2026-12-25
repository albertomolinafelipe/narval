import { formatEuros } from "@/lib/startup/money";
import { parseOpenRoles } from "@/lib/startup/roles";
import type { OpenRole, Startup } from "@/lib/startup/profile";

/**
 * What Scene 04 has to show, read off the directory.
 *
 * The scene's claim is that Narval shows activity, not just a list — so every
 * signal in it has to be one a startup actually raised. A startup only appears
 * under "hiring" if it says it is hiring *and* has posted a role; under
 * "raising" only if it says so *and* named an amount. Boost counts are the
 * real counts. Nothing here has a fallback that makes something up: when the
 * data cannot support a beat, the beat is left out.
 */

export interface RaceEntry {
  startup: Startup;
  /** The active boost count. The scene never shows more than this. */
  boosts: number;
}

export interface SignalReel {
  hiring: { startup: Startup; roles: OpenRole[] } | null;
  raising: Startup | null;
  /** The podium, in the order the real counts put them. */
  race: RaceEntry[];
  /** The leader's count — how far the climb goes. */
  top: number;
}

export function buildSignalReel(
  startups: Startup[],
  podiumSize: number,
): SignalReel {
  let hiring: SignalReel["hiring"] = null;
  for (const startup of startups) {
    if (!startup.is_hiring) continue;
    const roles = parseOpenRoles(startup.open_roles);
    if (roles.length > (hiring?.roles.length ?? 0)) hiring = { startup, roles };
  }

  // Free-text ranges and currencies aren't comparable. Keep trending order.
  const raising =
    startups.find((s) => s.is_raising && formatEuros(s.funding_ask)) ?? null;
  const race = buildPodium(startups, podiumSize);
  return { hiring, raising, race, top: race[0]?.boosts ?? 0 };
}

export function buildPodium(
  startups: Startup[],
  podiumSize: number,
): RaceEntry[] {
  return startups
    .filter((s) => (s.boost_count ?? 0) > 0)
    .sort((a, b) => (b.boost_count ?? 0) - (a.boost_count ?? 0))
    .slice(0, podiumSize)
    .map((startup) => ({ startup, boosts: startup.boost_count ?? 0 }));
}
