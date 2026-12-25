import { describe, it, expect } from "vitest";
import { formatLocation, locationCountry } from "@/lib/startup/location";

describe("formatLocation", () => {
  it("collapses a city that repeats its region", () => {
    expect(formatLocation("Barcelona, Barcelona, Spain")).toBe(
      "Barcelona, Spain",
    );
  });

  it("leaves a location with no repeat alone", () => {
    expect(formatLocation("Madrid, Comunidad de Madrid, Spain")).toBe(
      "Madrid, Comunidad de Madrid, Spain",
    );
  });

  it("ignores case when matching the repeat", () => {
    expect(formatLocation("Valencia, valencia, Spain")).toBe("Valencia, Spain");
  });

  it("drops empty parts left by stray commas", () => {
    expect(formatLocation("Lisbon,, Portugal")).toBe("Lisbon, Portugal");
  });

  it("returns an empty string for nothing", () => {
    expect(formatLocation("")).toBe("");
    expect(formatLocation(null)).toBe("");
    expect(formatLocation(undefined)).toBe("");
  });
});

describe("locationCountry", () => {
  it("takes the last part", () => {
    expect(locationCountry("Barcelona, Barcelona, Spain")).toBe("Spain");
  });

  it("falls back to the only part there is", () => {
    expect(locationCountry("Spain")).toBe("Spain");
  });

  it("returns an empty string for nothing", () => {
    expect(locationCountry(null)).toBe("");
  });
});
