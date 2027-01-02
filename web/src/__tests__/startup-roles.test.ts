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

describe("a role's detail", () => {
  it("keeps what the owner filled in and drops what they left blank", () => {
    const encoded = encodeOpenRoles([
      {
        title: "  Product Designer  ",
        summary: "   ",
        duties: ["Design flows", "  ", "Lead the system"],
        wants: [],
        salary: " €40K – €55K ",
        reports_to: "",
        start: "As soon as possible",
      },
    ]);
    const [role] = parseOpenRoles(encoded);

    expect(role.title).toBe("Product Designer");
    expect(role.summary).toBeUndefined();
    expect(role.duties).toEqual(["Design flows", "Lead the system"]);
    expect(role.wants).toBeUndefined();
    expect(role.salary).toBe("€40K – €55K");
    expect(role.reports_to).toBeUndefined();
    expect(role.start).toBe("As soon as possible");
  });

  it("caps a list at six lines, so one role cannot run away with the card", () => {
    const lines = Array.from({ length: 9 }, (_, i) => `Point ${i + 1}`);
    const [role] = parseOpenRoles(
      encodeOpenRoles([{ title: "Backend", duties: lines }]),
    );
    expect(role.duties).toHaveLength(6);
  });

  it("reads a role that carries nothing but a title", () => {
    const [role] = parseOpenRoles(encodeOpenRoles([{ title: "Backend" }]));
    expect(role).toEqual({ title: "Backend" });
  });
});
