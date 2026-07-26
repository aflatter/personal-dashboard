import { describe, it, expect } from "vitest";
import { activeFor, readBreakpoints } from "./useActiveBreakpoint";

const BPS = { cols: 680, wide: 1040 };

describe("activeFor", () => {
  it("is null below the smallest breakpoint (stacked phone range)", () => {
    expect(activeFor(BPS, 375)).toBe(null);
    expect(activeFor(BPS, 679)).toBe(null);
  });

  it("is 'cols' from the cols breakpoint up to (not including) wide", () => {
    expect(activeFor(BPS, 680)).toBe("cols");
    expect(activeFor(BPS, 1039)).toBe("cols");
  });

  it("is 'wide' at and above the wide breakpoint", () => {
    expect(activeFor(BPS, 1040)).toBe("wide");
    expect(activeFor(BPS, 1600)).toBe("wide");
  });
});

describe("readBreakpoints", () => {
  it("falls back to the known pixel values when the CSS vars are unavailable", () => {
    // No jsdom document here → the guarded fallback path.
    expect(readBreakpoints()).toEqual(BPS);
  });
});
