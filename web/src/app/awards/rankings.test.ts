import { expect, it } from "vitest";
import type { Startup } from "@/lib/startup/profile";
import { rankings } from "./rankings";

function startup(id: string, boost_count?: number): Startup {
  return {
    id,
    name: id,
    boost_count,
    owner_id: "",
    created_at: "2026-01-01T00:00:00Z",
  };
}

it("keeps ties together on the podium and continues competition ranks below it", () => {
  const a = startup("A", 4);
  const b = startup("B", 4);
  const c = startup("C", 3);
  const d = startup("D", 2);
  const e = startup("E", 1);
  const f = startup("F", 1);
  expect(rankings([a, b, c, d, e, f])).toEqual({
    podium: [
      { rank: 1, boosts: 4, startups: [a, b] },
      { rank: 3, boosts: 3, startups: [c] },
      { rank: 4, boosts: 2, startups: [d] },
    ],
    ranked: [{ rank: 5, boosts: 1, startups: [e, f] }],
    unboosted: [],
  });
});

it("leaves missing and zero boost counts out of the standings", () => {
  const startups = [startup("A", 0), startup("B")];
  expect(rankings(startups)).toEqual({
    podium: [],
    ranked: [],
    unboosted: startups,
  });
});
