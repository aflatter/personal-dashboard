import { describe, it, expect } from "vitest";
import { pickActive, readBreakpoints } from "./useActiveBreakpoint";

describe("pickActive", () => {
  it("is null when no breakpoint matches (stacked phone range)", () => {
    expect(pickActive(["sm", "lg"], [false, false])).toBe(null);
  });

  it("is 'sm' when only the sm query matches", () => {
    expect(pickActive(["sm", "lg"], [true, false])).toBe("sm");
  });

  it("is 'lg' when both match — the largest wins", () => {
    expect(pickActive(["sm", "lg"], [true, true])).toBe("lg");
  });
});

describe("readBreakpoints", () => {
  it("falls back to Tailwind's default sm/lg widths when the vars are unavailable", () => {
    expect(readBreakpoints()).toEqual({ sm: "40rem", lg: "64rem" });
  });
});
