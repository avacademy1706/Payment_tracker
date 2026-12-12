import * as React from "react";
import { Loader2 } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useRaiseScheduleEntry } from "@/hooks/useBillingSchedule";
import { formatCurrency, toDateInputValue } from "@/lib/utils";
import type { ScheduledInvoice } from "@shared/types";

export function RaiseInvoiceDialog({ entry, onClose }: { entry: ScheduledInvoice; onClose: () => void }) {
  const raise = useRaiseScheduleEntry();
  const [invoiceNumber, setInvoiceNumber] = React.useState("");
  const [invoiceDate, setInvoiceDate] = React.useState(toDateInputValue(new Date()));
  const [dueDate, setDueDate] = React.useState("");
  const [amount, setAmount] = React.useState(entry.amount > 0 ? String(entry.amount) : "");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    await raise.mutateAsync({
      id: entry._id,
      invoiceNumber: invoiceNumber.trim() || undefined,
      invoiceDate: invoiceDate || undefined,
      dueDate: dueDate || undefined,
      amount: Number(amount) || undefined,
    });
    onClose();
  };

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Raise invoice</DialogTitle>
          <DialogDescription>
            {entry.client.name} — {entry.title}
            {entry.amount > 0 ? ` (${formatCurrency(entry.amount)})` : ""}. This creates the invoice in the tracker and takes it off the
            to-invoice list.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="raise-number">Invoice No. (optional)</Label>
            <Input id="raise-number" placeholder="The number on the invoice you send" value={invoiceNumber} onChange={(e) => setInvoiceNumber(e.target.value)} />
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-1.5">
              <Label htmlFor="raise-amount">Amount (₹)</Label>
              <Input id="raise-amount" type="number" min={0} step="0.01" required value={amount} onChange={(e) => setAmount(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="raise-date">Invoice date</Label>
              <Input id="raise-date" type="date" value={invoiceDate} onChange={(e) => setInvoiceDate(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="raise-due">Due date</Label>
              <Input id="raise-due" type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
            </div>
          </div>
          <p className="text-xs text-muted-foreground">Leave the due date blank for 7 days after the invoice date.</p>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={raise.isPending}>
              {raise.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
              Raise invoice
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
