import { expect, it } from "vitest";
import {
  hasProductContent,
  parseFeatures,
  parseGallery,
  parseMilestones,
  parseProductLinks,
} from "./structured";
import { profilePatch } from "./profile";

it.each([
  { gallery: '["https://example.test/a.jpg"]' },
  { features: '[{"title":"Search"}]' },
  { product_links: '{"ios":"https://apps.apple.com/example"}' },
  { product_status: "live" },
])("shows the product tab for %o alone", (profile) => {
  expect(hasProductContent(profile)).toBe(true);
});

it("ignores malformed fields without losing valid entries", () => {
  expect(
    hasProductContent({
      gallery: "broken",
      features: "[null]",
      product_status: "none",
      product_links: "null",
    }),
  ).toBe(false);
  expect(
    parseProductLinks('{"web":123,"ios":"app.example","other":"bad"}'),
  ).toEqual({ ios: "app.example" });
  expect(parseGallery('[null,"", "screenshot"]')).toEqual(["screenshot"]);
  expect(parseFeatures('[{}, {"title":"Search"}]')).toEqual([
    { title: "Search" },
  ]);
  expect(
    parseMilestones(
      '{"items":[null,{"text":"Launch","category":"launch"}],"achieved":8}',
    ),
  ).toEqual({ items: [{ text: "Launch", category: "launch" }], achieved: 1 });
});

it("rejects invalid structured edits", () => {
  expect(() => profilePatch({ features: "[{}]" })).toThrow();
  expect(() => profilePatch({ milestones: "not json" })).toThrow();
  expect(() => profilePatch({ product_links: '{"web":123}' })).toThrow();
});
