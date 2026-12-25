import { describe, it, expect } from "vitest";
import type { OpenRole, Startup } from "@/lib/startup/profile";
import {
  parseOpenRoles,
  encodeOpenRoles,
  roleTags,
  roleLabel,
  hasOpenRoles,
} from "@/lib/startup/roles";

describe("parseOpenRoles", () => {
  it("reads legacy titles and skips malformed structured entries", () => {
    expect(parseOpenRoles(" Design, Backend\n, ")).toEqual([
      { title: "Design" },
      { title: "Backend" },
    ]);
    expect(
      parseOpenRoles(
        '[{"title":"Valid"},null,{"title":"Bad","place":"unknown"}]',
      ),
    ).toEqual([{ title: "Valid" }]);
    expect(parseOpenRoles("[{")).toEqual([]);
  });
  it("keeps the openings that have a title, in order", () => {
    const roles: OpenRole[] = [{ title: "Backend" }, { title: "Design" }];
    expect(parseOpenRoles(encodeOpenRoles(roles))).toEqual(roles);
  });

  it("drops rows whose title is blank", () => {
    expect(
      parseOpenRoles(
        JSON.stringify([{ title: "Backend" }, { title: "  " }, { title: "" }]),
      ),
    ).toEqual([{ title: "Backend" }]);
  });

  it("returns nothing for empty or missing input", () => {
    expect(parseOpenRoles("[]")).toEqual([]);
    expect(parseOpenRoles(undefined)).toEqual([]);
    expect(parseOpenRoles(null)).toEqual([]);
  });
});

describe("encodeOpenRoles", () => {
  it("trims titles and drops blank rows", () => {
    expect(
      encodeOpenRoles([
        { title: "  Backend  ", area: "engineering" },
        { title: "" },
      ]),
    ).toBe('[{"title":"Backend","area":"engineering"}]');
  });
});

describe("roleTags", () => {
  it("lists the closed-list facts in reading order", () => {
    expect(
      roleTags({
        title: "Backend",
        area: "engineering",
        commitment: "full-time",
        place: "on-site",
      }),
    ).toEqual(["Engineering", "Full-time", "On-site"]);
  });

  it("skips the ones that were never set", () => {
    expect(roleTags({ title: "Backend", place: "remote" })).toEqual(["Remote"]);
    expect(roleTags({ title: "Backend" })).toEqual([]);
  });
});

describe("roleLabel", () => {
  it("capitalises without breaking hyphenated values", () => {
    expect(roleLabel("on-site")).toBe("On-site");
    expect(roleLabel("growth")).toBe("Growth");
  });
});

describe("hasOpenRoles", () => {
  const make = (is_hiring: boolean, open_roles: OpenRole[]) =>
    ({ is_hiring, open_roles: encodeOpenRoles(open_roles) }) as Startup;

  it("needs both the flag and a named role", () => {
    expect(hasOpenRoles(make(true, [{ title: "Backend" }]))).toBe(true);
    expect(hasOpenRoles(make(true, []))).toBe(false);
    expect(hasOpenRoles(make(false, [{ title: "Backend" }]))).toBe(false);
  });
});
