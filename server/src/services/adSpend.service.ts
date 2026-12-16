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
  /** Paid out to ad platforms by us, on the client's behalf. */
  spent: number;
  /** Paid to ad platforms by the client directly. Shown for reference only; never part of the balance. */
  clientPaid: number;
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
    AdSpend.aggregate([
      {
        $group: {
          _id: "$client",
          // Entries saved before paidBy existed have no value and were all paid by us.
          spent: { $sum: { $cond: [{ $eq: ["$paidBy", "Client"] }, 0, "$amount"] } },
          clientPaid: { $sum: { $cond: [{ $eq: ["$paidBy", "Client"] }, "$amount", 0] } },
        },
      },
    ]),
  ]);

  const rows = new Map<string, { billed: number; received: number; spent: number; clientPaid: number }>();
  const row = (id: unknown) => {
    const key = String(id);
    if (!rows.has(key)) rows.set(key, { billed: 0, received: 0, spent: 0, clientPaid: 0 });
    return rows.get(key)!;
  };
  for (const b of budgets) Object.assign(row(b._id), { billed: b.billed, received: b.received });
  for (const s of spends) Object.assign(row(s._id), { spent: s.spent, clientPaid: s.clientPaid });

  const clients = await Client.find({ _id: { $in: [...rows.keys()] } }).select("clientId name").lean();
  return clients
    .map((c) => {
      const r = rows.get(String(c._id))!;
      return {
        client: { _id: String(c._id), clientId: c.clientId, name: c.name },
        budgetBilled: roundCurrency(r.billed),
        budgetReceived: roundCurrency(r.received),
        spent: roundCurrency(r.spent),
        clientPaid: roundCurrency(r.clientPaid),
        balance: roundCurrency(r.received - r.spent),
      };
    })
    .sort((a, b) => a.client.name.localeCompare(b.client.name));
}
