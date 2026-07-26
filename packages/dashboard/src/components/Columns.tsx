import { useState, type ReactNode } from "react";
import { Tabs } from "@base-ui/react/tabs";
import { ColumnHeader } from "./ui";
import { useActiveBreakpoint } from "../hooks/useActiveBreakpoint";

export interface AreaColumn {
  /** Stable identifier for the area (English slug). */
  key: string;
  /** German display label, e.g. "Persönlich". */
  title: string;
  /** Shorter label for the cramped mobile tab; defaults to `title`. */
  tabTitle?: string;
  /** Area accent color (hex). */
  accent: string;
  /** The area's cards. */
  content: ReactNode;
}

/**
 * The life-area layout. One data source (`columns`), two honest variants chosen by
 * viewport — because "three columns at once" and "one area at a time" are genuinely
 * different UIs:
 *   • Phone (below `--breakpoint-cols`): a Base UI tab widget — the single-panel model
 *     matches reality, so we use the full anatomy (List + Tabs + Panels) and get real
 *     roving-focus / arrow-key / ARIA tab semantics for free.
 *   • Wider: the plain multi-column grid — every area is an always-visible section.
 * The header (greeting + date) slots into whichever variant is showing.
 */
export function Columns({ columns, header }: { columns: AreaColumn[]; header?: ReactNode }) {
  const stacked = useActiveBreakpoint() === null; // below `cols` → phone
  return stacked ? (
    <MobileTabs columns={columns} header={header} />
  ) : (
    <DesktopGrid columns={columns} header={header} />
  );
}

function MobileTabs({ columns, header }: { columns: AreaColumn[]; header?: ReactNode }) {
  const [active, setActive] = useState(columns[0]?.key);
  return (
    <Tabs.Root value={active} onValueChange={(value) => setActive(value as string)}>
      {/* Greeting + tab row share one sticky bar, pinned while cards scroll under. */}
      <div className="sticky top-0 z-20 bg-page pt-6">
        {header}
        <Tabs.List className="grid grid-cols-3 gap-2 mt-4 pb-1">
          {columns.map((c) => (
            <Tabs.Tab
              key={c.key}
              value={c.key}
              className="cursor-pointer opacity-40 transition-opacity aria-selected:opacity-100"
            >
              <ColumnHeader label={c.tabTitle ?? c.title} accent={c.accent} />
            </Tabs.Tab>
          ))}
        </Tabs.List>
      </div>
      {columns.map((c) => (
        <Tabs.Panel key={c.key} value={c.key} className="flex flex-col gap-3 pt-4">
          {c.content}
        </Tabs.Panel>
      ))}
    </Tabs.Root>
  );
}

function DesktopGrid({ columns, header }: { columns: AreaColumn[]; header?: ReactNode }) {
  return (
    <div className="pt-7">
      {header}
      <div className="grid grid-cols-2 wide:grid-cols-3 gap-4 items-start mt-6">
        {columns.map((c) => (
          <div key={c.key}>
            <ColumnHeader label={c.title} accent={c.accent} />
            <div className="flex flex-col gap-3">{c.content}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
