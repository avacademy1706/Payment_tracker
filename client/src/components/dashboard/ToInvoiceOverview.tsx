import * as React from "react";
import { Link } from "react-router-dom";
import { FilePlus2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { RaiseBadge } from "@/components/schedule/RaiseBadge";
import { RaiseInvoiceDialog } from "@/components/schedule/RaiseInvoiceDialog";
import { useBillingSchedule } from "@/hooks/useBillingSchedule";
import { formatCurrency, formatDate } from "@/lib/utils";
import type { ScheduledInvoice } from "@shared/types";

const WINDOW_DAYS = 30;
const MAX_ROWS = 6;

/** Invoices that are late to go out or should be raised within the next 30 days. Hidden when there are none. */
export function ToInvoiceOverview() {
  const { data } = useBillingSchedule("planned");
  const [raising, setRaising] = React.useState<ScheduledInvoice | undefined>();

  const soon = (data ?? []).filter((e) => e.daysUntil <= WINDOW_DAYS);
  if (soon.length === 0) return null;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Invoices to Raise</CardTitle>
        <p className="text-sm text-muted-foreground">Late or due to go out within {WINDOW_DAYS} days.</p>
      </CardHeader>
      <CardContent className="p-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Raise on</TableHead>
              <TableHead>Client</TableHead>
              <TableHead>Invoice for</TableHead>
              <TableHead>When</TableHead>
              <TableHead className="text-right">Amount</TableHead>
              <TableHead className="w-24" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {soon.slice(0, MAX_ROWS).map((entry) => (
              <TableRow key={entry._id}>
                <TableCell className="whitespace-nowrap">{formatDate(entry.raiseOn)}</TableCell>
                <TableCell className="whitespace-nowrap font-semibold">{entry.client.name}</TableCell>
                <TableCell>{entry.title}</TableCell>
                <TableCell>
                  <RaiseBadge daysUntil={entry.daysUntil} />
                </TableCell>
                <TableCell className="whitespace-nowrap text-right font-semibold tabular-nums">
                  {entry.amount > 0 ? formatCurrency(entry.amount) : "To be agreed"}
                </TableCell>
                <TableCell>
                  <Button size="sm" variant="outline" onClick={() => setRaising(entry)}>
                    <FilePlus2 className="h-3.5 w-3.5" />
                    Raise
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        <div className="border-t px-5 py-3 text-sm">
          <Link to="/to-invoice" className="font-medium text-primary hover:underline">
            View the full billing schedule →
          </Link>
        </div>
      </CardContent>
      {raising && <RaiseInvoiceDialog entry={raising} onClose={() => setRaising(undefined)} />}
    </Card>
  );
}
