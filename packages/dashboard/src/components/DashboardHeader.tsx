import { formatHeaderDate } from "../presentation";
import { useDashboardStore } from "../store/DashboardContext";

/** Page header: greeting + live date, on a single row. */
export function DashboardHeader() {
  const { now } = useDashboardStore();
  const dateStr = formatHeaderDate(now);

  return (
    <div className="flex items-baseline justify-between gap-4">
      <h1 className="text-[22px] font-bold m-0 tracking-[-0.015em]">Guten Morgen.</h1>
      <span className="tnum text-[13px] text-secondary capitalize whitespace-nowrap">
        {dateStr}
      </span>
    </div>
  );
}
