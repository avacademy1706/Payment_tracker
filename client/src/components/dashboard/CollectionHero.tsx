import { TrendingUp } from "lucide-react";
import { formatCurrency } from "@/lib/utils";
import type { DashboardSummary } from "@shared/types";

export function CollectionHero({ summary, periodLabel }: { summary: DashboardSummary; periodLabel: string }) {
  const rate = Math.max(0, Math.min(100, summary.collectionRate));

  return (
    <div className="relative overflow-hidden rounded-2xl bg-sidebar p-6 text-white shadow-card sm:p-8">
      <div className="pointer-events-none absolute -right-16 -top-24 h-72 w-72 rounded-full bg-brand-gradient opacity-40 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 left-1/3 h-64 w-64 rounded-full bg-brand-gradient opacity-20 blur-3xl" />

      <div className="relative grid gap-6 lg:grid-cols-[1.4fr_1fr] lg:items-end">
        <div>
          <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-white/60">
            <TrendingUp className="h-4 w-4" />
            Collected · {periodLabel}
          </p>
          <p className="mt-3 text-4xl font-extrabold tracking-tight tabular-nums sm:text-5xl">
            {formatCurrency(summary.collectedRevenue)}
          </p>
          <p className="mt-2 text-sm text-white/70">
            of {formatCurrency(summary.expectedRevenue)} billed for this period
          </p>

          <div className="mt-6 max-w-md">
            <div className="flex items-center justify-between text-xs font-medium text-white/70">
              <span>Collection rate</span>
              <span className="tabular-nums text-white">{rate.toFixed(1)}%</span>
            </div>
            <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-white/10">
              <div className="h-full rounded-full bg-brand-gradient transition-all duration-700" style={{ width: `${rate}%` }} />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-xl bg-white/[0.07] p-4 ring-1 ring-white/10 backdrop-blur">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-white/60">Outstanding</p>
            <p className="mt-1.5 text-xl font-bold tabular-nums">{formatCurrency(summary.outstandingBalance)}</p>
            <p className="mt-1 text-xs text-white/60">across all invoices</p>
          </div>
          <div className="rounded-xl bg-white/[0.07] p-4 ring-1 ring-white/10 backdrop-blur">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-white/60">Overdue</p>
            <p className="mt-1.5 text-xl font-bold tabular-nums text-[#ff9a85]">{formatCurrency(summary.overdueAmount)}</p>
            <p className="mt-1 text-xs text-white/60">{summary.dueSoonCount} due within 7 days</p>
          </div>
        </div>
      </div>
    </div>
  );
}
