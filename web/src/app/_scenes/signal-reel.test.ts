import { expect, it } from "vitest";
import type { Startup } from "@/lib/startup/profile";
import { buildSignalReel } from "./signal-reel";
import { buildTrustCase } from "./trust-case";

function startup(id: string, fields: Partial<Startup>): Startup {
  return {
    id,
    name: id,
    owner_id: "",
    created_at: "2026-01-01T00:00:00Z",
    ...fields,
  };
}

it("selects the most posted roles, not the longest serialized text", () => {
  const structured = startup("Studio", {
    is_hiring: true,
    open_roles: JSON.stringify([{ title: "Designer", area: "design" }]),
  });
  const legacy = startup("Lab", { is_hiring: true, open_roles: "Dev, QA" });
  expect(buildSignalReel([structured, legacy], 3).hiring).toEqual({
    startup: legacy,
    roles: [{ title: "Dev" }, { title: "QA" }],
  });
  expect(buildSignalReel([structured], 3).hiring?.roles).toEqual([
    { title: "Designer", area: "design" },
  ]);
});

it("uses a real text ask and ignores missing or inactive signals", () => {
  const empty = startup("Empty", {
    is_hiring: true,
    open_roles: "[]",
    is_raising: true,
    funding_ask: " ",
  });
  const inactive = startup("Inactive", {
    open_roles: "Dev",
    funding_ask: "50000",
  });
  const raising = startup("Raising", {
    is_raising: true,
    funding_ask: "€1–2M",
  });
  const reel = buildSignalReel([empty, inactive, raising], 3);
  expect(reel.hiring).toBeNull();
  expect(reel.raising).toBe(raising);
  expect(reel.race).toEqual([]);
});

it("keeps both podiums in agreement and shows only verified profile details", () => {
  const social = startup("Social", {
    instagram_verified: true,
    instagram: "https://instagram.com/studio/",
    verified_domain: "unverified.example",
    boost_count: 2,
  });
  const rows = [
    social,
    startup("Leader", { boost_count: 5 }),
    startup("New", {}),
  ];
  const trust = buildTrustCase(rows, 3);
  expect(trust.podium).toEqual(buildSignalReel(rows, 3).race);
  expect(trust.podium.map((entry) => entry.boosts)).toEqual([5, 2]);
  expect(trust.proven).toBe(social);
  expect(trust.domain).toBeNull();
  expect(trust.handle).toBe("studio");
});
