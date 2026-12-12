import { Badge } from "@/components/ui/badge";

/** When an invoice should go out, relative to today: late, due now, soon, or later. */
export function RaiseBadge({ daysUntil }: { daysUntil: number }) {
  if (daysUntil < 0) return <Badge variant="destructive">Late by {-daysUntil}d</Badge>;
  if (daysUntil === 0) return <Badge variant="warning">Raise today</Badge>;
  if (daysUntil <= 7) return <Badge variant="warning">In {daysUntil}d</Badge>;
  return <Badge variant="secondary">In {daysUntil}d</Badge>;
}
