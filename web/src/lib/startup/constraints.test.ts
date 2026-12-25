import { describe, it, expect } from "vitest";
import type { Startup } from "@/lib/startup/profile";
import {
  applyConstraints,
  hiringConstraint,
  raisingConstraint,
} from "@/lib/startup/constraints";

function startup(
  name: string,
  flags: Partial<Pick<Startup, "is_hiring" | "is_raising">>,
): Startup {
  return {
    id: name,
    name,
    owner_id: "",
    created_at: "2026-01-01T00:00:00Z",
    ...flags,
  };
}

describe("status constraints", () => {
  const list = [
    startup("Hiring only", { is_hiring: true, is_raising: false }),
    startup("Raising only", { is_hiring: false, is_raising: true }),
    startup("Both", { is_hiring: true, is_raising: true }),
    startup("Neither", {}),
  ];

  it("keeps only the startups that are hiring", () => {
    const out = applyConstraints(list, [hiringConstraint()]);
    expect(out.map((s) => s.name)).toEqual(["Hiring only", "Both"]);
  });

  it("keeps only the startups that are raising", () => {
    const out = applyConstraints(list, [raisingConstraint()]);
    expect(out.map((s) => s.name)).toEqual(["Raising only", "Both"]);
  });

  it("ANDs the two together", () => {
    const out = applyConstraints(list, [
      hiringConstraint(),
      raisingConstraint(),
    ]);
    expect(out.map((s) => s.name)).toEqual(["Both"]);
  });

  it("treats a missing flag as not set", () => {
    const out = applyConstraints(
      [startup("No flags", {})],
      [hiringConstraint()],
    );
    expect(out).toEqual([]);
  });
});
