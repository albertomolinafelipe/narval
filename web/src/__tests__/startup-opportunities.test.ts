import { describe, it, expect } from "vitest";
import type { Startup } from "@/lib/startup/profile";
import { listOpportunities, countStartups } from "@/lib/startup/opportunities";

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
