import * as React from "react";
import { formatCurrency, formatDate, billingMonthLabel } from "@/lib/utils";
import { StatusBadge } from "@/components/shared/StatusBadge";
import type { BusinessSettings, Invoice, InvoiceClientRef, Payment } from "@shared/types";
import plexusLogo from "@/assets/plexus-logo.png";

interface InvoicePrintViewProps {
  invoice: Invoice;
  payments: Payment[];
  settings?: BusinessSettings;
}

export const InvoicePrintView = React.forwardRef<HTMLDivElement, InvoicePrintViewProps>(function InvoicePrintView(
  { invoice, payments, settings },
  ref
) {
  const client = invoice.client as InvoiceClientRef;

  // An invoice's note says what it is actually for, optionally led by a
  // "[Project]" label. A client can hold several kinds of work, so that note
  // (not the client's general service) is what belongs on the invoice.
  const labelMatch = invoice.notes?.match(/^\[([^\]]+)\]\s*/);
  const noteText = invoice.notes ? invoice.notes.slice(labelMatch?.[0].length ?? 0).trim() : "";
  const serviceLabel = labelMatch?.[1] ?? client.service;
  const description = noteText || `${client.service || "Service"} — ${billingMonthLabel(invoice.billingMonth)}`;

  return (
    <div ref={ref} className="mx-auto max-w-2xl bg-white p-8 text-sm text-slate-900 print:p-0">
      <div className="flex items-start justify-between border-b pb-6">
        <div className="flex items-center gap-3">
          <img src={plexusLogo} alt="Plexus Digitals" className="h-14 w-14 shrink-0 object-contain" />
          <div>
            <p className="text-base font-semibold">{settings?.businessName ?? "Your Business"}</p>
            {settings?.businessAddress && <p className="max-w-[220px] text-xs text-slate-500">{settings.businessAddress}</p>}
            {settings?.businessEmail && <p className="text-xs text-slate-500">{settings.businessEmail}</p>}
            {settings?.businessPhone && <p className="text-xs text-slate-500">{settings.businessPhone}</p>}
            {settings?.gstNumber && <p className="text-xs text-slate-500">GSTIN: {settings.gstNumber}</p>}
          </div>
        </div>
        <div className="text-right">
          <p className="text-lg font-semibold uppercase tracking-wide text-slate-700">Invoice</p>
          <p className="mt-1 text-sm font-medium">{invoice.invoiceNumber}</p>
          <p className="text-xs text-slate-500">Invoice Date: {formatDate(invoice.invoiceDate)}</p>
          <p className="text-xs text-slate-500">Due Date: {formatDate(invoice.dueDate)}</p>
          <div className="mt-2">
            <StatusBadge status={invoice.status} />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-6 py-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Billed To</p>
          <p className="mt-1 font-medium">{client.name}</p>
          {client.company && <p className="text-slate-600">{client.company}</p>}
          {client.email && <p className="text-slate-600">{client.email}</p>}
          {client.phone && <p className="text-slate-600">{client.phone}</p>}
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Billing Details</p>
          <p className="mt-1 text-slate-600">Service: {serviceLabel || "—"}</p>
          <p className="text-slate-600">Billing Month: {billingMonthLabel(invoice.billingMonth)}</p>
        </div>
      </div>

      <table className="w-full border-collapse text-left">
        <thead>
          <tr className="border-y bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
            <th className="py-2 pl-2">Description</th>
            <th className="py-2 pr-2 text-right">Amount</th>
          </tr>
        </thead>
        <tbody>
          <tr className="border-b">
            <td className="py-3 pl-2 pr-6">{description}</td>
            <td className="py-3 pr-2 text-right">{formatCurrency(invoice.amountDue, true)}</td>
          </tr>
        </tbody>
      </table>

      <div className="flex justify-end py-4">
        <div className="w-56 space-y-1.5 text-sm">
          <div className="flex justify-between">
            <span className="text-slate-500">Amount Due</span>
            <span>{formatCurrency(invoice.amountDue, true)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Amount Paid</span>
            <span>{formatCurrency(invoice.amountPaid, true)}</span>
          </div>
          <div className="flex justify-between border-t pt-1.5 text-base font-semibold">
            <span>Balance</span>
            <span>{formatCurrency(invoice.balance, true)}</span>
          </div>
        </div>
      </div>

      {payments.length > 0 && (
        <div className="mt-2">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-400">Payment History</p>
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b text-slate-500">
                <th className="py-1.5">Date</th>
                <th className="py-1.5">Mode</th>
                <th className="py-1.5">Reference</th>
                <th className="py-1.5 text-right">Amount</th>
              </tr>
            </thead>
            <tbody>
              {payments.map((p) => (
                <tr key={p._id} className="border-b border-slate-100">
                  <td className="py-1.5">{formatDate(p.paymentDate)}</td>
                  <td className="py-1.5">{p.paymentMode}</td>
                  <td className="py-1.5">{p.transactionReference || "—"}</td>
                  <td className="py-1.5 text-right">{formatCurrency(p.amount, true)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {settings?.defaultPaymentTerms && (
        <p className="mt-8 whitespace-pre-line border-t pt-4 text-center text-xs text-slate-500">{settings.defaultPaymentTerms}</p>
      )}
    </div>
  );
});
