import type { Startup } from "@/lib/startup/profile";

export interface RankGroup {
  rank: number;
  boosts: number;
  startups: Startup[];
}

/** The trending query already orders by active boosts, newest profile first on ties. */
export function rankings(startups: Startup[]) {
  const groups: RankGroup[] = [];
  const unboosted: Startup[] = [];
  let rankedCount = 0;

  for (const startup of startups) {
    const boosts = startup.boost_count ?? 0;
    if (boosts === 0) {
      unboosted.push(startup);
      continue;
    }

    const previous = groups.at(-1);
    if (previous?.boosts === boosts) {
      previous.startups.push(startup);
    } else {
      groups.push({ rank: rankedCount + 1, boosts, startups: [startup] });
    }
    rankedCount++;
  }

  // Keep ties together even when the third group falls beyond rank three.
  return { podium: groups.slice(0, 3), ranked: groups.slice(3), unboosted };
}
