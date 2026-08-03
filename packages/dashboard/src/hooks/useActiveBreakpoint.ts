import { useSyncExternalStore } from "react";

// Tailwind's standard breakpoints, exposed to :root by a reference in index.css.
// We read their *values* (e.g. "40rem") and hand them straight to matchMedia, which
// evaluates rem/px natively — so the CSS `sm:`/`lg:` variants and this hook share one
// definition with no unit math. Ordered smallest → largest.
export const BREAKPOINT_NAMES = ["sm", "lg"] as const;
export type BreakpointName = (typeof BREAKPOINT_NAMES)[number];

// Tailwind's defaults, used only if the vars are unreadable (e.g. in tests).
const FALLBACK: Record<BreakpointName, string> = { sm: "40rem", lg: "64rem" };

/** Read `--breakpoint-sm` / `--breakpoint-lg` from :root, falling back if unset. */
export function readBreakpoints(): Record<BreakpointName, string> {
  const out = { ...FALLBACK };
  if (typeof document === "undefined") return out;
  const style = getComputedStyle(document.documentElement);
  for (const name of BREAKPOINT_NAMES) {
    const value = style.getPropertyValue(`--breakpoint-${name}`).trim();
    if (value) out[name] = value;
  }
  return out;
}

/**
 * The largest breakpoint whose media query currently matches, or `null` below the
 * smallest. `names` is smallest → largest and `matches[i]` is that query's state.
 * Pure — unit-tested.
 */
export function pickActive(names: readonly string[], matches: readonly boolean[]): string | null {
  let active: string | null = null;
  for (let i = 0; i < names.length; i++) if (matches[i]) active = names[i];
  return active;
}

function queries(): { name: BreakpointName; mql: MediaQueryList }[] {
  const bp = readBreakpoints();
  return BREAKPOINT_NAMES.map((name) => ({
    name,
    mql: window.matchMedia(`(min-width: ${bp[name]})`),
  }));
}

function subscribe(onChange: () => void): () => void {
  const qs = queries();
  for (const { mql } of qs) mql.addEventListener("change", onChange);
  return () => {
    for (const { mql } of qs) mql.removeEventListener("change", onChange);
  };
}

function getSnapshot(): string | null {
  const qs = queries();
  return pickActive(
    qs.map((q) => q.name),
    qs.map((q) => q.mql.matches),
  );
}

/**
 * The currently active layout breakpoint name (`"sm"` | `"lg"`), or `null` in the
 * stacked phone range below `sm`. Re-renders on breakpoint crossings.
 */
export function useActiveBreakpoint(): string | null {
  return useSyncExternalStore(subscribe, getSnapshot, () => null);
}
