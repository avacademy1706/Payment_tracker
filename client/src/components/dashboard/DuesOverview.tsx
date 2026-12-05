import * as React from "react";
import { Link } from "react-router-dom";
import { CheckCircle2, Receipt } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { EmptyState } from "@/components/shared/EmptyState";
import { TableSkeleton } from "@/components/shared/TableSkeleton";
import { RecordPaymentDialog } from "@/components/payments/RecordPaymentDialog";
import { useOverdueInvoices, useUpcomingDues } from "@/hooks/useOverdueUpcoming";
import { formatCurrency, billingMonthLabel } from "@/lib/utils";

const ROWS_PER_SECTION = 5;

interface DueRow {
  _id: string;
  invoiceNumber: string;
  billingMonth: string;
  balance: number;
  client: { _id: string; name: string; company: string };
  status: { label: string; variant: "destructive" | "warning" | "secondary" };
}

export function DuesOverview() {
  const { data: overdueData, isLoading: overdueLoading } = useOverdueInvoices({ page: 1, pageSize: ROWS_PER_SECTION });
  const { data: upcomingData, isLoading: upcomingLoading } = useUpcomingDues(7);
  const [paymentTarget, setPaymentTarget] = React.useState<DueRow | undefined>();

  const isLoading = overdueLoading || upcomingLoading;

  const overdueRows: DueRow[] = (overdueData?.items ?? []).map((inv) => {
    const i = inv as unknown as { _id: string; invoiceNumber: string; billingMonth: string; balance: number; daysOverdue: number; client: DueRow["client"] };
    return { _id: i._id, invoiceNumber: i.invoiceNumber, billingMonth: i.billingMonth, balance: i.balance, client: i.client, status: { label: `Overdue ${i.daysOverdue}d`, variant: "destructive" } };
  });

  const upcomingRows: DueRow[] = ((upcomingData ?? []) as unknown as { _id: string; invoiceNumber: string; billingMonth: string; balance: number; daysRemaining: number; client: DueRow["client"] }[])
    .slice(0, ROWS_PER_SECTION)
    .map((i) => ({
      _id: i._id,
      invoiceNumber: i.invoiceNumber,
      billingMonth: i.billingMonth,
      balance: i.balance,
      client: i.client,
      status: {
        label: i.daysRemaining === 0 ? "Due today" : `Due in ${i.daysRemaining}d`,
        variant: i.daysRemaining <= 2 ? "warning" : "secondary",
      },
    }));

  const rows = [...overdueRows, ...upcomingRows];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Dues &amp; Upcoming Invoices</CardTitle>
        <p className="text-sm text-muted-foreground">Most urgent first — overdue, then due within 7 days.</p>
      </CardHeader>
      <CardContent className="p-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Client</TableHead>
              <TableHead>Invoice</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Outstanding</TableHead>
              <TableHead className="w-16" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableSkeleton columns={5} />
            ) : rows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5}>
                  <EmptyState icon={CheckCircle2} title="Nothing needs attention" description="No overdue invoices and nothing due within 7 days." />
                </TableCell>
              </TableRow>
            ) : (
              rows.map((row) => (
                <TableRow key={row._id}>
                  <TableCell>
                    <Link to={`/clients/${row.client._id}`} className="whitespace-nowrap font-semibold hover:underline">
                      {row.client.name}
                    </Link>
                    {row.client.company && <p className="text-xs text-muted-foreground">{row.client.company}</p>}
                  </TableCell>
                  <TableCell className="whitespace-nowrap">
                    <div>{row.invoiceNumber}</div>
                    <div className="text-xs text-muted-foreground">{billingMonthLabel(row.billingMonth)}</div>
                  </TableCell>
                  <TableCell>
                    <Badge variant={row.status.variant}>{row.status.label}</Badge>
                  </TableCell>
                  <TableCell className="whitespace-nowrap text-right font-semibold tabular-nums">{formatCurrency(row.balance)}</TableCell>
                  <TableCell>
                    <Button size="sm" variant="outline" onClick={() => setPaymentTarget(row)}>
                      <Receipt className="h-3.5 w-3.5" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
        {rows.length > 0 && (
          <div className="flex flex-wrap gap-4 border-t px-5 py-3 text-sm">
            <Link to="/overdue" className="font-medium text-primary hover:underline">
              View all overdue →
            </Link>
            <Link to="/upcoming-dues" className="font-medium text-primary hover:underline">
              View all upcoming →
            </Link>
          </div>
        )}
      </CardContent>

      {paymentTarget && (
        <RecordPaymentDialog
          open={!!paymentTarget}
          onOpenChange={(o) => !o && setPaymentTarget(undefined)}
          defaultClientId={paymentTarget.client._id}
          defaultInvoiceId={paymentTarget._id}
        />
      )}
    </Card>
  );
}
