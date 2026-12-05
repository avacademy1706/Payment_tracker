import type { LucideIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface StatCardProps {
  label: string;
  value: string;
  icon: LucideIcon;
  tone?: "default" | "success" | "warning" | "destructive";
  hint?: string;
}

const TONE_STYLES: Record<NonNullable<StatCardProps["tone"]>, { icon: string; bar: string }> = {
  default: { icon: "bg-accent text-primary", bar: "bg-brand-gradient" },
  success: { icon: "bg-success/10 text-success", bar: "bg-success" },
  warning: { icon: "bg-warning/15 text-warning", bar: "bg-warning" },
  destructive: { icon: "bg-destructive/10 text-destructive", bar: "bg-destructive" },
};

export function StatCard({ label, value, icon: Icon, tone = "default", hint }: StatCardProps) {
  const styles = TONE_STYLES[tone];

  return (
    <Card className="relative overflow-hidden transition-shadow hover:shadow-lg">
      <span className={cn("absolute inset-x-0 top-0 h-1", styles.bar)} />
      <CardContent className="flex items-start justify-between gap-3 p-4 sm:p-5">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{label}</p>
          <p className="mt-2 whitespace-nowrap text-xl font-bold leading-tight tracking-tight tabular-nums sm:text-2xl">{value}</p>
          {hint && <p className="mt-1.5 text-xs text-muted-foreground">{hint}</p>}
        </div>
        <div className={cn("hidden h-11 w-11 shrink-0 items-center justify-center rounded-xl sm:flex", styles.icon)}>
          <Icon className="h-5 w-5" />
        </div>
      </CardContent>
    </Card>
  );
}
