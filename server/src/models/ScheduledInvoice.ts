import { Schema, model, Types, type Model, type HydratedDocument } from "mongoose";

export const SCHEDULE_STATUSES = ["planned", "raised", "skipped"] as const;
export type ScheduleStatus = (typeof SCHEDULE_STATUSES)[number];

/**
 * An invoice that still has to be raised: what to bill, how much, and the
 * date it should go out. Once raised it links to the real Invoice, which
 * is what carries payments from then on.
 */
export interface ScheduledInvoiceAttrs {
  client: Types.ObjectId;
  title: string;
  /** 0 means "amount still to be agreed". */
  amount: number;
  raiseOn: Date;
  notes?: string;
  status: ScheduleStatus;
  invoice?: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

export type ScheduledInvoiceDocument = HydratedDocument<ScheduledInvoiceAttrs>;

const scheduledInvoiceSchema = new Schema<ScheduledInvoiceAttrs, Model<ScheduledInvoiceAttrs>>(
  {
    client: { type: Schema.Types.ObjectId, ref: "Client", required: true, index: true },
    title: { type: String, required: true, trim: true },
    amount: { type: Number, required: true, min: 0 },
    raiseOn: { type: Date, required: true, index: true },
    notes: { type: String, trim: true, default: "" },
    status: { type: String, enum: SCHEDULE_STATUSES, default: "planned", index: true },
    invoice: { type: Schema.Types.ObjectId, ref: "Invoice" },
  },
  { timestamps: true }
);

export const ScheduledInvoice = model<ScheduledInvoiceAttrs, Model<ScheduledInvoiceAttrs>>(
  "ScheduledInvoice",
  scheduledInvoiceSchema,
  "scheduledinvoices"
);
