import { AdSpend } from "../models/AdSpend";
import { Invoice } from "../models/Invoice";
import { Client } from "../models/Client";
import { roundCurrency } from "./status.service";

export interface AdBudgetSummaryRow {
  client: { _id: string; clientId: string; name: string };
  /** Billed to the client as ad budget. */
  budgetBilled: number;
  /** Of that, actually received from the client. */
  budgetReceived: number;
  /** Paid out to ad platforms on the client's behalf. */
  spent: number;
  /** budgetReceived - spent; negative means we have spent more than the client has given us. */
  balance: number;
}

/**
 * Per client: ad budget received (invoices flagged as ad budget) against what
 * has been paid out to ad platforms. Clients with neither are left out.
 */
export async function getAdBudgetSummary(): Promise<AdBudgetSummaryRow[]> {
  const [budgets, spends] = await Promise.all([
    Invoice.aggregate([
      { $match: { isArchived: false, isAdBudget: true } },
      { $group: { _id: "$client", billed: { $sum: "$amountDue" }, received: { $sum: "$amountPaid" } } },
    ]),
    AdSpend.aggregate([{ $group: { _id: "$client", spent: { $sum: "$amount" } } }]),
  ]);

  const rows = new Map<string, { billed: number; received: number; spent: number }>();
  const row = (id: unknown) => {
    const key = String(id);
    if (!rows.has(key)) rows.set(key, { billed: 0, received: 0, spent: 0 });
    return rows.get(key)!;
  };
  for (const b of budgets) Object.assign(row(b._id), { billed: b.billed, received: b.received });
  for (const s of spends) row(s._id).spent = s.spent;

  const clients = await Client.find({ _id: { $in: [...rows.keys()] } }).select("clientId name").lean();
  return clients
    .map((c) => {
      const r = rows.get(String(c._id))!;
      return {
        client: { _id: String(c._id), clientId: c.clientId, name: c.name },
        budgetBilled: roundCurrency(r.billed),
        budgetReceived: roundCurrency(r.received),
        spent: roundCurrency(r.spent),
        balance: roundCurrency(r.received - r.spent),
      };
    })
    .sort((a, b) => a.client.name.localeCompare(b.client.name));
}
