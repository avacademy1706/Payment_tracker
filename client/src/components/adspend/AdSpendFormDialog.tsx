import * as React from "react";
import { Loader2 } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useClients } from "@/hooks/useClients";
import { useCreateAdSpend } from "@/hooks/useAdSpend";
import { toDateInputValue } from "@/lib/utils";
import { AD_PLATFORMS, type AdPlatform } from "@shared/types";

export function AdSpendFormDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const { data: clients } = useClients({ pageSize: 500, activeOnly: true });
  const create = useCreateAdSpend();
  const [clientId, setClientId] = React.useState("");
  const [platform, setPlatform] = React.useState<AdPlatform>("Google Ads");
  const [amount, setAmount] = React.useState("");
  const [spentOn, setSpentOn] = React.useState(toDateInputValue(new Date()));
  const [reference, setReference] = React.useState("");
  const [notes, setNotes] = React.useState("");

  React.useEffect(() => {
    if (open) {
      setClientId("");
      setPlatform("Google Ads");
      setAmount("");
      setSpentOn(toDateInputValue(new Date()));
      setReference("");
      setNotes("");
    }
  }, [open]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    await create.mutateAsync({ clientId, platform, amount: Number(amount), spentOn, reference, notes });
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Record ad spend</DialogTitle>
          <DialogDescription>
            A payment you made to Google, Meta or another ad platform for a client. It comes out of that client's ad budget and does not
            change what the client owes you.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label>Client *</Label>
              <Select value={clientId} onValueChange={setClientId}>
                <SelectTrigger>
                  <SelectValue placeholder="Select a client" />
                </SelectTrigger>
                <SelectContent>
                  {clients?.items.map((c) => (
                    <SelectItem key={c._id} value={c._id}>
                      {c.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Paid to *</Label>
              <Select value={platform} onValueChange={(v) => setPlatform(v as AdPlatform)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {AD_PLATFORMS.map((p) => (
                    <SelectItem key={p} value={p}>
                      {p}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="adspend-amount">Amount (₹) *</Label>
              <Input id="adspend-amount" type="number" min={0} step="0.01" required value={amount} onChange={(e) => setAmount(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="adspend-date">Payment date *</Label>
              <Input id="adspend-date" type="date" required value={spentOn} onChange={(e) => setSpentOn(e.target.value)} />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="adspend-ref">Reference</Label>
            <Input id="adspend-ref" placeholder="e.g. Google billing ID or receipt number" value={reference} onChange={(e) => setReference(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="adspend-notes">Notes</Label>
            <Input id="adspend-notes" value={notes} onChange={(e) => setNotes(e.target.value)} />
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={create.isPending || !clientId}>
              {create.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
              Record ad spend
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
