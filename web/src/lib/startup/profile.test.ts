import { expect, it } from "vitest";
import { profilePatch } from "./profile";

const image = "b3411234-e784-48ff-aad1-43c145cb61e0";
it("converts founder JSON to structured rows and keeps gallery references portable", () => {
  const founders = [{ id: image, name: "A", photo_url: image }];
  const gallery = JSON.stringify([image]);
  expect(profilePatch({ founders: JSON.stringify(founders), gallery })).toEqual(
    {
      founders: [{ id: image, name: "A" }],
      media: { gallery: [image], founders: { [image]: image } },
    },
  );
});
it("does not overwrite unrelated fields or allow ownership changes", () => {
  expect(profilePatch({ tagline: "" })).toEqual({ tagline: "" });
  const unsafe = { name: "Test", owner_id: "other" };
  expect(() => profilePatch(unsafe)).toThrow();
});
it("rejects temporary URLs and oversized galleries", () => {
  expect(() =>
    profilePatch({ gallery: JSON.stringify([`nhost://${image}`]) }),
  ).toThrow();
  expect(() =>
    profilePatch({
      founders: JSON.stringify([
        { id: image, name: "A", photo_url: "blob:secret" },
      ]),
    }),
  ).toThrow();
  expect(() =>
    profilePatch({ gallery: JSON.stringify(Array(5).fill(image)) }),
  ).toThrow();
});

it("validates edit bounds and rejects server-managed fields", () => {
  expect(() => profilePatch({ name: "x" })).toThrow();
  expect(() => profilePatch({ tagline: "x".repeat(161) })).toThrow();
  for (const key of ["verified", "claimed", "instagram_verified", "logo_url"]) {
    expect(() => profilePatch({ name: "Example", [key]: true })).toThrow();
  }
  expect(profilePatch({ stage: "seed", is_hiring: false })).toEqual({
    stage: "seed",
    is_hiring: false,
  });
});

it("validates encoded role details and retains legacy title lists", () => {
  for (const open_roles of [
    "Design, Growth",
    '[{"title":"PM","place":"remote"}]',
  ]) {
    expect(profilePatch({ open_roles })).toEqual({ open_roles });
  }
  expect(() =>
    profilePatch({ open_roles: '[{"title":"PM","place":"invalid"}]' }),
  ).toThrow();
});

it("clears only the founder photo map when a founder is removed", () => {
  expect(profilePatch({ founders: "[]" })).toEqual({
    founders: [],
    media: { founders: {} },
  });
  expect(profilePatch({ gallery: "[]" })).toEqual({ media: { gallery: [] } });
});
