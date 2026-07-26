import { describe, expect, it } from "vitest";
import { DAY } from "./constants";
import { buildInboxChart, INBOX_CHART, inboxView, OLDEST_UNREAD_URGENT_DAYS } from "./inbox";
import type { Inbox } from "./types";

const NOW = new Date(2026, 5, 24, 12, 0, 0).getTime();

function makeInbox(partial: Partial<Inbox>): Inbox {
  return {
    account: "work",
    email: "alex@tevim.com",
    protocol: "JMAP",
    total: 0,
    unread: 0,
    oldestUnreadAt: null,
    history: [],
    totalHistory: [],
    receivedHistory: [],
    processedHistory: [],
    ...partial,
  };
}

describe("buildInboxChart", () => {
  const inbox = makeInbox({
    total: 138,
    unread: 23,
    totalHistory: [132, 136, 130, 138, 134, 133, 137, 135, 140, 138, 138, 139, 137, 138],
    receivedHistory: [14, 20, 12, 22, 18, 16, 21, 19, 24, 17, 15, 20, 13, 11],
    processedHistory: [12, 18, 13, 19, 16, 15, 19, 17, 21, 16, 14, 18, 11, 9],
  });

  it("rounds axisMax up to the next 10 across total and totalHistory", () => {
    expect(buildInboxChart(inbox, NOW).axisMax).toBe(140); // max series value is 140
  });

  it("gives one bar per flow day, received above and processed below the midline", () => {
    const chart = buildInboxChart(inbox, NOW);
    expect(chart.received).toHaveLength(14);
    expect(chart.processed).toHaveLength(14);
    // received bars end on the midline (they rise to it; within 0.1 rounding)...
    for (const b of chart.received) expect(b.y + b.h).toBeCloseTo(INBOX_CHART.mid, 0);
    // ...processed bars start on the midline and drop below.
    for (const b of chart.processed) expect(b.y).toBe(INBOX_CHART.mid);
  });

  it("lays the outer bars flush to both plot edges", () => {
    const chart = buildInboxChart(inbox, NOW);
    const first = chart.received[0];
    const last = chart.received[chart.received.length - 1];
    expect(first.x).toBeCloseTo(INBOX_CHART.x0, 5);
    expect(last.x + last.w).toBeCloseTo(INBOX_CHART.x1, 5);
  });

  it("aligns the backlog area vertices with the flow bar centres", () => {
    const chart = buildInboxChart(inbox, NOW);
    const areaXs = chart.area!.line.split(" ").map((p) => Number(p.split(",")[0]));
    const barCentres = chart.received.map((b) => b.x + b.w / 2);
    areaXs.forEach((x, i) => expect(x).toBeCloseTo(barCentres[i], 0));
  });

  it("right-aligns a short total history onto the most recent columns", () => {
    // Only 3 total points but 5 flow days: the area covers the last 3 columns.
    const chart = buildInboxChart(
      makeInbox({
        total: 30,
        totalHistory: [10, 20, 30],
        receivedHistory: [1, 2, 3, 4, 5],
        processedHistory: [0, 0, 0, 0, 0],
      }),
      NOW,
    );
    const areaXs = chart.area!.line.split(" ").map((p) => Number(p.split(",")[0]));
    const centres = chart.received.map((b) => b.x + b.w / 2);
    expect(areaXs).toHaveLength(3);
    expect(areaXs[0]).toBeCloseTo(centres[2], 1); // first area point on column 2 (of 0..4)
    expect(areaXs[2]).toBeCloseTo(centres[4], 1); // last on today's column
  });

  it("draws nothing for an inbox with no flow history yet", () => {
    const chart = buildInboxChart(makeInbox({}), NOW);
    expect(chart.received).toEqual([]);
    expect(chart.processed).toEqual([]);
    expect(chart.area).toBeNull();
    expect(chart.marker).toBeNull();
  });
});

describe("oldest-unread marker", () => {
  const base = {
    total: 40,
    totalHistory: [40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40],
    receivedHistory: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    processedHistory: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
  };

  it("is absent when nothing is unread (no timestamp)", () => {
    expect(buildInboxChart(makeInbox({ ...base, oldestUnreadAt: null }), NOW).marker).toBeNull();
  });

  it("sits on today's column for mail that arrived today", () => {
    const chart = buildInboxChart(makeInbox({ ...base, oldestUnreadAt: NOW }), NOW);
    const todayCentre = chart.received[13].x + chart.received[13].w / 2;
    expect(chart.marker!.cx).toBeCloseTo(todayCentre, 1);
    expect(chart.marker!.urgent).toBe(false);
  });

  it("drifts left with age and pins at the oldest column beyond the window", () => {
    const fourDays = buildInboxChart(makeInbox({ ...base, oldestUnreadAt: NOW - 4 * DAY }), NOW);
    const col9 = fourDays.received[9].x + fourDays.received[9].w / 2; // 13 - 4
    expect(fourDays.marker!.cx).toBeCloseTo(col9, 0);

    const ancient = buildInboxChart(makeInbox({ ...base, oldestUnreadAt: NOW - 999 * DAY }), NOW);
    const col0 = ancient.received[0].x + ancient.received[0].w / 2;
    expect(ancient.marker!.cx).toBeCloseTo(col0, 1);
  });

  it("turns urgent once it reaches the threshold", () => {
    const day = (n: number) =>
      buildInboxChart(makeInbox({ ...base, oldestUnreadAt: NOW - n * DAY }), NOW).marker!.urgent;
    expect(day(OLDEST_UNREAD_URGENT_DAYS - 1)).toBe(false);
    expect(day(OLDEST_UNREAD_URGENT_DAYS)).toBe(true);
  });
});

describe("inboxView", () => {
  it("passes through the hero counts and builds the chart", () => {
    const view = inboxView(
      makeInbox({ unread: 7, total: 42, receivedHistory: [1, 2], processedHistory: [3, 4] }),
      NOW,
    );
    expect(view.unread).toBe(7);
    expect(view.total).toBe(42);
    expect(view.chart.received).toHaveLength(2);
  });
});
