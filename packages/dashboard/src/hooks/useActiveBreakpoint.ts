import { useSyncExternalStore } from "react";

// The layout breakpoints we care about, smallest → largest. The pixel values are
// NOT hardcoded here — they are read at runtime from the matching `--breakpoint-*`
// CSS custom properties in index.css, so Tailwind's `cols:`/`wide:` variants and this
// hook can never drift. The fallbacks only apply if the vars are missing (e.g. tests).
export const BREAKPOINT_NAMES = ["cols", "wide"] as const;
export type BreakpointName = (typeof BREAKPOINT_NAMES)[number];

const FALLBACK: Record<BreakpointName, number> = { cols: 680, wide: 1040 };

/** Read `--breakpoint-cols` / `--breakpoint-wide` (px) from :root, falling back if unset. */
export function readBreakpoints(): Record<BreakpointName, number> {
  const out = { ...FALLBACK };
  if (typeof document === "undefined") return out;
  const style = getComputedStyle(document.documentElement);
  for (const name of BREAKPOINT_NAMES) {
    const px = parseFloat(style.getPropertyValue(`--breakpoint-${name}`));
    if (!Number.isNaN(px)) out[name] = px;
  }
  return out;
}

/**
 * The active breakpoint for a viewport `width`: the largest whose min-width is met,
 * or `null` below the smallest (the stacked, phone-sized range). Pure — unit-tested.
 */
export function activeFor(breakpoints: Record<string, number>, width: number): string | null {
  let active: string | null = null;
  let activePx = -1;
  for (const [name, px] of Object.entries(breakpoints)) {
    if (width >= px && px > activePx) {
      active = name;
      activePx = px;
    }
  }
  return active;
}

function mediaList(): { name: string; mql: MediaQueryList }[] {
  return Object.entries(readBreakpoints())
    .sort((a, b) => a[1] - b[1])
    .map(([name, px]) => ({ name, mql: window.matchMedia(`(min-width: ${px}px)`) }));
}

function subscribe(onChange: () => void): () => void {
  const lists = mediaList();
  for (const { mql } of lists) mql.addEventListener("change", onChange);
  return () => {
    for (const { mql } of lists) mql.removeEventListener("change", onChange);
  };
}

function getSnapshot(): string | null {
  let active: string | null = null;
  for (const { name, mql } of mediaList()) if (mql.matches) active = name; // sorted asc → largest match wins
  return active;
}

/**
 * The currently active layout breakpoint name (`"cols"` | `"wide"`), or `null` in the
 * stacked phone range below `--breakpoint-cols`. Re-renders on breakpoint crossings.
 */
export function useActiveBreakpoint(): string | null {
  return useSyncExternalStore(subscribe, getSnapshot, () => null);
}
