export type ScheduleStatus = "planned" | "raised" | "skipped";

export interface ScheduledInvoice {
  _id: string;
  client: { _id: string; clientId: string; name: string; company: string };
  title: string;
  /** 0 means the amount is still to be agreed. */
  amount: number;
  raiseOn: string;
  notes?: string;
  status: ScheduleStatus;
  invoice?: { _id: string; invoiceNumber: string };
  /** Days until the raise date; negative once it has passed. */
  daysUntil: number;
}

export interface ScheduledInvoiceInput {
  clientId: string;
  title: string;
  amount: number;
  raiseOn: string;
  notes?: string;
}

export interface RaiseScheduledInvoiceInput {
  invoiceNumber?: string;
  invoiceDate?: string;
  dueDate?: string;
  amount?: number;
}
