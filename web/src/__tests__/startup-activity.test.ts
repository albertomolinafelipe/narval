import { describe, it, expect } from "vitest";
import type { Startup } from "@/lib/startup/profile";
import {
  NEW_WINDOW_MS,
  countNewArrivals,
  isNewArrival,
  newSince,
} from "@/lib/startup/activity";

const NOW = Date.parse("2026-09-23T12:00:00Z");

function startup(createdAt: string): Startup {
  return { id: createdAt, name: createdAt, created_at: createdAt } as Startup;
}

describe("startup activity", () => {
  it("counts a startup created today", () => {
    expect(isNewArrival(startup("2026-09-23T09:00:00Z"), NOW)).toBe(true);
  });

  it("drops one created just outside the window", () => {
    const old = new Date(NOW - NEW_WINDOW_MS - 1000).toISOString();
    expect(isNewArrival(startup(old), NOW)).toBe(false);
  });

  it("ignores an unparseable date instead of counting it", () => {
    expect(isNewArrival(startup("not a date"), NOW)).toBe(false);
  });

  it("counts only the arrivals inside the window", () => {
    const list = [
      startup("2026-09-22T10:00:00Z"),
      startup("2026-09-18T10:00:00Z"),
      startup("2026-07-06T10:00:00Z"),
    ];
    expect(countNewArrivals(list, NOW)).toBe(2);
  });
});

describe("newSince", () => {
  const list = [
    startup("2026-09-22T10:00:00Z"),
    startup("2026-09-20T10:00:00Z"),
    startup("2026-07-06T10:00:00Z"),
  ];

  it("marks only what arrived after the last visit", () => {
    const visited = Date.parse("2026-09-21T00:00:00Z");
    expect([...newSince(list, visited)]).toEqual(["2026-09-22T10:00:00Z"]);
  });

  it("marks nothing on a first visit, rather than everything", () => {
    expect(newSince(list, null).size).toBe(0);
  });

  it("marks nothing when the visit is more recent than every startup", () => {
    expect(newSince(list, Date.parse("2026-09-23T00:00:00Z")).size).toBe(0);
  });

  it("skips a startup whose date won't parse", () => {
    expect(newSince([startup("not a date")], 0).size).toBe(0);
  });
});
