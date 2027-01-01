import { describe, it, expect } from "vitest";
import type { Startup } from "@/lib/startup/profile";
import {
  listOpportunities,
  listLocations,
  countStartups,
  countByStage,
  totalFundingAsk,
  sortOpportunities,
} from "@/lib/startup/opportunities";

function startup(id: string, fields: Partial<Startup> = {}): Startup {
  return { id, name: id, ...fields } as Startup;
}

const roles = (...titles: string[]): string =>
  JSON.stringify(titles.map((title) => ({ title })));

const BOTH = { roles: true, rounds: true };

describe("listOpportunities", () => {
  it("yields one row per named role", () => {
    const rows = listOpportunities(
      [
        startup("a", {
          is_hiring: true,
          open_roles: roles("Backend", "Design"),
        }),
      ],
      BOTH,
    );
    expect(rows.map((r) => (r.kind === "role" ? r.role?.title : null))).toEqual(
      ["Backend", "Design"],
    );
  });

  it("still lists a hiring startup that named no role", () => {
    const rows = listOpportunities([startup("a", { is_hiring: true })], BOTH);
    expect(rows).toHaveLength(1);
    expect(rows[0].kind === "role" && rows[0].role).toBeNull();
  });

  it("adds a round row for a startup that is raising", () => {
    const rows = listOpportunities(
      [
        startup("a", {
          is_hiring: true,
          open_roles: roles("Backend"),
          is_raising: true,
        }),
      ],
      BOTH,
    );
    expect(rows.map((r) => r.kind)).toEqual(["role", "round"]);
  });

  it("leaves out startups asking for nothing", () => {
    expect(listOpportunities([startup("a")], BOTH)).toEqual([]);
  });

  it("honours the filters", () => {
    const list = [startup("a", { is_hiring: true, is_raising: true })];
    expect(
      listOpportunities(list, { roles: true, rounds: false }).map(
        (r) => r.kind,
      ),
    ).toEqual(["role"]);
    expect(
      listOpportunities(list, { roles: false, rounds: true }).map(
        (r) => r.kind,
      ),
    ).toEqual(["round"]);
    expect(listOpportunities(list, { roles: false, rounds: false })).toEqual(
      [],
    );
  });

  it("gives every row a distinct key, even when two roles share a title", () => {
    const rows = listOpportunities(
      [
        startup("a", {
          is_hiring: true,
          open_roles: roles("Engineer", "Engineer"),
          is_raising: true,
        }),
      ],
      BOTH,
    );
    expect(new Set(rows.map((r) => r.id)).size).toBe(rows.length);
  });
});

describe("listOpportunities by area", () => {
  const list = [
    startup("a", {
      is_hiring: true,
      is_raising: true,
      open_roles: JSON.stringify([
        { title: "Backend", area: "engineering" },
        { title: "Copywriter", area: "content" },
        { title: "Unsorted" },
      ]),
    }),
  ];

  it("keeps only the openings in the chosen areas", () => {
    const rows = listOpportunities(list, { ...BOTH, areas: ["engineering"] });
    expect(
      rows.map((r) => (r.kind === "role" ? r.role?.title : r.kind)),
    ).toEqual(["Backend"]);
  });

  it("drops rounds, which have no area", () => {
    const rows = listOpportunities(list, { ...BOTH, areas: ["content"] });
    expect(rows.every((r) => r.kind === "role")).toBe(true);
  });

  it("treats an empty area list as no filter", () => {
    expect(listOpportunities(list, { ...BOTH, areas: [] })).toHaveLength(4);
  });
});

describe("countStartups", () => {
  it("counts companies, not rows", () => {
    const rows = listOpportunities(
      [
        startup("a", {
          is_hiring: true,
          open_roles: roles("Backend", "Design"),
        }),
        startup("b", { is_raising: true }),
      ],
      BOTH,
    );
    expect(rows).toHaveLength(3);
    expect(countStartups(rows)).toBe(2);
  });
});

describe("stage filter", () => {
  const list = [
    startup("a", { is_raising: true, current_round: "seed" }),
    startup("b", { is_raising: true, current_round: "series-a" }),
    startup("c", { is_raising: true }),
  ];
  const ROUNDS = { roles: false, rounds: true };

  it("keeps only rounds at the chosen stage", () => {
    const rows = listOpportunities(list, { ...ROUNDS, stages: ["seed"] });
    expect(rows.map((r) => r.startup.id)).toEqual(["a"]);
  });

  it("drops a round with no stage named rather than guessing one", () => {
    const rows = listOpportunities(list, { ...ROUNDS, stages: ["series-a"] });
    expect(rows.map((r) => r.startup.id)).toEqual(["b"]);
  });

  it("treats an empty stage list as no filter", () => {
    expect(listOpportunities(list, { ...ROUNDS, stages: [] })).toHaveLength(3);
  });

  it("leaves openings alone", () => {
    const rows = listOpportunities(
      [startup("a", { is_hiring: true, open_roles: roles("Backend") })],
      { ...BOTH, stages: ["seed"] },
    );
    expect(rows.map((r) => r.kind)).toEqual(["role"]);
  });
});

