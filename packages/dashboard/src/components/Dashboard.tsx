import { DashboardHeader } from "./DashboardHeader";
import { Columns, type AreaColumn } from "./Columns";
import { InboxCard } from "./InboxCard";
import { BankCard } from "./BankCard";
import { RentCard } from "./RentCard";
import { TaxCard } from "./TaxCard";
import { HoursCard } from "./HoursCard";

/** The three life-areas — the single source of truth for both layout variants. */
const columns: AreaColumn[] = [
  {
    key: "personal",
    title: "Persönlich",
    accent: "#4F6BD8",
    content: (
      <>
        <InboxCard account="personal" />
        <BankCard />
      </>
    ),
  },
  {
    key: "tevim",
    title: "tevim GmbH",
    tabTitle: "tevim",
    accent: "#C77A2E",
    content: (
      <>
        <InboxCard account="work" />
        <TaxCard />
        <HoursCard />
      </>
    ),
  },
  {
    key: "real-estate",
    title: "Immobilien",
    accent: "#3E8E6B",
    content: <RentCard />,
  },
];

/** The dashboard shell: header + three life-area columns (tabs on phones). */
export function Dashboard() {
  return (
    <div className="min-h-full px-6 pb-10">
      <div className="max-w-[1120px] mx-auto">
        <Columns columns={columns} header={<DashboardHeader />} />
      </div>
    </div>
  );
}
