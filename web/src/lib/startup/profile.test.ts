import { expect, it } from "vitest";
import { profilePatch } from "./profile";

const image = "nhost://b3411234-e784-48ff-aad1-43c145cb61e0";
it("converts founder JSON to structured rows and keeps gallery references portable", () => {
  const founders = [{ name: "A", photo_url: image }];
  const gallery = JSON.stringify([image]);
  expect(profilePatch({ founders: JSON.stringify(founders), gallery })).toEqual(
    { founders, gallery },
  );
});
it("does not overwrite unrelated fields or allow ownership changes", () => {
  expect(profilePatch({ tagline: "" })).toEqual({ tagline: "" });
  const unsafe = { name: "Test", owner_id: "other" };
  expect(() => profilePatch(unsafe)).toThrow();
});
it("rejects temporary URLs and oversized galleries", () => {
  expect(() =>
    profilePatch({
      founders: JSON.stringify([{ name: "A", photo_url: "blob:secret" }]),
    }),
  ).toThrow();
  expect(() =>
    profilePatch({ gallery: JSON.stringify(Array(5).fill(image)) }),
  ).toThrow();
});