describe("location filter", () => {
  const list = [
    startup("a", { is_hiring: true, location: "Madrid, Madrid, Spain" }),
    startup("b", { is_raising: true, location: "Valencia, Spain" }),
    startup("c", { is_hiring: true }),
  ];

  it("matches on the location as a reader sees it, repeats collapsed", () => {
    const rows = listOpportunities(list, {
      ...BOTH,
      locations: ["Madrid, Spain"],
    });
    expect(rows.map((r) => r.startup.id)).toEqual(["a"]);
  });

  it("drops a startup with no location rather than guessing one", () => {
    const rows = listOpportunities(list, {
      ...BOTH,
      locations: ["Valencia, Spain"],
    });
    expect(rows.map((r) => r.startup.id)).toEqual(["b"]);
  });

  it("treats an empty location list as no filter", () => {
    expect(listOpportunities(list, { ...BOTH, locations: [] })).toHaveLength(3);
  });
});

describe("listLocations", () => {
  it("lists each place once, alphabetically, with no blanks", () => {
    const rows = listOpportunities(
      [
        startup("a", {
          is_hiring: true,
          location: "Valencia, Valencia, Spain",
        }),
        startup("b", { is_hiring: true, location: "Madrid, Spain" }),
        startup("c", { is_hiring: true, location: "Valencia, Spain" }),
        startup("d", { is_hiring: true }),
      ],
      BOTH,
    );
    expect(listLocations(rows)).toEqual(["Madrid, Spain", "Valencia, Spain"]);
  });
});

describe("totalFundingAsk", () => {
  const rows = (...asks: (string | undefined)[]) =>
    listOpportunities(
      asks.map((funding_ask, i) =>
        startup(`s${i}`, { is_raising: true, funding_ask }),
      ),
      { roles: false, rounds: true },
    );

  it("adds up the plain amounts", () => {
    expect(totalFundingAsk(rows("500000", "2000000", "150000"))).toEqual({
      total: 2650000,
      counted: 3,
    });
  });

  it("skips an ask written as text instead of guessing at it", () => {
    expect(totalFundingAsk(rows("500000", "1M-2M", undefined))).toEqual({
      total: 500000,
      counted: 1,
    });
  });

  it("ignores openings, which carry no ask", () => {
    const openings = listOpportunities(
      [startup("a", { is_hiring: true, open_roles: roles("Backend") })],
      BOTH,
    );
    expect(totalFundingAsk(openings)).toEqual({ total: 0, counted: 0 });
  });
});

describe("countByStage", () => {
  const rows = listOpportunities(
    [
      startup("a", { is_raising: true, current_round: "seed" }),
      startup("b", { is_raising: true, current_round: "seed" }),
      startup("c", { is_raising: true, current_round: "series-a" }),
      startup("d", { is_raising: true }),
    ],
    { roles: false, rounds: true },
  );

  it("counts the rounds at each stage", () => {
    expect(countByStage(rows)).toEqual({ seed: 2, "series-a": 1 });
  });

  it("puts a round with no stage in no bucket, so buckets can total less", () => {
    const counted = Object.values(countByStage(rows)).reduce((a, b) => a + b);
    expect(rows).toHaveLength(4);
    expect(counted).toBe(3);
  });

  it("ignores openings", () => {
    const openings = listOpportunities(
      [startup("a", { is_hiring: true, open_roles: roles("Backend") })],
      BOTH,
    );
    expect(countByStage(openings)).toEqual({});
  });
});

describe("sortOpportunities", () => {
  const rounds = listOpportunities(
    [
      startup("old-big", {
        is_raising: true,
        funding_ask: "2000000",
        created_at: "2026-01-01T00:00:00+00:00",
        boost_count: 1,
      }),
      startup("new-small", {
        is_raising: true,
        funding_ask: "150000",
        created_at: "2026-06-01T00:00:00+00:00",
        boost_count: 9,
      }),
      startup("vague", {
        is_raising: true,
        funding_ask: "1M-2M",
        created_at: "2026-03-01T00:00:00+00:00",
        boost_count: 4,
      }),
    ],
    { roles: false, rounds: true },
  );
  const ids = (sort: Parameters<typeof sortOpportunities>[1]) =>
    sortOpportunities(rounds, sort).map((r) => r.startup.id);

  it("puts the newest first", () => {
    expect(ids("recent")).toEqual(["new-small", "vague", "old-big"]);
  });

  it("orders by amount, largest first", () => {
    expect(ids("amount-desc")).toEqual(["old-big", "new-small", "vague"]);
  });

  it("orders by amount, smallest first", () => {
    expect(ids("amount-asc")).toEqual(["new-small", "old-big", "vague"]);
  });

  it("keeps an ask it cannot read at the end, whichever way round", () => {
    expect(ids("amount-desc").at(-1)).toBe("vague");
    expect(ids("amount-asc").at(-1)).toBe("vague");
  });

  it("orders by boosts, most first", () => {
    expect(ids("boosted")).toEqual(["new-small", "vague", "old-big"]);
  });

  it("leaves the caller's list untouched", () => {
    const before = rounds.map((r) => r.startup.id);
    sortOpportunities(rounds, "amount-asc");
    expect(rounds.map((r) => r.startup.id)).toEqual(before);
  });
});
