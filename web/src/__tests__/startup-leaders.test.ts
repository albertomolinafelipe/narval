import { describe, it, expect } from "vitest";
import type { Startup } from "@/lib/startup/profile";
import { overallLeader, sectorLeaders, standing } from "@/lib/startup/leaders";

function startup(
  name: string,
  industry: string | null,
  boosts: number,
): Startup {
  return {
    id: name,
    name,
    industry,
    boost_count: boosts,
  } as Startup;
}

describe("overallLeader", () => {
  it("returns the most boosted startup across sectors", () => {
    const leader = overallLeader([
      startup("Alpha", "SaaS", 2),
      startup("Gamma", "Consumer", 7),
    ]);
    expect(leader?.name).toBe("Gamma");
  });

  it("returns null when nobody has been boosted", () => {
    expect(overallLeader([startup("Alpha", "SaaS", 0)])).toBeNull();
  });

  it("keeps the incoming order on a tie", () => {
    const leader = overallLeader([
      startup("Alpha", "SaaS", 3),
      startup("Beta", "Consumer", 3),
    ]);
    expect(leader?.name).toBe("Alpha");
  });
});

describe("sectorLeaders", () => {
  it("picks the most boosted startup of each sector", () => {
    const leaders = sectorLeaders([
      startup("Alpha", "SaaS", 5),
      startup("Beta", "SaaS", 2),
      startup("Gamma", "Consumer", 3),
    ]);
    expect(leaders.map((l) => l.startup.name)).toEqual(["Alpha", "Gamma"]);
  });

  it("orders sectors by their leader's boosts", () => {
    const leaders = sectorLeaders([
      startup("Alpha", "SaaS", 1),
      startup("Gamma", "Consumer", 4),
    ]);
    expect(leaders.map((l) => l.industry)).toEqual(["Consumer", "SaaS"]);
  });

  it("leaves out startups with no boosts and with no sector", () => {
    const leaders = sectorLeaders([
      startup("Alpha", "SaaS", 0),
      startup("Beta", null, 9),
    ]);
    expect(leaders).toEqual([]);
  });

  it("keeps the incoming order on a tie", () => {
    const leaders = sectorLeaders([
      startup("Alpha", "SaaS", 3),
      startup("Beta", "SaaS", 3),
    ]);
    expect(leaders).toHaveLength(1);
    expect(leaders[0].startup.name).toBe("Alpha");
  });
});

describe("standing", () => {
  const list = [
    startup("Alpha", "SaaS", 5),
    startup("Beta", "SaaS", 3),
    startup("Gamma", "Consumer", 4),
    startup("Delta", "SaaS", 0),
  ];

  it("ranks by boosts across every sector", () => {
    expect(standing(list[1], list)).toEqual({ rank: 3, outOf: 3 });
  });

  it("ranks inside the startup's own sector", () => {
    expect(standing(list[1], list, "sector")).toEqual({ rank: 2, outOf: 2 });
  });

  it("gives tied startups the same position", () => {
    const tied = [startup("A", "SaaS", 4), startup("B", "SaaS", 4)];
    expect(standing(tied[0], tied)).toEqual({ rank: 1, outOf: 2 });
    expect(standing(tied[1], tied)).toEqual({ rank: 1, outOf: 2 });
  });

  it("leaves an unboosted startup unranked", () => {
    expect(standing(list[3], list)).toBeNull();
  });
});
