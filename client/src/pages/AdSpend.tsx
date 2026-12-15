import * as React from "react";
import { Megaphone, Plus, Trash2 } from "lucide-react";
import { PageHeader } from "@/components/shared/PageHeader";
import { EmptyState } from "@/components/shared/EmptyState";
import { TableSkeleton } from "@/components/shared/TableSkeleton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { AdSpendFormDialog } from "@/components/adspend/AdSpendFormDialog";
import { useAdSpend, useDeleteAdSpend } from "@/hooks/useAdSpend";
import { cn, formatCurrency, formatDate } from "@/lib/utils";

export default function AdSpend() {
  const { data, isLoading } = useAdSpend();
  const remove = useDeleteAdSpend();
  const [formOpen, setFormOpen] = React.useState(false);

  const summary = data?.summary ?? [];
  const items = data?.items ?? [];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Ad Spend"
        description="Ad budget clients have given you, what you have paid to ad platforms for them, and what is left."
        actions={
          <Button onClick={() => setFormOpen(true)}>
            <Plus className="h-4 w-4" />
            Record ad spend
          </Button>
        }
      />

      {summary.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {summary.map((row) => {
            const used = row.budgetReceived > 0 ? Math.min(100, (row.spent / row.budgetReceived) * 100) : row.spent > 0 ? 100 : 0;
            const overspent = row.balance < 0;
            return (
              <Card key={row.client._id}>
                <CardContent className="p-5">
                  <div className="flex items-baseline justify-between gap-3">
                    <p className="truncate font-semibold">{row.client.name}</p>
                    <p className="text-xs text-muted-foreground">{overspent ? "Overspent" : "Budget left"}</p>
                  </div>
                  <p className={cn("mt-1 text-2xl font-bold tabular-nums", overspent && "text-destructive")}>{formatCurrency(row.balance)}</p>
                  <div className="mt-3 h-2 overflow-hidden rounded-full bg-muted">
                    <div className={cn("h-full rounded-full", overspent ? "bg-destructive" : "bg-brand-gradient")} style={{ width: `${used}%` }} />
                  </div>
                  <dl className="mt-3 grid grid-cols-2 gap-y-1 text-sm">
                    <dt className="text-muted-foreground">Budget received</dt>
                    <dd className="text-right font-medium tabular-nums">{formatCurrency(row.budgetReceived)}</dd>
                    <dt className="text-muted-foreground">Spent on ads</dt>
                    <dd className="text-right font-medium tabular-nums">{formatCurrency(row.spent)}</dd>
                    {row.budgetBilled > row.budgetReceived && (
                      <>
                        <dt className="text-muted-foreground">Billed, not yet received</dt>
                        <dd className="text-right font-medium tabular-nums">{formatCurrency(row.budgetBilled - row.budgetReceived)}</dd>
                      </>
                    )}
                  </dl>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      <Card className="overflow-hidden">
        <CardHeader>
          <CardTitle>Payments to ad platforms</CardTitle>
        </CardHeader>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Date</TableHead>
              <TableHead>Client</TableHead>
              <TableHead>Paid to</TableHead>
              <TableHead>Reference</TableHead>
              <TableHead className="text-right">Amount</TableHead>
              <TableHead className="w-12" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading && !data ? (
              <TableSkeleton columns={6} />
            ) : items.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6}>
                  <EmptyState icon={Megaphone} title="No ad spend recorded" description="Record a payment to Google or Meta to track it against a client's ad budget." />
                </TableCell>
              </TableRow>
            ) : (
              items.map((item) => (
                <TableRow key={item._id}>
                  <TableCell className="whitespace-nowrap">{formatDate(item.spentOn)}</TableCell>
                  <TableCell className="whitespace-nowrap font-semibold">{item.client.name}</TableCell>
                  <TableCell>
                    <Badge variant="secondary">{item.platform}</Badge>
                  </TableCell>
                  <TableCell>
                    <div>{item.reference || "—"}</div>
                    {item.notes && <div className="text-xs text-muted-foreground">{item.notes}</div>}
                  </TableCell>
                  <TableCell className="whitespace-nowrap text-right font-semibold tabular-nums">{formatCurrency(item.amount)}</TableCell>
                  <TableCell>
                    <Button
                      size="sm"
                      variant="ghost"
                      aria-label="Remove ad spend entry"
                      onClick={() => window.confirm(`Remove this ${formatCurrency(item.amount)} ad spend entry?`) && remove.mutate(item._id)}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </Card>

      <p className="text-xs text-muted-foreground">
        Budget received counts payments on invoices marked "ad budget" when they are created. Ad spend never changes what a client has been billed or
        has paid.
      </p>

      <AdSpendFormDialog open={formOpen} onOpenChange={setFormOpen} />
    </div>
  );
}
