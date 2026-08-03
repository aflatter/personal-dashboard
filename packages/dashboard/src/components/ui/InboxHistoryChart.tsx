import { INBOX_CHART, type InboxChartGeom } from "../../domain";

// Light-only palette, matching the other inbox visuals (hard-coded hex is the
// house style for these SVGs; see the tokens in index.css).
const RECEIVED = "#9AA2AE"; // slate — mail in (and the backlog fill)
const PROCESSED = "#4F6BD8"; // blue — mail out
const TOTAL = "#5A6473"; // dark slate — backlog line + number
const GRID = "#E7E4DD";
const AXIS = "#B4B1A8";
const LABEL = "#9A9A95";
const CARD = "#ffffff";
const AMBER = "#B98A3A"; // oldest-unread marker, still fresh
const OVERDUE = "#C2453A"; // oldest-unread marker, aged past the threshold

const BAND_TOP = 14;

/**
 * The inbox history chart: a backlog area (total mail) stacked over per-day flow
 * bars (received up, processed down) on a shared day grid, with an optional band
 * marking the day the oldest unread message arrived — amber, turning red once it
 * has sat too long. All positions come pre-computed from `buildInboxChart`; this
 * only assigns colour and draws the two baseline grid lines and labels.
 */
export function InboxHistoryChart({ chart }: { chart: InboxChartGeom }) {
  const { w, h, mid, areaBase, flowTop, flowBottom } = INBOX_CHART;
  const { area, received, processed, marker, axisMax } = chart;
  const markColor = marker?.urgent ? OVERDUE : AMBER;

  return (
    <svg width="100%" height={h} viewBox={`0 0 ${w} ${h}`} className="mt-3 block overflow-visible">
      {/* Oldest-unread day band, behind the data as a highlight column. */}
      {marker && (
        <>
          <rect
            x={marker.x}
            y={BAND_TOP}
            width={marker.width}
            height={flowBottom - BAND_TOP}
            fill={markColor}
            fillOpacity="0.16"
          />
          <polygon
            points={`${marker.cx - 3},5 ${marker.cx + 3},5 ${marker.cx},11`}
            fill={markColor}
          />
        </>
      )}

      {/* Backlog: total mail in the inbox, read off its own axis. */}
      <line x1="0" y1={areaBase} x2={w} y2={areaBase} stroke={GRID} strokeWidth="1" />
      {area && (
        <>
          <path d={area.area} fill={RECEIVED} fillOpacity="0.18" />
          <polyline
            points={area.line}
            fill="none"
            stroke={TOTAL}
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx={area.ex} cy={area.ey} r="3.6" fill={CARD} />
          <circle cx={area.ex} cy={area.ey} r="2.2" fill={TOTAL} />
        </>
      )}

      {/* Daily flow: received rises, processed drops from the zero midline. */}
      {received.map((b, i) => (
        <rect key={`r${i}`} x={b.x} y={b.y} width={b.w} height={b.h} rx="1" fill={RECEIVED} />
      ))}
      {processed.map((b, i) => (
        <rect key={`p${i}`} x={b.x} y={b.y} width={b.w} height={b.h} rx="1" fill={PROCESSED} />
      ))}
      <line x1="0" y1={mid} x2={w} y2={mid} stroke={GRID} strokeWidth="1" />

      {/* Zone labels + scale hints. */}
      <text x="3" y="12" fontSize="8.5" fontWeight="600" fill={LABEL}>
        Bestand
      </text>
      <text x={w} y="12" textAnchor="end" fontSize="8" fill={AXIS} className="tnum">
        {axisMax}
      </text>
      <text x="3" y={flowTop - 1} fontSize="8.5" fontWeight="600" fill={LABEL}>
        pro Tag
      </text>
      <text x={w} y={h - 1} textAnchor="end" fontSize="8" fill={AXIS}>
        heute →
      </text>
    </svg>
  );
}
