import { Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/shared/EmptyState";
import { formatCurrency } from "@/lib/utils";
import type { StatusBreakdownPoint } from "@shared/types";
import { PieChart as PieChartIcon } from "lucide-react";

const STATUS_COLORS: Record<string, string> = {
  Paid: "hsl(var(--success))",
  Partial: "hsl(var(--warning))",
  Pending: "hsl(var(--sidebar) / 0.35)",
  Overdue: "hsl(var(--destructive))",
};

export function StatusPieChart({ data }: { data: StatusBreakdownPoint[] }) {
  const total = data.reduce((sum, d) => sum + d.count, 0);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Payment Status</CardTitle>
        <p className="text-sm text-muted-foreground">Invoices billed in this period.</p>
      </CardHeader>
      <CardContent>
        {total === 0 ? (
          <EmptyState icon={PieChartIcon} title="No invoices yet" description="Status breakdown will appear here." />
        ) : (
          <div className="relative">
            <div className="pointer-events-none absolute inset-x-0 top-[104px] text-center">
              <p className="text-3xl font-extrabold leading-none tabular-nums">{total}</p>
              <p className="mt-1 text-xs text-muted-foreground">invoice{total === 1 ? "" : "s"}</p>
            </div>
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie data={data} dataKey="count" nameKey="status" cy={120} innerRadius={68} outerRadius={98} paddingAngle={3} cornerRadius={6} stroke="none">
                {data.map((entry) => (
                  <Cell key={entry.status} fill={STATUS_COLORS[entry.status]} />
                ))}
              </Pie>
              <Tooltip
                formatter={(value: number, _name, entry) => [
                  `${value} invoice(s) · ${formatCurrency(entry.payload.amount)}`,
                  entry.payload.status,
                ]}
                contentStyle={{ borderRadius: 12, fontSize: 13, border: "1px solid hsl(var(--border))", boxShadow: "0 8px 24px -12px rgb(16 24 40 / 0.2)" }}
              />
              <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} formatter={(value) => <span className="text-muted-foreground">{value}</span>} />
            </PieChart>
          </ResponsiveContainer>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
