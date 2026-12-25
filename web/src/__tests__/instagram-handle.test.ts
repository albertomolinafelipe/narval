import { describe, it, expect } from "vitest";
import { instagramHandle } from "@/lib/startup/social-input";

describe("instagramHandle", () => {
  it("pulls the handle out of a stored URL", () => {
    expect(instagramHandle("https://instagram.com/algaslime")).toBe(
      "algaslime",
    );
  });

  it("keeps handles with dots and underscores intact", () => {
    expect(instagramHandle("https://instagram.com/ola.creators")).toBe(
      "ola.creators",
    );
    expect(instagramHandle("https://instagram.com/fourvenues_es")).toBe(
      "fourvenues_es",
    );
  });

  it("accepts a bare handle, with or without the @", () => {
    expect(instagramHandle("@vib3sapp")).toBe("vib3sapp");
    expect(instagramHandle("vib3sapp")).toBe("vib3sapp");
  });

  it("returns null when there is nothing usable", () => {
    expect(instagramHandle("")).toBeNull();
    expect(instagramHandle(null)).toBeNull();
    expect(instagramHandle(undefined)).toBeNull();
  });
});
