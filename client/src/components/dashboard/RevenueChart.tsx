import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/shared/EmptyState";
import { formatCurrency } from "@/lib/utils";
import type { MonthlyRevenuePoint } from "@shared/types";
import { BarChart3 } from "lucide-react";

export function RevenueChart({ data }: { data: MonthlyRevenuePoint[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Monthly Revenue</CardTitle>
        <p className="text-sm text-muted-foreground">Billed vs. collected, last 12 months.</p>
      </CardHeader>
      <CardContent>
        {data.length === 0 ? (
          <EmptyState icon={BarChart3} title="No revenue data yet" description="Create invoices to see monthly trends." />
        ) : (
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={data} margin={{ left: 8, right: 8 }} barGap={4}>
              <defs>
                <linearGradient id="collectedFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="hsl(var(--brand-from))" />
                  <stop offset="100%" stopColor="hsl(var(--brand-to))" />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} className="stroke-border" />
              <XAxis dataKey="label" tick={{ fontSize: 12 }} tickLine={false} axisLine={false} />
              <YAxis
                tick={{ fontSize: 12 }}
                tickLine={false}
                axisLine={false}
                tickFormatter={(v) => formatCurrency(v).replace(".00", "")}
                width={80}
              />
              <Tooltip
                cursor={{ fill: "hsl(var(--accent) / 0.5)" }}
                formatter={(value: number) => formatCurrency(value)}
                contentStyle={{ borderRadius: 12, fontSize: 13, border: "1px solid hsl(var(--border))", boxShadow: "0 8px 24px -12px rgb(16 24 40 / 0.2)" }}
              />
              <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} formatter={(value) => <span className="text-muted-foreground">{value}</span>} />
              <Bar dataKey="expected" name="Expected" fill="hsl(var(--sidebar) / 0.18)" radius={[6, 6, 0, 0]} maxBarSize={36} />
              <Bar dataKey="collected" name="Collected" fill="url(#collectedFill)" radius={[6, 6, 0, 0]} maxBarSize={36} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  );
}
