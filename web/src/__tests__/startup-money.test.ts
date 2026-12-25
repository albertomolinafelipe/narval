import { describe, it, expect } from "vitest";
import { formatEuros } from "@/lib/startup/money";

describe("formatEuros", () => {
  it("preserves free text while formatting whole euro strings", () => {
    expect(formatEuros("€1M–€2M")).toBe("€1M–€2M");
    expect(formatEuros("250000")).toBe("€250K");
    expect(formatEuros("0")).toBeNull();
  });
  it("gives every amount the same shape", () => {
    expect(formatEuros(250_000)).toBe("€250K");
    expect(formatEuros(15_000)).toBe("€15K");
    expect(formatEuros(5_000)).toBe("€5K");
    expect(formatEuros(1_500_000)).toBe("€1.5M");
  });

  it("keeps small asks unrounded", () => {
    expect(formatEuros(850)).toBe("€850");
  });

  it("rolls up to millions instead of printing €1000K", () => {
    expect(formatEuros(999_999)).toBe("€1M");
  });

  it("shows nothing when there is no ask", () => {
    expect(formatEuros(0)).toBeNull();
    expect(formatEuros(null)).toBeNull();
    expect(formatEuros(undefined)).toBeNull();
  });
});
