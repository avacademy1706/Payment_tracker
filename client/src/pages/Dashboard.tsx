import * as React from "react";
import { Users, IndianRupee, Clock3, PieChart } from "lucide-react";
import { PageHeader } from "@/components/shared/PageHeader";
import { StatCard } from "@/components/dashboard/StatCard";
import { CollectionHero } from "@/components/dashboard/CollectionHero";
import { RevenueChart } from "@/components/dashboard/RevenueChart";
import { StatusPieChart } from "@/components/dashboard/StatusPieChart";
import { TopOutstandingTable } from "@/components/dashboard/TopOutstandingTable";
import { DuesOverview } from "@/components/dashboard/DuesOverview";
import { ToInvoiceOverview } from "@/components/dashboard/ToInvoiceOverview";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useDashboard, type DashboardParams } from "@/hooks/useDashboard";
import { formatCurrency } from "@/lib/utils";

const PERIOD_LABELS: Record<DashboardParams["period"], string> = {
  currentMonth: "Current Month",
  previousMonth: "Previous Month",
  currentYear: "Current Year",
  custom: "Custom Range",
};

export default function Dashboard() {
  const [period, setPeriod] = React.useState<DashboardParams["period"]>("currentMonth");
  const { data, isLoading } = useDashboard({ period });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Dashboard"
        description="A snapshot of collections, dues and outstanding balances."
        actions={
          <Select value={period} onValueChange={(v) => setPeriod(v as DashboardParams["period"])}>
            <SelectTrigger className="w-44">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {Object.entries(PERIOD_LABELS).map(([value, label]) => (
                <SelectItem key={value} value={value}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        }
      />

      {isLoading && !data ? (
        <div className="space-y-4">
          <Skeleton className="h-52 rounded-2xl" />
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-28 rounded-xl" />
            ))}
          </div>
        </div>
      ) : data ? (
        <>
          <CollectionHero summary={data.summary} periodLabel={PERIOD_LABELS[period]} />

          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <StatCard label="Clients" value={String(data.summary.totalClients)} icon={Users} hint={`${data.summary.activeClients} active`} />
            <StatCard label="Billed" value={formatCurrency(data.summary.expectedRevenue)} icon={IndianRupee} tone="success" hint="Expected this period" />
            <StatCard label="Pending" value={formatCurrency(data.summary.pendingAmount)} icon={Clock3} tone="warning" hint="Not yet due, unpaid" />
            <StatCard label="Partially Paid" value={formatCurrency(data.summary.partialAmount)} icon={PieChart} hint="Balance on part-paid invoices" />
          </div>

          <ToInvoiceOverview />

          <DuesOverview />

          <div className="grid gap-4 lg:grid-cols-5">
            <div className="lg:col-span-3">
              <RevenueChart data={data.monthlyRevenue} />
            </div>
            <div className="lg:col-span-2">
              <StatusPieChart data={data.statusBreakdown} />
            </div>
          </div>

          <TopOutstandingTable data={data.topOutstanding} />
        </>
      ) : null}
    </div>
  );
}
