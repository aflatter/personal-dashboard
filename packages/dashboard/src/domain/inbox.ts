import { DAY } from "./constants";
import type { Inbox } from "./types";

/**
 * The inbox history chart is one SVG with two stacked zones over a shared day
 * grid: a backlog *area* (total mail in the inbox) on top, and per-day *flow*
 * bars (received up, processed down) below. Column i of the area sits directly
 * above bar i, so a day reads top-to-bottom. An optional marker band highlights
 * the day the oldest unread message arrived. All geometry is in these SVG user
 * units; the component only maps colours and draws the two baseline grid lines.
 */
export const INBOX_CHART = {
  /** viewBox width / height. */
  w: 330,
  h: 112,
  /** Plot inset from the left/right edges (outer bars sit flush to these). */
  x0: 2,
  x1: 328,
  /** Backlog-area zone: top of the axis and its baseline. */
  areaTop: 16,
  areaBase: 52,
  /** Flow zone: the zero midline and how far bars may rise / drop from it. */
  mid: 84,
  flowTop: 62,
  flowBottom: 108,
} as const;

/** Oldest-unread marker turns from amber to red once it is at least this old. */
export const OLDEST_UNREAD_URGENT_DAYS = 7;

/** One bar as an SVG rect. */
export interface BarRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface AreaGeom {
  /** `points` for the <polyline> outline. */
  line: string;
  /** `d` for the filled area <path> (down to the baseline and back). */
  area: string;
  /** Endpoint coordinates for the halo dot (today). */
  ex: number;
  ey: number;
}

export interface MarkerGeom {
  /** Left edge and width of the day-wide band. */
  x: number;
  width: number;
  /** Centre x (for the caret) — `x + width / 2`. */
  cx: number;
  /** Old enough to warrant the alarming colour. */
  urgent: boolean;
}

export interface InboxChartGeom {
  /** The value mapped to the top of the backlog axis. */
  axisMax: number;
  /** Backlog area, or null when there is no total history to draw. */
  area: AreaGeom | null;
  /** Received-per-day bars, rising from the midline. */
  received: BarRect[];
  /** Processed-per-day bars, dropping from the midline. */
  processed: BarRect[];
  /** Oldest-unread day band, or null when there is nothing unread (or unknown). */
  marker: MarkerGeom | null;
}

/**
 * Project an inbox's history into the combined chart. The flow series set the day
 * grid (one column each); the backlog area is right-aligned onto those columns —
 * both series end "today", so aligning by the right edge keeps a shorter total
 * history (a young inbox) truthfully under the most recent days.
 */
export function buildInboxChart(inbox: Inbox, now: number): InboxChartGeom {
  const { x0, x1, mid, flowTop, flowBottom } = INBOX_CHART;
  const received = inbox.receivedHistory;
  const processed = inbox.processedHistory;
  const n = Math.max(received.length, processed.length);

  // Degenerate inbox with no flow history yet: nothing to plot.
  if (n === 0) {
    return { axisMax: 10, area: null, received: [], processed: [], marker: null };
  }

  // Shared column geometry: outer bars flush to x0..x1, area vertices share cx.
  const w = Math.max(2, ((x1 - x0) / n) * 0.5);
  const step = n > 1 ? (x1 - x0 - w) / (n - 1) : 0;
  const cx = (i: number) => (n > 1 ? x0 + w / 2 + i * step : (x0 + x1) / 2);

  // Backlog area (right-aligned onto the last `n` columns).
  const totals = inbox.totalHistory.slice(-n);
  const axisMax = Math.max(10, Math.ceil(Math.max(inbox.total, ...totals) / 10) * 10);
  const area = buildArea(totals, axisMax, n, cx);

  // Flow bars.
  const fmax = Math.max(1, ...received, ...processed);
  const bar = (v: number, i: number, up: boolean): BarRect => {
    const h = (Math.max(0, v) / fmax) * (up ? mid - flowTop : flowBottom - mid);
    return { x: round(cx(i) - w / 2), y: round(up ? mid - h : mid), w: round(w), h: round(h) };
  };

  return {
    axisMax,
    area,
    received: received.map((v, i) => bar(v, i, true)),
    processed: processed.map((v, i) => bar(v, i, false)),
    marker: buildMarker(inbox.oldestUnreadAt, now, n, step, cx),
  };
}

/** Project the backlog totals onto the area zone, right-aligned to today. */
function buildArea(
  totals: number[],
  axisMax: number,
  n: number,
  cx: (i: number) => number,
): AreaGeom | null {
  const { areaTop, areaBase } = INBOX_CHART;
  const m = totals.length;
  if (m === 0) return null;
  const offset = n - m; // right-align: last total sits on the last column
  const ay = (v: number) => areaBase - (Math.max(0, v) / axisMax) * (areaBase - areaTop);
  const pts = totals.map((v, j) => [round(cx(offset + j)), round(ay(v))] as const);
  const line = pts.map((p) => `${p[0]},${p[1]}`).join(" ");
  const area = `M${pts.map((p) => `${p[0]},${p[1]}`).join(" L")} L${round(cx(n - 1))},${areaBase} L${round(cx(offset))},${areaBase} Z`;
  const last = pts[pts.length - 1];
  return { line, area, ex: last[0], ey: last[1] };
}

/** Place the oldest-unread band on the mail's arrival column, or null if none. */
function buildMarker(
  oldestUnreadAt: number | null,
  now: number,
  n: number,
  step: number,
  cx: (i: number) => number,
): MarkerGeom | null {
  if (oldestUnreadAt === null) return null;
  const ageDays = Math.max(0, Math.floor((now - oldestUnreadAt) / DAY));
  // Column n-1 is today; older mail sits further left, pinned at the window edge.
  const col = Math.max(0, Math.min(n - 1, n - 1 - ageDays));
  const width = step || INBOX_CHART.x1 - INBOX_CHART.x0;
  const centre = cx(col);
  return {
    x: round(centre - width / 2),
    width: round(width),
    cx: round(centre),
    urgent: ageDays >= OLDEST_UNREAD_URGENT_DAYS,
  };
}

export interface InboxView {
  unread: number;
  total: number;
  chart: InboxChartGeom;
}

/** Derive everything the inbox card needs from raw inbox state. */
export function inboxView(inbox: Inbox, now: number): InboxView {
  return {
    unread: inbox.unread,
    total: inbox.total,
    chart: buildInboxChart(inbox, now),
  };
}

function round(n: number): number {
  return Math.round(n * 10) / 10;
}
