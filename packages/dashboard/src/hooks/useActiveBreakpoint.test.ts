import { describe, it, expect } from "vitest";
import { activeFor, readBreakpoints } from "./useActiveBreakpoint";

const BPS = { sm: 640, lg: 1024 };

describe("activeFor", () => {
  it("is null below the smallest breakpoint (stacked phone range)", () => {
    expect(activeFor(BPS, 402)).toBe(null); // iPhone 16 Pro
    expect(activeFor(BPS, 639)).toBe(null);
  });

  it("is 'sm' from the sm breakpoint up to (not including) lg", () => {
    expect(activeFor(BPS, 640)).toBe("sm");
    expect(activeFor(BPS, 1023)).toBe("sm");
  });

  it("is 'lg' at and above the lg breakpoint", () => {
    expect(activeFor(BPS, 1024)).toBe("lg");
    expect(activeFor(BPS, 1600)).toBe("lg");
  });
});

describe("readBreakpoints", () => {
  it("falls back to the known pixel values when the CSS vars are unavailable", () => {
    // No jsdom document here → the guarded fallback path.
    expect(readBreakpoints()).toEqual(BPS); // { sm: 640, lg: 1024 } fallback
  });
});
