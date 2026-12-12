import * as React from "react";
import { CalendarPlus, FilePlus2, Plus, Trash2 } from "lucide-react";
import { PageHeader } from "@/components/shared/PageHeader";
import { EmptyState } from "@/components/shared/EmptyState";
import { TableSkeleton } from "@/components/shared/TableSkeleton";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { RaiseBadge } from "@/components/schedule/RaiseBadge";
import { RaiseInvoiceDialog } from "@/components/schedule/RaiseInvoiceDialog";
import { ScheduleFormDialog } from "@/components/schedule/ScheduleFormDialog";
import { useBillingSchedule, useDeleteScheduleEntry } from "@/hooks/useBillingSchedule";
import { formatCurrency, formatDate } from "@/lib/utils";
import type { ScheduledInvoice } from "@shared/types";

export default function BillingSchedule() {
  const { data, isLoading } = useBillingSchedule("planned");
  const remove = useDeleteScheduleEntry();
  const [formOpen, setFormOpen] = React.useState(false);
  const [raising, setRaising] = React.useState<ScheduledInvoice | undefined>();

  const items = data ?? [];
  const total = items.reduce((sum, e) => sum + e.amount, 0);

  return (
    <div className="space-y-4">
      <PageHeader
        title="To Invoice"
        description="Invoices you still need to raise, in the order they fall due to go out."
        actions={
          <Button onClick={() => setFormOpen(true)}>
            <Plus className="h-4 w-4" />
            Schedule an invoice
          </Button>
        }
      />

      <Card className="overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Raise on</TableHead>
              <TableHead>Client</TableHead>
              <TableHead>Invoice for</TableHead>
              <TableHead className="text-right">Amount</TableHead>
              <TableHead>When</TableHead>
              <TableHead className="w-40" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading && !data ? (
              <TableSkeleton columns={6} />
            ) : items.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6}>
                  <EmptyState icon={CalendarPlus} title="Nothing scheduled" description="Schedule an invoice to be reminded when it is time to raise it." />
                </TableCell>
              </TableRow>
            ) : (
              items.map((entry) => (
                <TableRow key={entry._id}>
                  <TableCell className="whitespace-nowrap font-medium">{formatDate(entry.raiseOn)}</TableCell>
                  <TableCell className="whitespace-nowrap font-semibold">{entry.client.name}</TableCell>
                  <TableCell>
                    <div>{entry.title}</div>
                    {entry.notes && <div className="max-w-xl text-xs text-muted-foreground">{entry.notes}</div>}
                  </TableCell>
                  <TableCell className="whitespace-nowrap text-right font-semibold tabular-nums">
                    {entry.amount > 0 ? formatCurrency(entry.amount) : <span className="font-normal text-muted-foreground">To be agreed</span>}
                  </TableCell>
                  <TableCell>
                    <RaiseBadge daysUntil={entry.daysUntil} />
                  </TableCell>
                  <TableCell>
                    <div className="flex justify-end gap-1.5">
                      <Button size="sm" variant="outline" onClick={() => setRaising(entry)}>
                        <FilePlus2 className="h-3.5 w-3.5" />
                        Raise
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        aria-label="Remove from schedule"
                        onClick={() => window.confirm(`Remove "${entry.title}" from the schedule?`) && remove.mutate(entry._id)}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
        {items.length > 0 && (
          <div className="border-t px-5 py-3 text-sm text-muted-foreground">
            {items.length} invoice{items.length === 1 ? "" : "s"} to raise · <span className="font-semibold text-foreground">{formatCurrency(total)}</span> in total
          </div>
        )}
      </Card>

      <ScheduleFormDialog open={formOpen} onOpenChange={setFormOpen} />
      {raising && <RaiseInvoiceDialog entry={raising} onClose={() => setRaising(undefined)} />}
    </div>
  );
}
