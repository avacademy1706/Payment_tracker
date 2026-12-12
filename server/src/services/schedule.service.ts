import { Invoice, type InvoiceDocument } from "../models/Invoice";
import { ScheduledInvoice, type ScheduledInvoiceDocument } from "../models/ScheduledInvoice";
import { generateInvoiceNumber } from "./invoiceNumber.service";
import { ApiError } from "../utils/ApiError";

const DAY_MS = 86400000;
/** Payment terms used when the person raising the invoice doesn't give a due date. */
const DEFAULT_TERMS_DAYS = 7;

function utcMidnight(date: Date): Date {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
}

export interface RaiseOptions {
  invoiceNumber?: string;
  invoiceDate?: Date;
  dueDate?: Date;
  amount?: number;
}

/**
 * Turns a planned schedule entry into a real invoice and links the two, so
 * the entry drops off the "to raise" list and the invoice starts showing in
 * dues. An entry can only be raised once.
 */
export async function raiseScheduledInvoice(
  scheduleId: string,
  options: RaiseOptions = {},
  now: Date = new Date()
): Promise<{ entry: ScheduledInvoiceDocument; invoice: InvoiceDocument }> {
  const entry = await ScheduledInvoice.findById(scheduleId);
  if (!entry) throw ApiError.notFound("Schedule entry not found.");
  if (entry.status === "raised") throw ApiError.conflict("This invoice has already been raised.");

  const amount = options.amount ?? entry.amount;
  if (!(amount > 0)) throw ApiError.badRequest("Enter the amount before raising this invoice.", { amount: "Amount is required." });

  if (options.invoiceNumber && (await Invoice.exists({ invoiceNumber: options.invoiceNumber }))) {
    throw ApiError.conflict(`Invoice number ${options.invoiceNumber} is already in use.`);
  }

  const invoiceDate = utcMidnight(options.invoiceDate ?? now);
  const dueDate = options.dueDate ? utcMidnight(options.dueDate) : new Date(invoiceDate.getTime() + DEFAULT_TERMS_DAYS * DAY_MS);
  const billingMonth = `${invoiceDate.getUTCFullYear()}-${String(invoiceDate.getUTCMonth() + 1).padStart(2, "0")}`;

  const invoice = await Invoice.create({
    invoiceNumber: options.invoiceNumber || (await generateInvoiceNumber(invoiceDate)),
    client: entry.client,
    billingMonth,
    invoiceDate,
    dueDate,
    amountDue: amount,
    amountPaid: 0,
    notes: [entry.title, entry.notes].filter(Boolean).join(" "),
  });

  entry.status = "raised";
  entry.amount = amount;
  entry.invoice = invoice._id;
  await entry.save();

  return { entry, invoice };
}
