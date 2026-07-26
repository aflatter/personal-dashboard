import { inboxView, sourceProblem, type InboxAccount } from "../domain";
import { useDashboardStore } from "../store/DashboardContext";
import { Card, CardHeader, InboxHistoryChart, StatNumber, SyncButton } from "./ui";

/** Inbox widget (Posteingang) — used for both the personal and work account. */
export function InboxCard({ account }: { account: InboxAccount }) {
  const { state, now, syncing, sync } = useDashboardStore();
  const inbox = state.emails[account];
  const view = inboxView(inbox, now);
  // A failed or long-silent poll leaves the counts above frozen at their
  // last-good values, which look perfectly normal — so say so explicitly.
  const problem = sourceProblem(state.meta[`inbox:${account}`], now);

  return (
    <Card>
      <CardHeader
        title="Posteingang"
        subtitle={inbox.email}
        right={<SyncButton syncing={syncing} onClick={sync} />}
      />
      <div className="flex items-baseline gap-5 mt-[13px]">
        <StatNumber
          value={view.unread}
          label="ungelesen"
          valueColor="#4F6BD8"
          labelColor="#4F6BD8"
        />
        <StatNumber value={view.total} label="gesamt" valueColor="#5A6473" labelColor="#959DAA" />
      </div>
      <InboxHistoryChart chart={view.chart} />
      <InboxLegend showMarker={view.chart.marker !== null} />
      {problem ? <p className="text-[11px] text-status-overdue mt-3">{problem}</p> : null}
    </Card>
  );
}

/** Small key for the chart. The oldest-unread entry only shows when it is drawn. */
function InboxLegend({ showMarker }: { showMarker: boolean }) {
  return (
    <div className="flex flex-wrap gap-[14px] mt-[11px]">
      <LegendSwatch color="#9AA2AE" label="empfangen" />
      <LegendSwatch color="#4F6BD8" label="erledigt" />
      {showMarker && <LegendSwatch color="#B98A3A" label="ältester ungelesen" band />}
    </div>
  );
}

function LegendSwatch({ color, label, band }: { color: string; label: string; band?: boolean }) {
  return (
    <span className="flex items-center gap-[5px] text-[10.5px] text-secondary">
      <span
        className="inline-block w-[9px] h-[9px] rounded-[2px]"
        style={{ background: color, opacity: band ? 0.4 : 1 }}
      />
      {label}
    </span>
  );
}
