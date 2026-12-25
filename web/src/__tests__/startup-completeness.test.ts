import { describe, it, expect } from "vitest";
import type { Startup } from "@/lib/startup/profile";
import { completeness, inconsistencies } from "@/lib/startup/completeness";

const FULL = {
  logo_url: "l.png",
  banner_image: "b.png",
  tagline: "t",
  description: "d",
  about: "a",
  industry: "SaaS",
  stage: "seed",
  location: "Madrid",
  team_size: 3,
  founded_year: 2024,
  website: "x.com",
  instagram: "https://instagram.com/x",
  contact_general: "hi@x.com",
  founders: [{ name: "Ana" }],
};

// Loosely typed on purpose: these cases blank out fields the generated type
// narrows to enums, which is exactly what a half-filled profile looks like.
const make = (over: Record<string, unknown> = {}) =>
  ({ ...FULL, ...over }) as unknown as Startup;

describe("completeness", () => {
  it("reaches 100% when everything is filled in", () => {
    expect(completeness(make()).percent).toBe(100);
    expect(completeness(make()).missing).toEqual([]);
  });

  it("drops one check at a time", () => {
    const { percent, missing } = completeness(make({ contact_general: "" }));
    expect(percent).toBe(92);
    expect(missing.map((m) => m.id)).toEqual(["contact"]);
  });

  it("treats whitespace as empty", () => {
    expect(completeness(make({ tagline: "   " })).percent).toBe(92);
  });

  it("needs both sector and stage for that check", () => {
    expect(completeness(make({ stage: "" })).missing.map((m) => m.id)).toEqual([
      "sector",
    ]);
  });

  it("counts an empty or nameless founders list as missing", () => {
    expect(completeness(make({ founders: [] })).percent).toBe(92);
    expect(completeness(make({ founders: [{ name: "" }] })).percent).toBe(92);
  });

  it("accepts any one social account", () => {
    expect(
      completeness(make({ instagram: "", github: "https://github.com/x" }))
        .percent,
    ).toBe(100);
  });

  it("ignores the hiring and raising flags", () => {
    expect(completeness(make({ is_hiring: true })).percent).toBe(100);
    expect(completeness(make({ is_hiring: false })).percent).toBe(100);
  });

  it("returns 0% for an empty profile", () => {
    expect(completeness({} as Startup).percent).toBe(0);
  });
});

describe("inconsistencies", () => {
  it("flags needing crew with no role listed", () => {
    expect(inconsistencies(make({ is_hiring: true }))).toHaveLength(1);
    expect(
      inconsistencies(
        make({
          is_hiring: true,
          open_roles: JSON.stringify([
            { title: "Backend", area: "engineering" },
          ]),
        }),
      ),
    ).toEqual([]);
  });

  it("flags an opening with no area, which no filter can reach", () => {
    expect(
      inconsistencies(
        make({
          is_hiring: true,
          open_roles: JSON.stringify([{ title: "Backend" }]),
        }),
      ),
    ).toHaveLength(1);
  });

  it("flags raising with no round or amount", () => {
    expect(inconsistencies(make({ is_raising: true }))).toHaveLength(1);
    expect(
      inconsistencies(make({ is_raising: true, funding_ask: "250000" })),
    ).toEqual([]);
  });

  it("says nothing when no flag is set", () => {
    expect(inconsistencies(make())).toEqual([]);
  });
});
